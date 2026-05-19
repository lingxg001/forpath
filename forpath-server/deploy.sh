#!/bin/bash
set -e

# Forpath 病理科质量管理系统 - 一键部署脚本

echo "============================================"
echo "  Forpath 病理科质量管理系统 - 一键部署"
echo "============================================"
echo

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# 检查 Docker
if ! command -v docker &> /dev/null; then
    echo -e "${RED}[错误] 未检测到 Docker，请先安装${NC}"
    echo "安装指南: https://docs.docker.com/get-docker/"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}[错误] 未检测到 Docker Compose${NC}"
    echo "安装指南: https://docs.docker.com/compose/install/"
    exit 1
fi

echo -e "${GREEN}[1/4] Docker 环境检测通过${NC}"
echo

# 生成随机 JWT 密钥
JWT_SECRET=$(cat /dev/urandom | tr -dc 'a-zA-Z0-9' | fold -w 32 | head -n 1)

# 读取或创建 .env 文件
if [ ! -f .env ]; then
    echo -e "${YELLOW}[2/4] 首次部署，创建环境配置...${NC}"
    cat > .env << EOF
# Forpath 生产环境配置
JWT_SECRET=$JWT_SECRET
INIT_DEFAULT_PASSWORD=admin123
CORS_ALLOWED_ORIGINS=http://localhost:8080
EOF
    echo -e "${YELLOW}[提示] 已生成默认配置到 .env 文件，建议修改默认密码${NC}"
else
    echo -e "${GREEN}[2/4] 检测到已有配置 .env${NC}"
fi

echo
echo -e "${BLUE}[3/4] 开始构建并启动服务...${NC}"
echo -e "${BLUE}首次构建可能需要 3-5 分钟，请耐心等待...${NC}"
echo

docker-compose up --build -d

echo
echo -e "${BLUE}[4/4] 等待服务就绪...${NC}"
sleep 15

echo
echo "============================================"
echo -e "  ${GREEN}部署完成！${NC}"
echo "============================================"
echo
echo -e "访问地址:"
echo -e "  ${BLUE}系统首页:${NC} http://localhost:8080"
echo -e "  ${BLUE}健康检查:${NC} http://localhost:8081/actuator/health"
echo
echo -e "默认账号: ${YELLOW}admin${NC}"
echo -e "默认密码: ${YELLOW}admin123${NC} (建议首次登录后修改)"
echo
echo "常用命令:"
echo "  查看日志: docker-compose logs -f app"
echo "  停止服务: docker-compose down"
echo "  重启服务: docker-compose restart"
echo
