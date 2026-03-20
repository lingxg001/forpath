@echo off
chcp 65001 >nul
title Forpath 病理科质量管理系统 - v1.0.0
echo.
echo ========================================
echo   Forpath 病理科质量管理系统
echo   版本: 1.0.0
echo ========================================
echo.
cd /d "%~dp0"

:: 检查Java
java -version >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到Java，请先安装 Java 17
    pause
    exit /b 1
)

echo [信息] 正在启动后端服务...
start "Forpath后端" /min cmd /c "cd backend && java -jar forpath-server.jar --spring.profiles.active=prod --spring.config.location=../config/application-prod.yml >> ../logs/backend.log 2>&1"
timeout /t 3 /nobreak >nul

echo [信息] 正在启动前端服务...
start "Forpath前端" /min cmd /c "cd frontend && npx serve -s -l 80 >> ../logs/frontend.log 2>&1"

echo ========================================
echo   服务已启动
echo   访问地址: http://localhost
echo   默认账号: admin / admin123
echo ========================================
pause
