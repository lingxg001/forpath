@echo off
chcp 65001 >nul
echo ==========================================
echo  Forpath GraalVM Native Image 构建脚本
echo ==========================================
echo.

REM 检查GraalVM
if not exist "D:\graalvm-ce-java21-21.0.2" (
    echo [错误] GraalVM未找到，请先安装GraalVM Java 21
    echo 下载地址: https://github.com/graalvm/graalvm-ce-builds/releases
    pause
    exit /b 1
)

REM 设置环境变量
set JAVA_HOME=D:\graalvm-ce-java21-21.0.2
set PATH=%JAVA_HOME%\bin;%PATH%

REM 验证GraalVM
echo [1/5] 验证GraalVM环境...
java -version
if errorlevel 1 (
    echo [错误] GraalVM配置失败
    pause
    exit /b 1
)

REM 检查native-image工具
if not exist "%JAVA_HOME%\bin\native-image.cmd" (
    echo [2/5] 安装Native Image组件...
    call %JAVA_HOME%\bin\gu.cmd install native-image
    if errorlevel 1 (
        echo [错误] Native Image安装失败
        pause
        exit /b 1
    )
) else (
    echo [2/5] Native Image工具已就绪
)

REM 清理并编译
echo [3/5] 执行AOT处理...
call mvn clean process-aot -DskipTests
if errorlevel 1 (
    echo [错误] AOT处理失败
    pause
    exit /b 1
)

REM 构建Native Image
echo [4/5] 构建原生可执行文件...
echo 注意: 此过程可能需要10-30分钟，请耐心等待...
call mvn native:compile -Pnative -DskipTests
if errorlevel 1 (
    echo [错误] Native编译失败
    pause
    exit /b 1
)

REM 检查输出
echo [5/5] 检查构建结果...
if exist "target\forpath-server" (
    echo.
    echo ==========================================
    echo [成功] Native可执行文件构建完成!
    echo ==========================================
    echo.
    echo 输出文件: target\forpath-server.exe
    echo.
    echo 文件信息:
    dir target\forpath-server.exe 2>nul || dir target\forpath-server 2>nul
    echo.
    echo 使用方法:
    echo   直接运行: target\forpath-server.exe
    echo   或复制到部署目录使用
    echo.
    echo 特性:
    echo   - 启动速度极快 (~50ms)
    echo   - 无JVM依赖
    echo   - 机器码级别保护 (极难逆向)
    echo   - 内存占用更小
    echo.
) else (
    echo [警告] 未找到输出文件，请检查target目录
    dir target\*.exe 2>nul
)

pause
