@echo off
chcp 65001 >nul
title Forpath 病理科质量管理系统 - 一键部署
color 0B

echo ============================================
echo   Forpath 病理科质量管理系统 - 一键部署
echo ============================================
echo.

REM 检查 Docker
where docker >nul 2>nul
if %errorlevel% neq 0 (
    echo [错误] 未检测到 Docker，请先安装 Docker Desktop
    echo 下载地址: https://www.docker.com/products/docker-desktop
    pause
    exit /b 1
)

REM 检查 Docker Compose
where docker-compose >nul 2>nul
if %errorlevel% neq 0 (
    echo [错误] 未检测到 Docker Compose
    pause
    exit /b 1
)

echo [1/4] Docker 环境检测通过
echo.

REM 生成随机 JWT 密钥
setlocal EnableDelayedExpansion
set "CHARS=ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
set "JWT_SECRET="
for /L %%i in (1,1,32) do (
    set /a "RND=!RANDOM! %% 62"
    for %%j in (!RND!) do set "JWT_SECRET=!JWT_SECRET!!CHARS:~%%j,1!"
)

REM 读取或创建 .env 文件
if not exist .env (
    echo [2/4] 首次部署，创建环境配置...
    (
        echo # Forpath 生产环境配置
        echo JWT_SECRET=%JWT_SECRET%
        echo INIT_DEFAULT_PASSWORD=admin123
        echo CORS_ALLOWED_ORIGINS=http://localhost:8080
    ) > .env
    echo [提示] 已生成默认配置到 .env 文件，建议修改默认密码
) else (
    echo [2/4] 检测到已有配置 .env
)

echo.
echo [3/4] 开始构建并启动服务...
echo 首次构建可能需要 3-5 分钟，请耐心等待...
echo.

docker-compose up --build -d

if %errorlevel% neq 0 (
    echo.
    echo [错误] 部署失败，请检查上方日志
    pause
    exit /b 1
)

echo.
echo [4/4] 服务启动中...
timeout /t 15 /nobreak >nul

echo.
echo ============================================
echo   部署完成！
echo ============================================
echo.
echo 访问地址:
echo   系统首页: http://localhost:8080
echo   健康检查: http://localhost:8081/actuator/health
echo.
echo 默认账号: admin
echo 默认密码: admin123  (建议首次登录后修改)
echo.
echo 常用命令:
echo   查看日志: docker-compose logs -f app
echo   停止服务: docker-compose down
echo   重启服务: docker-compose restart
echo.
pause
