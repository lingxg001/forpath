@echo off
chcp 65001 >nul
echo ===========================================
echo   Forpath Native Library 构建脚本
echo ===========================================
echo.

REM 设置路径
set JAVA_HOME=C:\Program Files\Java\jdk-21.0.10
set VC_PATH=C:\Program Files\Microsoft Visual Studio\2022\Community\VC\Auxiliary\Build

REM 检查环境
if not exist "%JAVA_HOME%" (
    echo [错误] 未找到JDK: %JAVA_HOME%
    exit /b 1
)

echo [信息] JDK: %JAVA_HOME%

REM 尝试启用Visual Studio环境
if exist "%VC_PATH%\vcvarsall.bat" (
    echo [信息] 找到Visual Studio构建工具
    call "%VC_PATH%\vcvarsall.bat" x64
) else (
    echo [!] 未找到Visual Studio，尝试使用MinGW...
    where gcc >nul 2>&1
    if errorlevel 1 (
        echo [错误] 未找到C++编译器
        echo 请安装以下任一编译器：
        echo   1. Visual Studio 2022 (带C++桌面开发)
        echo   2. MinGW-w64
        pause
        exit /b 1
    )
    set USE_MINGW=1
)

REM 设置JNI头文件路径
set JNI_INCLUDES=-I"%JAVA_HOME%\include" -I"%JAVA_HOME%\include\win32"

REM 编译
if defined USE_MINGW (
    echo [信息] 使用MinGW编译...
    gcc -shared -o forpath-native.dll forpath_native.cpp %JNI_INCLUDES% -liphlpapi -ladvapi32 -Wl,--add-stdcall-alias
) else (
    echo [信息] 使用Visual Studio编译...
    cl /LD /Fe:forpath-native.dll forpath_native.cpp %JNI_INCLUDES% iphlpapi.lib advapi32.lib
)

if errorlevel 1 (
    echo [错误] 编译失败
    pause
    exit /b 1
)

echo.
echo [√] 编译成功: forpath-native.dll
echo.

REM 复制到资源目录
copy forpath-native.dll ..\resources\ >nul
echo [√] 已复制到 resources\forpath-native.dll

pause
