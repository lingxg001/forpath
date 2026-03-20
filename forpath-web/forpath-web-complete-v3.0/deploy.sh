#!/bin/bash

# Forpath-Web 一键部署脚本 (Linux/Mac)
# 版本: 3.0.0

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 获取脚本所在目录
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# 显示菜单
show_menu() {
    clear
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}   Forpath-Web 部署工具${NC}"
    echo -e "${BLUE}   版本: 3.0.0${NC}"
    echo -e "${BLUE}========================================${NC}"
    echo
    echo "请选择部署方式："
    echo
    echo "  [1] 方式一：直接打开 (最简单，仅演示)"
    echo "  [2] 方式二：Nginx 部署 (生产环境)"
    echo "  [3] 方式三：Node serve (临时测试)"
    echo "  [4] 方式四：Docker 部署 (企业级)"
    echo "  [5] 退出"
    echo
}

# 方式一：直接打开
method1() {
    echo
    echo -e "${YELLOW}[方式一] 直接打开${NC}"
    echo
    
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # Mac
        open "$SCRIPT_DIR/dist/index.html"
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        # Linux
        xdg-open "$SCRIPT_DIR/dist/index.html" || firefox "$SCRIPT_DIR/dist/index.html"
    fi
    
    echo
    echo -e "${YELLOW}⚠️ 提示：此方式仅用于演示，功能可能受限${NC}"
    echo
    read -p "按回车键继续..."
}

# 方式二：Nginx 部署
method2() {
    echo
    echo -e "${YELLOW}[方式二] Nginx 部署${NC}"
    echo
    
    # 检测系统类型
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # Mac
        if ! command -v nginx &> /dev/null; then
            echo -e "${YELLOW}未检测到 Nginx，是否安装？(需要 Homebrew)${NC}"
            read -p "(Y/N): " install
            if [[ $install =~ ^[Yy]$ ]]; then
                brew install nginx
            else
                return
            fi
        fi
        
        echo "复制 Nginx 配置..."
        cp nginx.conf /usr/local/etc/nginx/servers/forpath-web.conf
        
        echo "启动 Nginx..."
        brew services start nginx
        
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        # Linux
        if ! command -v nginx &> /dev/null; then
            echo -e "${YELLOW}未检测到 Nginx，是否安装？${NC}"
            read -p "(Y/N): " install
            if [[ $install =~ ^[Yy]$ ]]; then
                if command -v apt-get &> /dev/null; then
                    sudo apt-get update
                    sudo apt-get install -y nginx
                elif command -v yum &> /dev/null; then
                    sudo yum install -y epel-release
                    sudo yum install -y nginx
                fi
            else
                return
            fi
        fi
        
        echo "复制 Nginx 配置..."
        sudo cp nginx.conf /etc/nginx/sites-available/forpath-web
        sudo ln -sf /etc/nginx/sites-available/forpath-web /etc/nginx/sites-enabled/
        
        echo "测试配置并重启 Nginx..."
        sudo nginx -t && sudo systemctl restart nginx
    fi
    
    echo
    echo -e "${GREEN}✅ Nginx 部署完成！${NC}"
    echo "访问地址: http://localhost"
    echo
    read -p "按回车键继续..."
}

# 方式三：Node serve
method3() {
    echo
    echo -e "${YELLOW}[方式三] Node serve 部署${NC}"
    echo
    
    # 检查 Node.js
    if ! command -v node &> /dev/null; then
        echo -e "${RED}❌ 未检测到 Node.js，请先安装${NC}"
        echo "下载地址: https://nodejs.org/"
        read -p "按回车键继续..."
        return
    fi
    
    echo -e "${GREEN}✅ Node.js 已安装: $(node -v)${NC}"
    
    # 检查 serve
    if ! command -v serve &> /dev/null; then
        echo "正在安装 serve..."
        npm install -g serve
    fi
    
    echo
    echo "启动服务..."
    echo -e "${GREEN}访问地址: http://localhost:8080${NC}"
    echo -e "${YELLOW}按 Ctrl+C 停止服务${NC}"
    echo
    
    cd "$SCRIPT_DIR/dist"
    serve -p 8080 -l tcp://0.0.0.0:8080
    cd "$SCRIPT_DIR"
    
    read -p "按回车键继续..."
}

# 方式四：Docker 部署
method4() {
    echo
    echo -e "${YELLOW}[方式四] Docker 部署${NC}"
    echo
    
    # 检查 Docker
    if ! command -v docker &> /dev/null; then
        echo -e "${RED}❌ 未检测到 Docker，请先安装${NC}"
        echo "下载地址: https://www.docker.com/products/docker-desktop"
        read -p "按回车键继续..."
        return
    fi
    
    echo -e "${GREEN}✅ Docker 已安装${NC}"
    echo
    echo "请选择操作："
    echo "[1] 构建镜像并运行"
    echo "[2] 仅运行已有镜像"
    echo "[3] 使用 Docker Compose"
    echo "[4] 导出镜像到文件"
    echo "[5] 返回上级"
    read -p "请输入选项: " dockerchoice
    
    case $dockerchoice in
        1)
            echo
            echo "正在构建 Docker 镜像..."
            docker build -t forpath-web:3.0.0 .
            echo
            echo "正在运行容器..."
            docker run -d -p 80:80 --name forpath-web forpath-web:3.0.0
            echo
            echo -e "${GREEN}✅ 部署完成！${NC}"
            echo "访问地址: http://localhost"
            ;;
        2)
            echo
            echo "正在运行容器..."
            docker run -d -p 80:80 --name forpath-web forpath-web:3.0.0
            echo
            echo -e "${GREEN}✅ 部署完成！${NC}"
            echo "访问地址: http://localhost"
            ;;
        3)
            echo
            echo "使用 Docker Compose 部署..."
            docker-compose up -d
            echo
            echo -e "${GREEN}✅ 部署完成！${NC}"
            echo "访问地址: http://localhost"
            ;;
        4)
            echo
            echo "正在导出镜像..."
            docker save -o forpath-web-3.0.0.tar forpath-web:3.0.0
            echo
            echo -e "${GREEN}✅ 镜像已导出: forpath-web-3.0.0.tar${NC}"
            echo "复制此文件到目标服务器后运行:"
            echo "  docker load -i forpath-web-3.0.0.tar"
            echo "  docker run -d -p 80:80 --name forpath-web forpath-web:3.0.0"
            ;;
        5)
            return
            ;;
        *)
            echo "无效选项"
            ;;
    esac
    
    echo
    read -p "按回车键继续..."
}

# 主循环
while true; do
    show_menu
    read -p "请输入选项 (1-5): " choice
    
    case $choice in
        1) method1 ;;
        2) method2 ;;
        3) method3 ;;
        4) method4 ;;
        5) exit 0 ;;
        *) 
            echo -e "${RED}无效选项${NC}"
            sleep 1
            ;;
    esac
done
