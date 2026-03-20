# Forpath 病理科质量管理系统 - 生产部署指南

## 📋 部署架构

```
┌─────────────────────────────────────────────────────────────┐
│                        用户浏览器                            │
└───────────────────────────┬─────────────────────────────────┘
                            │ HTTPS
┌───────────────────────────┴─────────────────────────────────┐
│                      Nginx 反向代理                          │
│         ┌──────────────┐      ┌──────────────┐              │
│         │  静态文件    │      │  API代理     │              │
│         │  (前端dist)  │      │  /api/*      │              │
│         └──────────────┘      └──────┬───────┘              │
└──────────────────────────────────────┼──────────────────────┘
                                       │
┌──────────────────────────────────────┴──────────────────────┐
│                    Spring Boot 后端服务                      │
│                        (JAR包)                               │
└───────────────────────────┬─────────────────────────────────┘
                            │
┌───────────────────────────┴─────────────────────────────────┐
│                      H2 / MySQL 数据库                       │
└─────────────────────────────────────────────────────────────┘
```

---

## 一、前端部署

### 1.1 配置生产环境

创建生产环境配置文件：

```bash
# forpath-web/.env.production
VITE_API_BASE_URL=/api
VITE_APP_TITLE=Forpath病理科质量管理系统
```

### 1.2 构建生产包

```bash
cd D:\forpath-refactor\forpath-web

# 安装依赖（如果未安装）
npm install

# 生产构建
npm run build
```

构建完成后，`dist/` 目录包含：
```
dist/
├── index.html
├── assets/
│   ├── index-[hash].js
│   ├── index-[hash].css
│   └── ...
└── ...
```

### 1.3 验证构建

```bash
# 本地预览生产包
npx vite preview --port 4173
```

---

## 二、后端部署

### 2.1 配置生产环境

编辑 `forpath-server/src/main/resources/application-prod.yml`：

```yaml
server:
  port: 8080
  servlet:
    context-path: /

spring:
  datasource:
    # 生产环境建议使用 MySQL
    url: jdbc:mysql://localhost:3306/forpath?useUnicode=true&characterEncoding=utf-8&useSSL=true
    username: ${DB_USERNAME:forpath}
    password: ${DB_PASSWORD:your_secure_password}
    driver-class-name: com.mysql.cj.jdbc.Driver
  
  jpa:
    hibernate:
      ddl-auto: update  # 首次部署用 create/update，之后建议用 validate
    show-sql: false
    properties:
      hibernate:
        dialect: org.hibernate.dialect.MySQL8Dialect
        format_sql: false

# JWT 配置
jwt:
  secret: ${JWT_SECRET:your_very_long_and_secure_secret_key_here}
  expiration: 86400000  # 24小时

# 文件上传
file:
  upload:
    path: /opt/forpath/uploads
    max-size: 50MB

# 日志
logging:
  level:
    root: WARN
    com.forpath: INFO
  file:
    name: /opt/forpath/logs/app.log
```

### 2.2 构建 JAR 包

```bash
cd D:\forpath-refactor\forpath-server

# 使用 Maven 构建
mvn clean package -DskipTests -P prod

# 或使用 Gradle
./gradlew bootJar -Pprod
```

构建完成后，JAR 文件位于：
```
target/forpath-server-1.0.0.jar
```

---

## 三、服务器部署

### 3.1 服务器环境要求

| 组件 | 最低配置 | 推荐配置 |
|------|---------|---------|
| CPU | 2核 | 4核+ |
| 内存 | 4GB | 8GB+ |
| 硬盘 | 50GB | 100GB+ |
| 系统 | CentOS 7/8, Ubuntu 20.04+ | Ubuntu 22.04 LTS |

### 3.2 安装依赖

```bash
# 安装 Java 17
sudo apt update
sudo apt install openjdk-17-jdk

# 安装 Nginx
sudo apt install nginx

# 安装 MySQL（可选，如果使用H2则跳过）
sudo apt install mysql-server

# 创建数据库
mysql -u root -p
CREATE DATABASE forpath CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'forpath'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON forpath.* TO 'forpath'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 3.3 部署应用

```bash
# 创建应用目录
sudo mkdir -p /opt/forpath
sudo mkdir -p /opt/forpath/uploads
sudo mkdir -p /opt/forpath/logs

# 上传 JAR 包
scp target/forpath-server-1.0.0.jar user@server:/opt/forpath/

# 上传前端文件
scp -r forpath-web/dist/* user@server:/var/www/forpath/

# 设置权限
sudo chown -R www-data:www-data /opt/forpath
sudo chown -R www-data:www-data /var/www/forpath
```

### 3.4 配置 Nginx

创建配置文件 `/etc/nginx/sites-available/forpath`：

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    # 强制 HTTPS（如果有SSL证书）
    # return 301 https://$server_name$request_uri;
    
    # 前端静态文件
    location / {
        root /var/www/forpath;
        index index.html;
        try_files $uri $uri/ /index.html;
        
        # 缓存静态资源
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 30d;
            add_header Cache-Control "public, immutable";
        }
    }
    
    # 后端API代理
    location /api/ {
        proxy_pass http://localhost:8080/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # 超时设置
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
    
    # 文件上传大小限制
    client_max_body_size 50M;
}

# HTTPS 配置（需要SSL证书）
# server {
#     listen 443 ssl http2;
#     server_name your-domain.com;
#     
#     ssl_certificate /etc/nginx/ssl/forpath.crt;
#     ssl_certificate_key /etc/nginx/ssl/forpath.key;
#     
#     # ... 其他配置同上
# }
```

启用配置：
```bash
sudo ln -s /etc/nginx/sites-available/forpath /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 3.5 配置 Systemd 服务

创建服务文件 `/etc/systemd/system/forpath.service`：

```ini
[Unit]
Description=Forpath 病理科质量管理系统
After=network.target mysql.service

[Service]
Type=simple
User=www-data
Group=www-data
WorkingDirectory=/opt/forpath
Environment="JAVA_OPTS=-Xms512m -Xmx2048m -Dspring.profiles.active=prod"
Environment="DB_USERNAME=forpath"
Environment="DB_PASSWORD=your_secure_password"
Environment="JWT_SECRET=your_very_long_and_secure_secret_key_here"
ExecStart=/usr/bin/java $JAVA_OPTS -jar forpath-server-1.0.0.jar
ExecStop=/bin/kill -15 $MAINPID
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

启动服务：
```bash
sudo systemctl daemon-reload
sudo systemctl enable forpath
sudo systemctl start forpath

# 查看状态
sudo systemctl status forpath

# 查看日志
sudo journalctl -u forpath -f
```

---

## 四、Windows 服务器部署

如果使用 Windows 服务器：

### 4.1 使用 NSSM 创建服务

```powershell
# 下载 NSSM
# https://nssm.cc/download

# 安装服务
nssm install Forpath

# 配置：
# Path: C:\Program Files\Java\jdk-17\bin\java.exe
# Startup directory: D:\forpath-deploy
# Arguments: -jar forpath-server-1.0.0.jar --spring.profiles.active=prod

# 启动服务
nssm start Forpath
```

### 4.2 使用 IIS 反向代理

安装 ARR (Application Request Routing) 和 URL Rewrite 模块，然后配置 `web.config`。

---

## 五、Docker 部署（推荐）

### 5.1 创建 Dockerfile

```dockerfile
# 前端构建
FROM node:20-alpine AS frontend-builder
WORKDIR /app
COPY forpath-web/package*.json ./
RUN npm ci
COPY forpath-web/ .
RUN npm run build

# 后端构建
FROM maven:3.9-eclipse-temurin-17-alpine AS backend-builder
WORKDIR /app
COPY forpath-server/pom.xml .
COPY forpath-server/src ./src
RUN mvn clean package -DskipTests

# 运行环境
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# 安装 Nginx
RUN apk add --no-cache nginx

# 复制前端
COPY --from=frontend-builder /app/dist /usr/share/nginx/html

# 复制后端
COPY --from=backend-builder /app/target/*.jar app.jar

# Nginx 配置
COPY nginx.conf /etc/nginx/nginx.conf

# 启动脚本
COPY start.sh /start.sh
RUN chmod +x /start.sh

EXPOSE 80 8080

CMD ["/start.sh"]
```

### 5.2 Docker Compose

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "80:80"
      - "8080:8080"
    environment:
      - SPRING_PROFILES_ACTIVE=prod
      - DB_URL=jdbc:mysql://db:3306/forpath
      - DB_USERNAME=forpath
      - DB_PASSWORD=secret
    volumes:
      - ./uploads:/opt/forpath/uploads
      - ./logs:/opt/forpath/logs
    depends_on:
      - db
    restart: always

  db:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: root_secret
      MYSQL_DATABASE: forpath
      MYSQL_USER: forpath
      MYSQL_PASSWORD: secret
    volumes:
      - mysql_data:/var/lib/mysql
    restart: always

volumes:
  mysql_data:
```

部署：
```bash
docker-compose up -d --build
```

---

## 六、部署后验证

### 6.1 健康检查

```bash
# 检查后端健康
curl http://localhost:8080/actuator/health

# 检查前端
curl http://localhost

# 检查数据库连接
curl http://localhost/api/license/check
```

### 6.2 初始化数据

首次部署需要初始化：

1. 创建管理员账号
2. 初始化功能模块数据
3. 配置授权（试用或正式授权）

访问：`http://your-domain.com/trial` 开始试用

---

## 七、备份与维护

### 7.1 数据库备份

```bash
#!/bin/bash
# backup.sh

BACKUP_DIR="/opt/backup"
DATE=$(date +%Y%m%d_%H%M%S)

# MySQL 备份
mysqldump -u forpath -p'password' forpath > $BACKUP_DIR/forpath_$DATE.sql

# 文件备份
tar -czf $BACKUP_DIR/uploads_$DATE.tar.gz /opt/forpath/uploads

# 保留最近30天
find $BACKUP_DIR -name "*.sql" -mtime +30 -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +30 -delete
```

添加到 crontab：
```bash
0 2 * * * /opt/backup/backup.sh
```

### 7.2 日志轮转

```bash
# /etc/logrotate.d/forpath
/opt/forpath/logs/*.log {
    daily
    rotate 30
    compress
    delaycompress
    missingok
    notifempty
    create 644 www-data www-data
}
```

---

## 八、常见问题

### Q1: 前端刷新 404
**解决**: Nginx 配置添加 `try_files $uri $uri/ /index.html;`

### Q2: 文件上传失败
**解决**: 检查 `client_max_body_size` 和文件夹权限

### Q3: 数据库连接失败
**解决**: 检查数据库服务、用户名密码、防火墙设置

### Q4: HTTPS 配置
**解决**: 使用 Let's Encrypt 免费证书

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

---

## 九、一键部署脚本

```bash
#!/bin/bash
# deploy.sh

echo "=== Forpath 部署脚本 ==="

# 1. 构建前端
echo "[1/4] 构建前端..."
cd forpath-web
npm ci
npm run build
cd ..

# 2. 构建后端
echo "[2/4] 构建后端..."
cd forpath-server
mvn clean package -DskipTests -P prod
cd ..

# 3. 部署到服务器
echo "[3/4] 部署到服务器..."
rsync -avz forpath-web/dist/ user@server:/var/www/forpath/
rsync -avz forpath-server/target/*.jar user@server:/opt/forpath/

# 4. 重启服务
echo "[4/4] 重启服务..."
ssh user@server "sudo systemctl restart forpath"

echo "=== 部署完成 ==="
```

---

**需要我帮您配置具体的部署脚本吗？**
