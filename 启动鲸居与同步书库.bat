@echo off
chcp 65001 >nul
title 鲸居 · Whale House 一键同步书库与歌单、体检与本地预览
cd /d "%~dp0"

echo ========================================================
echo   🐋 鲸居 · Whale House 个人博客维护助手
echo ========================================================
echo.

node tools\check-house.mjs
if errorlevel 1 (
  echo.
  echo [提示] 体检发现需要关注的问题，请查看上方输出信息。
  pause
  exit /b 1
)

echo.
echo ✨ 书库、歌单同步与全屋体检已完成！正在启动本地预览 http://localhost:8080 ...
python tools\whale_server.py --host 127.0.0.1 --port 8080 --open
if errorlevel 1 pause
