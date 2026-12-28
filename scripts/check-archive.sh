#!/usr/bin/env bash
# Inspect previously distributed images without loading or executing them.
# Only the archive is mounted. Keep findings and matching text off stdout.
set -euo pipefail
cd "$(dirname "$0")/.."
export DOCKER_HOST=unix:///var/run/docker.sock
unset DOCKER_CONTEXT
scanner=aquasec/trivy@sha256:6c905f47039ccead7e05e9c452b9a880e02d5a410d7eb6b70fa71fd9f7f54a36
shopt -s nullglob
archives=(output/release/bhumisetu-*.tar.gz output/release/*/bhumisetu-*.tar.gz)
for archive in "${archives[@]}"; do
  [[ "$archive" =~ ^output/release/([0-9a-f]{12}/)?bhumisetu-[0-9a-f]{12}\.tar\.gz$ && ! -L "$archive" && "$(realpath "$archive")" == "$PWD/$archive" ]]
  docker run --rm --pull never --network none --read-only --cap-drop ALL --user 1000:1000 \
    --security-opt no-new-privileges --tmpfs /tmp:rw,noexec,nosuid,nodev,mode=1777 \
    -e TRIVY_DISABLE_TELEMETRY=true -v "$PWD/$archive:/release.tar.gz:ro" "$scanner" image \
    --cache-dir /tmp/cache --no-progress --scanners secret --offline-scan --skip-db-update \
    --format json --exit-code 1 --input /release.tar.gz >/dev/null
  echo "PASS offline credential check of $archive"
done
