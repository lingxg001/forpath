#!/bin/bash 
cd "$(dirname "$0")" 
echo "Forpath 病理科质量管理系统" 
echo "=======================================" 
mkdir -p data uploads logs 
echo "启动后端..." 
echo $! > .backend.pid 
echo "启动前端..." 
echo $! > .frontend.pid 
echo "服务已启动: http://localhost:3000" 
