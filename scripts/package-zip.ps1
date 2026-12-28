# PowerShell 7. Verify the exact offline deliverable against the release
# manifest, including the hidden environment template. Preserve older builds.
param([Parameter(Mandatory)][ValidatePattern('^[a-f0-9]{12}$')][string]$ReleaseId)
$ErrorActionPreference = 'Stop'
$outputRoot = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '../output')).Path
$directory = (Resolve-Path -LiteralPath (Join-Path $outputRoot "release/$ReleaseId")).Path
$destination = Join-Path $outputRoot "BhumiSetu-Docker-linux-amd64-$ReleaseId.zip"
$manifestPath = Join-Path $directory 'SHA256SUMS'
$manifest = @{}
foreach ($line in (Get-Content -LiteralPath $manifestPath)) {
    if ($line -cnotmatch '^([0-9a-f]{64})  ([.a-zA-Z0-9_-]+)$') { throw 'Invalid checksum entry' }
    $manifest.Add($Matches[2],$Matches[1])
}
$manifest.Add('SHA256SUMS',(Get-FileHash -LiteralPath $manifestPath -Algorithm SHA256).Hash)
$members = Get-ChildItem -LiteralPath $directory -Force
if ($manifest.Count -ne $members.Count -or ($members | Where-Object {
    -not $manifest.ContainsKey($_.Name) -or $_.PSIsContainer -or $_.LinkType
})) { throw 'Unexpected files in release folder' }
foreach ($name in @("bhumisetu-$ReleaseId.tar.gz",'compose.live.yaml','compose.artifact.yaml','image-audit.json','release.env','.env.example')) {
    if (-not $manifest.ContainsKey($name)) { throw "Missing release component $name" }
}
if ($manifest.ContainsKey('PRODUCTION-ACCEPTANCE.md') -and
    (!$manifest.ContainsKey('check-deployment.mjs') -or !$manifest.ContainsKey('check-acceptance.mjs'))) {
    throw 'Missing review tools'
}
if (-not (Test-Path -LiteralPath $destination)) {
    [System.IO.Compression.ZipFile]::CreateFromDirectory($directory,$destination,[System.IO.Compression.CompressionLevel]::NoCompression,$false)
}
$archive = [System.IO.Compression.ZipFile]::OpenRead($destination)
try {
    if ($archive.Entries.Count -ne $manifest.Count) { throw 'Unexpected ZIP member count' }
    foreach ($item in $archive.Entries) {
        $stream = $item.Open()
        try {
            $actual = [Convert]::ToHexString([System.Security.Cryptography.SHA256]::HashData($stream))
            if ($actual -ne $manifest[$item.FullName]) { throw "ZIP hash mismatch for $($item.FullName)" }
            $manifest.Remove($item.FullName)
        } finally { $stream.Dispose() }
    }
    if ($manifest.Count -ne 0) { throw 'Incomplete ZIP' }
    Write-Output "Verified all $($archive.Entries.Count) ZIP members"
} finally { $archive.Dispose() }
Get-FileHash -LiteralPath $destination -Algorithm SHA256 | Format-List
