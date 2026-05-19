@echo off
chcp 65001 >nul
title Forpath 病理科质量管理系统
color 0B

echo ============================================
echo   Forpath 病理科质量管理系统 - 单机版
echo ============================================
echo.
echo [特点] 内置数据库，无需安装 MySQL
echo [数据] 保存在 ./data/ 目录
echo.

REM 检查 Java
java -version >nul 2>nul
if %errorlevel% neq 0 (
    echo [错误] 未检测到 Java 运行环境
    echo.
    echo 请安装 JDK 21：
    echo   https://adoptium.net/temurin/releases/?version=21
    echo.
    echo 安装后重新运行本程序。
    pause
    exit /b 1
)

echo [1/2] Java 环境检测通过

REM 检查 JAR 包
if not exist forpath-server-3.0.0.jar (
    echo [错误] 未找到 forpath-server-3.0.0.jar
    echo 请确保 JAR 包与本脚本在同一目录
    pause
    exit /b 1
)

echo [2/2] JAR 包检测通过
echo.

REM 生成随机 JWT 密钥
setlocal EnableDelayedExpansion
set "CHARS=ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
set "JWT_SECRET="
for /L %%i in (1,1,32) do (
    set /a "RND=!RANDOM! %% 62"
    for %%j in (!RND!) do set "JWT_SECRET=!JWT_SECRET!!CHARS:~%%j,1!"
)

echo 正在启动服务...
echo   数据库: H2 文件数据库（内置）
echo   数据目录: .\data\
echo   访问地址: http://localhost:8080
echo   默认账号: admin
echo   默认密码: admin123
echo.
echo [按 Ctrl+C 停止服务]
echo.

java -jar forpath-server-3.0.0.jar ^
  --spring.profiles.active=demo ^
  -DJWT_SECRET=%JWT_SECRET% ^
  -DINIT_DEFAULT_PASSWORD=admin123 ^
  -DENABLE_DEMO_DATA=true
