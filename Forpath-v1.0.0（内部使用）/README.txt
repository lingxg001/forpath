# Forpath 病理科质量管理系统 v1.0.0 
 
基于CNAS-CL02:2023标准的病理科质量管理平台 
 
## 快速开始 
 
### 方式一: Windows 
1. 确保已安装 Java 17+ 和 Node.js 
2. 双击 start.bat 
3. 访问 http://localhost 
 
### 方式二: Docker 
docker-compose up -d 
 
## 目录结构 
- source/ - 源代码 
- frontend/ - 前端构建产物 (自动生成) 
- backend/ - 后端JAR包 (自动生成) 
- config/ - 配置文件 
- data/ - 数据库 
- uploads/ - 上传文件 
- logs/ - 日志 
 
## 安全配置 
1. 修改 config/.env 中的 JWT_SECRET 
2. 首次登录后修改默认密码 
3. 配置HTTPS 
 
## 默认账号 
- 用户名: admin 
- 密码: admin123 
