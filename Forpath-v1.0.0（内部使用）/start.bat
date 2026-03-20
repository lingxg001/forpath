@echo off 
chcp 65001 >nul 
title Forpath 病理科质量管理系统 
echo. 
echo ======================================== 
echo ======================================== 
echo. 
cd /d "%~dp0" 
 
java -version >nul 2>&1 
) 
 
node -version >nul 2>&1 
) 
 
    echo [信息] 前端未构建，开始构建... 
) 
 
    echo [信息] 后端未构建，开始构建... 
) 
 
echo [信息] 启动后端服务... 
start "Forpath后端" /min cmd /c "cd backend ^&^& java -jar forpath-server.jar --spring.profiles.active=prod --spring.config.location=../config/application-prod.yml" 
timeout /t 3 /nobreak >nul 
 
echo [信息] 启动前端服务... 
start "Forpath前端" /min cmd /c "cd frontend ^&^& npx serve -s -l 80" 
 
echo ======================================== 
======================================== 
pause 
