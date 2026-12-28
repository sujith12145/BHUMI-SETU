#!/usr/bin/env bash
# Export the exact local image whose runtime packages were checked. No volumes,
# service environment, operator secrets or Docker socket enter the archive.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
export DOCKER_HOST=unix:///var/run/docker.sock
unset DOCKER_CONTEXT
image=bhumisetu-register:rehearsal
# Each build carries its own provenance attestation. Compare executable
# configuration and every unpacked layer, independent of the attestation.
fingerprint(){ docker image inspect --format '{{json .Config}} {{json .RootFS}}' "$1"; }
test "$(fingerprint bhumisetu-register:verification)" = "$(fingerprint "$image")"
layers=$(docker image inspect --format '{{json .RootFS.Layers}}' "$image")
config=$(docker run --rm -i --network none --cap-drop ALL --read-only "$image" node -e '
const r=JSON.parse(require("node:fs").readFileSync(0,"utf8"))
if(JSON.stringify(r.Metadata.DiffIDs)!==process.argv[1] || !r.Results?.some(v=>v.Class==="os-pkgs") ||
  !r.Results.some(v=>v.Class==="lang-pkgs") ||
  r.Results.some(x=>x.Vulnerabilities?.some(v=>["HIGH","CRITICAL"].includes(v.Severity))))process.exit(1)
console.log(r.Metadata.ImageID)
' "$layers" < output/release/review/image-audit.json)
[[ "$config" =~ ^sha256:[0-9a-f]{64}$ ]]
grep -Fxq "{\"image\":\"$config\",\"findings\":0}" output/release/review/secret-check.json
out=output/release/${config:7:12}
mkdir -p "$out"
release=bhumisetu-register:release-${config:7:12}
archive="bhumisetu-${config:7:12}.tar.gz"
docker image tag "$image" "$release"
docker image save "$release" | gzip -1 > "$out/$archive"
gzip -t "$out/$archive"
tar -tzf "$out/$archive" | grep -Fx "blobs/sha256/${config:7}"
cp compose.yaml compose.artifact.yaml compose.live.yaml .env.example scripts/check-{deployment,acceptance}.mjs "$out/"
cp output/release/review/{image-audit.json,bhumisetu.cdx.json,secret-check.json} output/scale-test.json "$out/"
cp output/pdf/BHUMI-SETU-Proposal.pdf output/BHUMI-SETU-Proposal.docx "$out/"
cp SECURITY.md "$out/"
cp docs/{CONTAINER,RECOVERY,EXCHANGE,STAFF-REGISTER,RELEASE,SCALE-TEST,ACCESSIBILITY,COMPLIANCE,PRODUCTION-ACCEPTANCE,SCREENING}.md "$out/"
# Rebase measurement and inventory links for the flat offline bundle.
sed -E -i -e 's|\(\.\./output/release/review/|(|g' -e 's|\(\.\./output/(pdf/)?|(|g' \
  -e 's|\(\.\./SECURITY.md\)|(SECURITY.md)|g' -e 's|\(docs/|(|g' \
  -e 's|\[([^]]+\.cmd)\]\(\.\./[^)]+\)|`\1` (Windows source checkout)|g' \
  -e 's|node scripts/check-acceptance\.mjs|node check-acceptance.mjs|g' \
  -E -e 's|\[([^]]+)\]\(\.\./scripts/([^)]+)\)|\1 (`scripts/\2` in source)|g' "$out"/*.md
cd "$out"
printf 'BHUMI_RELEASE_IMAGE=%s\n' "$release" > release.env
docker image inspect --format 'Image {{.Id}} on {{.Os}}/{{.Architecture}}' "$release" > image.txt
echo "Runtime configuration $config" >>image.txt
sha256sum "$archive" compose.yaml compose.artifact.yaml compose.live.yaml check-{deployment,acceptance}.mjs .env.example release.env image.txt *.md bhumisetu.cdx.json image-audit.json secret-check.json scale-test.json BHUMI-SETU-Proposal.{pdf,docx} > SHA256SUMS
sha256sum --check SHA256SUMS
echo "$release"
