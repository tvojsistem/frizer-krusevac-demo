@echo off
cd /d "%~dp0"
echo Pokrecem Stil Krusevac lokalni sajt...
echo.
where node >nul 2>nul
if %errorlevel%==0 (
  start "" "http://localhost:5173"
  node server.js
) else (
  echo Node.js nije pronadjen. Pokusavam preko Python-a...
  start "" "http://localhost:5173"
  py -m http.server 5173
)
pause
