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
function Confirm-LocalCertificate($Certificate, $Issuer = $null) {
    $purpose=@($Certificate.Extensions | Where-Object {$_.Oid.Value -eq '2.5.29.37'})
    $limits=@($Certificate.Extensions | Where-Object {$_.Oid.Value -eq '2.5.29.19'})
    $san=@($Certificate.Extensions | Where-Object {$_.Oid.Value -eq '2.5.29.17'})
    if ($Certificate.Subject -cmatch '^CN=BhumiSetu Pilot Root ([0-9a-f]{16})$') {
        $id=$Matches[1]
        if ($Certificate.HasPrivateKey -or $Certificate.Issuer -cne $Certificate.Subject -or
            $limits.Count -ne 1 -or !$limits[0].Critical -or
            [BitConverter]::ToString($limits[0].RawData) -ne '30-06-01-01-FF-02-01-01' -or
            $purpose.Count -ne 1 -or [BitConverter]::ToString($purpose[0].RawData) -ne '30-0A-06-08-2B-06-01-05-05-07-03-01') {
            throw 'Unexpected pilot trust anchor.'
        }
        if ($Action -ne 'Remove') {
            $scope=@($Issuer.Extensions | Where-Object {$_.Oid.Value -eq '2.5.29.30'})
            $path=@($Issuer.Extensions | Where-Object {$_.Oid.Value -eq '2.5.29.19'})
            # Permit only localhost and IPv4 loopback. Exclude subdomains and all IPv6 addresses.
            $expected='30-4F-A0-19-30-0B-82-09-6C-6F-63-61-6C-68-6F-73-74-30-0A-87-08-7F-00-00-01-FF-FF-FF-FF-A1-32-30-0C-82-0A-2E-6C-6F-63-61-6C-68-6F-73-74-30-22-87-20'+('-00'*32)
            if ($Issuer.Subject -cne "CN=BhumiSetu Pilot Issuer $id" -or $Issuer.Issuer -cne $Certificate.Subject -or
                $scope.Count -ne 1 -or !$scope[0].Critical -or [BitConverter]::ToString($scope[0].RawData) -ne $expected -or
                $path.Count -ne 1 -or !$path[0].Critical -or [BitConverter]::ToString($path[0].RawData) -ne '30-06-01-01-FF-02-01-00') {
                throw 'The signing certificate must be restricted to the pilot names and cannot issue other CAs.'
            }
        }
        return
    }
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
        Confirm-LocalCertificate $match[0]
        $store.Remove($match[0])
        Write-Output 'Removed the selected pilot certificate from the current user store.'
        return
    }
    Push-Location (Join-Path $PSScriptRoot '..')
    try {
        # localClient checks the chain, hostname, lifetime, exact peer
        # identity and normal TLS validation before we consider adding trust.
        $public=@'
import {X509Certificate} from 'node:crypto'
import {localClient,readPilotCertificates} from './backend/setup-docker.mjs'
try {
  const {pem,rootPem}=readPilotCertificates()
  const res=await localClient(pem,rootPem)('session')
  if(res.status!==200||res.data.user!==null||res.data.localPairing!==false)throw Error()
  const raw=value=>new X509Certificate(value).raw.toString('base64')
  const issuer=rootPem?raw(pem.slice(pem.lastIndexOf('-----BEGIN CERTIFICATE-----'))):null
  console.log(JSON.stringify({anchor:raw(rootPem||pem),issuer}))
} catch { process.exitCode=1 }
'@ | node --no-warnings --input-type=module
        if ($LASTEXITCODE -ne 0 -or !$public) {throw 'Start and verify the Docker pilot before checking trust.'}
    } finally { Pop-Location }
    $info=$public | ConvertFrom-Json
    $cert=[Security.Cryptography.X509Certificates.X509Certificate2]::new([Convert]::FromBase64String($info.anchor))
    $issuer=$null
    $path='/var/lib/bhumisetu-rehearsal/localhost.crt'
    $effect='Windows will trust only this server certificate for your account.'
    if ($info.issuer) {
        $issuer=[Security.Cryptography.X509Certificates.X509Certificate2]::new([Convert]::FromBase64String($info.issuer))
        $path='/var/lib/bhumisetu-rehearsal/tls/live/root.crt'
        $effect='Windows will trust a private root for your account. The pilot issuer is limited to localhost and 127.0.0.1. Renewed server certificates will be trusted automatically.'
    }
    Confirm-LocalCertificate $cert $issuer
    $sha=Get-PilotFingerprint $cert
    Write-Output "Verified $($cert.Subject) SHA-256 $sha"
    Write-Output ("Expires UTC " + $cert.NotAfter.ToUniversalTime().ToString('u'))
    if ($Fingerprint -and $sha -ne $Fingerprint) {throw 'Certificate changed. Verify the new fingerprint separately.'}
    $present=@($store.Certificates | Where-Object {(Get-PilotFingerprint $_) -eq $sha}).Count
    if ($Action -in 'Install','Prompt' -and !$present) {
        $actual = wsl.exe -d Ubuntu --exec openssl x509 -in $path -noout -fingerprint -sha256
        if ($LASTEXITCODE -ne 0 -or ($actual -replace '^.*=','' -replace ':','').Trim() -ne $sha) {
            throw 'The local WSL certificate and server fingerprint do not match.'
        }
    }
    if ($Action -eq 'Prompt' -and !$present) {
        Add-Type -AssemblyName PresentationFramework
        $question=@"
Trust this local Docker certificate for your Windows account?

Site    https://localhost:8443
Names   localhost and 127.0.0.1
Expires $($cert.NotAfter.ToUniversalTime().ToString('u'))
Verified SHA-256
$sha

$effect
Trust applies on all local ports. Windows may ask you to confirm the installation.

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
        Write-Output 'Installed the verified pilot certificate for the current Windows account.'
    }
    if ($present -or $Action -eq 'Install') {
        if ((Invoke-WebRequest -UseBasicParsing -Uri 'https://localhost:8443/readyz' -MaximumRedirection 0 -TimeoutSec 12).StatusCode -ne 200) {
            throw 'Check Windows trust and the Docker service before signing in.'
        }
        Write-Output 'Windows verified the local HTTPS listener.'
    }
    else { Write-Output 'No local Windows trust was added.' }
} finally { $store.Close() }
