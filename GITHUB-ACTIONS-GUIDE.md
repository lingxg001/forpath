# GitHub Actions Native Image 构建指南

## 🚀 快速开始（3步）

### 步骤1: 创建GitHub仓库

1. 打开浏览器访问: https://github.com/new
2. 填写仓库信息:
   - **Repository name**: orpath
   - **Description**: 病理科质量管理系统 - GraalVM Native Image
   - **Visibility**: Public (推荐，GitHub Actions免费)
   - ❌ 不要勾选 "Add a README" (我们已有)
   - ❌ 不要勾选 "Add .gitignore" (我们已有)
3. 点击 **Create repository**

### 步骤2: 运行设置脚本

打开PowerShell或CMD，执行:

\\\ash
cd D:\\forpath-refactor
setup-github.bat [你的GitHub用户名]
\\\

**示例**:
\\\ash
setup-github.bat johndoe
\\\

**脚本会**:
- 配置Git远程仓库
- 推送所有代码到GitHub
- 自动触发Actions构建

### 步骤3: 等待构建完成

1. 打开: https://github.com/[你的用户名]/forpath/actions
2. 查看 "Native Image Build" 工作流
3. 等待约 **20-30分钟** 构建完成
4. 下载构建产物:
   - orpath-native-windows → Windows可执行文件 (.exe)
   - orpath-native-linux → Linux可执行文件

---

## 📊 构建状态监控

### 查看构建进度

1. 访问: https://github.com/[你的用户名]/forpath/actions
2. 点击最新的工作流运行
3. 查看实时日志

### 构建步骤

\\\
[1/6] Setup GraalVM        → 2分钟
[2/6] Verify GraalVM       → 30秒
[3/6] Build with Maven     → 3分钟
[4/6] Build Native Image   → 15-25分钟 ⏱️ (最耗时)
[5/6] Test Native Image    → 1分钟
[6/6] Upload Artifact      → 30秒
\\\

---

## 📦 下载和使用

### 下载构建产物

构建成功后:
1. 进入Actions页面
2. 点击最新成功的构建
3. 滚动到页面底部 "Artifacts" 部分
4. 下载 orpath-native-windows

### 使用Native可执行文件

\\\ash
# 解压下载的zip文件
# 得到 forpath-server.exe

# 直接运行
.\\forpath-server.exe

# 或带参数运行
.\\forpath-server.exe --server.port=8080
\\\

---

## 🔧 故障排除

### 问题1: 推送失败 "Permission denied"

**解决**:
\\\ash
# 使用HTTPS方式
 git remote set-url origin https://[用户名]:[Token]@github.com/[用户名]/forpath.git

# 或使用SSH方式（需配置SSH密钥）
 git remote set-url origin git@github.com:[用户名]/forpath.git
\\\

### 问题2: Actions构建失败

**常见原因**:
1. **内存不足**: 免费用户有6小时限制，通常足够
2. **配置错误**: 检查 .github/workflows/native-image.yml
3. **代码错误**: 查看Actions日志中的具体错误

**查看日志**:
1. 打开Actions页面
2. 点击失败的构建
3. 点击失败的步骤查看日志

### 问题3: 找不到构建产物

**检查**:
1. 确保所有步骤都是绿色 ✓
2. 构建成功后才会上传artifact
3. 点击页面底部的 "Artifacts" 展开

---

## 🎯 构建成功后的效果

| 指标 | 传统JAR | Native EXE |
|-----|:-------:|:----------:|
| 启动时间 | ~3秒 | **~50ms** ⚡ |
| 内存占用 | ~500MB | **~150MB** 💾 |
| 文件大小 | ~70MB | ~120MB |
| 反编译难度 | ⭐ | **⭐⭐⭐⭐⭐** 🔒 |
| 依赖 | 需要JRE | **无依赖** ✅ |

**安全等级**: 🟡 中 → 🟢 **低** (极难逆向工程)

---

## 📝 手动操作（备用）

如果脚本无法工作，可以手动执行:

\\\ash
# 1. 配置远程仓库（替换YOUR_USERNAME）
git remote add origin https://github.com/YOUR_USERNAME/forpath.git

# 2. 推送代码
git push -u origin master

# 或如果是main分支
git branch -M main
git push -u origin main
\\\

---

## 🔗 相关链接

- GitHub仓库: https://github.com/[你的用户名]/forpath
- Actions页面: https://github.com/[你的用户名]/forpath/actions
- GraalVM文档: https://www.graalvm.org/reference-manual/native-image/

---

**提示**: 首次构建可能需要较长时间（下载依赖、编译Native Image），后续构建会更快（有缓存）。
