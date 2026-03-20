#!/bin/bash
# Forpath 一键部署脚本

set -e

echo "=========================================="
echo "  Forpath 病理科质量管理系统 - 部署脚本"
echo "=========================================="

# 配置
PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
BACKEND_DIR="$PROJECT_DIR/forpath-server"
FRONTEND_DIR="$PROJECT_DIR/forpath-web"
DEPLOY_DIR="$PROJECT_DIR/deploy"

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查命令是否存在
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# 步骤1: 构建前端
echo -e "${YELLOW}[步骤 1/5] 构建前端...${NC}"
cd "$FRONTEND_DIR"

if [ ! -d "node_modules" ]; then
    echo "安装前端依赖..."
    npm ci
fi

echo "执行生产构建..."
npm run build

if [ ! -d "dist" ]; then
    echo -e "${RED}前端构建失败！${NC}"
    exit 1
fi

echo -e "${GREEN}✓ 前端构建完成${NC}"

# 步骤2: 构建后端
echo -e "${YELLOW}[步骤 2/5] 构建后端...${NC}"
cd "$BACKEND_DIR"

if command_exists mvn; then
    echo "使用 Maven 构建..."
    mvn clean package -DskipTests -P prod
    JAR_FILE=$(ls target/*.jar | grep -v "-sources" | grep -v "-javadoc" | head -1)
elif command_exists ./mvnw; then
    echo "使用 Maven Wrapper 构建..."
    ./mvnw clean package -DskipTests -P prod
    JAR_FILE=$(ls target/*.jar | grep -v "-sources" | grep -v "-javadoc" | head -1)
else
    echo -e "${RED}未找到 Maven！请安装 Maven 或检查环境变量${NC}"
    exit 1
fi

if [ -z "$JAR_FILE" ] || [ ! -f "$JAR_FILE" ]; then
    echo -e "${RED}后端构建失败！未找到 JAR 文件${NC}"
    exit 1
fi

echo -e "${GREEN}✓ 后端构建完成: $JAR_FILE${NC}"

# 步骤3: 准备部署目录
echo -e "${YELLOW}[步骤 3/5] 准备部署文件...${NC}"

rm -rf "$DEPLOY_DIR"
mkdir -p "$DEPLOY_DIR"

# 复制前端文件
cp -r "$FRONTEND_DIR/dist" "$DEPLOY_DIR/"

# 复制后端文件
cp "$JAR_FILE" "$DEPLOY_DIR/"

# 复制配置文件
cp "$PROJECT_DIR/docker-compose.yml" "$DEPLOY_DIR/"
cp "$PROJECT_DIR/nginx.conf" "$DEPLOY_DIR/"
cp "$BACKEND_DIR/Dockerfile" "$DEPLOY_DIR/"

# 创建数据目录
mkdir -p "$DEPLOY_DIR/data"
mkdir -p "$DEPLOY_DIR/uploads"
mkdir -p "$DEPLOY_DIR/logs"

# 创建启动脚本
cat > "$DEPLOY_DIR/start.sh" << 'EOF'
#!/bin/bash
cd "$(dirname "$0")"
echo "启动 Forpath 系统..."
docker-compose up -d
echo "系统已启动！"
echo "访问地址: http://localhost"
echo "查看日志: docker-compose logs -f"
EOF
chmod +x "$DEPLOY_DIR/start.sh"

cat > "$DEPLOY_DIR/stop.sh" << 'EOF'
#!/bin/bash
cd "$(dirname "$0")"
echo "停止 Forpath 系统..."
docker-compose down
echo "系统已停止"
EOF
chmod +x "$DEPLOY_DIR/stop.sh"

echo -e "${GREEN}✓ 部署文件准备完成${NC}"

# 步骤4: Docker 构建
echo -e "${YELLOW}[步骤 4/5] 构建 Docker 镜像...${NC}"
cd "$DEPLOY_DIR"

if command_exists docker-compose; then
    echo "构建 Docker 镜像..."
    docker-compose build
    echo -e "${GREEN}✓ Docker 镜像构建完成${NC}"
else
    echo -e "${YELLOW}警告: 未找到 Docker Compose，跳过 Docker 构建${NC}"
    echo "您可以手动安装 Docker 后运行: docker-compose build"
fi

# 步骤5: 完成
echo -e "${GREEN}==========================================${NC}"
echo -e "${GREEN}  部署准备完成！${NC}"
echo -e "${GREEN}==========================================${NC}"
echo ""
echo "部署目录: $DEPLOY_DIR"
echo ""
echo "启动方式:"
echo "  1. Docker 方式（推荐）:"
echo "     cd $DEPLOY_DIR"
echo "     ./start.sh"
echo ""
echo "  2. 手动方式:"
echo "     前端: 将 dist/ 目录部署到 Nginx"
echo "     后端: java -jar $DEPLOY_DIR/*.jar --spring.profiles.active=prod"
echo ""
echo "访问地址: http://localhost"
echo ""
echo "默认账号: admin / admin123"
echo ""
