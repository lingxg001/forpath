# Forpath 病理科质量管理系统 - 部署指南

## 系统要求

| 环境 | 单机版 (H2) | 标准版 (MySQL) | Docker 版 |
|------|:-----------:|:--------------:|:---------:|
| 需要安装 | **仅 JDK 21** | JDK 21 + MySQL 8.0 | Docker Desktop |
| 文件大小 | 62 MB | 62 MB | 111 MB |
| 适用场景 | 试用/单机 | 正式生产 | 服务器 |

---

## 方式一：单机版（最容易，推荐试用）

**不需要安装 MySQL，不需要安装 Docker**，只需 JDK 21。

### 1. 安装 JDK 21

下载地址：https://adoptium.net/temurin/releases/?version=21

安装后打开命令行验证：
```bash
java -version
```

### 2. 启动系统

```bash
# Windows - 双击运行
start-embedded.bat

# Linux/Mac
java -jar forpath-server-3.0.0.jar \
  --spring.profiles.active=demo \
  -DJWT_SECRET=$(cat /dev/urandom | tr -dc 'a-zA-Z0-9' | fold -w 32 | head -n 1)
```

### 3. 访问

等控制台显示 `Started ForpathApplication` 后，浏览器打开：

- **系统地址**：http://localhost:8080
- **默认账号**：admin
- **默认密码**：admin123

> ⚠️ 数据保存在 `./data/` 目录，重装系统前请备份此目录。

---

## 方式二：标准版（正式生产）

适合已有 MySQL 环境的用户。

### 1. 准备数据库

```sql
CREATE DATABASE forpath CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'forpath'@'%' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON forpath.* TO 'forpath'@'%';
FLUSH PRIVILEGES;
```

### 2. 创建配置文件

在与 JAR 同目录创建 `.env` 文件：

```env
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_DB=forpath
MYSQL_USER=forpath
MYSQL_PASSWORD=your_password
JWT_SECRET=your-random-32-char-secret-key
INIT_DEFAULT_PASSWORD=admin123
```

### 3. 启动

```bash
# Windows
start.bat

# Linux/Mac
java -jar forpath-server-3.0.0.jar --spring.profiles.active=prod
```

---

## 方式三：Docker 一键部署

适合服务器部署，不需要安装 JDK/MySQL。

### Windows

```powershell
cd forpath-server
deploy.bat
```

### Linux / Mac

```bash
cd forpath-server
chmod +x deploy.sh
./deploy.sh
```

---

## 首次登录后必做

1. **修改默认密码**：登录后右上角头像 → 修改密码
2. **配置机构信息**：进入【法人主体管理】填写病理科信息
3. **（生产环境）修改 JWT 密钥**：默认密钥仅用于试用

---

## 文件清单

```
forpath-server/
├── forpath-server-3.0.0.jar              # 标准包
├── forpath-server-3.0.0-obfuscated.jar   # 混淆包（源码保护更强）
├── start-embedded.bat                    # ⭐ 单机版启动（推荐试用）
├── start.bat                             # 标准版启动
├── deploy.bat                            # Docker 部署（Windows）
├── deploy.sh                             # Docker 部署（Linux/Mac）
├── Dockerfile                            # Docker 构建文件
├── docker-compose.yml                    # Docker Compose 编排
└── .env                                  # 环境变量（首次运行自动生成）
```

---

## 常见问题

**Q: 启动后访问 localhost:8080 显示 404？**  
A: 等 10-15 秒，Spring Boot 启动需要时间。

**Q: 数据存在哪里？**  
A: 单机版在 `./data/` 目录，标准版在 MySQL 中。

**Q: 如何备份？**  
A: 单机版复制 `./data/` 目录；标准版使用 MySQL 备份工具。

**Q: 如何迁移到 MySQL？**  
A: 先按方式二配置 MySQL，然后使用【数据备份】功能导出再导入。
