@echo off
title Forpath 病理系统启动器
chcp 65001 >nul

:: 检查 dist 目录
if not exist "%~dp0dist" (
    echo [错误] 未找到 dist 文件夹！
    echo.
    echo 请确保：
    echo 1. 已正确解压 forpath-web-complete-v3.0.zip
    echo 2. 此文件与 dist 文件夹在同一目录
    echo.
    pause
    exit /b 1
)

echo.
echo ==========================================
echo   Forpath 病理科质量管理系统
echo ==========================================
echo.
echo 正在启动本地服务器...
echo.

:: 检查 PowerShell
powershell -Command "Get-Host" >nul 2>nul
if %errorlevel% neq 0 (
    echo [错误] 未检测到 PowerShell
    echo 请使用 start-server.bat 或安装 Node.js/Python
    pause
    exit /b 1
)

:: 以管理员权限运行 PowerShell 脚本（如果需要）
powershell -ExecutionPolicy Bypass -File "%~dp0start-server.ps1"

if %errorlevel% neq 0 (
    echo.
    echo [提示] 如果启动失败，请尝试以下方式：
    echo.
    echo 方式一：使用 start-server.bat
    echo   （需安装 Node.js 或 Python）
    echo.
    echo 方式二：右键点击 start-server.ps1
echo   选择"使用 PowerShell 运行"
    echo.
    pause
)
