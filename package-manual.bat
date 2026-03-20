@echo off
chcp 65001 >nul
title Forpath 系统手动打包

echo ==========================================
echo   Forpath 手动打包工具
echo ==========================================
echo.
echo 请确保已完成以下构建：
echo   1. 前端: cd forpath-web ^&^& npm run build
echo   2. 后端: cd forpath-server ^&^& mvn clean package -DskipTests
echo.
pause

set "PROJECT_DIR=%~dp0"
set "OUTPUT_DIR=%PROJECT_DIR%Forpath-v1.0.0"

echo.
echo [检查] 检查构建产物...

if not exist "%PROJECT_DIR%forpath-web\dist" (
    echo [错误] 前端构建产物不存在！
echo 请先执行: cd forpath-web ^&^& npm run build
    pause
    exit /b 1
)
echo [√] 前端构建产物存在

set "JAR_FOUND=0"
for %%f in (%PROJECT_DIR%forpath-server\target\*.jar) do (
    if not "%%~nf"=="" (
        if not "%%~nf"=="*-sources" (
            if not "%%~nf"=="*-javadoc" (
                set "JAR_FILE=%%f"
                set "JAR_FOUND=1"
            )
        )
    )
)

if %JAR_FOUND%==0 (
    echo [错误] 后端JAR文件不存在！
echo 请先执行: cd forpath-server ^&^& mvn clean package -DskipTests
    pause
    exit /b 1
)
echo [√] 后端JAR文件存在

echo.
echo [步骤1/3] 清理旧目录...
if exist "%OUTPUT_DIR%" rd /s /q "%OUTPUT_DIR%"
mkdir "%OUTPUT_DIR%"
echo [√] 完成

echo.
echo [步骤2/3] 复制文件...

:: 前端
xcopy /E /I /Q "%PROJECT_DIR%forpath-web\dist" "%OUTPUT_DIR%\frontend"
echo [√] 前端文件复制完戞

:: 后端
mkdir "%OUTPUT_DIR%\backend"
copy "%JAR_FILE%" "%OUTPUT_DIR%\backend\forpath-server.jar"
echo [√] 后端JAR复制完戞

:: 配置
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
echo [√] 配置文件创建完戞

:: 运行时目录
mkdir "%OUTPUT_DIR%\data"
mkdir "%OUTPUT_DIR%\uploads"
mkdir "%OUTPUT_DIR%\logs"
echo [√] 运行时目录创建完戞

echo.
echo [步骤3/3] 创建启动脚本...

:: Windows 启动脚本
echo @echo off > "%OUTPUT_DIR%\start.bat"
echo chcp 65001 ^>nul >> "%OUTPUT_DIR%\start.bat"
echo title Forpath 病理科质量管理系统 - v1.0.0 >> "%OUTPUT_DIR%\start.bat"
echo echo. >> "%OUTPUT_DIR%\start.bat"
echo echo ======================================== >> "%OUTPUT_DIR%\start.bat"
echo echo   Forpath 病理科质量管理系统 >> "%OUTPUT_DIR%\start.bat"
echo echo   版本: 1.0.0 >> "%OUTPUT_DIR%\start.bat"
echo echo ======================================== >> "%OUTPUT_DIR%\start.bat"
echo echo. >> "%OUTPUT_DIR%\start.bat"
echo cd /d "%%~dp0" >> "%OUTPUT_DIR%\start.bat"
echo. >> "%OUTPUT_DIR%\start.bat"
echo :: 检查Java >> "%OUTPUT_DIR%\start.bat"
echo java -version ^>nul 2^>^&1 >> "%OUTPUT_DIR%\start.bat"
echo if errorlevel 1 ( >> "%OUTPUT_DIR%\start.bat"
echo     echo [错误] 未找到Java，请安装Java 17 >> "%OUTPUT_DIR%\start.bat"
echo     pause >> "%OUTPUT_DIR%\start.bat"
echo     exit /b 1 >> "%OUTPUT_DIR%\start.bat"
echo ) >> "%OUTPUT_DIR%\start.bat"
echo. >> "%OUTPUT_DIR%\start.bat"
echo :: 启动后端 >> "%OUTPUT_DIR%\start.bat"
echo echo [信息] 正在启动后端服务... >> "%OUTPUT_DIR%\start.bat"
echo start "Forpath后端" /min cmd /c "cd backend ^&^& java -jar forpath-server.jar --spring.profiles.active=prod --spring.config.location=../config/application-prod.yml ^>^> ../logs/backend.log 2^>^&1" >> "%OUTPUT_DIR%\start.bat"
echo timeout /t 3 /nobreak ^>nul >> "%OUTPUT_DIR%\start.bat"
echo. >> "%OUTPUT_DIR%\start.bat"
echo :: 启动前端 >> "%OUTPUT_DIR%\start.bat"
echo echo [信息] 正在启动前端服务... >> "%OUTPUT_DIR%\start.bat"
echo start "Forpath前端" /min cmd /c "cd frontend ^&^& npx serve -s -l 80 ^>^> ../logs/frontend.log 2^>^&1" >> "%OUTPUT_DIR%\start.bat"
echo. >> "%OUTPUT_DIR%\start.bat"
echo echo ======================================== >> "%OUTPUT_DIR%\start.bat"
echo echo 服务已启动 >> "%OUTPUT_DIR%\start.bat"
echo echo. >> "%OUTPUT_DIR%\start.bat"
echo echo 访问地址: http://localhost >> "%OUTPUT_DIR%\start.bat"
echo echo API地址: http://localhost:8080 >> "%OUTPUT_DIR%\start.bat"
echo echo 默认账号: admin / admin123 >> "%OUTPUT_DIR%\start.bat"
echo echo. >> "%OUTPUT_DIR%\start.bat"
echo echo 控制面板 >> "%OUTPUT_DIR%\start.bat"
echo echo   - 后端日志: logs/backend.log >> "%OUTPUT_DIR%\start.bat"
echo echo   - 前端日志: logs/frontend.log >> "%OUTPUT_DIR%\start.bat"
echo echo   - 数据库: data/forpath.mv.db >> "%OUTPUT_DIR%\start.bat"
echo echo   - 上传文件: uploads/ >> "%OUTPUT_DIR%\start.bat"
echo echo ======================================== >> "%OUTPUT_DIR%\start.bat"
echo echo. >> "%OUTPUT_DIR%\start.bat"
echo pause >> "%OUTPUT_DIR%\start.bat"

:: 停止脚本
echo @echo off > "%OUTPUT_DIR%\stop.bat"
echo title 停止Forpath服务 >> "%OUTPUT_DIR%\stop.bat"
echo echo 正在停止服务... >> "%OUTPUT_DIR%\stop.bat"
echo taskkill /F /FI "WINDOWTITLE eq Forpath后端*" ^>nul 2^>^&1 >> "%OUTPUT_DIR%\stop.bat"
echo taskkill /F /FI "WINDOWTITLE eq Forpath前端*" ^>nul 2^>^&1 >> "%OUTPUT_DIR%\stop.bat"
echo echo 服务已停止 >> "%OUTPUT_DIR%\stop.bat"
echo pause >> "%OUTPUT_DIR%\stop.bat"

echo [√] 启动脚本创建完戞

:: 说明文件
echo # Forpath病理科质量管理系统 v1.0.0 > "%OUTPUT_DIR%\README.txt"
echo. >> "%OUTPUT_DIR%\README.txt"
echo ## 快速启动 >> "%OUTPUT_DIR%\README.txt"
echo 1. 确保已安装 Java 17+ 和 Node.js >> "%OUTPUT_DIR%\README.txt"
echo 2. 双击 start.bat 启动系统 >> "%OUTPUT_DIR%\README.txt"
echo 3. 访问 http://localhost >> "%OUTPUT_DIR%\README.txt"
echo. >> "%OUTPUT_DIR%\README.txt"
echo ## 目录说明 >> "%OUTPUT_DIR%\README.txt"
echo - frontend/ - 前端静态文件 >> "%OUTPUT_DIR%\README.txt"
echo - backend/ - 后端JAR包 >> "%OUTPUT_DIR%\README.txt"
echo - config/ - 配置文件 >> "%OUTPUT_DIR%\README.txt"
echo - data/ - 数据库文件(H2) >> "%OUTPUT_DIR%\README.txt"
echo - uploads/ - 上传文件 >> "%OUTPUT_DIR%\README.txt"
echo - logs/ - 运行日志 >> "%OUTPUT_DIR%\README.txt"
echo. >> "%OUTPUT_DIR%\README.txt"
echo ## 安全配置 >> "%OUTPUT_DIR%\README.txt"
echo 1. 修改 config/.env 中的 JWT_SECRET >> "%OUTPUT_DIR%\README.txt"
echo 2. 首次登录后修改默认密码 >> "%OUTPUT_DIR%\README.txt"
echo 3. 建议配置HTTPS >> "%OUTPUT_DIR%\README.txt"
echo [√] 说明文件创建完戞

echo.
echo ==========================================
echo   打包完成
echo ==========================================
echo.
echo 输出目录: %OUTPUT_DIR%
echo.
echo 文件结构:
dir /b /s "%OUTPUT_DIR%"
echo.
echo 使用说明:
echo   1. 进入 %OUTPUT_DIR%
echo   2. 双击 start.bat 启动
echo   3. 访问 http://localhost
echo.
echo 注意事项:
echo   - 需要 Java 17+ 和 Node.js
echo   - 首次运行请修改 JWT_SECRET
echo   - 默认账号: admin / admin123
echo.
pause
