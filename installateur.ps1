# installateur.ps1
Write-Host "========================================" -ForegroundColor Green
Write-Host "  SRT Tozeur - Installateur Automatique" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Vérifier Node.js
Write-Host "[1/6] Vérification de Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js $nodeVersion est installé" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js n'est pas installé" -ForegroundColor Red
    Write-Host ""
    Write-Host "📥 TÉLÉCHARGER NODE.JS:" -ForegroundColor Cyan
    Write-Host "   https://nodejs.org/" -ForegroundColor White
    Write-Host ""
    Read-Host "Appuyez sur Entrée pour quitter"
    exit 1
}

# Vérifier XAMPP
Write-Host "[2/6] Vérification de XAMPP..." -ForegroundColor Yellow
if (Test-Path "C:\xampp\mysql\bin\mysql.exe") {
    Write-Host "✅ XAMPP est installé" -ForegroundColor Green
} else {
    Write-Host "⚠️ XAMPP non trouvé à C:\xampp" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "📥 TÉLÉCHARGER XAMPP:" -ForegroundColor Cyan
    Write-Host "   https://www.apachefriends.org/" -ForegroundColor White
    Write-Host ""
    $continue = Read-Host "Voulez-vous continuer quand même? (o/n)"
    if ($continue -ne 'o') { exit 1 }
}

# Installation backend
Write-Host "[3/6] Installation des dépendances backend..." -ForegroundColor Yellow
Push-Location backend
npm install --silent
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Erreur installation backend" -ForegroundColor Red
    Pop-Location
    Read-Host "Appuyez sur Entrée pour quitter"
    exit 1
}
Pop-Location
Write-Host "✅ Backend installé" -ForegroundColor Green

# Installation frontend
Write-Host "[4/6] Installation des dépendances frontend..." -ForegroundColor Yellow
Push-Location frontend
npm install --silent
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Erreur installation frontend" -ForegroundColor Red
    Pop-Location
    Read-Host "Appuyez sur Entrée pour quitter"
    exit 1
}
Pop-Location
Write-Host "✅ Frontend installé" -ForegroundColor Green

# Création base de données
Write-Host "[5/6] Création de la base de données..." -ForegroundColor Yellow
if (Test-Path "C:\xampp\mysql\bin\mysql.exe") {
    & "C:\xampp\mysql\bin\mysql.exe" -u root -e "CREATE DATABASE IF NOT EXISTS transport_srt;" 2>$null
    Write-Host "✅ Base de données créée" -ForegroundColor Green
} else {
    Write-Host "⚠️ Impossible de créer la base (XAMPP non trouvé)" -ForegroundColor Yellow
}

# Création du raccourci bureau
Write-Host "[6/6] Création du raccourci bureau..." -ForegroundColor Yellow
$scriptDir = Get-Location
$shortcutPath = "$env:USERPROFILE\Desktop\SRT Tozeur.lnk"
$WScriptShell = New-Object -ComObject WScript.Shell
$shortcut = $WScriptShell.CreateShortcut($shortcutPath)
$shortcut.TargetPath = "$scriptDir\demarrer.bat"
$shortcut.WorkingDirectory = "$scriptDir"
$shortcut.Save()
Write-Host "✅ Raccourci créé sur le bureau" -ForegroundColor Green

# Résumé
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  ✅ INSTALLATION TERMINÉE !" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "📌 POUR DÉMARRER:" -ForegroundColor Yellow
Write-Host "   Double-cliquez sur le raccourci sur le bureau" -ForegroundColor White
Write-Host "   ou sur le fichier 'demarrer.bat'" -ForegroundColor White
Write-Host ""
Write-Host "🌐 ACCÈS AU SITE:" -ForegroundColor Yellow
Write-Host "   Site public: http://localhost:3000" -ForegroundColor White
Write-Host "   Admin: http://localhost:3000/admin.html" -ForegroundColor White
Write-Host "   Identifiants: admin@srt-tozeur.tn / admin123" -ForegroundColor White
Write-Host ""
Read-Host "Appuyez sur Entrée pour quitter"