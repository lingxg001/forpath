@echo off
chcp 65001 >nul
title Forpath 病理系统 - 本地服务器
color 0A

:: 检查 dist 目录
if not exist "%~dp0dist" (
    echo [错误] 未找到 dist 文件夹！
    echo 请先解压部署包。
    pause
    exit /b 1
)

cd /d "%~dp0dist"

echo.
echo ========================================
echo   Forpath 病理科质量管理系统
echo ========================================
echo.
echo 正在启动服务器...
echo.

:: 检查 Python
where python >nul 2>nul
if %errorlevel% equ 0 (
    echo [OK] 使用 Python 启动服务器
    echo.
    echo ========================================
    echo   服务器已启动！
    echo.
    echo   请打开浏览器访问：
    echo   http://localhost:8080
    echo.
    echo   关闭此窗口停止服务器
    echo ========================================
    echo.
    python -m http.server 8080
    goto :END
)

where python3 >nul 2>nul
if %errorlevel% equ 0 (
    echo [OK] 使用 Python3 启动服务器
    echo.
    echo ========================================
    echo   服务器已启动！
    echo.
    echo   请打开浏览器访问：
    echo   http://localhost:8080
    echo.
    echo   关闭此窗口停止服务器
    echo ========================================
    echo.
    python3 -m http.server 8080
    goto :END
)

:: 检查 Node.js
where node >nul 2>nul
if %errorlevel% equ 0 (
    echo [OK] 使用 Node.js 启动服务器
    echo.
    echo ========================================
    echo   服务器已启动！
    echo.
    echo   请打开浏览器访问：
    echo   http://localhost:8080
    echo.
    echo   按 Ctrl+C 停止服务器
    echo ========================================
    echo.
    npx serve -p 8080 --single
    goto :END
)

:: 都未找到
echo [错误] 未找到 Python 或 Node.js
echo.
echo 请安装以下任一软件：
echo.
echo 1. Python（推荐）
echo    下载：https://www.python.org/downloads/
echo    安装时勾选 "Add Python to PATH"
echo.
echo 2. Node.js
echo    下载：https://nodejs.org/
echo    下载 LTS 版本安装即可
echo.
pause

:END
echo.
echo 服务器已停止
echo.
pause
