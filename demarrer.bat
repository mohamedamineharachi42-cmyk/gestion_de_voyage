@echo off
title SRT Tozeur - Demarrage des serveurs
color 0A

echo ========================================
echo   SRT Tozeur - Demarrage des serveurs
echo ========================================
echo.

:: Verifier MySQL
echo [1/4] Verification MySQL...
tasklist /FI "IMAGENAME eq mysqld.exe" 2>nul | find /I /N "mysqld.exe" >nul
if "%errorlevel%"=="0" (
    echo ✅ MySQL est deja demarre
) else (
    echo ⚠️ MySQL non demarre - Lancement...
    start "" "C:\xampp\mysql\bin\mysqld.exe"
    timeout /t 3 /nobreak >nul
)
echo.

:: Demarrer backend
echo [2/4] Demarrage du backend...
cd backend
start "Backend SRT" cmd /k "node server-mysql.js"
cd ..
timeout /t 3 /nobreak >nul
echo ✅ Backend demarre sur http://localhost:5000
echo.

:: Demarrer frontend
echo [3/4] Demarrage du frontend...
cd frontend
start "Frontend SRT" cmd /k "npm start"
cd ..
timeout /t 3 /nobreak >nul
echo ✅ Frontend demarre sur http://localhost:3000
echo.

:: Open browser
echo [4/4] Ouverture du navigateur...
timeout /t 2 /nobreak >nul
start http://localhost:3000
echo.

echo ========================================
echo   ✅ SERVEURS DEMARRES !
echo ========================================
echo.
echo 🌐 SITE PUBLIC: http://localhost:3000
echo 🔐 ADMIN: http://localhost:3000/admin.html
echo 📡 API: http://localhost:5000/api/health
echo.
echo ⚠️ Pour arreter: Fermer les fenetres CMD
echo.
pause