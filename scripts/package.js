#!/usr/bin/env node
/**
 * Forpath 系统打包脚本
 * 创建可部署的软件包
 */

const fs = require('fs');
const path = require('path');

// 配置
const config = {
  name: 'Forpath病理科质量管理系统',
  version: '1.0.0',
  description: '基于CNAS-CL02:2023标准的病理科质量管理平台',
  outputDir: 'dist-package'
};

// 帮助函数
function log(message) {
  console.log(message);
}

function logSection(title) {
  console.log('');
  console.log('='.repeat(60));
  console.log(title);
  console.log('='.repeat(60));
}

function copyDirSync(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    
    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function removeDirSync(dir) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function countFiles(dir) {
  let count = 0;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      count += countFiles(fullPath);
    } else {
      count++;
    }
  }
  
  return count;
}

// 主函数
function main() {
  log(`\n${'='.repeat(60)}`);
  log(`${config.name} 打包工具`);
  log(`版本: ${config.version}`);
  log(`${'='.repeat(60)}\n`);
  
  try {
    // 检查构建产物
    logSection('检查构建产物');
    
    if (!fs.existsSync('forpath-web/dist')) {
      log('❌ 前端构建产物不存在: forpath-web/dist');
      log('请先运行: npm run build:frontend');
      process.exit(1);
    }
    log('✓ 前端构建产物存在');
    
    if (!fs.existsSync('forpath-server/target')) {
      log('❌ 后端构建目录不存在: forpath-server/target');
      log('请先运行: npm run build:backend');
      process.exit(1);
    }
    
    // 查找 JAR 文件
    const targetFiles = fs.readdirSync('forpath-server/target');
    const jarFile = targetFiles.find(f => f.endsWith('.jar') && !f.includes('sources') && !f.includes('javadoc'));
    
    if (!jarFile) {
      log('❌ 未找到 JAR 文件');
      process.exit(1);
    }
    log(`✓ 找到 JAR 文件: ${jarFile}`);
    
    // 清理输出目录
    logSection('准备输出目录');
    removeDirSync(config.outputDir);
    fs.mkdirSync(config.outputDir, { recursive: true });
    log(`✓ 创建目录: ${config.outputDir}`);
    
    // 复制前端
    logSection('复制前端文件');
    copyDirSync('forpath-web/dist', `${config.outputDir}/frontend`);
    log(`✓ 前端文件复制完成 (${countFiles(`${config.outputDir}/frontend`)} 个文件)`);
    
    // 复制后端
    logSection('复制后端文件');
    fs.mkdirSync(`${config.outputDir}/backend`, { recursive: true });
    fs.copyFileSync(`forpath-server/target/${jarFile}`, `${config.outputDir}/backend/forpath-server.jar`);
    log('✓ 后端 JAR 复制完成');
    
    // 创建配置文件
    logSection('创建配置文件');
    fs.mkdirSync(`${config.outputDir}/config`, { recursive: true });
    
    // 生成随机JWT密钥
    const jwtSecret = require('crypto').randomBytes(32).toString('hex');

    const appConfig = `server:
  port: 8080

spring:
  datasource:
    url: jdbc:h2:file:./data/forpath;DB_CLOSE_DELAY=-1;AUTO_SERVER=true
    driver-class-name: org.h2.Driver
    username: sa
    password: 
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: false

jwt:
  secret: \${JWT_SECRET:${jwtSecret}}
  expiration: 86400000

file:
  upload:
    path: ./uploads
    max-size: 50MB

logging:
  level:
    root: WARN
    com.forpath: INFO
  file:
    name: ./logs/app.log
`;
    fs.writeFileSync(`${config.outputDir}/config/application-prod.yml`, appConfig);
    
    const envFile = `# Forpath 生产环境配置
# 请务必修改以下 JWT_SECRET 为随机字符串
JWT_SECRET=${jwtSecret}
SERVER_PORT=8080
`;
    fs.writeFileSync(`${config.outputDir}/config/.env`, envFile);
    log('✓ 配置文件创建完成');
    
    // 创建启动脚本
    logSection('创建启动脚本');
    
    const winScript = `@echo off
chcp 65001 >nul
title Forpath 病理科质量管理系统

echo ========================================
echo   Forpath 病理科质量管理系统
echo   版本: 1.0.0
echo ========================================
echo.

cd /d "%~dp0"

:: 检查 Java
java -version >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到 Java，请先安装 Java 17
    pause
    exit /b 1
)

echo [信息] 正在启动后端服务...
start "Forpath后端" /min cmd /c "cd /d %~dp0backend ^&^& java -jar forpath-server.jar --spring.profiles.active=prod --spring.config.location=../config/application-prod.yml"

timeout /t 3 /nobreak >nul

echo [信息] 正在启动前端服务...
start "Forpath前端" /min cmd /c "cd /d %~dp0frontend ^&^& npx serve -s -l 80"

echo.
echo ========================================
echo   服务已启动
echo   访问地址: http://localhost
echo   默认账号请查看启动日志获取初始密码
echo ========================================
pause
`;
    fs.writeFileSync(`${config.outputDir}/start.bat`, winScript);
    
    const unixScript = `#!/bin/bash
echo "========================================"
echo "  Forpath 病理科质量管理系统"
echo "  版本: 1.0.0"
echo "========================================"
cd "$(dirname "$0")"
mkdir -p data uploads logs

echo "[信息] 启动后端服务..."
java -jar backend/forpath-server.jar \\
    --spring.profiles.active=prod \\
    --spring.config.location=config/application-prod.yml \\
    > logs/backend.log 2>&1 &
echo $! > .backend.pid

echo "[信息] 启动前端服务..."
npx serve -s frontend -l 3000 > logs/frontend.log 2>&1 &
echo $! > .frontend.pid

echo ""
echo "服务已启动"
echo "访问地址: http://localhost:3000"
echo "默认账号: admin，初始密码请查看启动日志"
`;
    fs.writeFileSync(`${config.outputDir}/start.sh`, unixScript);
    
    const stopScript = `#!/bin/bash
cd "$(dirname "$0")"
if [ -f .backend.pid ]; then kill $(cat .backend.pid) 2>/dev/null; rm .backend.pid; fi
if [ -f .frontend.pid ]; then kill $(cat .frontend.pid) 2>/dev/null; rm .frontend.pid; fi
echo "服务已停止"
`;
    fs.writeFileSync(`${config.outputDir}/stop.sh`, stopScript);
    
    log('✓ 启动脚本创建完成');
    
    // 创建运行时目录
    ['data', 'uploads', 'logs'].forEach(dir => {
      fs.mkdirSync(`${config.outputDir}/${dir}`, { recursive: true });
    });
    
    // 创建说明文件
    const readme = `# ${config.name} v${config.version}

${config.description}

## 快速开始

### Windows
双击运行 start.bat

### Linux/Mac
./start.sh

## 访问地址
- 系统: http://localhost
- 默认账号: admin，初始密码请查看启动日志或配置 app.initializer.default-password

## 目录结构
- frontend/ - 前端文件
- backend/ - 后端 JAR 包
- config/ - 配置文件
- data/ - 数据库文件
- uploads/ - 上传文件
- logs/ - 日志文件
`;
    fs.writeFileSync(`${config.outputDir}/README.txt`, readme);
    
    // 完成
    logSection('打包完成');
    log(`\n✓ 输出目录: ${path.resolve(config.outputDir)}`);
    log(`✓ 文件总数: ${countFiles(config.outputDir)} 个`);
    log(`\n${'='.repeat(60)}`);
    log('打包成功！');
    log(`${'='.repeat(60)}\n`);
    log('使用说明:');
    log('  Windows: 双击 start.bat 启动');
    log('  Linux/Mac: ./start.sh 启动');
    log('');
    
  } catch (error) {
    log('');
    log(`❌ 错误: ${error.message}`);
    console.error(error);
    process.exit(1);
  }
}

main();
