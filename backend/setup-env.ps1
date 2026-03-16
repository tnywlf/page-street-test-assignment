# PowerShell script to create .env file from example
if (-not (Test-Path ".env")) {
    Copy-Item "env.example" ".env"
    Write-Host "✅ Created .env file from env.example" -ForegroundColor Green
} else {
    Write-Host "⚠️  .env file already exists. Skipping..." -ForegroundColor Yellow
}
