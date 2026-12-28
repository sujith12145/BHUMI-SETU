#!/usr/bin/env bash
# Local WSL pilot only. Keep the verified copy outside the register volume.
set -euo pipefail
umask 077
[[ $EUID -eq 0 && $(uname -s) == Linux ]] || exit 1
export DOCKER_HOST=unix:///var/run/docker.sock
unset DOCKER_CONTEXT
container=bhumisetu-rehearsal-register-1
[[ $(docker inspect -f '{{index .Config.Labels "com.docker.compose.project"}}' "$container") == bhumisetu-rehearsal ]]
[[ $(docker inspect -f '{{.State.Health.Status}}' "$container") == healthy ]]
base=/var/lib/bhumisetu-pilot-backups
if [[ ! -e "$base" && ! -L "$base" ]]; then install -d -m 700 "$base"; fi
[[ -d "$base" && ! -L "$base" && $(stat -c '%u:%a' "$base") == 0:700 ]]
dest=$(mktemp -d "$base/$(date -u +%Y%m%dT%H%M%SZ)-XXXXXXXX")
stage=$(docker exec "$container" mktemp -d /var/lib/bhumisetu/.pilot-backup-XXXXXXXX)
[[ "$stage" =~ ^/var/lib/bhumisetu/\.pilot-backup-[a-zA-Z0-9]{8}$ ]]
cleanup(){
  docker exec "$container" sh -ec 'if test -f "$1/staff.sqlite"; then unlink "$1/staff.sqlite"; fi; rmdir "$1"' sh "$stage"
}
trap cleanup EXIT
report=$(docker exec "$container" node --no-warnings backend/backup.mjs "$stage/staff.sqlite")
digest=$(printf '%s' "$report" | python3 -c 'import sys,json; r=json.load(sys.stdin); assert r["verified"]; print(r["sha256"])')
[[ "$digest" =~ ^[a-f0-9]{64}$ ]]
docker exec "$container" node --no-warnings backend/backup.mjs --verify "$stage/staff.sqlite" "$digest" >/dev/null
docker cp "$container:$stage/staff.sqlite" "$dest/staff.sqlite"
cd "$dest"
[[ -f staff.sqlite && ! -L staff.sqlite ]]
chmod 600 staff.sqlite
printf '%s  staff.sqlite\n' "$digest" >SHA256SUMS
sha256sum --check --quiet SHA256SUMS
echo "PASS verified local snapshot and digest at $dest"
