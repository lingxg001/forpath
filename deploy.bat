@echo off
chcp 65001 >nul
title Forpath 部署脚本

echo ==========================================
echo   Forpath 病理科质量管理系统 - 部署脚本
echo ==========================================
echo.

set "PROJECT_DIR=%~dp0"
set "BACKEND_DIR=%PROJECT_DIR%forpath-server"
set "FRONTEND_DIR=%PROJECT_DIR%forpath-web"
set "DEPLOY_DIR=%PROJECT_DIR%deploy"

:: 步骤1: 构建前端
echo [步骤 1/4] 构建前端...
cd /d "%FRONTEND_DIR%"

if not exist "node_modules" (
    echo 安装前端依赖...
    call npm ci
    if errorlevel 1 (
        echo [错误] 前端依赖安装失败！
        pause
        exit /b 1
    )
)

echo 执行生产构建...
call npm run build
if errorlevel 1 (
    echo [错误] 前端构建失败！
    pause
    exit /b 1
)

if not exist "dist" (
    echo [错误] 前端构建失败！未找到 dist 目录
    pause
    exit /b 1
)

echo [成功] 前端构建完成
echo.

:: 步骤2: 构建后端
echo [步骤 2/4] 构建后端...
cd /d "%BACKEND_DIR%"

if exist "mvnw.cmd" (
    echo 使用 Maven Wrapper 构建...
    call mvnw.cmd clean package -DskipTests -P prod
) else (
    echo 使用 Maven 构建...
    call mvn clean package -DskipTests -P prod
)

if errorlevel 1 (
    echo [错误] 后端构建失败！
    pause
    exit /b 1
)

echo [成功] 后端构建完成
echo.

:: 步骤3: 准备部署目录
echo [步骤 3/4] 准备部署文件...

if exist "%DEPLOY_DIR%" rd /s /q "%DEPLOY_DIR%"
mkdir "%DEPLOY_DIR%"

:: 复制前端文件
xcopy /E /I "%FRONTEND_DIR%\dist" "%DEPLOY_DIR%\dist"

:: 复制后端文件
for %%f in (%BACKEND_DIR%\target\*.jar) do (
    copy "%%f" "%DEPLOY_DIR%\"
)

:: 创建启动脚本
echo @echo off > "%DEPLOY_DIR%\start.bat"
echo title Forpath 后端服务 >> "%DEPLOY_DIR%\start.bat"
echo cd /d "%%~dp0" >> "%DEPLOY_DIR%\start.bat"
echo for %%%%f in (*.jar) do set JAR_FILE=%%%%f >> "%DEPLOY_DIR%\start.bat"
echo java -jar %%JAR_FILE%% --spring.profiles.active=prod >> "%DEPLOY_DIR%\start.bat"
echo pause >> "%DEPLOY_DIR%\start.bat"

echo [成功] 部署文件准备完成
echo.

:: 步骤4: 完成
echo ==========================================
echo   部署准备完成！
echo ==========================================
echo.
echo 部署目录: %DEPLOY_DIR%
echo.
echo 启动方式:
echo   后端: 双击运行 %DEPLOY_DIR%\start.bat
echo   前端: 将 dist 目录部署到 Nginx 或 Web 服务器
echo.
echo 访问地址: http://localhost
echo.
echo 默认账号: admin / admin123
echo.

pause
