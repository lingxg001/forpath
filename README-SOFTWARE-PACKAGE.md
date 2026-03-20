# Forpath 病理科质量管理系统 - 软件封装说明

## 📦 软件包内容

```
Forpath-v1.0.0/
├── README.txt                    # 快速开始指南
├── INSTALL.md                    # 安装说明文档
├── start.bat                     # Windows一键启动
├── start.sh                      # Linux/Mac一键启动
├── docker-compose.yml            # Docker部署
├── ├── frontend/                 # 前端构建产物 (需构建)
├── ├── backend/                  # 后端JAR包 (需构建)
├── ├── config/                   # 配置文件
├── └── deploy/                   # 部署脚本
```

## 🚀 快速部署

### 方式一: Windows 一键启动

1. 确保已安装 **Java 17+** 和 **Node.js**
2. 双击 `start.bat`
3. 访问 http://localhost

### 方式二: Docker部署

```bash
docker-compose up -d
```

### 方式三: 手动部署

详见 INSTALL.md

## 🔧 构建步骤

如果软件包中缺少构建产物，请执行：

### 1. 前端构建
```bash
cd forpath-web
npm install
npm run build
```

### 2. 后端构建
```bash
cd forpath-server
mvn clean package -DskipTests -P prod
```

### 3. 打包
```bash
npm run package
# 或
./build-and-package.bat
```

## 📋 系统要求

| 组件 | 版本 | 作用 |
|-------|-------|------|
| Java | 17+ | 运行后端 |
| Node.js | 18+ | 运行前端 |
| Maven | 3.8+ | 构建后端 |
| MySQL | 8.0+ (可选) | 数据存储 |

## 📝 配置说明

### 重要配置项

1. **JWT_SECRET** - 安全密钥 (必须修改)
2. **SERVER_PORT** - 服务端口 (默认8080)
3. **DATABASE_URL** - 数据库连接

### 配置文件位置
- `config/application-prod.yml` - 应用配置
- `config/.env` - 环境变量

## 💾 数据存储

| 目录 | 内容 | 备份建议 |
|-------|-------|----------|
| `data/` | 数据库文件 | 每日备份 |
| `uploads/` | 上传文件 | 每日备份 |
| `logs/` | 运行日志 | 定期清理 |

## 🛡️ 安全建议

1. 修改默认 JWT_SECRET
2. 首次登录后修改管理员密码
3. 配置 HTTPS
4. 定期备份数据

## 📖 文档索引

- `README.txt` - 快速开始
- `INSTALL.md` - 详细安装说明
- `DEPLOYMENT_GUIDE.md` - 部署指南
- `LICENSE` - 许可证

## 📞 技术支持

- 邮箱: support@forpath.com
- 文档: https://docs.forpath.com
- 问题反馈: https://github.com/forpath/issues

---
版本: 1.0.0 | 更新日期: 2024-03-19
