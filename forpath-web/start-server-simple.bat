@echo off
chcp 65001 >nul
echo.
echo ==========================================
echo   Forpath 本地服务器启动器
echo ==========================================
echo.
cd /d D:\forpath-refactor\forpath-web\dist

echo 正在尝试端口 3000...
python -m http.server 3000 --bind 127.0.0.1 2>nul
if errorlevel 1 (
    echo.
    echo 端口 3000 被占用，尝试端口 3001...
    python -m http.server 3001 --bind 127.0.0.1 2>nul
    if errorlevel 1 (
        echo 端口 3001 也被占用，尝试端口 8888...
        python -m http.server 8888 --bind 127.0.0.1
    ) else (
        echo 服务器已在 http://127.0.0.1:3001 启动
    )
) else (
    echo 服务器已在 http://127.0.0.1:3000 启动
)

echo.
echo 按任意键退出...
pause >nul
