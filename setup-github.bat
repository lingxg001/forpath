@echo off
chcp 65001 >nul
echo ==========================================
echo  Forpath GitHub 仓库设置脚本
echo ==========================================
echo.

REM 检查参数
if "%~1"=="" (
    echo 用法: setup-github.bat [GitHub用户名]
    echo.
    echo 示例:
    echo   setup-github.bat johndoe
    echo.
    echo 请先创建GitHub仓库:
    echo   1. 访问 https://github.com/new
    echo   2. 创建名为 "forpath" 的仓库
    echo   3. 运行此脚本
    pause
    exit /b 1
)

set GITHUB_USERNAME=%~1
set REPO_URL=https://github.com/%GITHUB_USERNAME%/forpath.git

echo GitHub用户名: %GITHUB_USERNAME%
echo 仓库URL: %REPO_URL%
echo.

REM 检查Git
where git >nul 2>nul
if errorlevel 1 (
    echo [错误] Git未安装，请先安装Git
    echo        下载地址: https://git-scm.com/download/win
    pause
    exit /b 1
)

REM 配置Git用户信息（如果未配置）
git config --get user.name >nul 2>nul
if errorlevel 1 (
    echo [配置] 设置Git用户名...
    git config --global user.name "Forpath Developer"
)

git config --get user.email >nul 2>nul
if errorlevel 1 (
    echo [配置] 设置Git邮箱...
    git config --global user.email "dev@forpath.com"
)

REM 检查远程仓库
git remote get-url origin >nul 2>nul
if errorlevel 1 (
    echo [1/4] 添加远程仓库...
    git remote add origin %REPO_URL%
) else (
    echo [1/4] 更新远程仓库...
    git remote set-url origin %REPO_URL%
)

echo [2/4] 添加所有文件...
git add -A

echo [3/4] 提交更改...
git commit -m "Initial commit: Forpath with GraalVM Native Image support

Features:
- Spring Boot 3.2.3 backend
- Vue 3 frontend
- GraalVM Native Image configuration
- ProGuard obfuscation
- Jasypt configuration encryption
- License verification system

Security Level: Low (Native machine code protection)"

echo [4/4] 推送到GitHub...
echo        如果是首次推送，可能会要求输入GitHub凭据...
git push -u origin master 2>&1

if errorlevel 1 (
    echo.
    echo [错误] 推送失败，尝试使用main分支...
    git branch -M main
    git push -u origin main 2>&1
)

if errorlevel 1 (
    echo.
    echo [错误] 推送失败，可能的原因:
    echo        1. 仓库不存在，请先创建: https://github.com/new
    echo        2. 权限不足，请检查GitHub凭据
    echo        3. 网络问题
    echo.
    echo 手动推送命令:
    echo   git remote add origin %REPO_URL%
    echo   git push -u origin master
    pause
    exit /b 1
)

echo.
echo ==========================================
echo [成功] 代码已推送到GitHub!
echo ==========================================
echo.
echo 仓库地址: https://github.com/%GITHUB_USERNAME%/forpath
echo.
echo 接下来:
echo   1. 访问 https://github.com/%GITHUB_USERNAME%/forpath/actions
echo   2. 查看 "Native Image Build" 工作流
echo   3. 等待构建完成 (约20-30分钟)
echo   4. 下载构建产物: forpath-native-windows
echo.
pause
