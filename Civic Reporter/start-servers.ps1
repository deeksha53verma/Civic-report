# Start Civic Reporter Servers
Write-Host "Starting Civic Reporter servers..." -ForegroundColor Green

# Set environment variables
$env:DATABASE_URL="postgresql://postgres:ayush8811@localhost:5432/civic?schema=public"
$env:JWT_SECRET="dev-secret-change-me"

# Start API server
Write-Host "Starting API server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'C:\Users\ayush\Desktop\SIH\Civic Reporter'; `$env:DATABASE_URL='postgresql://postgres:ayush8811@localhost:5432/civic?schema=public'; npm run dev:api"

# Wait a moment
Start-Sleep -Seconds 3

# Start Admin server
Write-Host "Starting Admin server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'C:\Users\ayush\Desktop\SIH\Civic Reporter'; npm run dev:admin"

Write-Host "Servers started!" -ForegroundColor Green
Write-Host "API: http://localhost:4000" -ForegroundColor Cyan
Write-Host "Admin: http://localhost:3000" -ForegroundColor Cyan
Write-Host "Demo Accounts:" -ForegroundColor Magenta
Write-Host "  Admin: demo@admin.com / demo123" -ForegroundColor Magenta
Write-Host "  Citizen: demo@citizen.com / demo123" -ForegroundColor Magenta
