@echo off
chcp 65001 >nul
title Forpath 病理科质量管理系统
color 0B

echo ============================================
echo   Forpath 病理科质量管理系统 - 启动程序
echo ============================================
echo.

REM 检查 Java
java -version >nul 2>nul
if %errorlevel% neq 0 (
    echo [错误] 未检测到 Java 运行环境
    echo 请安装 JDK 21: https://adoptium.net/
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

REM 读取或创建环境配置
if not exist .env (
    echo [首次启动] 创建默认配置...
    (
        echo # 数据库配置（请修改为实际参数）
        echo MYSQL_HOST=localhost
        echo MYSQL_PORT=3306
        echo MYSQL_DB=forpath
        echo MYSQL_USER=forpath
        echo MYSQL_PASSWORD=your_password
        echo.
        echo # JWT 密钥（生产环境必须修改！）
        echo JWT_SECRET=default-secret-change-me
        echo.
        echo # 初始管理员密码（生产环境必须修改！）
        echo INIT_DEFAULT_PASSWORD=admin123
    ) > .env
    echo [警告] 已创建默认 .env 配置，请编辑后重新启动！
    echo.
    notepad .env
    pause
    exit /b 0
)

echo 正在启动服务...
echo 访问地址: http://localhost:8080
echo.

REM 加载环境变量并启动
for /f "usebackq tokens=*" %%a in (`.env`) do (
    set "%%a"
)

java -jar forpath-server-3.0.0.jar --spring.profiles.active=prod

pause
