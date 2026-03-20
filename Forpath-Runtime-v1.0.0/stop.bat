@echo off
echo [信息] 正在停止 Forpath 服务...
taskkill /F /IM java.exe 2>nul
echo [完成] 服务已停止
