# Script de Démonstration - Analyse Statique avec ESLint
# Projet: GymManagement
# Date: 18 Octobre 2025

Write-Host "`n╔═══════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║     DÉMONSTRATION - ANALYSE STATIQUE AVEC ESLINT        ║" -ForegroundColor Cyan
Write-Host "║              Projet GymManagement                        ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

# Configuration
$baseDir = "c:\Users\itsme\Desktop\Stage"

# Fonction pour afficher une section
function Show-Section {
    param([string]$title)
    Write-Host "`n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow
    Write-Host " $title" -ForegroundColor Yellow
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`n" -ForegroundColor Yellow
    Start-Sleep -Seconds 2
}

# Fonction pour pause interactive
function Wait-ForUser {
    Write-Host "`n[Appuyez sur Entrée pour continuer...]" -ForegroundColor Gray
    Read-Host
}

# ═══════════════════════════════════════════════════════════
# ÉTAPE 1 : VERSIONS ET ENVIRONNEMENT
# ═══════════════════════════════════════════════════════════
Show-Section "ÉTAPE 1 : Vérification de l'Environnement"

Write-Host "Version de Node.js:" -ForegroundColor Green
node --version

Write-Host "`nVersion de npm:" -ForegroundColor Green
npm --version

Write-Host "`nVersion d'ESLint (Backend):" -ForegroundColor Green
cd "$baseDir\Backend"
npx eslint --version

Wait-ForUser

# ═══════════════════════════════════════════════════════════
# ÉTAPE 2 : ANALYSE DU BACKEND
# ═══════════════════════════════════════════════════════════
Show-Section "ÉTAPE 2 : Analyse du Backend (Node.js/JavaScript)"

cd "$baseDir\Backend"

Write-Host "Configuration ESLint du Backend:" -ForegroundColor Green
Write-Host "Fichier: Backend/eslint.config.mjs" -ForegroundColor Cyan
Get-Content eslint.config.mjs | Select-Object -First 30

Wait-ForUser

Write-Host "`n🔍 Exécution de l'analyse ESLint..." -ForegroundColor Green
npx eslint "**/*.js" --format stylish 2>&1 | Select-Object -First 60

Write-Host "`n📊 Statistiques Backend:" -ForegroundColor Green
npx eslint "**/*.js" 2>&1 | Select-String -Pattern "problem"

Wait-ForUser

Write-Host "`n📄 Génération du rapport HTML Backend..." -ForegroundColor Green
npx eslint "**/*.js" --format html --output-file "$baseDir\eslint-backend-report.html"
Write-Host "✅ Rapport généré: eslint-backend-report.html" -ForegroundColor Yellow

Wait-ForUser

# ═══════════════════════════════════════════════════════════
# ÉTAPE 3 : ANALYSE DU MOBILEAPP
# ═══════════════════════════════════════════════════════════
Show-Section "ÉTAPE 3 : Analyse du MobileApp (React Native/TypeScript)"

cd "$baseDir\MobileApp"

Write-Host "Configuration ESLint du MobileApp (avec TypeScript):" -ForegroundColor Green
Write-Host "Fichier: MobileApp/eslint.config.mjs" -ForegroundColor Cyan
Get-Content eslint.config.mjs | Select-Object -First 30

Wait-ForUser

Write-Host "`n🔍 Exécution de l'analyse ESLint + TypeScript..." -ForegroundColor Green
npx eslint "app/**/*.{js,jsx,ts,tsx}" --format stylish 2>&1 | Select-Object -First 60

Write-Host "`n📊 Statistiques MobileApp:" -ForegroundColor Green
npx eslint "app/**/*.{js,jsx,ts,tsx}" 2>&1 | Select-String -Pattern "problem"

Wait-ForUser

Write-Host "`n📄 Génération du rapport HTML MobileApp..." -ForegroundColor Green
npx eslint "app/**/*.{js,jsx,ts,tsx}" --format html --output-file "$baseDir\eslint-mobile-report.html"
Write-Host "✅ Rapport généré: eslint-mobile-report.html" -ForegroundColor Yellow

Wait-ForUser

# ═══════════════════════════════════════════════════════════
# ÉTAPE 4 : ANALYSE DU BACKOFFICE
# ═══════════════════════════════════════════════════════════
Show-Section "ÉTAPE 4 : Analyse du Backoffice (React/JavaScript)"

cd "$baseDir\Backoffice"

Write-Host "Configuration ESLint du Backoffice:" -ForegroundColor Green
Write-Host "Fichier: Backoffice/eslint.config.mjs" -ForegroundColor Cyan
Get-Content eslint.config.mjs | Select-Object -First 30

Wait-ForUser

Write-Host "`n🔍 Exécution de l'analyse ESLint..." -ForegroundColor Green
npx eslint "src/**/*.{js,jsx,ts,tsx}" --format stylish 2>&1 | Select-Object -First 60

Write-Host "`n📊 Statistiques Backoffice:" -ForegroundColor Green
npx eslint "src/**/*.{js,jsx,ts,tsx}" 2>&1 | Select-String -Pattern "problem"

Wait-ForUser

Write-Host "`n📄 Génération du rapport HTML Backoffice..." -ForegroundColor Green
npx eslint "src/**/*.{js,jsx,ts,tsx}" --format html --output-file "$baseDir\eslint-backoffice-report.html"
Write-Host "✅ Rapport généré: eslint-backoffice-report.html" -ForegroundColor Yellow

Wait-ForUser

# ═══════════════════════════════════════════════════════════
# ÉTAPE 5 : CORRECTION AUTOMATIQUE
# ═══════════════════════════════════════════════════════════
Show-Section "ÉTAPE 5 : Démonstration de la Correction Automatique"

cd "$baseDir\Backend"

Write-Host "📋 Problèmes AVANT correction automatique:" -ForegroundColor Green
npx eslint "check-bookings.js" --format stylish

Wait-ForUser

Write-Host "`n🔧 Application des corrections automatiques (--fix)..." -ForegroundColor Green
npx eslint "check-bookings.js" --fix

Write-Host "`n📋 Problèmes APRÈS correction automatique:" -ForegroundColor Green
npx eslint "check-bookings.js" --format stylish

Wait-ForUser

# ═══════════════════════════════════════════════════════════
# ÉTAPE 6 : COMPARAISON DES FORMATS
# ═══════════════════════════════════════════════════════════
Show-Section "ÉTAPE 6 : Différents Formats de Rapports"

cd "$baseDir\Backend"

Write-Host "Format STYLISH (par défaut):" -ForegroundColor Green
npx eslint "server.js" --format stylish 2>&1 | Select-Object -First 20

Wait-ForUser

Write-Host "`nFormat COMPACT:" -ForegroundColor Green
npx eslint "server.js" --format compact 2>&1 | Select-Object -First 20

Wait-ForUser

Write-Host "`nFormat JSON (pour intégration CI/CD):" -ForegroundColor Green
npx eslint "server.js" --format json 2>&1 | Select-Object -First 15

Wait-ForUser

# ═══════════════════════════════════════════════════════════
# ÉTAPE 7 : STATISTIQUES GLOBALES
# ═══════════════════════════════════════════════════════════
Show-Section "ÉTAPE 7 : Statistiques Globales du Projet"

Write-Host "📊 BACKEND:" -ForegroundColor Cyan
cd "$baseDir\Backend"
npx eslint "**/*.js" 2>&1 | Select-String -Pattern "problem"

Write-Host "`n📱 MOBILEAPP:" -ForegroundColor Cyan
cd "$baseDir\MobileApp"
npx eslint "app/**/*.{js,jsx,ts,tsx}" 2>&1 | Select-String -Pattern "problem"

Write-Host "`n💼 BACKOFFICE:" -ForegroundColor Cyan
cd "$baseDir\Backoffice"
npx eslint "src/**/*.{js,jsx,ts,tsx}" 2>&1 | Select-String -Pattern "problem"

Wait-ForUser

# ═══════════════════════════════════════════════════════════
# ÉTAPE 8 : OUVERTURE DES RAPPORTS HTML
# ═══════════════════════════════════════════════════════════
Show-Section "ÉTAPE 8 : Ouverture des Rapports HTML"

cd $baseDir

Write-Host "📊 Rapports HTML générés:" -ForegroundColor Green
Get-ChildItem -Filter "eslint-*.html" | ForEach-Object {
    Write-Host "  ✅ $($_.Name)" -ForegroundColor Yellow
}

Write-Host "`n🌐 Ouverture des rapports dans le navigateur..." -ForegroundColor Green
Start-Sleep -Seconds 2

Start-Process "eslint-backend-report.html"
Start-Sleep -Seconds 1
Start-Process "eslint-mobile-report.html"
Start-Sleep -Seconds 1
Start-Process "eslint-backoffice-report.html"

Wait-ForUser

# ═══════════════════════════════════════════════════════════
# RÉSUMÉ FINAL
# ═══════════════════════════════════════════════════════════
Show-Section "RÉSUMÉ DE L'ANALYSE STATIQUE"

Write-Host "╔═══════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║           ANALYSE STATIQUE - GYMMANAGEMENT              ║" -ForegroundColor Green
Write-Host "╠═══════════════════════════════════════════════════════════╣" -ForegroundColor Green
Write-Host "║  Outil : ESLint v8.57.1 / v9.38.0                        ║" -ForegroundColor White
Write-Host "║  Date : 18 Octobre 2025                                  ║" -ForegroundColor White
Write-Host "╠═══════════════════════════════════════════════════════════╣" -ForegroundColor Green
Write-Host "║  BACKEND       : ~594 problèmes                          ║" -ForegroundColor Yellow
Write-Host "║  MOBILEAPP     : ~1533 problèmes                         ║" -ForegroundColor Yellow
Write-Host "║  BACKOFFICE    : ~1737 problèmes                         ║" -ForegroundColor Yellow
Write-Host "╠═══════════════════════════════════════════════════════════╣" -ForegroundColor Green
Write-Host "║  TOTAL         : ~3864 problèmes détectés                ║" -ForegroundColor Red
Write-Host "║  Auto-fixable  : ~70% (2705 problèmes)                   ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════════════════╝" -ForegroundColor Green

Write-Host "`n✅ Démonstration terminée avec succès !" -ForegroundColor Green
Write-Host "📄 Consultez les rapports HTML pour plus de détails`n" -ForegroundColor Cyan

# Fin du script
Write-Host "Appuyez sur une touche pour fermer..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
