#!/usr/bin/env bash
# Test a trusted, locally packaged artifact on the Linux Docker host. No live
# service, operator file or existing register volume is used by this script.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
[[ $EUID == 0 && ${1:-} =~ ^[a-f0-9]{12}$ ]] || { echo 'Use a local release ID as root.' >&2; exit 2; }
export DOCKER_HOST=unix:///var/run/docker.sock
unset DOCKER_CONTEXT COMPOSE_FILE COMPOSE_PROJECT_NAME BHUMI_RELEASE_IMAGE
source_dir="$PWD"
cd "output/release/$1"
sha256sum --quiet --check SHA256SUMS
grep -Fxq "BHUMI_RELEASE_IMAGE=bhumisetu-register:release-$1" release.env
docker image load --input "bhumisetu-$1.tar.gz"
project=bhumi-package-$(openssl rand -hex 12)
dir=$(mktemp -d /tmp/bhumi-release.XXXXXXXXXX)
export BHUMI_ORIGIN=https://land.example.test:8443 BHUMI_HOST_PORT=19443
export BHUMI_ADMIN_NAME='Test operator' BHUMI_ADMIN_EMAIL=admin@example.test
export BHUMI_SUPPORT_EMAIL=help@example.test BHUMI_OPERATOR_NAME='Fixture office'
export BHUMI_RETENTION_NOTICE='Temporary test records only.'
export BHUMI_CLAMD_DIR="$dir/scanner" BHUMI_KEY_FILE="$dir/wrapping.key" BHUMI_CERT_FILE="$dir/site.crt" BHUMI_TLS_KEY_FILE="$dir/site.key"
compose(){ docker compose --env-file release.env -p "$project" -f compose.yaml -f compose.artifact.yaml -f compose.live.yaml -f "$dir/test.yaml" "$@"; }
cat > "$dir/test.yaml" <<'YAML'
services:
  register:
    extra_hosts: ["land.example.test=127.0.0.1"]
    environment:
      NODE_EXTRA_CA_CERTS: /run/secrets/tls_chain
YAML
scanner_id=''
cleanup(){
  [[ "$project" =~ ^bhumi-package-[a-f0-9]{24}$ && "$dir" =~ ^/tmp/bhumi-release\.[[:alnum:]]{10}$ ]] || return 1
  compose down --volumes --timeout 15
  if [[ -n "$scanner_id" ]]; then docker stop "$scanner_id" >/dev/null; fi
  if [[ -S "$dir/scanner/clamd.sock" ]]; then unlink "$dir/scanner/clamd.sock"; fi
  if [[ -d "$dir/scanner" ]]; then rmdir "$dir/scanner"; fi
  for item in test.yaml wrapping.key site.crt site.key; do
    if [[ -f "$dir/$item" ]]; then unlink "$dir/$item"; fi
  done
  rmdir "$dir"
}
if docker volume inspect "${project}_register_data" >/dev/null 2>&1; then exit 1; fi
trap cleanup EXIT
mkdir -m 0700 "$BHUMI_CLAMD_DIR"
openssl rand -base64 32 > "$BHUMI_KEY_FILE"
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes -days 2 \
  -subj '/CN=land.example.test' -addext 'subjectAltName=DNS:land.example.test' \
  -keyout "$BHUMI_TLS_KEY_FILE" -out "$BHUMI_CERT_FILE"
chown 1000:1000 "$BHUMI_CLAMD_DIR" "$BHUMI_KEY_FILE" "$BHUMI_TLS_KEY_FILE" "$BHUMI_CERT_FILE"
chmod 0400 "$BHUMI_KEY_FILE" "$BHUMI_TLS_KEY_FILE" "$BHUMI_CERT_FILE"
probe(){
  curl --silent --show-error --max-time 10 --noproxy '*' --cacert "$BHUMI_CERT_FILE" \
    --connect-to "land.example.test:8443:127.0.0.1:$BHUMI_HOST_PORT" -o /dev/null -w "%{response_code}" "$BHUMI_ORIGIN/$1"
}
start_scanner(){
  scanner_id=$(docker run -d --rm --network none --cap-drop ALL --security-opt no-new-privileges \
    --user 1000:1000 --read-only --tmpfs /tmp -v "$BHUMI_CLAMD_DIR:/scanner" \
    -v "$source_dir/scripts/clamav-fixture:/fixture:ro" --entrypoint clamd \
    clamav/clamav:stable_base@sha256:ee425afd8686954aa1cb6588d92d38ede7b26323e8a1c16b4a9fa1d05032463a --config-file=/fixture/test.conf)
}
start_scanner
compose config --quiet
compose up -d --no-build --wait --wait-timeout 90 register
[[ $(probe readyz) == 200 ]]
echo 'PASS release image load, hosted Compose, verified hostname and readiness'
docker stop "$scanner_id" >/dev/null
scanner_id=''
[[ $(probe readyz) == 503 && $(probe healthz) == 200 ]]
compose exec -T register node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {generateSync} from 'otplib'
import {createRegisterMiddleware} from './backend/register/index.mjs'
const origin=process.env.BHUMI_ORIGIN
assert.equal(origin,'https://land.example.test:8443')
const app=createRegisterMiddleware({production:true,dbPath:process.env.BHUMI_DB_PATH,origin})
let invite
try{assert.ok(app.setupInfo().setup);invite=app.bootstrap('Test operator','admin@example.test')}finally{app.close()}
async function call(path,user,body,status=200){
  const r=await fetch(origin+'/api/'+path,{redirect:'error',method:body?'POST':'GET',headers:{
    origin,'Content-Type':'application/json',...(user?{cookie:user.cookie,'x-csrf-token':user.csrf}:{})},
    body:body&&JSON.stringify(body)})
  assert.equal(r.status,status,path)
  const data=await r.json()
  if(path==='auth/activate')data.cookie=r.headers.get('set-cookie').split(';')[0]
  return data
}
assert.deepEqual(await call('v1/support'),{contact:'help@example.test',operator:'Fixture office',retention:'Temporary test records only.'})
async function activate({token}){
  const {secret}=await call('auth/enroll',null,{token})
  return call('auth/activate',null,{token,password:randomUUID(),code:generateSync({secret})})
}
const admin=await activate(invite)
const scope={state:'Gujarat',district:'Anand',agency:'Synthetic board'}
const user=await activate(await call('auth/invite',admin,{...scope,name:'Test agency',role:'Agency',email:'agent@example.test'}))
const data='data:application/pdf;base64,'+Buffer.from('%PDF-1.4\nSynthetic document\n%%EOF').toString('base64')
await call('v1/register',user,{requestId:randomUUID(),file:{name:'Test.pdf',data},proposal:{
  ...scope,name:'Test project',sector:'Irrigation',purpose:'Synthetic plan',due:'2098-01-01',
  parcels:[{village:'Fixture',survey:'1',area:2.25,familyLinks:[]}]
}},503)
assert.deepEqual(await call('v1/register',user),[])
assert.ok((await call('auth/audit',admin)).events.some(e=>e.action==='file.unavailable'))
console.log('PASS public support, scanner outage, failed upload, audit and no saved project')
JS
start_scanner
for i in {1..20}; do [[ $(probe readyz) == 200 ]] && break; sleep 1; done
[[ $(probe readyz) == 200 ]]
echo 'PASS scanner recovery without restarting the app'
