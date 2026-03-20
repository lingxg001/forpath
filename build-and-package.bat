@echo off
chcp 65001 >nul
title Forpath 系统打包工具

echo ==========================================
echo   Forpath 病理科质量管理系统 - 打包脚本
echo ==========================================
echo.

set "PROJECT_DIR=%~dp0"
set "OUTPUT_DIR=%PROJECT_DIR%dist-package"

:: 步骤1: 构建前端
echo [步骤 1/4] 构建前端...
cd /d "%PROJECT_DIR%forpath-web"

if not exist "node_modules" (
    echo 安装依赖...
    call npm ci
    if errorlevel 1 (
        echo [错误] 前端依赖安装失败
        pause
        exit /b 1
    )
)

echo 执行构建...
call npm run build
if errorlevel 1 (
    echo [错误] 前端构建失败
    pause
    exit /b 1
)

echo [成功] 前端构建完戞
echo.

:: 步骤2: 构建后端
echo [步骤 2/4] 构建后端...
cd /d "%PROJECT_DIR%forpath-server"

:: 检查 Maven
where mvn >nul 2>&1
if %errorlevel% equ 0 (
    echo 使用 Maven 构建...
    call mvn clean package -DskipTests -P prod
) else (
    if exist "mvnw.cmd" (
        echo 使用 Maven Wrapper 构建...
        call mvnw.cmd clean package -DskipTests -P prod
    ) else (
        echo [错误] 未找到 Maven，请安装 Maven 或使用 Maven Wrapper
        pause
        exit /b 1
    )
)

if errorlevel 1 (
    echo [错误] 后端构建失败
    pause
    exit /b 1
)

echo [成功] 后端构建完戞
echo.

:: 步骤3: 准备打包目录
echo [步骤 3/4] 准备打包目录...
cd /d "%PROJECT_DIR%"

if exist "%OUTPUT_DIR%" rd /s /q "%OUTPUT_DIR%"
mkdir "%OUTPUT_DIR%"

:: 复制前端
xcopy /E /I /Q "forpath-web\dist" "%OUTPUT_DIR%\frontend"
echo [成功] 前端文件复制完戞

:: 复制后端
mkdir "%OUTPUT_DIR%\backend"
for %%f in (%PROJECT_DIR%forpath-server\target\*.jar) do (
    copy "%%f" "%OUTPUT_DIR%\backend\forpath-server.jar"
)
echo [成功] 后端 JAR 复制完戞

:: 创建配置目录
mkdir "%OUTPUT_DIR%\config"
(
echo server:
echo   port: 8080
echo.
echo spring:
echo   datasource:
echo     url: jdbc:h2:file:./data/forpath;DB_CLOSE_DELAY=-1;AUTO_SERVER=true
echo     driver-class-name: org.h2.Driver
echo     username: sa
echo     password: 
echo   jpa:
echo     hibernate:
echo       ddl-auto: update
echo     show-sql: false
echo.
echo jwt:
echo   secret: change_me_in_production_please_change_this_key
echo   expiration: 86400000
echo.
echo file:
echo   upload:
echo     path: ./uploads
echo     max-size: 50MB
echo.
echo logging:
echo   level:
echo     root: WARN
echo     com.forpath: INFO
echo   file:
echo     name: ./logs/app.log
) > "%OUTPUT_DIR%\config\application-prod.yml"

echo JWT_SECRET=change_me_in_production_please_change_this_key > "%OUTPUT_DIR%\config\.env"
echo [成功] 配置文件创建完戞

:: 创建运行时目录
mkdir "%OUTPUT_DIR%\data"
mkdir "%OUTPUT_DIR%\uploads"
mkdir "%OUTPUT_DIR%\logs"
echo [成功] 运行时目录创建完戞

:: 步骤4: 创建启动脚本
echo [步骤 4/4] 创建启动脚本...

:: Windows 启动脚本
echo @echo off > "%OUTPUT_DIR%\start.bat"
echo chcp 65001 ^>nul >> "%OUTPUT_DIR%\start.bat"
echo title Forpath 病理科质量管理系统 >> "%OUTPUT_DIR%\start.bat"
echo. >> "%OUTPUT_DIR%\start.bat"
echo echo ======================================== >> "%OUTPUT_DIR%\start.bat"
echo echo   Forpath 病理科质量管理系统 >> "%OUTPUT_DIR%\start.bat"
echo echo   版本: 1.0.0 >> "%OUTPUT_DIR%\start.bat"
echo echo ======================================== >> "%OUTPUT_DIR%\start.bat"
echo. >> "%OUTPUT_DIR%\start.bat"
echo cd /d "%%~dp0" >> "%OUTPUT_DIR%\start.bat"
echo. >> "%OUTPUT_DIR%\start.bat"
echo :: 检查 Java >> "%OUTPUT_DIR%\start.bat"
echo java -version ^>nul 2^>^&1 >> "%OUTPUT_DIR%\start.bat"
echo if errorlevel 1 ( >> "%OUTPUT_DIR%\start.bat"
echo     echo [错误] 未找到 Java，请先安装 Java 17 >> "%OUTPUT_DIR%\start.bat"
echo     pause >> "%OUTPUT_DIR%\start.bat"
echo     exit /b 1 >> "%OUTPUT_DIR%\start.bat"
echo ) >> "%OUTPUT_DIR%\start.bat"
echo. >> "%OUTPUT_DIR%\start.bat"
echo echo [信息] 正在启动后端服务... >> "%OUTPUT_DIR%\start.bat"
echo start "Forpath后端" /min cmd /c "cd /d backend ^&^& java -jar forpath-server.jar --spring.profiles.active=prod --spring.config.location=../config/application-prod.yml" >> "%OUTPUT_DIR%\start.bat"
echo. >> "%OUTPUT_DIR%\start.bat"
echo timeout /t 3 /nobreak ^>nul >> "%OUTPUT_DIR%\start.bat"
echo. >> "%OUTPUT_DIR%\start.bat"
echo echo [信息] 正在启动前端服务... >> "%OUTPUT_DIR%\start.bat"
echo start "Forpath前端" /min cmd /c "cd /d frontend ^&^& npx serve -s -l 80" >> "%OUTPUT_DIR%\start.bat"
echo. >> "%OUTPUT_DIR%\start.bat"
echo echo ======================================== >> "%OUTPUT_DIR%\start.bat"
echo echo   服务已启动 >> "%OUTPUT_DIR%\start.bat"
echo echo   访问地址: http://localhost >> "%OUTPUT_DIR%\start.bat"
echo echo   默认账号: admin / admin123 >> "%OUTPUT_DIR%\start.bat"
echo echo ======================================== >> "%OUTPUT_DIR%\start.bat"
echo pause >> "%OUTPUT_DIR%\start.bat"

echo [成功] 启动脚本创建完戞

:: 创建说明文件
echo # Forpath病理科质量管理系统 v1.0.0 > "%OUTPUT_DIR%\README.txt"
echo. >> "%OUTPUT_DIR%\README.txt"
echo 基于CNAS-CL02:2023标准的病理科质量管理平台 >> "%OUTPUT_DIR%\README.txt"
echo. >> "%OUTPUT_DIR%\README.txt"
echo ## 快速开始 >> "%OUTPUT_DIR%\README.txt"
echo. >> "%OUTPUT_DIR%\README.txt"
echo 双击 start.bat 启动系统 >> "%OUTPUT_DIR%\README.txt"
echo. >> "%OUTPUT_DIR%\README.txt"
echo ## 访问地址 >> "%OUTPUT_DIR%\README.txt"
echo - http://localhost >> "%OUTPUT_DIR%\README.txt"
echo - 默认账号: admin / admin123 >> "%OUTPUT_DIR%\README.txt"
echo. >> "%OUTPUT_DIR%\README.txt"
echo ## 目录结构 >> "%OUTPUT_DIR%\README.txt"
echo - frontend/ - 前端文件 >> "%OUTPUT_DIR%\README.txt"
echo - backend/ - 后端JAR包 >> "%OUTPUT_DIR%\README.txt"
echo - config/ - 配置文件 >> "%OUTPUT_DIR%\README.txt"
echo - data/ - 数据库 >> "%OUTPUT_DIR%\README.txt"
echo - uploads/ - 上传文件 >> "%OUTPUT_DIR%\README.txt"
echo - logs/ - 日志 >> "%OUTPUT_DIR%\README.txt"

:: 完成
echo.
echo ==========================================
echo   打包完成
echo ==========================================
echo.
echo 输出目录: %OUTPUT_DIR%
echo.
echo 启动方式:
echo   1. 进入 %OUTPUT_DIR%
echo   2. 双击 start.bat
echo   3. 访问 http://localhost
echo.
echo 注意事项:
echo   - 需要安装 Java 17 或更高版本
echo   - 需要安装 Node.js (用于前端服务)
echo   - 首次运行请修改 config/.env 中的 JWT_SECRET
echo   - 默认账号密码请在首次登录后修改
echo.
pause
