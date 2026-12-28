#!/usr/bin/env bash
# Local Linux/WSL only. Production operators supply their own credentials and
# trusted certificate to the unmodified compose.yaml. Never read a live .env.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
mode=${1:-status}
case "$mode" in test|up|screen|status|stop|setup|verify|wait) ;; *) echo 'Use test, up, screen, status, verify, setup, wait or stop.' >&2; exit 2;; esac
if [[ $(uname -s) != Linux || $EUID -ne 0 ]]; then
  echo 'Run in a local Linux Docker host as root for private secret file ownership.' >&2
  exit 1
fi
export DOCKER_HOST=unix:///var/run/docker.sock
unset DOCKER_CONTEXT COMPOSE_FILE COMPOSE_PROJECT_NAME BHUMI_NODE_IMAGE
for i in {1..12}; do docker info >/dev/null 2>&1 && break; sleep 1; done
docker info >/dev/null
docker compose version
export BHUMI_ORIGIN=https://localhost:8443 BHUMI_HOST_PORT=8443
export BHUMI_ADMIN_NAME='Local administrator' BHUMI_ADMIN_EMAIL=admin@bhumi.local
export BHUMI_REHEARSAL_IMAGE=bhumisetu-register:rehearsal
project=bhumisetu-rehearsal
dir=/var/lib/bhumisetu-rehearsal
files=(-f compose.yaml -f compose.rehearsal.yaml)
if [[ "$mode" == test ]]; then
  project=bhumi-test-$(openssl rand -hex 12)
  export BHUMI_HOST_PORT=18443 BHUMI_ADMIN_EMAIL=admin@example.test
  export BHUMI_REHEARSAL_IMAGE=bhumisetu-register:verification
  files+=(-f compose.verification.yaml)
  dir=$(mktemp -d /tmp/bhumi-ci.XXXXXXXXXX)
  export BHUMI_TEST_SOCKET_DIR="$dir/scanner"
  mkdir -m 0700 "$BHUMI_TEST_SOCKET_DIR"
  chown 1000:1000 "$BHUMI_TEST_SOCKET_DIR"
fi
export BHUMI_KEY_FILE="$dir/wrapping.key" BHUMI_CERT_FILE="$dir/localhost.crt" BHUMI_TLS_KEY_FILE="$dir/localhost.key"
compose(){ docker compose --env-file /dev/null -p "$project" "${files[@]}" "$@"; }
cleanup_test(){
  [[ "$mode" == test && "$project" =~ ^bhumi-test-[a-f0-9]{24}$ && "$dir" =~ ^/tmp/bhumi-ci\.[[:alnum:]]{10}$ ]] || return 1
  compose down --volumes --timeout 15 || { echo 'Could not retire verification project.' >&2; return 1; }
  if [[ -S "$dir/scanner/clamd.sock" ]]; then unlink "$dir/scanner/clamd.sock"; fi
  rmdir "$dir/scanner"
  for name in wrapping.key localhost.crt localhost.key; do
    if [[ -f "$dir/$name" ]]; then unlink "$dir/$name"; fi
  done
  rmdir "$dir"
}
if [[ "$mode" == test ]]; then trap cleanup_test EXIT; fi
if [[ "$mode" == up || "$mode" == screen || "$mode" == test ]]; then
  if [[ ! -d "$dir" || "$mode" == test ]]; then
    if docker volume inspect "${project}_register_data" >/dev/null 2>&1; then
      echo 'A data volume already exists. Recover its original private key before continuing.' >&2
      exit 1
    fi
    if [[ "$mode" != test ]]; then mkdir -m 0700 "$dir"; fi
    openssl rand -base64 32 > "$BHUMI_KEY_FILE"
    openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes -days 30 \
      -subj '/CN=localhost' -addext 'subjectAltName=DNS:localhost,IP:127.0.0.1' \
      -addext 'basicConstraints=critical,CA:FALSE' -addext 'extendedKeyUsage=serverAuth' \
      -keyout "$BHUMI_TLS_KEY_FILE" -out "$BHUMI_CERT_FILE"
    chown 1000:1000 "$BHUMI_KEY_FILE" "$BHUMI_TLS_KEY_FILE" "$BHUMI_CERT_FILE"
    chmod 0400 "$BHUMI_KEY_FILE" "$BHUMI_TLS_KEY_FILE" "$BHUMI_CERT_FILE"
  fi
fi
[[ ! -L "$dir" && $(stat -c '%u:%a' "$dir") == 0:700 ]] || { echo 'Missing or unsafe rehearsal directory.' >&2; exit 1; }
for item in "$BHUMI_KEY_FILE" "$BHUMI_CERT_FILE" "$BHUMI_TLS_KEY_FILE"; do
  [[ -f "$item" && ! -L "$item" && $(stat -c '%u:%a' "$item") == 1000:400 ]] || { echo 'Missing or unsafe rehearsal secret.' >&2; exit 1; }
done
screened=false
if [[ "$mode" != test && ("$mode" == screen || -e "$dir/screening.enabled") ]]; then
  files+=(-f compose.rehearsal-screened.yaml)
  screened=true
  if [[ "$mode" == screen || "$mode" == up ]]; then
    bash scripts/local-screening.sh up
    if [[ "$mode" == screen ]]; then
      # The private marker persists across updates. If a later scanner start
      # fails, never replace the protected service with an unscreened one.
      [[ ! -L "$dir/screening.enabled" ]]
      touch "$dir/screening.enabled"
    fi
  fi
fi
compose config --quiet
probe(){
  curl --silent --show-error --fail --max-time 10 --noproxy '*' --cacert "$BHUMI_CERT_FILE" \
    --connect-to "localhost:8443:127.0.0.1:$BHUMI_HOST_PORT" "$BHUMI_ORIGIN/readyz" | grep -qx ready
  echo 'PASS verified HTTPS readiness through published loopback port'
  compose exec -T register node scripts/check-deployment.mjs --rehearsal
  if [[ "$screened" == true ]]; then
    compose exec -T register node --input-type=module <<'JS'
import {createScreening} from './backend/register/screening.mjs'
import assert from 'node:assert/strict'
assert.equal(process.env.BHUMI_CLAMD_SOCKET,'/run/clamav/clamd.sock')
const scanner=createScreening(process.env.BHUMI_CLAMD_SOCKET)
assert.equal(await scanner.ready(),true)
assert.equal(await scanner.scan(Buffer.from('BhumiSetu synthetic readiness check')),true)
console.log('PASS active local document screening through the register socket')
JS
  fi
}
case "$mode" in
  stop) compose stop; exit;;
  status) compose ps; exit;;
  wait) docker wait "$(compose ps -q register)"; exit;;
  setup) compose exec register node backend/server.mjs --bootstrap; exit;;
  verify) probe; exit;;
esac
openssl x509 -in "$BHUMI_CERT_FILE" -noout -checkend 3600
# Stage only the explicitly allowed source files. This avoids walking the
# Windows dependency tree or any database directory through a WSL mount.
inputs=(Dockerfile .dockerignore package.json package-lock.json vite.config.ts tsconfig*.json
  postcss.config.js tailwind.config.js index.html public/{favicon.svg,sw.js,manifest.json}
  src/main.tsx src/index.css src/components/common/ErrorBoundary.tsx
  src/register/*.{ts,tsx,css} src/register/{ring.mjs,india-atlas.json}
  backend/{server,backup}.mjs backend/register/index.d.mts scripts/check-deployment.mjs
  output/pdf/BHUMI-SETU-Proposal.pdf)
for source in backend/register/*.mjs; do
  case "$source" in *.test.mjs|*/demo.mjs|*/seed.mjs) continue;; esac
  inputs+=("$source")
done
tar -cf - -- "${inputs[@]}" | docker build --progress=plain -t "$BHUMI_REHEARSAL_IMAGE" -
if ! compose up -d --no-build --wait --wait-timeout 90 register; then
  if [[ "$mode" == test ]]; then compose logs --tail 20 screening-fixture; fi
  exit 1
fi
compose ps
probe
if [[ "$mode" == test ]]; then
  compose exec -T register node test-container.mjs exercise
  compose restart register
  compose up -d --no-build --wait --wait-timeout 90 register
  probe
  compose exec -T register node test-container.mjs recover
  echo 'PASS production-mode Docker rehearsal with nine roles'
else
  echo 'Private rehearsal running on https://localhost:8443 with a local certificate. No browser trust settings were changed.'
fi
