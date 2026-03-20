@echo off
title 停止Forpath服务
echo 正在停止服务...
taskkill /F /FI "WINDOWTITLE eq Forpath后端*" >nul 2>&1
taskkill /F /FI "WINDOWTITLE eq Forpath前端*" >nul 2>&1
echo 服务已停止
pause
