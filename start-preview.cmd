@echo off
setlocal
cd /d "%~dp0"

call npm.cmd run review
set "preview_exit=%errorlevel%"
if not "%preview_exit%"=="0" (
  pause
  exit /b %preview_exit%
)
start "" "%~dp0output\portfolio-preview.html"
