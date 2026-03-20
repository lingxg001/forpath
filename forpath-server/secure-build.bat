@echo off
chcp 65001 >nul
echo ===========================================
echo   Forpath 安全构建脚本
echo   (ProGuard + ClassLoader加密 + Agent)
echo ===========================================
echo.

set "PROJECT_DIR=%~dp0"
set "BUILD_DIR=%PROJECT_DIR%target"
set "CLASSES_DIR=%BUILD_DIR%\classes"

:: 检查Maven
where mvn >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到Maven，请安装Maven并添加到PATH
    pause
    exit /b 1
)

echo [步骤1/4] 编译项目...
cd /d "%PROJECT_DIR%"
call mvn clean compile -DskipTests
if errorlevel 1 (
    echo [错误] 编译失败
    pause
    exit /b 1
)
echo [√] 编译完成
echo.

echo [步骤2/4] 加密核心类文件...
echo.
echo 请输入加密密钥（建议32位以上随机字符串）:
set /p ENCRYPT_KEY=

if "%ENCRYPT_KEY%"=="" (
    echo [警告] 使用默认密钥（仅用于测试）
    set ENCRYPT_KEY=forpath-default-secure-key-2024
)

echo.
echo 正在加密以下包:
echo   - com.forpath.security
echo   - com.forpath.service.impl
echo   - com.forpath.utils
echo.

:: 运行加密工具
java -cp "%CLASSES_DIR%" com.forpath.utils.ClassEncryptor "%ENCRYPT_KEY%" "%CLASSES_DIR%" "com.forpath.security" "com.forpath.service.impl" "com.forpath.utils"

if errorlevel 1 (
    echo [错误] 加密失败
    pause
    exit /b 1
)

echo [√] 加密完成
echo.

echo [步骤3/4] 打包JAR（包含混淆）...
call mvn package -DskipTests

if errorlevel 1 (
    echo [错误] 打包失败
    pause
    exit /b 1
)

echo [√] 打包完成
echo.

echo [步骤4/4] 创建安全启动包...
set "OUTPUT_DIR=%PROJECT_DIR%..\Forpath-v1.0.0-Secure"
if exist "%OUTPUT_DIR%" rd /s /q "%OUTPUT_DIR%"
mkdir "%OUTPUT_DIR%"
mkdir "%OUTPUT_DIR%\config"
mkdir "%OUTPUT_DIR%\lib"

:: 复制混淆后的JAR
copy "%BUILD_DIR%\forpath-server-3.0.0-obfuscated.jar" "%OUTPUT_DIR%\forpath-server.jar" >nul

:: 复制加密配置模板
copy "%PROJECT_DIR%src\main\resources\application-encrypted.yml" "%OUTPUT_DIR%\config\application.yml" >nul

:: 复制Agent Manifest
(
echo Premain-Class: com.forpath.agent.SecurityAgent
echo Agent-Class: com.forpath.agent.SecurityAgent
echo Can-Redefine-Classes: true
echo Can-Retransform-Classes: true
echo Can-Set-Native-Method-Prefix: true
) > "%OUTPUT_DIR%\agent-manifest.txt"

echo [√] 安全包创建完成: %OUTPUT_DIR%
echo.

echo ===========================================
echo   构建完成！
echo ===========================================
echo.
echo 安全启动方式:
echo   1. 设置环境变量:
echo      set FORPATH_CLASSLOADER_KEY=%ENCRYPT_KEY%
echo.
echo   2. 设置Jasypt密钥:
echo      set JASYPT_ENCRYPTOR_PASSWORD=your-jasypt-key
echo.
echo   3. 启动服务:
echo      cd %OUTPUT_DIR%
echo      java -jar forpath-server.jar
echo.
echo 或使用安全启动脚本:
echo      start-secure.bat
echo.

pause
