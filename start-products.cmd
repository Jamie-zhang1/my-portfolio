@echo off
setlocal
cd /d "%~dp0"
if not defined PORTFOLIO_PRODDOC_DIR if exist "%USERPROFILE%\Documents\ChatGPT\coding\proddoc-ai\.next\BUILD_ID" set "PORTFOLIO_PRODDOC_DIR=%USERPROFILE%\Documents\ChatGPT\coding\proddoc-ai"
if not exist ".next\BUILD_ID" (
  echo Please build the portfolio first.
  pause
  exit /b 1
)
echo Portfolio: http://127.0.0.1:3004/zh
echo ProdDoc AI: http://127.0.0.1:4622/proddoc
echo Keep this window open while using the local apps. Press Ctrl+C to stop.
call npm.cmd run preview
if errorlevel 1 pause
