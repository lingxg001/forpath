# Forpath 系统安全交付方案

## ⚠️ 风险评估

### 当前软件包风险

| 内容 | 风险等级 | 泄露后果 | 防护建议 |
|-------|----------|-----------|----------|
| `source/前端源码` | ⚠️ 高 | 业务逻辑、界面设计被复制 | 删除源码，只保留构建产物 |
| `source/后端源码` | ⚠️ 极高 | 核心算法、数据库结构、安全机制被破解 | 代码混淆或不提供源码 |
| `config/.env` | ⚠️ 高 | JWT密钥、数据库密码泄露 | 移除敏感配置，使用环境变量 |
| `backend/*.jar` | ⚠️ 中 | Java字芃码可被反编译 | 代码混淆保护 |
| `frontend/dist` | ✅ 低 | 前端代码天然可见 | 已是构建产物，接受风险 |

---

## 🔒 安全交付方案

### 方案一: 运行版软件包（推荐）

只包含运行文件，不包含源代码

```
Forpath-Runtime-v1.0.0/
├── frontend/          # 前端构建产物 (dist)
├── backend/           # 后端JAR包 (混淆保护)
├── config/            # 配置模板 (无敏感信息)
├── data/              # 数据目录 (空)
├── uploads/           # 上传目录 (空)
├── logs/              # 日志目录 (空)
├── start.bat          # 启动脚本
├── stop.bat           # 停止脚本
├── docker-compose.yml # Docker部署
├── README.txt         # 使用说明
└── INSTALL.txt        # 安装指南

❌ 不包含: source/ 源代码目录
❌ 不包含: 开发文档、测试文件、.git 版本库
```

**适用场景**: 客户只需要运行，不需要二次开发

---

### 方案二: 源码授权版

包含完整源码，需签署授权协议

```
Forpath-Source-v1.0.0/
├── LICENSE            # 授权协议（严格）
├── NDA.pdf            # 保密协议
├── source/            # 完整源代码
├── docs/              # 技术文档
└── build-tools/       # 构建脚本

✅ 包含源码
✅ 签署源码保护协议
✅ 添加水印/追溯标识
```

**适用场景**: 客户有二次开发需求，或定制开发

---

### 方案三: SaaS 交付

不交付代码，只提供访问地址

- 客户访问您提供的云服务
- 按年/月计费
- 您控制源代码和数据

**适用场景**: 标准化产品，客户不需要私有化部署

---

## 🔐 代码保护策略

### 1. Java 代码混淆

在 `pom.xml` 中添加混淆插件：

```xml
<plugin>
    <groupId>com.github.wvengen</groupId>
    <artifactId>proguard-maven-plugin</artifactId>
    <version>2.6.0</version>
    <executions>
        <execution>
            <phase>package</phase>
            <goals>
                <goal>proguard</goal>
            </goals>
        </execution>
    </executions>
    <configuration>
        <obfuscate>true</obfuscate>
        <injar>${project.build.finalName}.jar</injar>
        <outjar>${project.build.finalName}-obfuscated.jar</outjar>
        <options>
            <option>-dontshrink</option>
            <option>-dontoptimize</option>
            <option>-adaptclassstrings</option>
            <option>-keepattributes *</option>
            <option>-keep class com.forpath.controller.** { *; }</option>
            <option>-keep class com.forpath.dto.** { *; }</option>
        </options>
    </configuration>
</plugin>
```

### 2. 前端代码保护

在 `vite.config.ts` 中配置：

```typescript
export default defineConfig({
  build: {
    // 禁用 source map
    sourcemap: false,
    // 压缩代码
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    }
  }
})
```

### 3. 配置文件分离

```yaml
# 配置文件中使用环境变量，不硬编码密码
spring:
  datasource:
    password: ${DB_PASSWORD}
  
jwt:
  secret: ${JWT_SECRET}
```

---

## 📌 交付物清单

### 必须删除

- [ ] `.git/` 版本库
- [ ] `.vscode/`, `.idea/` 开发环境
- [ ] `src/test/` 测试代码
- [ ] `target/` 构建中间文件
- [ ] `node_modules/` 依赖包
- [ ] `*.log` 日志文件
- [ ] `.env` 本地配置
- [ ] `DEVELOPMENT_LOG.md` 开发记录

### 必须修改

- [ ] 修改所有默认密码
- [ ] 生成新的 JWT Secret
- [ ] 移除测试数据
- [ ] 移除内部注释

### 必须添加

- [ ] LICENSE 授权文件
- [ ] README 使用说明
- [ ] CHANGELOG 版本记录
- [ ] 敏感操作警示

---

## 📋 授权协议模板

```text
软件授权协议

授权方（甲方）: [XXX公司]
被授权方（乙方）: [XXX医院/机构]

1. 授权范围
   乙方获得 Forpath 病理科质量管理系统 v1.0.0 的
   [□] 运行版授权  /  [□] 源码授权

2. 使用限制
   - 乙方不得将软件转授第三方
   - 乙方不得对软件进行反编译、破解
   - 乙方不得基于该软件开发竞争产品

3. 保密义务
   如果授权源码，乙方承诺严格保密源代码
   保密期限: 授权终止后 5 年

4. 违约责任
   违约赔偿金额: 授权费用的 10 倍

签署日期: ____年____月____日

甲方: _________________   乙方: _________________
盖章: _________________   盖章: _________________
```

---

## ✅ 推荐交付流程

### 对于不同客户

| 客户类型 | 推荐方案 | 交付内容 |
|---------|----------|----------|
| 医院/体检中心 | 运行版 | JAR + 配置 + 运行脚本 |
| 软件集成商 | 源码版 | 源码 + 配套文档 + 使用授权 |
| 政府项目 | 运行版 | 符合等保要求的部署包 |
| 个人学习 | 开源版 | GitHub 公开源码 |

---

## 📋 清单执行

运行安全清理脚本：

```bash
# Windows
.\create-secure-package.bat

# Linux/Mac
./create-secure-package.sh
```

该脚本会：
1. 检查敏感文件
2. 清理源代码
3. 混淆后端代码
4. 生成安全包
