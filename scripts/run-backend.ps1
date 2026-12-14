# Start the TravelHub Django API on port 5050.
# Run standalone or from Windows Task Scheduler (ONLOGON) so the API stays up.

$ErrorActionPreference = 'Continue'
$Root = Split-Path -Parent $PSScriptRoot

# Point OAuth callbacks back at the deployed frontend and allow the Netlify origin.
$env:NEXT_PUBLIC_FRONTEND_URL = 'https://tobz-travelhub.netlify.app'
$env:CORS_ALLOWED_ORIGINS = 'https://tobz-travelhub.netlify.app,http://localhost:3002,http://localhost:3001,http://localhost:3000'
$env:CSRF_TRUSTED_ORIGINS = 'https://tobz-travelhub.netlify.app,http://localhost:3002,http://localhost:3001,http://localhost:5050'
$env:DJANGO_ALLOWED_HOSTS = '*'

$Log = Join-Path $Root 'backend\api_v1.out.log'
$Err = Join-Path $Root 'backend\api_v1.err.log'

Set-Location (Join-Path $Root 'backend')
& ".\venv\Scripts\python.exe" manage.py runserver 0.0.0.0:5050 --noreload *>> $Log 2>> $Err
