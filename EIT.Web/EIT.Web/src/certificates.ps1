Write-Host "Creating https certificate"

if (-not ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")) {
    Write-Error "Please run this script as Administrator."
    exit 1
}

$certificate = New-SelfSignedCertificate -certstorelocation cert:\localmachine\my -dnsname localhost
if (-not $certificate) {
    Write-Error "Failed to create certificate."
    exit 1
}

$password = "ASDFGDS"
$securePassword = ConvertTo-SecureString -String $password -Force -AsPlainText

$pfxPath = "./localhost.pfx"
$outPath = "./server.pem"

Export-PfxCertificate -Cert $certificate -FilePath $pfxPath -Password $securePassword | Out-Null
Import-PfxCertificate -Password $securePassword -FilePath $pfxPath -CertStoreLocation Cert:\LocalMachine\Root | Out-Null

$keyPath = "./localhost-key.pem"
$certPath = "./localhost.pem"

if (-not (Get-Command openssl -ErrorAction SilentlyContinue)) {
    Write-Error "OpenSSL is not installed or not in PATH. Please install OpenSSL."
    exit 1
}

openssl pkcs12 -in $pfxPath -nocerts -out $keyPath -nodes -passin pass:$password
openssl pkcs12 -in $pfxPath -nokeys -out $certPath -nodes -passin pass:$password

if (-not (Test-Path $keyPath) -or -not (Test-Path $certPath)) {
    Write-Error "Failed to create key and certificate files."
    exit 1
}

$key = Get-Content $keyPath
$cert = Get-Content $certPath
$key + $cert | Out-File $outPath -Encoding ASCII

Write-Host "Https certificate written to $outPath"
