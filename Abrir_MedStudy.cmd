@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Instale Node.js 22.12+ ou 24 LTS e execute este arquivo novamente.
  pause
  exit /b 1
)
node -e "const [major,minor]=process.versions.node.split('.').map(Number); if (!((major===22 && minor>=12)||major===24||major>=26)) process.exit(1)"
if errorlevel 1 (
  echo Este projeto requer Node.js 22.12+ ou 24 LTS.
  pause
  exit /b 1
)
set NEXT_TELEMETRY_DISABLED=1
set PORT=3000
call npm ci
if errorlevel 1 goto failed
call npm run build
if errorlevel 1 goto failed
start "" /b powershell -NoProfile -Command "$url='http://127.0.0.1:3000'; for ($i=0; $i -lt 30; $i++) { try { if ((Invoke-WebRequest -UseBasicParsing ($url + '/api/saude') -TimeoutSec 1).StatusCode -eq 200) { Start-Process $url; exit } } catch {} ; Start-Sleep -Seconds 1 }"
call npm start
if errorlevel 1 goto failed
exit /b 0
:failed
echo Nao foi possivel iniciar o MedStudy Hub. Confira a mensagem acima.
pause
exit /b 1
