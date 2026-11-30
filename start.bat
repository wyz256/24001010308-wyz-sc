@echo off
chcp 65001 >nul
title VibeCoding 全栈课程项目 - 后端服务 (王宇智 24001010308)
cd /d "%~dp0backend"

where node >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 Node.js，请先安装 Node.js 24 及以上版本。
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [提示] 未检测到依赖目录，正在安装依赖...
  call cnpm i
  if errorlevel 1 (
    echo [提示] cnpm 安装失败，改用 npm 安装...
    call npm i
  )
)

echo [提示] 正在启动后端服务：http://localhost:9308
echo [提示] 关闭本窗口即可停止服务。
start "" http://localhost:9308
node app.js
pause
