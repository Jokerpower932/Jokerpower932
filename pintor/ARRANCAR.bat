@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Pintor de seguidores
where node >nul 2>nul
if errorlevel 1 (
  echo Falta Node.js. Se abre la web: descarga el boton LTS, instalalo y vuelve a abrir este archivo.
  start https://nodejs.org
  pause
  exit /b
)
if not exist node_modules (
  echo Instalando por primera vez, espera un poco...
  call npm install
)
if exist usuario.txt goto tengousuario
set /p U=Escribe tu usuario de TikTok (sin @) y pulsa Enter: 
>usuario.txt echo %U%
:tengousuario
if exist clave.txt set /p ANTHROPIC_API_KEY=<clave.txt
start "" cmd /c "timeout /t 4 >nul & start http://localhost:3000"
node server.js
pause
