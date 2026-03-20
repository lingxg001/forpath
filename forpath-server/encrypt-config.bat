@echo off
chcp 65001 >nul
echo ===========================================
echo   Forpath 配置加密工具
echo ===========================================
echo.

set JAR_FILE=target\forpath-server-3.0.0.jar

if not exist "%JAR_FILE%" (
    echo [错误] 未找到JAR文件: %JAR_FILE%
    echo 请先运行: mvn clean package -DskipTests
    pause
    exit /b 1
)

echo [信息] JAR文件: %JAR_FILE%
echo.

:menu
echo 请选择操作:
echo   1. 加密JWT密钥
echo   2. 加密数据库密码
echo   3. 加密自定义文本
echo   4. 退出
echo.
set /p choice=请输入选项(1-4): 

if "%choice%"=="1" goto encrypt_jwt
if "%choice%"=="2" goto encrypt_db
if "%choice%"=="3" goto encrypt_custom
if "%choice%"=="4" goto end
goto menu

:encrypt_jwt
echo.
echo 请输入JWT密钥（建议32位以上随机字符串）:
set /p jwt_key=
echo.
echo 请输入加密密码（生产环境应使用强密码）:
set /p encrypt_password=
echo.
echo 正在加密...
java -cp %JAR_FILE% com.forpath.utils.EncryptorUtil "%encrypt_password%" "%jwt_key%"
echo.
pause
goto menu

:encrypt_db
echo.
echo 请输入数据库密码:
set /p db_password=
echo.
echo 请输入加密密码:
set /p encrypt_password=
echo.
echo 正在加密...
java -cp %JAR_FILE% com.forpath.utils.EncryptorUtil "%encrypt_password%" "%db_password%"
echo.
pause
goto menu

:encrypt_custom
echo.
echo 请输入要加密的文本:
set /p text=
echo.
echo 请输入加密密码:
set /p encrypt_password=
echo.
echo 正在加密...
java -cp %JAR_FILE% com.forpath.utils.EncryptorUtil "%encrypt_password%" "%text%"
echo.
pause
goto menu

:end
echo.
echo 退出加密工具。
