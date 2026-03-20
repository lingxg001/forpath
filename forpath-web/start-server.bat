@echo off
chcp 65001 >nul
echo 正在启动 Forpath 本地服务器...
echo.
cd /d D:\forpath-refactor\forpath-web\dist

REM 尝试不同端口
set PORT=3000
:TRY_PORT
python -c "import socket; s=socket.socket(); s.bind(('127.0.0.1', %PORT%)); s.close()" 2>nul
if errorlevel 1 (
    set /a PORT+=1
    if %PORT% GTR 3010 goto :NO_PORT
    goto :TRY_PORT
)

echo 访问地址: http://127.0.0.1:%PORT%
echo 按 Ctrl+C 停止服务器
echo.
python -m http.server %PORT% --bind 127.0.0.1
goto :END

:NO_PORT
echo 错误: 无法找到可用端口 (3000-3010)
pause

:END
