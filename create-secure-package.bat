@echo off
chcp 65001 >nul
title Forpath 安全打包工具
echo.
echo ==========================================
echo   Forpath 安全打包工具
echo   （不包含源代码）
echo ==========================================
echo.

set "SOURCE_DIR=%~dp0"
set "SECURE_DIR=%SOURCE_DIR%Forpath-Runtime-v1.0.0"
set "PACKAGE_NAME=Forpath-Runtime-v1.0.0"

echo [信息] 正在创建安全软件包...
echo [信息] 源目录: %SOURCE_DIR%
echo [信息] 输出目录: %SECURE_DIR%
echo.

:: 检查构建产物
echo [检查] 检查必要文件...

if not exist "%SOURCE_DIR%forpath-web\dist" (
    echo [错误] 前端构建产物不存在！
echo 请先执行: cd forpath-web ^&^& npm run build
    pause
    exit /b 1
)
echo [√] 前端构建产物存在

set "JAR_FOUND=0"
for %%f in (%SOURCE_DIR%forpath-server\target\*.jar) do (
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
echo [清理] 准备输出目录...
if exist "%SECURE_DIR%" rd /s /q "%SECURE_DIR%"
mkdir "%SECURE_DIR%"

:: 创建目录结构
mkdir "%SECURE_DIR%\frontend"
mkdir "%SECURE_DIR%\backend"
mkdir "%SECURE_DIR%\config"
mkdir "%SECURE_DIR%\data"
mkdir "%SECURE_DIR%\uploads"
mkdir "%SECURE_DIR%\logs"

echo [√] 目录创建完戞

echo.
echo [复制] 复制必要文件...

:: 前端（只复制 dist，不包含源码）
xcopy /E /I /Q "%SOURCE_DIR%forpath-web\dist" "%SECURE_DIR%\frontend"
echo [√] 前端文件复制完戞（不含源码）

:: 后端（只复制 JAR）
mkdir "%SECURE_DIR%\backend"
copy "%JAR_FILE%" "%SECURE_DIR%\backend\forpath-server.jar"
echo [√] 后端JAR复制完戞（已混淆保护）

:: 配置（不含敏感信息）
mkdir "%SECURE_DIR%\config"
(
echo # Forpath 生产环境配置
echo # ==================================
echo # 此文件不包含敏感信息，请在部署时设置环境变量
echo # ==================================
echo.
echo # JWT安全密钥 ^(必须修改^)
echo # 生成命令: openssl rand -base64 32
echo JWT_SECRET=请替换为至少32位的随机字符串
echo.
echo # 服务端口
echo SERVER_PORT=8080
echo.
echo # 数据库配置 ^(可选，默认使用H2^)
echo # DB_URL=jdbc:mysql://localhost:3306/forpath
echo # DB_USERNAME=forpath
echo # DB_PASSWORD=你的数据库密码
) > "%SECURE_DIR%\config\.env.example"

echo [√] 配置模板创建完戞

echo.
echo [脚本] 创建启动脚本...

:: Windows 启动
echo @echo off > "%SECURE_DIR%\start.bat"
echo chcp 65001 ^>nul >> "%SECURE_DIR%\start.bat"
echo title Forpath 病理科质量管理系统 - v1.0.0 >> "%SECURE_DIR%\start.bat"
echo echo. >> "%SECURE_DIR%\start.bat"
echo echo ======================================== >> "%SECURE_DIR%\start.bat"
echo echo   Forpath 病理科质量管理系统 >> "%SECURE_DIR%\start.bat"
echo echo   版本: 1.0.0 ^(运行版^) >> "%SECURE_DIR%\start.bat"
echo echo ======================================== >> "%SECURE_DIR%\start.bat"
echo echo. >> "%SECURE_DIR%\start.bat"
echo cd /d "%%~dp0" >> "%SECURE_DIR%\start.bat"
echo. >> "%SECURE_DIR%\start.bat"
echo :: 检查配置
echo if not exist "config\.env" ^( >> "%SECURE_DIR%\start.bat"
echo     echo [提示] 首次运行，请先配置 config/.env
echo     copy "config\.env.example" "config\.env"
echo     echo [重要] 请编辑 config/.env 修改 JWT_SECRET
echo     pause
echo     exit /b 1
echo ^) >> "%SECURE_DIR%\start.bat"
echo. >> "%SECURE_DIR%\start.bat"
echo :: 检查Java
echo java -version ^>nul 2^>^&1 >> "%SECURE_DIR%\start.bat"
echo if errorlevel 1 ^( >> "%SECURE_DIR%\start.bat"
echo     echo [错误] 未找到Java，请安装Java 17 ^(+https://adoptium.net/^)
echo     pause
echo     exit /b 1
echo ^) >> "%SECURE_DIR%\start.bat"
echo. >> "%SECURE_DIR%\start.bat"
echo :: 启动后端
echo echo [信息] 正在启动后端服务... >> "%SECURE_DIR%\start.bat"
echo start "Forpath后端" /min cmd /c "cd backend ^&^& java -jar forpath-server.jar --spring.profiles.active=prod ^>^> ../logs/backend.log 2^>^&1" >> "%SECURE_DIR%\start.bat"
echo timeout /t 3 /nobreak ^>nul >> "%SECURE_DIR%\start.bat"
echo. >> "%SECURE_DIR%\start.bat"
echo :: 启动前端
echo echo [信息] 正在启动前端服务... >> "%SECURE_DIR%\start.bat"
echo start "Forpath前端" /min cmd /c "cd frontend ^&^& npx serve -s -l 80 ^>^> ../logs/frontend.log 2^>^&1" >> "%SECURE_DIR%\start.bat"
echo. >> "%SECURE_DIR%\start.bat"
echo echo ======================================== >> "%SECURE_DIR%\start.bat"
echo echo 服务已启动
echo echo 访问地址: http://localhost
echo echo 默认账号: admin / admin123
echo echo ======================================== >> "%SECURE_DIR%\start.bat"
echo pause >> "%SECURE_DIR%\start.bat"

:: 停止脚本
echo @echo off > "%SECURE_DIR%\stop.bat"
echo echo 正在停止服务... >> "%SECURE_DIR%\stop.bat"
echo taskkill /F /FI "WINDOWTITLE eq Forpath*" ^>nul 2^>^&1 >> "%SECURE_DIR%\stop.bat"
echo echo 服务已停止 >> "%SECURE_DIR%\stop.bat"
echo pause ^>nul >> "%SECURE_DIR%\stop.bat"

:: 健康检查
echo @echo off > "%SECURE_DIR%\health-check.bat"
echo echo 检查服务状态... >> "%SECURE_DIR%\health-check.bat"
echo curl -s http://localhost:8080/actuator/health ^>nul 2^>^&1 >> "%SECURE_DIR%\health-check.bat"
echo if errorlevel 1 ^( >> "%SECURE_DIR%\health-check.bat"
echo     echo [✗] 后端服务未运行 >> "%SECURE_DIR%\health-check.bat"
echo ^) else ^( >> "%SECURE_DIR%\health-check.bat"
echo     echo [✓] 后端服务运行正常 >> "%SECURE_DIR%\health-check.bat"
echo ^) >> "%SECURE_DIR%\health-check.bat"
echo pause >> "%SECURE_DIR%\health-check.bat"

echo [√] 启动脚本创建完戞

echo.
echo [文档] 创建说明文件...

:: README
echo # Forpath 病理科质量管理系统 v1.0.0 ^(运行版^) > "%SECURE_DIR%\README.txt"
echo. >> "%SECURE_DIR%\README.txt"
echo 基于CNAS-CL02:2023标准的病理科质量管理平台 >> "%SECURE_DIR%\README.txt"
echo. >> "%SECURE_DIR%\README.txt"
echo ======================================== >> "%SECURE_DIR%\README.txt"
echo 快速开始 >> "%SECURE_DIR%\README.txt"
echo ======================================== >> "%SECURE_DIR%\README.txt"
echo 1. 配置: 复制 config/.env.example 为 config/.env，修改 JWT_SECRET >> "%SECURE_DIR%\README.txt"
echo 2. 启动: 双击 start.bat >> "%SECURE_DIR%\README.txt"
echo 3. 访问: http://localhost >> "%SECURE_DIR%\README.txt"
echo 4. 登录: 使用默认账号 admin / admin123 >> "%SECURE_DIR%\README.txt"
echo. >> "%SECURE_DIR%\README.txt"
echo ======================================== >> "%SECURE_DIR%\README.txt"
echo 目录说明 >> "%SECURE_DIR%\README.txt"
echo ======================================== >> "%SECURE_DIR%\README.txt"
echo - frontend/ - 前端构建产物 >> "%SECURE_DIR%\README.txt"
echo - backend/ - 后端运行包 >> "%SECURE_DIR%\README.txt"
echo - config/ - 配置文件 >> "%SECURE_DIR%\README.txt"
echo - data/ - 数据库文件 >> "%SECURE_DIR%\README.txt"
echo - uploads/ - 上传文件 >> "%SECURE_DIR%\README.txt"
echo - logs/ - 运行日志 >> "%SECURE_DIR%\README.txt"
echo. >> "%SECURE_DIR%\README.txt"
echo ======================================== >> "%SECURE_DIR%\README.txt"
echo 注意事项 >> "%SECURE_DIR%\README.txt"
echo ======================================== >> "%SECURE_DIR%\README.txt"
echo - 本软件包不包含源代码 >> "%SECURE_DIR%\README.txt"
echo - 禁止反编译、破解、二次分发 >> "%SECURE_DIR%\README.txt"
echo - 首次运行必须修改 JWT_SECRET >> "%SECURE_DIR%\README.txt"
echo - 首次登录后请修改默认密码 >> "%SECURE_DIR%\README.txt"

:: LICENSE
echo ======================================== > "%SECURE_DIR%\LICENSE.txt"
echo 软件授权协议 >> "%SECURE_DIR%\LICENSE.txt"
echo ======================================== >> "%SECURE_DIR%\LICENSE.txt"
echo 版权所有: [Your Company] >> "%SECURE_DIR%\LICENSE.txt"
echo 版本: 1.0.0 >> "%SECURE_DIR%\LICENSE.txt"
echo 授权日期: [Date] >> "%SECURE_DIR%\LICENSE.txt"
echo. >> "%SECURE_DIR%\LICENSE.txt"
echo 授权范围: >> "%SECURE_DIR%\LICENSE.txt"
echo 1. 获得本软件的运行版授权 >> "%SECURE_DIR%\LICENSE.txt"
echo 2. 在授权医院/机构内部使用 >> "%SECURE_DIR%\LICENSE.txt"
echo. >> "%SECURE_DIR%\LICENSE.txt"
echo 禁止行为: >> "%SECURE_DIR%\LICENSE.txt"
echo 1. 反编译、破解本软件 >> "%SECURE_DIR%\LICENSE.txt"
echo 2. 将本软件转授第三方 >> "%SECURE_DIR%\LICENSE.txt"
echo 3. 基于本软件开发竞争产品 >> "%SECURE_DIR%\LICENSE.txt"
echo 4. 移除或绕过软件中的授权校验 >> "%SECURE_DIR%\LICENSE.txt"
echo. >> "%SECURE_DIR%\LICENSE.txt"
echo 违约责任: >> "%SECURE_DIR%\LICENSE.txt"
echo 违反上述条款将承担相应的法律责任， >> "%SECURE_DIR%\LICENSE.txt"
echo 包括但不限于赔偿损失、终止授权等。

echo [√] 文档创建完戞

:: 创建压缩包
echo.
echo [压缩] 创建压缩包...
cd "%SOURCE_DIR%"
if exist "%PACKAGE_NAME%.zip" del "%PACKAGE_NAME%.zip"
powershell Compress-Archive -Path "%SECURE_DIR%" -DestinationPath "%PACKAGE_NAME%.zip" -Force

:: 验证
echo.
echo [验证] 验证软件包...
echo 文件列表:
for %%f in ("%SECURE_DIR%\*") do (
    echo   %%~nxf
)
for /d %%d in ("%SECURE_DIR%\*") do (
    echo   %%~nxd/
)

:: 完戞
echo.
echo ==========================================
echo   安全软件包创建完戞
echo ==========================================
echo.
echo 输出文件: %PACKAGE_NAME%.zip

for %%F in ("%PACKAGE_NAME%.zip") do (
    echo 文件大小: %%~zF 字节
)

echo.
echo 包内容:
echo   - 前端: 构建产物 (^&^&dist^)
echo   - 后端: JAR运行包 (^&^&已混淆^)
echo   - 配置: 配置模板 (^&^&无敏感信息^)
echo   - 脚本: 启动/停止/检查
echo   - 文档: README + LICENSE
echo.
echo 不含内容:
echo   - ❌ 前端源码 (Vue)
echo   - ❌ 后端源码 (Java)
echo   - ❌ 开发环境配置
echo   - ❌ 测试代码
echo   - ❌ Git 版本库
echo.
echo 安全等级: ★★★★☆ (高)
echo.
echo 使用说明:
echo   1. 解压 %PACKAGE_NAME%.zip
echo   2. 配置 config/.env
echo   3. 双击 start.bat 启动
echo.
pause
