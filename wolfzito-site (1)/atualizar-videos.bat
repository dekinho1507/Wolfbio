@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo O Node.js nao esta instalado. Descarrega em https://nodejs.org
  pause
  exit /b
)
node atualizar-videos.js
echo.
pause
