@echo off
setlocal
cd /d "%~dp0\.."

echo === Witch Hunt Devvit playtest (Windows) ===
echo This uploads to Reddit; play in the browser URL it prints.
echo Website test (no CMD): https://witchhunt.duckdns.org/
echo.

where node >nul 2>&1 || (echo ERROR: Node not on PATH. Install Node 22+.& pause& exit /b 1)
node -v

echo.
echo --- devvit whoami ---
call npx devvit whoami
if errorlevel 1 (
  echo ERROR: Not logged in. Run: npx devvit login
  pause
  exit /b 1
)

echo.
echo --- npm run register-app (build + devvit init --force) ---
call npm run register-app
if errorlevel 1 (
  echo ERROR: register-app failed. Fix above, then retry.
  pause
  exit /b 1
)

echo.
echo --- npm run dev (playtest on r/PlayWitchHuntOnline) ---
echo Keep this window open. Open the playtest URL in Reddit when it appears.
call npm run dev
pause