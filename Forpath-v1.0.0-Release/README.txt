# Forpath病理科质量管理系统 v1.0.0

基于CNAS-CL02:2023标准的病理科质量管理平台

## 快速开始

### 系统要求
- Java 17+
- Node.js 18+

### 启动方式
双击 start.bat 启动系统

## 访问地址
- http://localhost
- 默认账号: admin / admin123

## 目录结构
- frontend/ - 前端静态文件
- backend/ - 后端JAR包
- config/ - 配置文件
- data/ - 数据库文件(H2)
- uploads/ - 上传文件
- logs/ - 日志

## 安全配置
1. 修改 config/.env 中的 JWT_SECRET
2. 首次登录后修改默认密码
3. 建议配置HTTPS

## 功能限制和用户等级
本系统包含完整的授权管理功能：
- 试用版 (TRIAL)
- 标准版 (STANDARD)
- 专业版 (PROFESSIONAL)
- 企业版 (ENTERPRISE)

使用 v-license 和 v-feature 指令控制功能显示。
