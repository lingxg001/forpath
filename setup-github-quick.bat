@echo off
chcp 65001 >nul
echo ==========================================
echo  ????GitHub??
echo ==========================================
echo.

if "%~1"=="" (
    echo ??: setup-github-quick.bat [GitHub???]
    echo ??: setup-github-quick.bat johndoe
    exit /b 1
)

set USERNAME=%~1
set REPO_URL=https://github.com/%USERNAME%/forpath.git

echo GitHub???: %USERNAME%
echo ????: %REPO_URL%
echo.

cd /d "%~dp0"

echo [1/3] ??????...
git remote remove origin 2>nul
git remote add origin %REPO_URL%

echo [2/3] ????...
git status --short

echo [3/3] ????...
git push -u origin master

if errorlevel 1 (
    echo.
    echo ???????main??...
    git branch -M main
    git push -u origin main
)

echo.
echo ==========================================
echo ???????????
echo https://github.com/%USERNAME%/forpath/actions
echo ==========================================
pause
