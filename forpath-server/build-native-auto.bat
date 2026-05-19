@echo off
chcp 65001 >nul
echo ==========================================
echo  Forpath Native Image 自动构建脚本
echo ==========================================
echo.

set GRAALVM_VERSION=21.0.2
set GRAALVM_DIR=D:\graalvm-ce-java21-%GRAALVM_VERSION%

REM 检查是否已安装
if exist "%GRAALVM_DIR%\bin\java.exe" (
    echo [1/5] GraalVM已安装
    goto :BUILD
)

REM 检查是否有部分下载的文件
if exist "graalvm-ce-21.zip" (
    echo [1/5] 发现部分下载的GraalVM文件
    echo        正在验证文件完整性...
    
    for %%I in (graalvm-ce-17.zip) do set FILESIZE=%%~zI
    echo        文件大小: %FILESIZE% 字节
    
    if %FILESIZE% GTR 200000000 (
        echo        文件完整，开始解压...
        goto :EXTRACT
    ) else (
        echo        文件不完整，删除后重新下载...
        del /f /q graalvm-ce-21.zip
    )
)

REM 下载GraalVM
echo [1/5] 下载GraalVM CE %GRAALVM_VERSION%...
echo        下载地址: https://github.com/graalvm/graalvm-ce-builds/releases
echo        文件大小: ~280 MB
echo        这可能需要几分钟时间，请耐心等待...
echo.

REM 使用PowerShell下载
powershell -Command "& {$url='https://github.com/graalvm/graalvm-ce-builds/releases/download/jdk-%GRAALVM_VERSION%/graalvm-community-jdk-%GRAALVM_VERSION%_windows-x64_bin.zip';$output='graalvm-ce-21.zip';Write-Host '开始下载...';try {Invoke-WebRequest -Uri $url -OutFile $output -TimeoutSec 600} catch {Write-Host '主下载源失败，尝试备用源...';$url='https://download.oracle.com/graalvm/21/archive/graalvm-jdk-21.0.2_windows-x64_bin.zip';Invoke-WebRequest -Uri $url -OutFile $output -TimeoutSec 600};Write-Host '下载完成'}""

if not exist "graalvm-ce-17.zip" (
    echo [错误] 下载失败，请手动下载:
    echo        https://github.com/graalvm/graalvm-ce-builds/releases
    pause
    exit /b 1
)

:EXTRACT
echo.
echo [2/5] 解压GraalVM...
powershell -Command "& {Expand-Archive -Path 'graalvm-ce-21.zip' -DestinationPath 'D:\' -Force;Write-Host '解压完成'}""

REM 重命名目录
if exist "D:\graalvm-community-openjdk-%GRAALVM_VERSION%" (
    ren "D:\graalvm-community-openjdk-%GRAALVM_VERSION%" "graalvm-ce-java21-%GRAALVM_VERSION%"
) else if exist "D:\graalvm-jdk-21*" (
    for /d %%I in (D:\graalvm-jdk-21*) do (
        ren "%%I" "graalvm-ce-java21-%GRAALVM_VERSION%"
        goto :CHECK_INSTALL
    )
)

:CHECK_INSTALL
if not exist "%GRAALVM_DIR%\bin\java.exe" (
    echo [错误] GraalVM安装失败，目录未找到
    echo        请检查 D:\graalvm-ce-java21-%GRAALVM_VERSION%
    pause
    exit /b 1
)

echo [3/5] 安装native-image组件...
set JAVA_HOME=%GRAALVM_DIR%
set PATH=%JAVA_HOME%\bin;%PATH%

call %GRAALVM_DIR%\bin\gu install native-image

if errorlevel 1 (
    echo [警告] native-image安装可能失败，尝试继续...
)

:BUILD
echo.
echo [4/5] 验证GraalVM...
set JAVA_HOME=%GRAALVM_DIR%
set PATH=%JAVA_HOME%\bin;%PATH%

call java -version
echo.

if not exist "%GRAALVM_DIR%\bin\native-image.cmd" (
    echo [错误] native-image工具未找到
    echo        请手动运行: %GRAALVM_DIR%\bin\gu install native-image
    pause
    exit /b 1
)

echo [5/5] 开始构建Native Image...
echo        注意: 首次构建需要10-30分钟
echo.

cd /d "%~dp0"

call mvn clean native:compile -Pnative -DskipTests 2>&1 | tee build-native.log

if errorlevel 1 (
    echo.
    echo [错误] 构建失败，查看日志: build-native.log
    echo        常见错误:
    echo        1. 内存不足 - 增加MAVEN_OPTS=-Xmx8g
    echo        2. Visual Studio未安装 - 安装Build Tools
    echo        3. 缺少Windows SDK
    pause
    exit /b 1
)

echo.
echo ==========================================
echo [成功] Native Image构建完成!
echo ==========================================
echo.

if exist "target\forpath-server.exe" (
    echo 输出文件: target\forpath-server.exe
    echo 文件大小:
    dir target\forpath-server.exe | findstr forpath-server.exe
    echo.
    echo 使用方法:
    echo   .\target\forpath-server.exe
    echo.
    echo 特性:
    echo   - 启动速度: ~50ms
    echo   - 内存占用: ~150MB
    echo   - 无JVM依赖
    echo   - 机器码保护 (极难逆向)
    echo.
) else if exist "target\forpath-server" (
    echo 输出文件: target\forpath-server
    echo.
    echo 使用方法:
    echo   .\target\forpath-server
    echo.
)

pause
