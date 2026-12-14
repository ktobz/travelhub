# Start a Cloudflare quick tunnel to the local API (reliable primary tunnel).
# The trycloudflare.com URL is printed to cloudflared's log; read the latest
# "https://*.trycloudflare.com" line from .cf.err.log when it restarts.

$Root = Split-Path -Parent $PSScriptRoot
$Exe = Join-Path $Root 'scripts\cloudflared.exe'
if (-not (Test-Path $Exe)) {
    Write-Host "Downloading cloudflared..."
    Invoke-WebRequest -Uri "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe" -OutFile $Exe
}

$Out = Join-Path $Root '.cf.out.log'
$Err = Join-Path $Root '.cf.err.log'

& $Exe tunnel --url http://localhost:5050 --no-autoupdate *>> $Out 2>> $Err
