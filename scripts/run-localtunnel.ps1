# Start a stable localtunnel (fallback) with a fixed subdomain so the URL
# (https://travelhub-ktobz.loca.lt) survives restarts.

$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

$Out = Join-Path $Root '.lt.out.log'
$Err = Join-Path $Root '.lt.err.log'

& npx --yes localtunnel --port 5050 --subdomain travelhub-ktobz *>> $Out 2>> $Err
