@echo off
chcp 65001 >nul
title Forpath 病理系统 - 本地服务器

:: 设置窗口颜色
color 0A

echo.
echo ==========================================
echo   Forpath 病理科质量管理系统
echo   本地服务器启动工具
echo ==========================================
echo.

:: 进入 dist 目录
if exist "%~dp0dist" (
    cd /d "%~dp0dist"
) else (
    echo [错误] 未找到 dist 文件夹
    echo 请先解压 forpath-web-complete-v3.0.zip
    pause
    exit /b 1
)

:: 检测可用的服务器工具
echo [1/3] 正在检测可用的服务器工具...
echo.

:: 先检测 Node.js
set "HAS_NODE=0"
where node >nul 2>nul
if %errorlevel% equ 0 (
    for /f "tokens=*" %%a in ('node --version 2^>nul') do set "NODE_VERSION=%%a"
    echo      [OK] Node.js 已安装: %NODE_VERSION%
    set "HAS_NODE=1"
) else (
    echo      [未找到] Node.js
)

:: 再检测 Python
set "HAS_PYTHON=0"
where python >nul 2>nul
if %errorlevel% equ 0 (
    for /f "tokens=*" %%a in ('python --version 2^>nul') do set "PYTHON_VERSION=%%a"
    echo      [OK] Python 已安装: %PYTHON_VERSION%
    set "HAS_PYTHON=1"
) else (
    where python3 >nul 2>nul
    if %errorlevel% equ 0 (
        for /f "tokens=*" %%a in ('python3 --version 2^>nul') do set "PYTHON_VERSION=%%a"
        echo      [OK] Python3 已安装: %PYTHON_VERSION%
        set "HAS_PYTHON=1"
    ) else (
        echo      [未找到] Python
    )
)

echo.

:: 根据检测结果启动服务器
if %HAS_NODE% equ 1 (
    echo [2/3] 使用 Node.js 启动服务器...
    echo.
    echo ==========================================
    echo   系统已启动！
    echo.
    echo   请打开浏览器访问：
    echo   http://localhost:8080
    echo   http://127.0.0.1:8080
    echo.
    echo   按 Ctrl+C 停止服务器
    echo ==========================================
    echo.
    call npx serve -p 8080 --single
    goto :END
)

if %HAS_PYTHON% equ 1 (
    echo [2/3] 使用 Python 启动服务器...
    echo.
    echo ==========================================
    echo   系统已启动！
    echo.
    echo   请打开浏览器访问：
    echo   http://localhost:8080
    echo   http://127.0.0.1:8080
    echo.
    echo   关闭此窗口即可停止服务器
    echo ==========================================
    echo.
    
    :: 尝试 python，如果失败则尝试 python3
    python -m http.server 8080 2>nul
    if %errorlevel% neq 0 (
        python3 -m http.server 8080
    )
    goto :END
)

:: 都未找到，提示安装
echo [错误] 未检测到 Node.js 或 Python
echo.
echo ==========================================
echo   请选择以下任一方式安装：
echo.
echo   方式一：安装 Node.js（推荐）
echo   下载地址：https://nodejs.org/
echo   下载 "LTS" 版本，安装后重启此脚本
echo.
echo   方式二：安装 Python
echo   下载地址：https://www.python.org/downloads/
echo   安装时勾选 "Add Python to PATH"
echo.
echo   方式三：使用其他 Web 服务器
echo   - IIS、Nginx、Apache 等
echo   将 dist 文件夹配置为网站根目录
echo ==========================================
echo.
pause
exit /b 1

:END
echo.
echo [3/3] 服务器已停止
echo.
pause
