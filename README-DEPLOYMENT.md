# Forpath 系统生产部署指南

## 📦 快速开始（推荐 Docker 方式）

### 方式一：Windows 快速部署

```powershell
# 1. 双击运行部署脚本
.\deploy.bat

# 2. 进入部署目录
cd deploy

# 3. 启动后端（Java）
start.bat

# 4. 部署前端（使用 Nginx 或 IIS）
# 将 dist/ 目录复制到 Nginx html 目录
```

### 方式二：Linux/Mac 部署

```bash
# 1. 执行部署脚本
chmod +x deploy.sh
./deploy.sh

# 2. 进入部署目录
cd deploy

# 3. Docker 一键启动
./start.sh
```

---

## 🐳 Docker 部署（推荐）

### 前提条件
- 安装 [Docker](https://docs.docker.com/get-docker/)
- 安装 [Docker Compose](https://docs.docker.com/compose/install/)

### 部署步骤

```bash
# 1. 克隆或解压项目
cd forpath-refactor

# 2. 执行部署脚本构建
./deploy.sh

# 3. 进入部署目录
cd deploy

# 4. 启动服务
docker-compose up -d

# 5. 查看日志
docker-compose logs -f

# 6. 停止服务
docker-compose down
```

### 访问系统
- 前端：http://localhost
- 后端 API：http://localhost:8080

---

## 🔧 手动部署

### 1. 前端部署

```bash
cd forpath-web
npm install
npm run build
```

将 `dist/` 目录部署到 Web 服务器（Nginx/Apache/IIS）

### 2. 后端部署

```bash
cd forpath-server
mvn clean package -DskipTests -P prod
```

运行 JAR 包：
```bash
java -jar target/forpath-server-*.jar --spring.profiles.active=prod
```

### 3. Nginx 配置

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        root /var/www/forpath;
        index index.html;
        try_files $uri $uri/ /index.html;
    }
    
    location /api/ {
        proxy_pass http://localhost:8080/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## ⚙️ 生产环境配置

### 环境变量

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `JWT_SECRET` | JWT 密钥 | 请修改默认值 |
| `SPRING_PROFILES_ACTIVE` | 运行环境 | prod |
| `DB_HOST` | 数据库地址 | localhost |
| `DB_PORT` | 数据库端口 | 3306 |
| `DB_NAME` | 数据库名 | forpath |
| `DB_USERNAME` | 数据库用户名 | forpath |
| `DB_PASSWORD` | 数据库密码 | - |

### 使用 MySQL（推荐）

编辑 `application-prod.yml`：

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/forpath?useUnicode=true&characterEncoding=utf-8&useSSL=true
    driver-class-name: com.mysql.cj.jdbc.Driver
    username: forpath
    password: your_secure_password
  jpa:
    hibernate:
      ddl-auto: update
    properties:
      hibernate:
        dialect: org.hibernate.dialect.MySQL8Dialect
```

---

## 🔐 安全配置

### 1. 修改默认 JWT 密钥

```bash
# Linux/Mac
export JWT_SECRET="your_very_long_random_secret_key_32chars"

# Windows
set JWT_SECRET=your_very_long_random_secret_key_32chars
```

### 2. 修改默认账号密码

首次登录后，立即修改默认账号：
- 用户名：admin
- 密码：admin123

### 3. 启用 HTTPS

使用 Let's Encrypt 免费证书：

```bash
# 安装 Certbot
sudo apt install certbot python3-certbot-nginx

# 申请证书
sudo certbot --nginx -d your-domain.com
```

---

## 📊 系统监控

### 健康检查

```bash
# 检查后端服务
curl http://localhost:8080/actuator/health

# 检查数据库连接
curl http://localhost:8080/api/license/check
```

### 日志查看

```bash
# Docker 方式
docker-compose logs -f backend

# 手动方式
tail -f /opt/forpath/logs/app.log
```

---

## 💾 数据备份

### 数据库备份

```bash
# H2 数据库备份（文件复制）
cp /opt/forpath/data/forpath.mv.db /backup/forpath-$(date +%Y%m%d).mv.db

# MySQL 数据库备份
mysqldump -u forpath -p forpath > backup-$(date +%Y%m%d).sql
```

### 文件备份

```bash
# 上传文件备份
tar -czf uploads-$(date +%Y%m%d).tar.gz /opt/forpath/uploads
```

---

## 🆘 常见问题

### Q: 前端页面刷新 404？
**A:** Nginx 配置添加 `try_files $uri $uri/ /index.html;`

### Q: 上传文件失败？
**A:** 检查 `client_max_body_size` 配置和文件夹写入权限

### Q: 数据库连接失败？
**A:** 检查数据库服务状态、用户名密码、网络连接

### Q: 端口被占用？
**A:** 修改 `application-prod.yml` 中的 `server.port`

---

## 📞 技术支持

- 文档：https://your-docs-site.com
- 问题反馈：https://github.com/your-repo/issues
- 邮箱：support@forpath.com

---

**祝您部署顺利！**
