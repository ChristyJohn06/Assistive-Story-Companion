@echo off
setlocal
cd /d "%~dp0"
rem Restore Node.js availability on Windows even if VS Code inherited an old PATH.
if exist "%ProgramFiles%\nodejs\node.exe" set "PATH=%ProgramFiles%\nodejs;%PATH%"
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js is unavailable. Install Node.js LTS and reopen VS Code.
  exit /b 1
)
where npm.cmd >nul 2>&1
if errorlevel 1 (
  echo npm is unavailable. Check your Node.js installation.
  exit /b 1
)
if not exist ".env" (
  copy /Y ".env.example" ".env" >nul
  echo Created .env. You may add your Gemini API key later for AI generation.
)
if not exist "node_modules\esbuild\package.json" (
  echo Installing dependencies...
  call npm.cmd ci
  if errorlevel 1 exit /b 1
)
echo Open http://127.0.0.1:3000 after the server starts.
call npm.cmd run dev
exit /b %errorlevel%
