@echo off
chcp 65001 >nul
title Forpath-Web 一键部署工具
echo ========================================
echo   Forpath-Web 部署工具
echo   版本: 3.0.0
echo ========================================
echo.

:menu
echo 请选择部署方式：
echo.
echo  [1] 方式一：直接打开 (最简单，仅演示)
echo  [2] 方式二：Nginx 部署 (生产环境)
echo  [3] 方式三：Node serve (临时测试)
echo  [4] 方式四：Docker 部署 (企业级)
echo  [5] 退出
echo.
set /p choice=请输入选项 (1-5): 

if "%choice%"=="1" goto method1
if "%choice%"=="2" goto method2
if "%choice%"=="3" goto method3
if "%choice%"=="4" goto method4
if "%choice%"=="5" exit
goto menu

:method1
echo.
echo [方式一] 直接打开
echo.
echo 正在打开 index.html...
start "" "%CD%\dist\index.html"
echo.
echo ⚠️ 提示：此方式仅用于演示，功能可能受限
echo.
pause
goto menu

:method2
echo.
echo [方式二] Nginx 部署
echo.
echo 请确保：
echo 1. Nginx 已安装 (C:\nginx)
echo 2. 已修改 nginx.conf 中的 root 路径
echo.
echo 操作步骤：
echo 1. 复制 nginx.conf 到 C:\nginx\conf\
echo 2. 修改 root 路径为: %CD%\dist
echo 3. 启动 Nginx: start nginx
echo.
echo 是否打开 Nginx 目录？
set /p opennginx=(Y/N): 
if /i "%opennginx%"=="Y" start "" "C:\nginx"
echo.
pause
goto menu

:method3
echo.
echo [方式三] Node serve 部署
echo.
echo 检查 Node.js...
node -v >nul 2>&1
if errorlevel 1 (
    echo ❌ 未检测到 Node.js，请先安装
    echo 下载地址: https://nodejs.org/
    pause
    goto menu
)

echo ✅ Node.js 已安装
where serve >nul 2>&1
if errorlevel 1 (
    echo 正在安装 serve...
    npm install -g serve
)

echo.
echo 启动服务...
echo 访问地址: http://localhost:8080
echo 按 Ctrl+C 停止服务
echo.
cd dist
serve -p 8080 -l tcp://0.0.0.0:8080
cd ..
echo.
pause
goto menu

:method4
echo.
echo [方式四] Docker 部署
echo.
echo 检查 Docker...
docker -v >nul 2>&1
if errorlevel 1 (
    echo ❌ 未检测到 Docker，请先安装
    echo 下载地址: https://www.docker.com/products/docker-desktop
    pause
    goto menu
)

echo ✅ Docker 已安装
echo.
echo 请选择操作：
echo [1] 构建镜像并运行
echo [2] 仅运行已有镜像
echo [3] 使用 Docker Compose
echo [4] 导出镜像到文件
echo [5] 返回上级
set /p dockerchoice=请输入选项: 

if "%dockerchoice%"=="1" goto dockerbuild
if "%dockerchoice%"=="2" goto dockerrun
if "%dockerchoice%"=="3" goto dockercompose
if "%dockerchoice%"=="4" goto dockerexport
if "%dockerchoice%"=="5" goto menu
goto method4

:dockerbuild
echo.
echo 正在构建 Docker 镜像...
docker build -t forpath-web:3.0.0 .
echo.
echo 正在运行容器...
docker run -d -p 80:80 --name forpath-web forpath-web:3.0.0
echo.
echo ✅ 部署完成！
echo 访问地址: http://localhost
echo.
pause
goto menu

:dockerrun
echo.
echo 正在运行容器...
docker run -d -p 80:80 --name forpath-web forpath-web:3.0.0
echo.
echo ✅ 部署完成！
echo 访问地址: http://localhost
echo.
pause
goto menu

:dockercompose
echo.
echo 使用 Docker Compose 部署...
docker-compose up -d
echo.
echo ✅ 部署完成！
echo 访问地址: http://localhost
echo.
pause
goto menu

:dockerexport
echo.
echo 正在导出镜像...
docker save -o forpath-web-3.0.0.tar forpath-web:3.0.0
echo.
echo ✅ 镜像已导出: forpath-web-3.0.0.tar
echo 复制此文件到目标服务器后运行:
echo   docker load -i forpath-web-3.0.0.tar
echo   docker run -d -p 80:80 --name forpath-web forpath-web:3.0.0
echo.
pause
goto menu
