@echo off
chcp 65001 >nul
title Grand Palace PMS Server
cd /d "%~dp0server"

if not exist node_modules (
  echo Установка зависимостей...
  call npm install
  if errorlevel 1 (
    echo Ошибка: установите Node.js с https://nodejs.org
    pause
    exit /b 1
  )
)

echo.
echo Запуск сервера PMS...
echo Откройте в браузере: http://localhost:3000
echo Логин: admin  Пароль: GrandPalace2025!
echo.
call npm start
pause
