#!/usr/bin/env bash
# Inspect a local artifact. The scanner never receives the Docker socket, host
# credentials or register volume. Only advisory download gets network access.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
export DOCKER_HOST=unix:///var/run/docker.sock
unset DOCKER_CONTEXT
image=bhumisetu-register:rehearsal
scanner=aquasec/trivy@sha256:6c905f47039ccead7e05e9c452b9a880e02d5a410d7eb6b70fa71fd9f7f54a36
mkdir -p output/release/review
cache=/var/cache/bhumisetu-advisories
if [[ ! -d "$cache" ]]; then mkdir -m 0700 "$cache"; chown 1000:1000 "$cache"; fi
[[ ! -L "$cache" && $(stat -c '%u:%a' "$cache") == 1000:700 ]]
args=(--rm --user 1000:1000 --read-only --security-opt no-new-privileges --cap-drop ALL --tmpfs /tmp:rw,noexec,nosuid,nodev,mode=1777 -e TRIVY_DISABLE_TELEMETRY=true -v "$cache:/cache")
docker run "${args[@]}" "$scanner" image --cache-dir /cache --no-progress --download-db-only
source=$(mktemp /tmp/bhumi-image.XXXXXXXXXX)
trap 'unlink "$source"' EXIT
docker save "$image" -o "$source"
chown 1000:1000 "$source"
chmod 0400 "$source"
offline(){
  docker run "${args[@]}" --network none -v "$source:/app.tar:ro" "$scanner" image --cache-dir /cache --no-progress --offline-scan --skip-db-update --input /app.tar "$@"
}
offline --format cyclonedx > output/release/review/bhumisetu.cdx.json
# Discard all finding text, file contents and snippets before writing any
# artifact. An incomplete or failing scan must not approve the image.
offline --scanners secret --format json | docker run --rm -i --network none --cap-drop ALL --read-only "$image" node --input-type=commonjs -e '
const scan=JSON.parse(require("node:fs").readFileSync(0,"utf8"))
if(!scan.Metadata?.ImageID || !scan.Metadata?.DiffIDs?.length) throw new Error("Missing image identity")
const findings=(scan.Results||[]).reduce((sum,result)=>sum+(result.Secrets?.length||0),0)
console.log(JSON.stringify({image:scan.Metadata.ImageID,findings}))
if(findings){ console.error("Release blocked by credential findings. Review privately.");process.exitCode=1 }
else console.error("PASS offline image secret check")' > output/release/review/secret-check.json
offline --scanners vuln --format json > output/release/review/image-audit.json
docker run --rm -i --network none --cap-drop ALL --read-only "$image" node --input-type=commonjs -e '
const results=JSON.parse(require("node:fs").readFileSync(0,"utf8")).Results||[]
if(!results.length) throw new Error("Empty inventory")
let open=0
for(const result of results){
  const issues=result.Vulnerabilities||[]
  const urgent=issues.filter(v=>["CRITICAL","HIGH"].includes(v.Severity))
  console.log(result.Target, issues.length, "advisories,",urgent.length,"high or critical")
  for (const v of urgent)console.log(v.PkgName,v.Severity,v.VulnerabilityID,v.InstalledVersion,v.FixedVersion||"no listed fix")
  open+=urgent.length
}
if(open) process.exitCode=1' < output/release/review/image-audit.json
