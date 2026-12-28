#!/usr/bin/env bash
# Only the local Linux/WSL scanner. No register configuration, data or keys.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
mode=${1:-status}
case "$mode" in
  up|verify|status|stop) ;;
  *) echo 'Use up, verify, status or stop.' >&2; exit 2;;
esac
[[ $(uname -s) == Linux && $EUID -eq 0 ]] || {
  echo 'Run under the Linux Docker host account that owns the local rehearsal.' >&2
  exit 1
}
export DOCKER_HOST=unix:///var/run/docker.sock
unset DOCKER_CONTEXT COMPOSE_FILE COMPOSE_PROJECT_NAME COMPOSE_PROFILES
compose(){ docker compose --env-file /dev/null -p bhumisetu-screening -f compose.screening.yaml "$@"; }
for attempt in {1..12}; do docker info >/dev/null 2>&1 && break; sleep 1; done
docker info >/dev/null
compose config --quiet
case "$mode" in
  stop) compose stop; exit;;
  status) compose ps -a; exit;;
esac

base=/var/lib/bhumisetu-screening
private_dir(){
  local path=$1 uid=$2 gid=$3 mode=$4
  if [[ ! -e "$path" && ! -L "$path" && $create == yes ]]; then
    install -d -o "$uid" -g "$gid" -m "$mode" "$path"
  fi
  [[ -d "$path" && ! -L "$path" && $(stat -c '%u:%g:%a' "$path") == "$uid:$gid:$mode" ]] || {
    echo "Missing or unexpected scanner directory permissions at $path" >&2
    exit 1
  }
}
create=no
if [[ "$mode" == up ]]; then create=yes; fi
private_dir "$base" 0 0 700
private_dir "$base/database" 100 101 700
private_dir "$base/socket" 100 1000 750
image=$(compose config --images | sort -u)
[[ "$image" =~ ^clamav/clamav:stable_base@sha256:[a-f0-9]{64}$ ]] || {
  echo 'Expected one pinned official ClamAV image.' >&2
  exit 1
}
if [[ "$mode" == up ]]; then
  if [[ -z "$(compose ps -q scanner)" ]]; then
    (( $(awk '/^MemAvailable:/ {print $2}' /proc/meminfo) >= 4194304 )) || {
      echo 'Free at least 4 GiB of host memory before starting the scanner.' >&2
      exit 1
    }
  fi
  if ! docker image inspect "$image" >/dev/null 2>&1; then docker pull "$image"; fi
  compose up -d --no-build --wait --wait-timeout 390
fi

for service in updater scanner; do
  id=$(compose ps -q "$service")
  [[ -n "$id" && $(docker inspect --format '{{.State.Health.Status}}' "$id") == healthy ]] || {
    echo "$service is unavailable. Check the private scanner project logs." >&2
    exit 1
  }
  [[ $(docker inspect --format '{{len .HostConfig.PortBindings}}' "$id") == 0 ]]
done
[[ $(docker inspect --format '{{.HostConfig.NetworkMode}}' "$(compose ps -q scanner)") == none ]]
sock="$base/socket/clamd.sock"
[[ -S "$sock" && ! -L "$sock" && $(stat -c '%u:%g:%a' "$sock") == 100:1000:660 ]] || {
  echo 'Screening is unavailable. Verify update health and loaded signature age.' >&2
  exit 1
}
# Reproduce the register's UID and read-only directory mount, without mounting
# the register or reading any user document. Exercise a real stream request.
docker run --rm --pull never --network none --read-only --cap-drop ALL \
  --security-opt no-new-privileges --user 1000:1000 --memory 128m \
  --tmpfs /tmp:rw,noexec,nosuid,nodev,mode=1777,size=4m \
  --mount "type=bind,source=$base/socket,target=/scanner,readonly" \
  --entrypoint /bin/sh "$image" -ec '
    echo "LocalSocket /scanner/clamd.sock" >/tmp/client.conf
    timeout 5 clamdscan --config-file=/tmp/client.conf --ping=1
    timeout 5 clamdscan --config-file=/tmp/client.conf --version
    echo "BhumiSetu synthetic scanner health check" |
      timeout 15 clamdscan --config-file=/tmp/client.conf --stream --no-summary -
  '
echo 'PASS private scanner, isolated updater and read-only socket stream under UID 1000.'
