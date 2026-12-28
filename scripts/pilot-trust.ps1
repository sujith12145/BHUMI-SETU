# PowerShell for the private Ubuntu WSL pilot. The default operation only checks.
# Install/Remove require the fingerprint verified independently by the operator.
param(
    [ValidateSet('Check','Prompt','Install','Remove')][string]$Action = 'Check',
    [ValidatePattern('^[0-9a-fA-F]{64}$')][string]$Fingerprint
)
$ErrorActionPreference='Stop'
if ($env:OS -ne 'Windows_NT' -or $env:NODE_DEBUG -or $env:NODE_OPTIONS -or $env:NODE_TLS_REJECT_UNAUTHORIZED -eq '0') {
    throw 'Use a clean private Windows shell without Node overrides.'
}
function Get-PilotFingerprint($Certificate) {
    $hash=[Security.Cryptography.SHA256]::Create()
    try { return [BitConverter]::ToString($hash.ComputeHash($Certificate.RawData)).Replace('-','') }
    finally { $hash.Dispose() }
}
function Confirm-LocalServerOnly($Certificate) {
    $purpose=@($Certificate.Extensions | Where-Object {$_.Oid.Value -eq '2.5.29.37'})
    $limits=@($Certificate.Extensions | Where-Object {$_.Oid.Value -eq '2.5.29.19'})
    $san=@($Certificate.Extensions | Where-Object {$_.Oid.Value -eq '2.5.29.17'})
    if ($Certificate.HasPrivateKey -or $Certificate.Subject -ne 'CN=localhost' -or $Certificate.Issuer -ne 'CN=localhost' -or
        $limits.Count -ne 1 -or !$limits[0].Critical -or $limits[0].CertificateAuthority -or
        $purpose.Count -ne 1 -or $purpose[0].EnhancedKeyUsages.Count -ne 1 -or
        $purpose[0].EnhancedKeyUsages[0].Value -ne '1.3.6.1.5.5.7.3.1' -or
        $san.Count -ne 1 -or [BitConverter]::ToString($san[0].RawData) -ne '30-11-82-09-6C-6F-63-61-6C-68-6F-73-74-87-04-7F-00-00-01') {
        throw 'Only the dedicated localhost and 127.0.0.1 server certificate is supported.'
    }
}
if ($Action -in 'Install','Remove' -and !$Fingerprint) {throw 'Supply the exact SHA-256 fingerprint without colons.'}
$store=[Security.Cryptography.X509Certificates.X509Store]::new('Root','CurrentUser')
if ($Action -in 'Check','Prompt') { $store.Open('ReadOnly') } else { $store.Open('ReadWrite') }
try {
    if ($Action -eq 'Remove') {
        $match=@($store.Certificates | Where-Object {(Get-PilotFingerprint $_) -eq $Fingerprint})
        if ($match.Count -ne 1) {throw 'Expected exactly one matching certificate in this user account.'}
        Confirm-LocalServerOnly $match[0]
        $store.Remove($match[0])
        Write-Output 'Removed the selected localhost certificate from the current user store.'
        return
    }
    Push-Location (Join-Path $PSScriptRoot '..')
    try {
        # localClient checks the self-signature, hostname, lifetime, exact peer
        # identity and normal TLS validation before we consider adding trust.
        $public=@'
import {execFileSync} from 'node:child_process'
import {X509Certificate} from 'node:crypto'
import {localClient} from './backend/setup-docker.mjs'
try {
  const pem=execFileSync('wsl.exe',['-d','Ubuntu','--exec','cat','/var/lib/bhumisetu-rehearsal/localhost.crt'],{encoding:'utf8',stdio:'pipe',timeout:10000})
  const res=await localClient(pem)('session')
  if(res.status!==200||res.data.user!==null||res.data.localPairing!==false)throw Error()
  console.log(new X509Certificate(pem).raw.toString('base64'))
} catch { process.exitCode=1 }
'@ | node --no-warnings --input-type=module
        if ($LASTEXITCODE -ne 0 -or !$public) {throw 'Start and verify the Docker pilot before checking trust.'}
    } finally { Pop-Location }
    $cert=[Security.Cryptography.X509Certificates.X509Certificate2]::new([Convert]::FromBase64String($public))
    Confirm-LocalServerOnly $cert
    $sha=Get-PilotFingerprint $cert
    Write-Output "Verified Docker localhost SHA-256 $sha"
    Write-Output ("Expires UTC " + $cert.NotAfter.ToUniversalTime().ToString('u'))
    if ($Fingerprint -and $sha -ne $Fingerprint) {throw 'Certificate changed. Verify the new fingerprint separately.'}
    $present=@($store.Certificates | Where-Object {(Get-PilotFingerprint $_) -eq $sha}).Count
    if ($Action -eq 'Prompt' -and !$present) {
        $actual = wsl.exe -d Ubuntu --exec openssl x509 -in /var/lib/bhumisetu-rehearsal/localhost.crt -noout -fingerprint -sha256
        if ($LASTEXITCODE -ne 0 -or ($actual -replace '^.*=','' -replace ':','').Trim() -ne $sha) {
            throw 'The local WSL certificate and server fingerprint do not match.'
        }
        Add-Type -AssemblyName PresentationFramework
        $question=@"
Trust this local Docker certificate for your Windows account?

Site    https://localhost:8443
Names   localhost and 127.0.0.1
Expires $($cert.NotAfter.ToUniversalTime().ToString('u'))
Verified SHA-256
$sha

Yes adds this single server certificate to your Windows Current User Trusted Root store. Trust applies to this certificate on other local ports too. Windows may ask you to confirm the installation.

Choose No to leave Windows trust unchanged.
"@
        $choice=[Windows.MessageBox]::Show($question,'BhumiSetu | Local HTTPS trust','YesNo','Question','No')
        if ($choice -ne 'Yes') { Write-Output 'Windows trust unchanged.'; return }
        $store.Close()
        & $PSCommandPath -Action Install -Fingerprint $sha
        return
    }
    if ($Action -eq 'Install' -and !$present) {
        $store.Add($cert)
        if (!@($store.Certificates | Where-Object {(Get-PilotFingerprint $_) -eq $sha}).Count) {throw 'Installation was not confirmed.'}
        Write-Output 'Installed only this server certificate for the current Windows account.'
        if ((Invoke-WebRequest -UseBasicParsing -Uri 'https://localhost:8443/readyz' -MaximumRedirection 0 -TimeoutSec 12).StatusCode -ne 200) {
            throw 'Check Windows trust and the Docker service before signing in.'
        }
        Write-Output 'Windows verified the local HTTPS listener.'
    } elseif ($present) { Write-Output 'The exact certificate is already present for this user.' }
    else { Write-Output 'No local Windows trust was added.' }
} finally { $store.Close() }
