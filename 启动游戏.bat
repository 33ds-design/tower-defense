@echo off
chcp 65001 >nul
cd /d "C:\Users\86199\Documents\New project\tower-defense"
echo.
echo  ╔══════════════════════════════╗
echo  ║   废 土 防 线  正在启动...  ║
echo  ╚══════════════════════════════╝
echo.
start "" http://localhost:5173
call npx vite --host
