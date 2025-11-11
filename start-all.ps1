# Start Backend and Mobile App
# Run this from PowerShell in the Stage directory

Write-Host "🚀 Starting Gym Management System..." -ForegroundColor Green
Write-Host ""
Write-Host "📍 Network Configuration:" -ForegroundColor Cyan
Write-Host "   Backend API: http://192.168.1.184:3001/api" -ForegroundColor White
Write-Host "   Mobile App:  http://192.168.1.184:8081" -ForegroundColor White
Write-Host ""

# Check if we're in the right directory
if (!(Test-Path ".\Backend") -or !(Test-Path ".\MobileApp")) {
    Write-Host "❌ Error: Please run this script from the Stage directory" -ForegroundColor Red
    exit 1
}

# Start Backend in a new window
Write-Host "🔧 Starting Backend Server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\Backend'; Write-Host '🔧 Backend Server' -ForegroundColor Green; npm start"

# Wait a moment for backend to start
Start-Sleep -Seconds 3

# Start Mobile App in a new window
Write-Host "📱 Starting Mobile App..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\MobileApp'; Write-Host '📱 Mobile App' -ForegroundColor Blue; npm start"

Write-Host ""
Write-Host "✅ Both servers are starting!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Next Steps:" -ForegroundColor Cyan
Write-Host "   1. Wait for both servers to start (check the new windows)" -ForegroundColor White
Write-Host "   2. Make sure your phone is on the same WiFi network" -ForegroundColor White
Write-Host "   3. Open Expo Go app on your phone" -ForegroundColor White
Write-Host "   4. Scan the QR code that appears in the Mobile App window" -ForegroundColor White
Write-Host ""
Write-Host "🔍 To verify backend is running, visit:" -ForegroundColor Cyan
Write-Host "   http://192.168.1.184:3001/api" -ForegroundColor White
Write-Host ""
