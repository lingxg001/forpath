@echo off
chcp 65001 >nul
title Forpath 软件封装工具 v1.0
echo.
echo ==========================================
echo   Forpath 病理科质量管理系统
echo   软件封装工具
echo   版本: 1.0.0
echo ==========================================
echo.

set "SOURCE_DIR=%~dp0"
set "PACKAGE_DIR=%SOURCE_DIR%Forpath-v1.0.0"
set "PACKAGE_NAME=Forpath-v1.0.0-Release"

echo [信息] 正在创建软件包...
echo [信息] 源目录: %SOURCE_DIR%
echo [信息] 输出目录: %PACKAGE_DIR%
echo.

:: 清理旧目录
if exist "%PACKAGE_DIR%" (
    echo [信息] 清理旧目录...
    rd /s /q "%PACKAGE_DIR%"
)

:: 创建目录结构
echo [信息] 创建目录结构...
mkdir "%PACKAGE_DIR%"
mkdir "%PACKAGE_DIR%\frontend"
mkdir "%PACKAGE_DIR%\backend"
mkdir "%PACKAGE_DIR%\config"
mkdir "%PACKAGE_DIR%\data"
mkdir "%PACKAGE_DIR%\uploads"
mkdir "%PACKAGE_DIR%\logs"
mkdir "%PACKAGE_DIR%\deploy"
mkdir "%PACKAGE_DIR%\source\forpath-web"
mkdir "%PACKAGE_DIR%\source\forpath-server"

:: 复制前端代码
echo [信息] 复制前端代码...
xcopy /E /I /Q "%SOURCE_DIR%forpath-web\src" "%PACKAGE_DIR%\source\forpath-web\src" >nul
xcopy /E /I /Q "%SOURCE_DIR%forpath-web\public" "%PACKAGE_DIR%\source\forpath-web\public" >nul 2>nul
copy "%SOURCE_DIR%forpath-web\package.json" "%PACKAGE_DIR%\source\forpath-web\" >nul
copy "%SOURCE_DIR%forpath-web\vite.config.ts" "%PACKAGE_DIR%\source\forpath-web\" >nul 2>nul
copy "%SOURCE_DIR%forpath-web\tsconfig.json" "%PACKAGE_DIR%\source\forpath-web\" >nul 2>nul
copy "%SOURCE_DIR%forpath-web\index.html" "%PACKAGE_DIR%\source\forpath-web\" >nul 2>nul

:: 复制后端代码
echo [信息] 复制后端代码...
xcopy /E /I /Q "%SOURCE_DIR%forpath-server\src" "%PACKAGE_DIR%\source\forpath-server\src" >nul
copy "%SOURCE_DIR%forpath-server\pom.xml" "%PACKAGE_DIR%\source\forpath-server\" >nul

:: 复制配置文件
echo [信息] 复制配置文件...
copy "%SOURCE_DIR%docker-compose.yml" "%PACKAGE_DIR%\" >nul 2>nul
copy "%SOURCE_DIR%nginx.conf" "%PACKAGE_DIR%\" >nul 2>nul
copy "%SOURCE_DIR%package.json" "%PACKAGE_DIR%\" >nul 2>nul

:: 创建配置
echo [信息] 创建配置文件...
(
echo # Forpath 生产环境配置
echo # 请修改以下配置后再启动系统
echo.
echo # JWT安全密钥（必须修改）
echo JWT_SECRET=your_very_long_and_secure_secret_key_here_at_least_32_chars
echo.
echo # 服务端口
echo SERVER_PORT=8080
echo.
echo # 数据库配置（可选）
echo # DB_URL=jdbc:mysql://localhost:3306/forpath
echo # DB_USERNAME=forpath
echo # DB_PASSWORD=your_password
) > "%PACKAGE_DIR%\config\.env"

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
echo   secret: ${JWT_SECRET:change_me_in_production}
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
) > "%PACKAGE_DIR%\config\application-prod.yml"

:: 创建启动脚本
echo [信息] 创建启动脚本...

:: Windows 启动
echo @echo off > "%PACKAGE_DIR%\start.bat"
echo chcp 65001 ^>nul >> "%PACKAGE_DIR%\start.bat"
echo title Forpath 病理科质量管理系统 >> "%PACKAGE_DIR%\start.bat"
echo echo. >> "%PACKAGE_DIR%\start.bat"
echo echo ======================================== >> "%PACKAGE_DIR%\start.bat"
echo echo   Forpath 病理科质量管理系统
echo echo   版本: 1.0.0
echo echo ======================================== >> "%PACKAGE_DIR%\start.bat"
echo echo. >> "%PACKAGE_DIR%\start.bat"
echo cd /d "%%~dp0" >> "%PACKAGE_DIR%\start.bat"
echo. >> "%PACKAGE_DIR%\start.bat"
echo :: 检查Java
echo java -version ^>nul 2^>^&1 >> "%PACKAGE_DIR%\start.bat"
echo if errorlevel 1 (
echo     echo [错误] 未找到Java，请安装Java 17
echo     pause
echo     exit /b 1
echo ) >> "%PACKAGE_DIR%\start.bat"
echo. >> "%PACKAGE_DIR%\start.bat"
echo :: 检查Node.js
echo node -version ^>nul 2^>^&1 >> "%PACKAGE_DIR%\start.bat"
echo if errorlevel 1 (
echo     echo [错误] 未找到Node.js
echo     pause
echo     exit /b 1
echo ) >> "%PACKAGE_DIR%\start.bat"
echo. >> "%PACKAGE_DIR%\start.bat"
echo :: 检查构建产物
echo if not exist "frontend\package.json" (
echo     echo [信息] 前端未构建，开始构建... >> "%PACKAGE_DIR%\start.bat"
echo     cd source\forpath-web
echo     call npm install
echo     call npm run build
echo     xcopy /E /I /Q "dist\*" "..\..\frontend\"
echo     cd ..\..
echo ) >> "%PACKAGE_DIR%\start.bat"
echo. >> "%PACKAGE_DIR%\start.bat"
echo if not exist "backend\forpath-server.jar" (
echo     echo [信息] 后端未构建，开始构建... >> "%PACKAGE_DIR%\start.bat"
echo     cd source\forpath-server
echo     call mvn clean package -DskipTests -P prod
echo     copy "target\*.jar" "..\..\backend\forpath-server.jar"
echo     cd ..\..
echo ) >> "%PACKAGE_DIR%\start.bat"
echo. >> "%PACKAGE_DIR%\start.bat"
echo :: 启动服务
echo echo [信息] 启动后端服务... >> "%PACKAGE_DIR%\start.bat"
echo start "Forpath后端" /min cmd /c "cd backend ^&^& java -jar forpath-server.jar --spring.profiles.active=prod --spring.config.location=../config/application-prod.yml" >> "%PACKAGE_DIR%\start.bat"
echo timeout /t 3 /nobreak ^>nul >> "%PACKAGE_DIR%\start.bat"
echo. >> "%PACKAGE_DIR%\start.bat"
echo echo [信息] 启动前端服务... >> "%PACKAGE_DIR%\start.bat"
echo start "Forpath前端" /min cmd /c "cd frontend ^&^& npx serve -s -l 80" >> "%PACKAGE_DIR%\start.bat"
echo. >> "%PACKAGE_DIR%\start.bat"
echo echo ======================================== >> "%PACKAGE_DIR%\start.bat"
echo echo 服务已启动
echo echo 访问: http://localhost
echo echo 账号: admin / admin123
echo ======================================== >> "%PACKAGE_DIR%\start.bat"
echo pause >> "%PACKAGE_DIR%\start.bat"

:: Linux/Mac 启动
echo #!/bin/bash > "%PACKAGE_DIR%\start.sh"
echo cd "$(dirname "$0")" >> "%PACKAGE_DIR%\start.sh"
echo echo "Forpath 病理科质量管理系统" >> "%PACKAGE_DIR%\start.sh"
echo echo "=======================================" >> "%PACKAGE_DIR%\start.sh"
echo mkdir -p data uploads logs >> "%PACKAGE_DIR%\start.sh"
echo echo "启动后端..." >> "%PACKAGE_DIR%\start.sh"
echo java -jar backend/forpath-server.jar --spring.profiles.active=prod ^&gt; logs/backend.log 2^>&1 ^& >> "%PACKAGE_DIR%\start.sh"
echo echo $! ^> .backend.pid >> "%PACKAGE_DIR%\start.sh"
echo echo "启动前端..." >> "%PACKAGE_DIR%\start.sh"
echo npx serve -s frontend -l 3000 ^&gt; logs/frontend.log 2^>&1 ^& >> "%PACKAGE_DIR%\start.sh"
echo echo $! ^> .frontend.pid >> "%PACKAGE_DIR%\start.sh"
echo echo "服务已启动: http://localhost:3000" >> "%PACKAGE_DIR%\start.sh"

:: 停止脚本
echo @echo off > "%PACKAGE_DIR%\stop.bat"
echo taskkill /F /FI "WINDOWTITLE eq Forpath*" ^>nul 2^>^&1
echo echo 服务已停止
echo pause >nul

:: Linux/Mac 停止
echo #!/bin/bash > "%PACKAGE_DIR%\stop.sh"
echo if [ -f .backend.pid ]; then kill $(cat .backend.pid) 2>/dev/null; rm .backend.pid; fi >> "%PACKAGE_DIR%\stop.sh"
echo if [ -f .frontend.pid ]; then kill $(cat .frontend.pid) 2>/dev/null; rm .frontend.pid; fi >> "%PACKAGE_DIR%\stop.sh"
echo echo "服务已停止"

:: 创建README
echo [信息] 创建说明文件...
echo # Forpath 病理科质量管理系统 v1.0.0 > "%PACKAGE_DIR%\README.txt"
echo. >> "%PACKAGE_DIR%\README.txt"
echo 基于CNAS-CL02:2023标准的病理科质量管理平台 >> "%PACKAGE_DIR%\README.txt"
echo. >> "%PACKAGE_DIR%\README.txt"
echo ## 快速开始 >> "%PACKAGE_DIR%\README.txt"
echo. >> "%PACKAGE_DIR%\README.txt"
echo ### 方式一: Windows >> "%PACKAGE_DIR%\README.txt"
echo 1. 确保已安装 Java 17+ 和 Node.js >> "%PACKAGE_DIR%\README.txt"
echo 2. 双击 start.bat >> "%PACKAGE_DIR%\README.txt"
echo 3. 访问 http://localhost >> "%PACKAGE_DIR%\README.txt"
echo. >> "%PACKAGE_DIR%\README.txt"
echo ### 方式二: Docker >> "%PACKAGE_DIR%\README.txt"
echo docker-compose up -d >> "%PACKAGE_DIR%\README.txt"
echo. >> "%PACKAGE_DIR%\README.txt"
echo ## 目录结构 >> "%PACKAGE_DIR%\README.txt"
echo - source/ - 源代码 >> "%PACKAGE_DIR%\README.txt"
echo - frontend/ - 前端构建产物 (自动生成) >> "%PACKAGE_DIR%\README.txt"
echo - backend/ - 后端JAR包 (自动生成) >> "%PACKAGE_DIR%\README.txt"
echo - config/ - 配置文件 >> "%PACKAGE_DIR%\README.txt"
echo - data/ - 数据库 >> "%PACKAGE_DIR%\README.txt"
echo - uploads/ - 上传文件 >> "%PACKAGE_DIR%\README.txt"
echo - logs/ - 日志 >> "%PACKAGE_DIR%\README.txt"
echo. >> "%PACKAGE_DIR%\README.txt"
echo ## 安全配置 >> "%PACKAGE_DIR%\README.txt"
echo 1. 修改 config/.env 中的 JWT_SECRET >> "%PACKAGE_DIR%\README.txt"
echo 2. 首次登录后修改默认密码 >> "%PACKAGE_DIR%\README.txt"
echo 3. 配置HTTPS >> "%PACKAGE_DIR%\README.txt"
echo. >> "%PACKAGE_DIR%\README.txt"
echo ## 默认账号 >> "%PACKAGE_DIR%\README.txt"
echo - 用户名: admin >> "%PACKAGE_DIR%\README.txt"
echo - 密码: admin123 >> "%PACKAGE_DIR%\README.txt"

:: 创建安装说明
echo [信息] 创建安装说明...
(
echo # 安装说昁
echo.
echo ## 系统要求
echo.
echo - Windows 10/11 或 Linux/macOS
echo - Java 17+ ^(JDK^)
echo - Node.js 18+ ^(npm^)
echo - Maven 3.8+ ^(构建后端^)
echo - 推荔: 4GB RAM, 2核CPU, 50GB磁盘
echo.
echo ## 安装步骤
echo.
echo 1. 解压软件包到目标目录
echo 2. 双击 start.bat ^(Windows^) 或 ./start.sh ^(Linux/Mac^)
echo 3. 等待构建和启动完戞
echo 4. 访问 http://localhost
echo 5. 使用默认账号登录
echo.
echo ## 配置文件
echo.
echo - config/.env - 环境变量
echo - config/application-prod.yml - 应用配置
echo.
echo ## 常见问题
echo.
echo Q: 缺少Java?
echo A: 下载安装 JDK 17: https://adoptium.net/
echo.
echo Q: 缺少Node.js?
echo A: 下载安装: https://nodejs.org/ ^(LTS版本^)
echo.
echo Q: 缺少Maven?
echo A: 下载安装: https://maven.apache.org/
echo.
echo ## 技术支持
echo.
echo 邮箱: support@forpath.com
) > "%PACKAGE_DIR%\INSTALL.txt"

:: 创建压缩包
echo.
echo [信息] 创建压缩包...
cd "%SOURCE_DIR%"
if exist "%PACKAGE_NAME%.zip" del "%PACKAGE_NAME%.zip"
powershell Compress-Archive -Path "%PACKAGE_DIR%" -DestinationPath "%PACKAGE_NAME%.zip" -Force

:: 完戞
echo.
echo ==========================================
echo   软件封装完戞
echo ==========================================
echo.
echo 输出文件: %PACKAGE_NAME%.zip
echo 输出目录: %PACKAGE_DIR%
echo.
echo 文件大小:
for %%F in ("%PACKAGE_NAME%.zip") do (
    echo   %%~zF 字节
)
echo.
echo 安装说明:
echo   1. 解压 %PACKAGE_NAME%.zip
echo   2. 进入 Forpath-v1.0.0 目录
echo   3. 双击 start.bat 启动
echo   4. 访问 http://localhost
echo.
pause
