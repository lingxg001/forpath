@echo off
chcp 65001 >nul
title Forpath 安全保护版启动器
echo.
echo ===========================================
echo   Forpath 病理科质量管理系统
echo   安全保护版启动器
echo   
@echo   保护级别: 
echo     [√] ProGuard代码混淆
echo     [√] Jasypt配置加密  
echo     [√] ClassLoader类加密
echo     [√] Java Agent反调试
echo ===========================================
echo.

set "JAR_FILE=forpath-server.jar"

:: 检查JAR文件
if not exist "%JAR_FILE%" (
    echo [错误] 未找到JAR文件: %JAR_FILE%
    pause
    exit /b 1
)

:: 检查并设置ClassLoader密钥
echo [检查] ClassLoader解密密钥...
if "%FORPATH_CLASSLOADER_KEY%"=="" (
    echo [!] 未设置环境变量 FORPATH_CLASSLOADER_KEY
    echo.
    echo 请输入ClassLoader解密密钥:
    set /p CLASSLOADER_KEY=
    if "!CLASSLOADER_KEY!"=="" (
        echo [错误] 密钥不能为空
        pause
        exit /b 1
    )
    set FORPATH_CLASSLOADER_KEY=!CLASSLOADER_KEY!
) else (
    echo [√] 使用环境变量 FORPATH_CLASSLOADER_KEY
)
echo.

:: 检查并设置Jasypt密钥
echo [检查] Jasypt配置加密密钥...
if "%JASYPT_ENCRYPTOR_PASSWORD%"=="" (
    echo [!] 未设置环境变量 JASYPT_ENCRYPTOR_PASSWORD
    echo.
    echo 请输入Jasypt加密密钥:
    set /p JASYPT_KEY=
    if "!JASYPT_KEY!"=="" (
        echo [警告] 使用默认密钥（仅用于测试）
        set JASYPT_KEY=forpath-default-key
    )
    set JASYPT_ENCRYPTOR_PASSWORD=!JASYPT_KEY!
) else (
    echo [√] 使用环境变量 JASYPT_ENCRYPTOR_PASSWORD
)
echo.

:: 计算JAR哈希（用于Agent完整性检查）
echo [计算] JAR文件完整性校验...
for /f "tokens=*" %%a in ('certutil -hashfile "%JAR_FILE%" SHA256 ^| findstr /v "CertUtil" ^| findstr /v "SHA256"') do (
    set JAR_HASH=%%a
    set JAR_HASH=!JAR_HASH: =!
)
echo [√] JAR哈希: %JAR_HASH:~0,16%...
echo.

:: 设置JVM参数
set "JVM_OPTS=-Xms512m -Xmx1024m"
set "AGENT_OPTS=-javaagent:%JAR_FILE%=hash=%JAR_HASH%;jar=%JAR_FILE%"
set "ENCRYPT_OPTS=-Dclassloader.key=%FORPATH_CLASSLOADER_KEY%"

echo ===========================================
echo   正在启动安全保护版服务...
echo ===========================================
echo.
echo JVM参数: %JVM_OPTS%
echo Agent参数: %AGENT_OPTS%
echo.

:: 启动服务
java %JVM_OPTS% %AGENT_OPTS% %ENCRYPT_OPTS% ^
     -jar %JAR_FILE% ^
     --spring.config.location=config/application.yml ^
     --jasypt.encryptor.password=%JASYPT_ENCRYPTOR_PASSWORD%

echo.
echo ===========================================
echo   服务已停止
echo ===========================================
pause
