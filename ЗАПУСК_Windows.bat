@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Ritmo - установка зависимостей и запуск
where node >nul 2>nul || (echo Установите Node.js 20+ с https://nodejs.org/ & pause & exit /b 1)
call npm install || (echo Ошибка npm install: проверьте интернет & pause & exit /b 1)
call npm run dev
pause
