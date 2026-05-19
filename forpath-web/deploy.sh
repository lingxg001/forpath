#!/bin/bash
# Forpath 病理科质量管理系统 - 生产环境部署脚本
# 用法: ./deploy.sh

set -e

echo "=========================================="
echo "Forpath QMS 生产环境部署脚本"
echo "=========================================="

# 配置
DEPLOY_DIR="/var/www/forpath"
BACKEND_DIR="$DEPLOY_DIR/server"
NGINX_CONF="/etc/nginx/sites-available/forpath"

echo ""
echo "[1/6] 检查环境..."
if ! command -v nginx &> /dev/null; then
    echo "错误: Nginx 未安装"
    exit 1
fi
if ! command -v node &> /dev/null; then
    echo "错误: Node.js 未安装"
    exit 1
fi
echo "  ✓ 环境检查通过"

echo ""
echo "[2/6] 创建部署目录..."
sudo mkdir -p $DEPLOY_DIR
sudo chown -R $USER:$USER $DEPLOY_DIR
echo "  ✓ 目录创建完成: $DEPLOY_DIR"

echo ""
echo "[3/6] 复制前端文件..."
cp -r dist/* $DEPLOY_DIR/
echo "  ✓ 前端文件已复制"

echo ""
echo "[4/6] 安装并配置后端..."
cd server
npm install --production
npx prisma migrate deploy
npx prisma generate
cd ..
cp -r server $DEPLOY_DIR/
echo "  ✓ 后端安装完成"

echo ""
echo "[5/6] 配置 Nginx..."
sudo cp nginx-production.conf $NGINX_CONF
sudo ln -sf $NGINX_CONF /etc/nginx/sites-enabled/forpath
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
echo "  ✓ Nginx 配置完成"

echo ""
echo "[6/6] 启动后端服务..."
cd $BACKEND_DIR
# 使用 PM2 启动（如果安装了）
if command -v pm2 &> /dev/null; then
    pm2 delete forpath-backend 2>/dev/null || true
    pm2 start npm --name "forpath-backend" -- start
    pm2 save
    echo "  ✓ 后端已启动 (PM2)"
else
    # 使用 nohup 启动
    nohup npm start > server.log 2>&1 &
    echo "  ✓ 后端已启动 (nohup)"
fi

echo ""
echo "=========================================="
echo "部署完成!"
echo "=========================================="
echo ""
echo "访问地址:"
echo "  - 前端: http://localhost"
echo "  - API:  http://localhost/api"
echo ""
echo "常用命令:"
echo "  查看后端日志: tail -f $BACKEND_DIR/server.log"
echo "  重启后端:     cd $BACKEND_DIR && npm restart"
echo "  重启 Nginx:   sudo systemctl restart nginx"
echo ""
