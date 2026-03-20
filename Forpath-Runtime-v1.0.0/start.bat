@echo off
chcp 65001 >nul
title Forpath Server
echo ==========================================
echo   Forpath 病理科质量管理系统
echo   运行版 v1.0.0
echo ==========================================
echo.
java -version >nul 2>&1
if errorlevel 1 (
    echo [错误] 未检测到Java环境，请先安装JDK 17+
    pause
    exit /b 1
)
if not exist logs mkdir logs
echo [信息] 正在启动 Forpath 服务...
echo [信息] 服务地址: http://localhost:8080
echo [信息] 默认账号: admin / admin123
echo.
java -jar backend\forpath-server.jar --spring.profiles.active=prod
