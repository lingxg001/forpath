@echo off
chcp 65001 >nul
title Forpath 病理系统 - 本地服务器
color 0A

:: 获取脚本所在目录
set "SCRIPT_DIR=%~dp0"
set "DIST_DIR=%SCRIPT_DIR%dist"

:: 检查 dist 目录
if not exist "%DIST_DIR%" (
    echo [错误] 未找到 dist 文件夹！
    echo 当前路径: %DIST_DIR%
    echo.
    echo 请确保：
    echo 1. 已正确解压部署包
    echo 2. 此文件与 dist 文件夹在同一目录
    echo.
    pause
    exit /b 1
)

echo.
echo ========================================
echo   Forpath 病理科质量管理系统
echo ========================================
echo.

:: 查找可用端口
set "PORT=8080"
:CHECK_PORT
netstat -an | findstr ":%PORT% " | findstr "LISTENING" >nul
if %errorlevel% equ 0 (
    set /a PORT+=1
    if %PORT% gtr 9000 (
        echo [错误] 无法找到可用端口
        pause
        exit /b 1
    )
    goto CHECK_PORT
)

echo 正在启动服务器...
echo 根目录: %DIST_DIR%
echo 端口: %PORT%
echo.

:: 创建临时的 Python 启动脚本
set "PY_SCRIPT=%TEMP%\forpath_server_%PORT%.py"
(
echo import http.server, socketserver, os, webbrowser, time
echo.
echo PORT = %PORT%
echo DIRECTORY = r"%DIST_DIR%"
echo.
echo class MyHandler(http.server.SimpleHTTPRequestHandler^):
echo     def __init__(self, *args, **kwargs^):
echo         super(^).__init__(*args, directory=DIRECTORY, **kwargs^)
echo.
echo     def end_headers(self^):
echo         self.send_header('Access-Control-Allow-Origin', '*'^)
echo         super(^).end_headers(^)
echo.
echo     def log_message(self, format, *args^):
echo         print(f"  [OK] {args[0]}"^)
echo.
echo os.chdir(DIRECTORY^)
echo.
echo with socketserver.TCPServer(("", PORT^), MyHandler^) as httpd:
echo     print("=" * 40^)
echo     print("  Server is running!"^)
echo     print("=" * 40^)
echo     print(f"  http://localhost:{PORT}"^)
echo     print("=" * 40^)
echo     print("  Press Ctrl+C to stop"^)
echo     print("=" * 40^)
echo     print(""^)
echo     webbrowser.open(f"http://localhost:{PORT}"^)
echo     httpd.serve_forever(^)
) > "%PY_SCRIPT%"

:: 检查 Python
where python >nul 2>nul
if %errorlevel% equ 0 (
    echo [OK] 使用 Python 启动服务器
    echo.
    echo ========================================
    cd /d "%DIST_DIR%"
    python "%PY_SCRIPT%"
    del "%PY_SCRIPT%" 2>nul
    goto :END
)

where python3 >nul 2>nul
if %errorlevel% equ 0 (
    echo [OK] 使用 Python3 启动服务器
    echo.
    echo ========================================
    cd /d "%DIST_DIR%"
    python3 "%PY_SCRIPT%"
    del "%PY_SCRIPT%" 2>nul
    goto :END
)

:: 检查 Node.js
where node >nul 2>nul
if %errorlevel% equ 0 (
    echo [OK] 使用 Node.js 启动服务器
    echo.
    echo ========================================
    cd /d "%DIST_DIR%"
    start http://localhost:%PORT%
    npx serve -p %PORT% --single
    goto :END
)

:: 都未找到
del "%PY_SCRIPT%" 2>nul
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
