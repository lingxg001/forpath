@echo off
echo ========================================
echo   Forpath ??????
echo ========================================
echo.
cd /d "D:\forpath-refactor\Forpath-v1.0.0-Release\backend"
echo ??????...
echo ??: MySQL
echo ??: 8080
echo.
java -jar forpath-server.jar --spring.config.location=../config/application-prod.yml
pause
