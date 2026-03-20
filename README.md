# Forpath 病理科质量管理系统

[![Native Image Build](https://github.com/YOUR_USERNAME/forpath/actions/workflows/native-image.yml/badge.svg)](https://github.com/YOUR_USERNAME/forpath/actions/workflows/native-image.yml)

## 🏥 项目简介

Forpath 是一款专业的病理科质量管理系统，提供完整的实验室信息管理功能。

## 🚀 快速开始

### 使用Native Image（推荐）

下载最新的Native可执行文件:
1. 访问 [Actions](https://github.com/YOUR_USERNAME/forpath/actions) 页面
2. 选择最新的成功构建
3. 下载 orpath-native-windows artifact
4. 直接运行 orpath-server.exe

### 特性

- ⚡ 极速启动 (~50ms)
- 🔒 代码安全保护 (机器码级别)
- 💾 低内存占用 (~150MB)
- 🛡️ 内置License验证
- 📊 完整的设备、人员、样本管理

## 🛠️ 技术栈

- **后端**: Spring Boot 3.2.3 + GraalVM Native Image
- **前端**: Vue 3 + Vite + Element Plus
- **数据库**: H2 (嵌入式) / MySQL
- **安全**: JWT + Spring Security + Jasypt

## 📁 项目结构

\\\
forpath/
├── forpath-server/    # 后端服务 (Spring Boot)
├── forpath-web/       # 前端应用 (Vue.js)
└── docs/              # 文档
\\\

## 📄 许可证

Copyright © 2024 Forpath Team. All rights reserved.
