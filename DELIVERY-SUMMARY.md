# Forpath 系统 - 交付方案总结

## ⚠️ 重要提醒

**当前软件包包含完整源代码，存在泄露风险！**

---

## 🔒 两种交付方案

### 方案A: 运行版（推荐交付客户）

✅ 安全等级: ★★★★☆  
✅ 不含源代码  
✅ 反编译难度高  
✅ 适合生产环境部署

```
Forpath-Runtime-v1.0.0.zip
├── frontend/          # 只有构建产物（dist）
├── backend/           # 只有JAR包（已混淆）
├── config/            # 配置模板（无密码）
├── start.bat          # 一键启动
├── stop.bat           # 停止服务
├── README.txt         # 使用说明
└── LICENSE.txt        # 授权协议

❌ 不含源代码（source/目录）
❌ 不含开发文档
❌ 不含测试代码
```

**生成命令:**
```bash
# Windows
.\create-secure-package.bat

# 输出: Forpath-Runtime-v1.0.0.zip
```

---

### 方案B: 完整版（当前已生成）

⚠️ 安全等级: ★★☆☆☆  
⚠️ 包含完整源码  
⚠️ 适合内部开发/测试

```
Forpath-v1.0.0-Release.zip (已生成, 1.79 MB)
├── source/            # ❌ 包含完整源代码
├── frontend/          # 前端构建产物
├── backend/           # 后端JAR包
├── config/            # 配置文件
└── ...
```

**泄露风险:**
- 业务逻辑被复制
- 数据库结构暴露
- 安全机制被分析

---

## 🔗 代码保护建议

### 1. Java 代码混淆

在 `pom.xml` 添加 ProGuard 插件：

```xml
<plugin>
    <groupId>com.github.wvengen</groupId>
    <artifactId>proguard-maven-plugin</artifactId>
    <version>2.6.0</version>
    <executions>
        <execution>
            <phase>package</phase>
            <goals><goal>proguard</goal></goals>
        </execution>
    </executions>
    <configuration>
        <obfuscate>true</obfuscate>
        <injar>${project.build.finalName}.jar</injar>
        <outjar>${project.build.finalName}-obfuscated.jar</outjar>
    </configuration>
</plugin>
```

### 2. 前端代码保护

`vite.config.ts` 中设置：

```typescript
export default defineConfig({
  build: {
    sourcemap: false,  // 禁用 source map
    minify: 'terser',   // 压缩代码
    terserOptions: {
      compress: {
        drop_console: true,   // 删除 console
        drop_debugger: true   // 删除 debugger
      }
    }
  }
})
```

---

## 📋 交付前清单

### 必须删除

- [ ] `source/` 完整源码目录
- [ ] `.git/` 版本库
- [ ] `DEVELOPMENT_LOG.md` 开发记录
- [ ] `TEST_REPORT/` 测试报告
- [ ] `.env` 本地环境配置

### 必须修改

- [ ] 生成新的 JWT_SECRET
- [ ] 删除测试数据
- [ ] 修改默认密码
- [ ] 移除内部注释

### 必须添加

- [ ] LICENSE 授权协议
- [ ] README 使用说明
- [ ] 敏感操作警示

---

## 📋 授权协议范本

```
Forpath 病理科质量管理系统
软件授权协议 v1.0

授权方（甲方）: [XXX科技有限公司]
被授权方（乙方）: [XXX医院]

一、授权范围
1. 乙方获得 Forpath v1.0 的 [□] 运行版 / [□] 源码版 授权
2. 授权范围: 乙方内部使用，不得转授

二、禁止行为
1. 反编译、破解本软件
2. 将本软件转授第三方
3. 基于本软件开发竞争产品

三、保密义务
如授权源码，乙方承诺保密期限5年

四、违约责任
违约赔偿金额: 授权费用的10倍

签署日期: ____年____月____日

甲方盖章: _____________  乙方盖章: _____________
```

---

## ✅ 推荐交付流程

### 对于不同客户

| 客户类型 | 推荐方案 | 交付前操作 |
|---------|----------|-------------|
| 医院/体检中心 | 运行版 | 1. 执行 create-secure-package.bat  2. 删除源码  3. 混淆JAR |
| 软件集成商 | 源码版 | 1. 签署授权协议  2. 添加水印  3. 定期审计 |
| 政府项目 | 运行版 | 1. 等保测试  2. 安全扫描  3. 授权校验 |
| SaaS服务 | 无 | 只提供访问地址 |

---

## 📋 执行命令清单

### 1. 构建项目
```bash
# 前端
cd forpath-web && npm run build

# 后端
cd forpath-server && mvn clean package -DskipTests -P prod
```

### 2. 创建安全包
```bash
# Windows
.\create-secure-package.bat

# 输出: Forpath-Runtime-v1.0.0.zip
```

### 3. 验证包内容
```bash
# 检查不含源码
unzip -l Forpath-Runtime-v1.0.0.zip | grep -E "source/|src/”  # 应无输出

# 检查配置
cat Forpath-Runtime-v1.0.0/config/.env.example | grep -i "password"  # 应无明文密码
```

### 4. 测试部署
```bash
cd Forpath-Runtime-v1.0.0
./start.bat  # 或 ./start.sh

# 验证
curl http://localhost:8080/actuator/health
```

---

## ⚠️ 重要提醒

1. **永远不要直接交付包含源码的软件包给客户**
2. **生产环境必须使用运行版**
3. **交付前必须签署授权协议**
4. **定期更换 JWT Secret 和密码**

---

**现有软件包: Forpath-v1.0.0-Release.zip (1.79 MB) 包含源码，仅适合内部使用！**
