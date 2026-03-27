@echo off
title Iniciando Sistema de Gestión de Préstamos
echo ==========================================
echo Iniciando Backend...
echo ==========================================
start "Backend - Prestamos" cmd /k "cd /d %~dp0backend && npm run dev"

echo.
echo ==========================================
echo Iniciando Frontend...
echo ==========================================
start "Frontend - Prestamos" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo Esperando a que los servicios esten listos...
timeout /t 5 /nobreak > nul

echo.
echo Abriendo el sitio web...
start http://localhost:5173

echo.
echo ==========================================
echo Sistema iniciado correctamente.
echo No cierres las ventanas de comandos abiertas.
echo ==========================================
pause
