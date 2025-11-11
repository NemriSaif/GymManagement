# Network Diagnostics Script
# Run this in PowerShell to diagnose network connectivity issues

Write-Host "🔍 Network Diagnostics for Gym Management App" -ForegroundColor Cyan
Write-Host "=" * 60 -ForegroundColor Gray
Write-Host ""

# 1. Check IP Address
Write-Host "1️⃣  Your PC's IP Address:" -ForegroundColor Yellow
$ipAddress = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object {$_.InterfaceAlias -like "*Wi-Fi*" -or $_.InterfaceAlias -like "*Ethernet*"} | Select-Object -First 1).IPAddress
if ($ipAddress) {
    Write-Host "   ✅ IP: $ipAddress" -ForegroundColor Green
    Write-Host "   📱 Mobile app should use: http://${ipAddress}:3001/api" -ForegroundColor White
} else {
    Write-Host "   ❌ Could not detect IP address" -ForegroundColor Red
}
Write-Host ""

# 2. Check if Backend Port is Listening
Write-Host "2️⃣  Backend Server Status (Port 3001):" -ForegroundColor Yellow
$port3001 = netstat -ano | Select-String "3001" | Select-String "LISTENING"
if ($port3001) {
    Write-Host "   ✅ Backend is listening on port 3001" -ForegroundColor Green
    Write-Host "   $port3001" -ForegroundColor Gray
} else {
    Write-Host "   ❌ Backend is NOT listening on port 3001" -ForegroundColor Red
    Write-Host "   Please start the backend server first!" -ForegroundColor Yellow
}
Write-Host ""

# 3. Test Localhost Connection
Write-Host "3️⃣  Testing Backend via Localhost:" -ForegroundColor Yellow
try {
    $localhostTest = Invoke-WebRequest -Uri "http://localhost:3001/api" -TimeoutSec 5 -ErrorAction Stop
    Write-Host "   ✅ Localhost connection works!" -ForegroundColor Green
    Write-Host "   Status: $($localhostTest.StatusCode)" -ForegroundColor Gray
} catch {
    Write-Host "   ❌ Localhost connection failed: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# 4. Test IP Address Connection
Write-Host "4️⃣  Testing Backend via IP Address:" -ForegroundColor Yellow
if ($ipAddress) {
    try {
        $ipTest = Invoke-WebRequest -Uri "http://${ipAddress}:3001/api" -TimeoutSec 5 -ErrorAction Stop
        Write-Host "   ✅ IP address connection works!" -ForegroundColor Green
        Write-Host "   Status: $($ipTest.StatusCode)" -ForegroundColor Gray
        Write-Host "   🎉 Your mobile app should be able to connect!" -ForegroundColor Green
    } catch {
        Write-Host "   ❌ IP address connection failed: $($_.Exception.Message)" -ForegroundColor Red
        Write-Host "   🔥 This is likely a FIREWALL issue!" -ForegroundColor Yellow
    }
} else {
    Write-Host "   ⚠️  Skipped (no IP address detected)" -ForegroundColor Yellow
}
Write-Host ""

# 5. Check Windows Firewall Rules
Write-Host "5️⃣  Windows Firewall Rules for Port 3001:" -ForegroundColor Yellow
$firewallRules = Get-NetFirewallRule | Where-Object {
    $_.DisplayName -like "*3001*" -or $_.DisplayName -like "*Node*"
} | Select-Object DisplayName, Enabled, Direction, Action
if ($firewallRules) {
    Write-Host "   Found firewall rules:" -ForegroundColor Green
    $firewallRules | Format-Table -AutoSize
} else {
    Write-Host "   ⚠️  No firewall rules found for port 3001" -ForegroundColor Yellow
    Write-Host "   You may need to add a firewall rule!" -ForegroundColor Yellow
}
Write-Host ""

# 6. Quick Fix Suggestion
Write-Host "🔧 Quick Fix:" -ForegroundColor Cyan
Write-Host "=" * 60 -ForegroundColor Gray
Write-Host ""

if ($port3001 -and $ipAddress) {
    try {
        $ipTest = Invoke-WebRequest -Uri "http://${ipAddress}:3001/api" -TimeoutSec 5 -ErrorAction Stop
        Write-Host "✅ Everything looks good! Your app should work." -ForegroundColor Green
        Write-Host ""
        Write-Host "📱 On your phone's browser, test this URL:" -ForegroundColor Cyan
        Write-Host "   http://${ipAddress}:3001/api" -ForegroundColor White
        Write-Host ""
    } catch {
        Write-Host "❌ Backend is running but blocked by firewall!" -ForegroundColor Red
        Write-Host ""
        Write-Host "🔥 FIX: Run this command as Administrator:" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "   New-NetFirewallRule -DisplayName 'Backend Port 3001' -Direction Inbound -LocalPort 3001 -Protocol TCP -Action Allow" -ForegroundColor White
        Write-Host ""
        Write-Host "Or manually:" -ForegroundColor Yellow
        Write-Host "   1. Open Windows Defender Firewall" -ForegroundColor White
        Write-Host "   2. Advanced Settings → Inbound Rules → New Rule" -ForegroundColor White
        Write-Host "   3. Port → TCP → 3001 → Allow" -ForegroundColor White
        Write-Host ""
    }
} else {
    if (!$port3001) {
        Write-Host "⚠️  Backend server is not running!" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "Start it with:" -ForegroundColor White
        Write-Host "   cd C:\Users\itsme\Desktop\Stage\Backend" -ForegroundColor Gray
        Write-Host "   npm start" -ForegroundColor Gray
    }
    if (!$ipAddress) {
        Write-Host "⚠️  Could not detect network IP address!" -ForegroundColor Yellow
        Write-Host "Make sure you're connected to WiFi" -ForegroundColor White
    }
}

Write-Host ""
Write-Host "=" * 60 -ForegroundColor Gray
Write-Host "📚 For more help, see: NETWORK_TROUBLESHOOTING.md" -ForegroundColor Cyan
Write-Host ""
