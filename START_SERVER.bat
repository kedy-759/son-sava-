@echo off
cd /d "%~dp0"
node --version >nul 2>nul
if errorlevel 1 (
  echo Node.js 18 veya daha yeni bir surum kurulu degil.
  echo https://nodejs.org adresinden Node.js kurup tekrar dene.
  pause
  exit /b 1
)
echo THE LAST WARD V6 sunucusu baslatiliyor...
echo Baglanti testi: http://localhost:8080/healthz
echo Co-op WebSocket: ws://localhost:8080/ws
echo Sunucuyu kapatmak icin bu pencereyi kapat veya Ctrl+C yap.
node server.js
pause
