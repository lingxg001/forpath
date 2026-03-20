# Forpath-Web Docker 构建文件
# 版本: 3.0.0

# 使用官方 Nginx 镜像作为基础
FROM nginx:alpine

# 设置维护者信息
LABEL maintainer="forpath-web"
LABEL version="3.0.0"
LABEL description="Forpath 病理科质量管理系统前端"

# 复制构建产物到 Nginx 默认目录
COPY dist /usr/share/nginx/html

# 复制自定义 Nginx 配置
COPY docker-nginx.conf /etc/nginx/conf.d/default.conf

# 暴露 80 端口
EXPOSE 80

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost/ || exit 1

# 启动 Nginx
CMD ["nginx", "-g", "daemon off;"]
