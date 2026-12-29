#!/usr/bin/env bash
# Local Linux/WSL only. Production operators supply their own credentials and
# trusted certificate to the unmodified compose.yaml. Never read a live .env.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
mode=${1:-status}
case "$mode" in test|up|screen|demo|status|stop|setup|verify|wait|autorenew|tls) ;; *) echo 'Use test, up, screen, demo, status, verify, setup, wait, autorenew, tls or stop.' >&2; exit 2;; esac
if [[ $(uname -s) != Linux || $EUID -ne 0 ]]; then
  echo 'Run in a local Linux Docker host as root for private secret file ownership.' >&2
  exit 1
fi
export DOCKER_HOST=unix:///var/run/docker.sock
unset DOCKER_CONTEXT COMPOSE_FILE COMPOSE_PROJECT_NAME BHUMI_NODE_IMAGE BHUMI_PILOT_LIVE
ulimit -c 0
for i in {1..30}; do docker info >/dev/null 2>&1 && break; sleep 1; done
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
  if [[ -d "$dir/tls" && ! -L "$dir/tls" ]]; then
    python3 -I -c 'import shutil,sys; shutil.rmtree(sys.argv[1])' "$dir/tls"
  fi
  rmdir "$dir"
}
if [[ "$mode" == test ]]; then trap cleanup_test EXIT; fi
if [[ "$mode" == up || "$mode" == screen || "$mode" == test ]]; then
  if [[ ! -d "$dir" || "$mode" == test ]]; then
    if [[ "$mode" != test && -e /etc/systemd/system/bhumisetu-pilot-tls.timer ]]; then
      echo 'Missing pilot secrets. Recover the original private directory.' >&2
      exit 1
    fi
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
private_file(){
  [[ -f "$1" && ! -L "$1" && $(stat -c '%u:%g:%a:%h' "$1") == 1000:1000:400:1 ]] || { echo 'Missing or unsafe rehearsal secret.' >&2; exit 1; }
}
private_file "$BHUMI_KEY_FILE"
unit=bhumisetu-pilot-tls
runner=/usr/local/lib/bhumisetu-pilot/pilot-tls.py
trust="$BHUMI_CERT_FILE"
leaf="$BHUMI_CERT_FILE"
managed=false
if [[ "$mode" == demo || "$mode" == autorenew || -e "$dir/tls/enabled" ]]; then
  # Never let a demo or migration open an empty replacement database.
  volume=$(docker volume inspect -f '{{.Mountpoint}}' "${project}_register_data")
  [[ -n "$volume" && -s "$volume/staff.sqlite" && ! -L "$volume/staff.sqlite" ]] || {
    echo 'Restore the pilot database and original key first.' >&2; exit 1
  }
fi
if [[ "$mode" == autorenew || "$mode" == test || -e "$dir/tls/enabled" ]]; then
  managed=true
  files+=(-f compose.pilot-tls.yaml)
  export BHUMI_PILOT_LIVE="$dir/tls/live"
  trust="$BHUMI_PILOT_LIVE/root.crt"
  leaf="$BHUMI_PILOT_LIVE/current/localhost.crt"
  case "$mode" in
    test)
      python3 -I scripts/pilot-tls.py prepare --test-dir "$dir"
      install -m 0400 /dev/null "$dir/tls/enabled";;
    autorenew)
      [[ -d /run/systemd/system ]] || { echo 'Enable systemd in Ubuntu first.' >&2; exit 1; }
      if [[ -e "/etc/systemd/system/$unit.timer" && ! -f "$dir/tls/enabled" ]]; then
        echo 'Automatic TLS state is missing. Recover the original TLS directory.' >&2; exit 1
      fi
      if [[ ! -e "$dir/tls/enabled" ]]; then
        private_file "$BHUMI_CERT_FILE"
        private_file "$BHUMI_TLS_KEY_FILE"
        previous_image=$(docker inspect -f '{{.Image}}' "$project-register-1")
        previous_db=$(stat -c '%d:%i' "$volume/staff.sqlite")
        previous_key=$(sha256sum "$BHUMI_KEY_FILE")
        bash scripts/backup-pilot.sh
      fi
      python3 -I scripts/pilot-tls.py prepare;;
    up|screen|demo) python3 -I "$runner" check;;
    tls|verify)
      python3 -I "$runner" status
      systemctl is-enabled "$unit.timer"
      systemctl is-active "$unit.timer"
      systemctl list-timers "$unit.timer" --no-pager
      if systemctl is-failed --quiet "$unit.service"; then
        echo 'Last automatic renewal check failed. Inspect the Ubuntu journal.' >&2; exit 1
      fi;;
  esac
else
  if [[ "$mode" == tls || -e "/etc/systemd/system/$unit.timer" ]]; then
    echo 'Automatic TLS unavailable. Check the pilot state and docker:autorenew instructions.' >&2; exit 1
  fi
  private_file "$BHUMI_CERT_FILE"
  private_file "$BHUMI_TLS_KEY_FILE"
fi
screened=false
if [[ "$mode" != test && ("$mode" == screen || -e "$dir/screening.enabled") ]]; then
  files+=(-f compose.rehearsal-screened.yaml)
  screened=true
  if [[ "$mode" == screen || "$mode" == up || "$mode" == autorenew ]]; then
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
verify_peer(){
  local expected actual
  expected=$(openssl x509 -in "$leaf" -noout -fingerprint -sha256)
  for retry in {1..12}; do
    actual=$(timeout 5 openssl s_client -connect "127.0.0.1:$BHUMI_HOST_PORT" -servername localhost \
      -verify_hostname localhost -verify_return_error -CAfile "$trust" </dev/null 2>/dev/null |
      openssl x509 -noout -fingerprint -sha256 2>/dev/null) && [[ "$actual" == "$expected" ]] && return 0
    sleep 1
  done
  echo 'The running server did not load the expected certificate.' >&2
  return 1
}
ready(){
  curl --silent --show-error --fail --max-time 10 --noproxy '*' --cacert "$trust" \
    --connect-to "localhost:8443:127.0.0.1:$BHUMI_HOST_PORT" "$BHUMI_ORIGIN/readyz" | grep -qx ready
}
probe(){
  if [[ "$managed" == true ]]; then verify_peer; fi
  ready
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
  demo)
    # Resume existing containers only. No builds, downloads or new register.
    id=$(compose ps --all --quiet register)
    [[ -n "$id" ]] || { echo 'The Docker pilot needs its initial setup. See docs/CONTAINER.md.' >&2; exit 1; }
    if [[ "$screened" == true ]]; then
      docker compose --progress quiet --env-file /dev/null -p bhumisetu-screening -f compose.screening.yaml start
    fi
    if [[ $(docker inspect -f '{{.State.Running}}' "$id") != true ]]; then
      docker start "$id"
    fi
    # A cold WSL start can take a while to load the local ClamAV signatures.
    deadline=$((SECONDS+180))
    until ready 2>/dev/null; do
      if (( SECONDS >= deadline )); then
        echo 'The pilot is still unavailable. Check Docker and the document scanner before retrying.' >&2
        exit 1
      fi
      sleep 2
    done
    probe
    exit;;
  stop) compose stop; exit;;
  status) compose ps; exit;;
  wait) docker wait "$(compose ps -q register)"; exit;;
  setup) compose exec register node backend/server.mjs --bootstrap; exit;;
  verify|tls) probe; exit;;
esac
openssl x509 -in "$leaf" -noout -checkend 3600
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
if [[ "$mode" == autorenew && -n "${previous_image:-}" ]]; then
  rollback_migration(){
    # Restore the previously running image and mounts if initial HTTPS checks fail.
    echo 'Initial migration failed. Restoring the previous service configuration.' >&2
    files=(-f compose.yaml -f compose.rehearsal.yaml)
    if [[ "$screened" == true ]]; then files+=(-f compose.rehearsal-screened.yaml); fi
    docker image tag "$previous_image" "$BHUMI_REHEARSAL_IMAGE"
    compose up -d --no-build --wait --wait-timeout 90 register
  }
  trap rollback_migration EXIT
fi
if ! compose up -d --no-build --wait --wait-timeout 90 register; then
  if [[ "$mode" == test ]]; then compose logs --tail 20 screening-fixture; fi
  exit 1
fi
compose ps
probe
if [[ "$mode" == test ]]; then
  compose exec -T register node test-container.mjs exercise
  original=$(compose ps -q register)
  previous=$(readlink "$BHUMI_PILOT_LIVE/current")
  stable=$(sha256sum "$trust" "$BHUMI_KEY_FILE")
  python3 -I scripts/pilot-tls.py rotate --test-dir "$dir"
  current=$(readlink "$BHUMI_PILOT_LIVE/current")
  [[ "$previous" != "$current" ]]
  probe
  python3 -I scripts/pilot-tls.py check --test-dir "$dir"
  [[ "$current" == "$(readlink "$BHUMI_PILOT_LIVE/current")" && "$original" == "$(compose ps -q register)" ]]
  [[ "$stable" == "$(sha256sum "$trust" "$BHUMI_KEY_FILE")" ]]
  echo 'PASS live TLS replacement without restart or change to the trust anchor or database key'
  compose restart register
  compose up -d --no-build --wait --wait-timeout 90 register
  probe
  compose exec -T register node test-container.mjs recover
  echo 'PASS production-mode Docker rehearsal with nine roles'
elif [[ "$mode" == autorenew ]]; then
  if [[ -n "${previous_image:-}" ]]; then
    [[ "$previous_db" == "$(stat -c '%d:%i' "$volume/staff.sqlite")" ]]
    [[ "$previous_key" == "$(sha256sum "$BHUMI_KEY_FILE")" ]]
    echo 'PASS original register database and wrapping key preserved'
  fi
  install -d -m 0755 -o root -g root /usr/local/lib/bhumisetu-pilot
  install -m 0644 -o root -g root scripts/pilot-tls.py "$runner"
  for suffix in service timer; do
    install -m 0644 -o root -g root "scripts/$unit.$suffix" "/etc/systemd/system/$unit.$suffix"
  done
  if [[ ! -e "$dir/tls/enabled" ]]; then install -m 0400 /dev/null "$dir/tls/enabled"; fi
  trap - EXIT
  systemctl daemon-reload
  systemctl enable --now "$unit.timer"
  systemctl start "$unit.service"
  systemctl is-active "$unit.timer"
  echo 'PASS automatic renewal enabled. Verify and trust the pilot root once on Windows.'
else
  echo 'Private rehearsal running on https://localhost:8443 with a local certificate. No browser trust settings were changed.'
fi
