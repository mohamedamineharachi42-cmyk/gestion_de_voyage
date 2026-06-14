@echo off
title SRT Tozeur - Installateur Automatique
color 0A

echo ========================================
echo   SRT Tozeur - Installateur Automatique
echo ========================================
echo.

:: Vérifier Node.js
echo [1/5] Verification de Node.js...
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js n'est pas installe.
    echo.
    echo TELECHARGER NODE.JS:
    echo https://nodejs.org/
    echo.
    echo Choisir version LTS (recommandee)
    echo.
    pause
    exit /b 1
)
echo ✅ Node.js est installe
echo.

:: Vérifier XAMPP
echo [2/5] Verification de XAMPP...
if exist "C:\xampp\mysql\bin\mysql.exe" (
    echo ✅ XAMPP est installe
) else (
    echo ⚠️ XAMPP non trouve a C:\xampp
    echo.
    echo TELECHARGER XAMPP:
    echo https://www.apachefriends.org/
    echo.
    pause
)
echo.

:: Installation backend
echo [3/5] Installation des dependances backend...
cd backend
call npm install >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Erreur installation backend
    cd ..
    pause
    exit /b 1
)
cd ..
echo ✅ Backend installe
echo.

:: Installation frontend
echo [4/5] Installation des dependances frontend...
cd frontend
call npm install >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Erreur installation frontend
    cd ..
    pause
    exit /b 1
)
cd ..
echo ✅ Frontend installe
echo.

:: Creation du raccourci bureau
echo [5/5] Creation du raccourci bureau...
set "SCRIPT_DIR=%~dp0"
set "SHORTCUT_PATH=%USERPROFILE%\Desktop\SRT Tozeur.lnk"

powershell -Command "$WS = New-Object -ComObject WScript.Shell; $SC = $WS.CreateShortcut('%SHORTCUT_PATH%'); $SC.TargetPath = '%SCRIPT_DIR%demarrer.bat'; $SC.WorkingDirectory = '%SCRIPT_DIR%'; $SC.Save()"
echo ✅ Raccourci cree sur le bureau
echo.

echo ========================================
echo   ✅ INSTALLATION TERMINEE !
echo ========================================
echo.
echo 📌 POUR DEMARRER:
echo    Double-cliquez sur le raccourci sur le bureau
echo    ou sur le fichier "demarrer.bat"
echo.
echo 🌐 SITE PUBLIC: http://localhost:3000
echo 🔐 ADMIN: http://localhost:3000/admin.html
echo    Identifiants: admin@srt-tozeur.tn / admin123
echo.
pause