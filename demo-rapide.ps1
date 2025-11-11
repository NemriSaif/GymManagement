# Script de Démonstration RAPIDE - Analyse Statique ESLint
# Pour enregistrement vidéo de 5-10 minutes

$baseDir = "c:\Users\itsme\Desktop\Stage"

Write-Host "`n╔════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║  ANALYSE STATIQUE - GYMMANAGEMENT         ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════╝`n" -ForegroundColor Cyan

# 1. BACKEND
Write-Host "📦 1. BACKEND (Node.js)" -ForegroundColor Yellow
cd "$baseDir\Backend"
npx eslint "**/*.js" --format stylish 2>&1 | Select-Object -First 40
npx eslint "**/*.js" 2>&1 | Select-String -Pattern "problem"
Write-Host ""

# 2. MOBILEAPP
Write-Host "📱 2. MOBILEAPP (React Native/TypeScript)" -ForegroundColor Yellow
cd "$baseDir\MobileApp"
npx eslint "app/**/*.{js,jsx,ts,tsx}" --format stylish 2>&1 | Select-Object -First 40
npx eslint "app/**/*.{js,jsx,ts,tsx}" 2>&1 | Select-String -Pattern "problem"
Write-Host ""

# 3. BACKOFFICE
Write-Host "💼 3. BACKOFFICE (React)" -ForegroundColor Yellow
cd "$baseDir\Backoffice"
npx eslint "src/**/*.{js,jsx,ts,tsx}" --format stylish 2>&1 | Select-Object -First 40
npx eslint "src/**/*.{js,jsx,ts,tsx}" 2>&1 | Select-String -Pattern "problem"
Write-Host ""

# 4. RAPPORTS HTML
Write-Host "🌐 4. OUVERTURE DES RAPPORTS HTML" -ForegroundColor Yellow
cd $baseDir
Start-Process "eslint-backend-report.html"
Start-Process "eslint-mobile-report.html"
Start-Process "eslint-backoffice-report.html"

# 5. RÉSUMÉ
Write-Host "`n╔═══════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║  RÉSUMÉ GLOBAL                       ║" -ForegroundColor Green
Write-Host "╠═══════════════════════════════════════╣" -ForegroundColor Green
Write-Host "║  Backend    : 594 problèmes          ║" -ForegroundColor White
Write-Host "║  MobileApp  : 1533 problèmes         ║" -ForegroundColor White
Write-Host "║  Backoffice : 1737 problèmes         ║" -ForegroundColor White
Write-Host "╠═══════════════════════════════════════╣" -ForegroundColor Green
Write-Host "║  TOTAL      : 3864 problèmes         ║" -ForegroundColor Yellow
Write-Host "╚═══════════════════════════════════════╝`n" -ForegroundColor Green

Write-Host "✅ Démo terminée !`n" -ForegroundColor Green
