# GraalVM Native Image - 快速开始

## 🚀 3种构建方式（任选其一）

---

## 方式1：GitHub Actions云端构建（最简单，推荐）

### 步骤

1. **Push代码到GitHub**
   ```bash
   git add .
   git commit -m "Add GraalVM Native Image support"
   git push origin main
   ```

2. **查看Actions构建**
   - 打开 GitHub 仓库 → Actions 标签
   - 找到 "Native Image Build" 工作流
   - 等待约20-30分钟

3. **下载构建产物**
   - 构建完成后，在Artifacts中下载
   - `forpath-native-windows.exe` 或 `forpath-native-linux`

✅ **优点**: 无需本地配置，自动构建  
⚠️ **缺点**: 需要网络连接GitHub

---

## 方式2：本地Windows构建（开发调试）

### 前提条件

安装以下软件：
1. **GraalVM CE 17** - [下载页面](https://github.com/graalvm/graalvm-ce-builds/releases)
2. **Visual Studio 2022** 或 **Build Tools** - [下载](https://visualstudio.microsoft.com/downloads/)
3. **Windows SDK**

### 安装步骤

```powershell
# 1. 下载并解压GraalVM
# 手动下载: https://github.com/graalvm/graalvm-ce-builds/releases/download/jdk-17.0.9/graalvm-community-jdk-17.0.9_windows-x64_bin.zip
# 解压到: D:\graalvm-ce-java17-17.0.9

# 2. 设置环境变量
[Environment]::SetEnvironmentVariable("JAVA_HOME", "D:\graalvm-ce-java17-17.0.9", "User")
[Environment]::SetEnvironmentVariable("Path", "$env:JAVA_HOME\bin;$env:Path", "User")

# 3. 重启PowerShell，验证
java -version
# 应显示: openjdk version "17.0.9" 2023-10-17
#         OpenJDK Runtime Environment GraalVM CE 17.0.9+9.1

# 4. 安装native-image工具
gu install native-image

# 5. 验证
native-image --version
```

### 构建

```batch
cd forpath-server
build-native.bat
```

✅ **优点**: 完全本地控制  
⚠️ **缺点**: 首次设置较复杂

---

## 方式3：使用Oracle GraalVM（更快下载）

Oracle提供的GraalVM下载速度通常更快。

### 下载

```powershell
# 方式A：Oracle官网（需登录）
# https://www.oracle.com/java/technologies/downloads/#graalvmjava17-windows

# 方式B：SDKMAN（命令行安装）
# 先安装SDKMAN: https://sdkman.io/install
sdk install java 17.0.9-graalce
sdk use java 17.0.9-graalce
```

### 构建

```powershell
# 确保使用GraalVM
java -version

# 编译
cd forpath-server
mvn clean native:compile -Pnative -DskipTests
```

---

## 📦 使用生成的可执行文件

### Windows

```batch
# 直接运行
.\forpath-server.exe

# 带参数
.\forpath-server.exe --server.port=8080

# 设置环境变量后运行
set JASYPT_ENCRYPTOR_PASSWORD=your-key
set FORPATH_CLASSLOADER_KEY=your-key
.\forpath-server.exe
```

### Linux/Mac

```bash
chmod +x forpath-server
./forpath-server
```

---

## 🔍 验证Native Image

```bash
# 检查文件大小（通常比JAR小）
ls -lh forpath-server.exe

# 测试启动时间
time ./forpath-server.exe
# 预期: ~50-100ms

# 测试内存占用
ps aux | grep forpath-server
# 预期: ~150MB
```

---

## 🛠️ 故障排除

### 问题: "native-image.cmd not found"

```powershell
# 安装native-image组件
gu install native-image
```

### 问题: "cl.exe not found" (Windows)

```batch
# 运行Visual Studio环境脚本
"C:\Program Files\Microsoft Visual Studio\2022\Community\VC\Auxiliary\Build\vcvars64.bat"

# 或安装Build Tools
# https://aka.ms/vs/17/release/vs_buildtools.exe
```

### 问题: 构建内存不足

```batch
# 增加Maven内存
set MAVEN_OPTS=-Xmx8g
mvn native:compile -Pnative
```

---

## 📊 保护效果对比

| 指标 | 传统JAR | Native Image |
|-----|---------|--------------|
| 文件类型 | .jar | .exe/.bin |
| 代码形式 | Java字节码 | 机器码 |
| 反编译难度 | ⭐ (容易) | ⭐⭐⭐⭐⭐ (极难) |
| 启动时间 | ~3秒 | ~50ms |
| 内存占用 | ~500MB | ~150MB |
| 依赖 | 需要JRE | 无依赖 |

---

## 🎯 安全等级

```
实施前: 🔴 高 风险
  ↓ ProGuard + Jasypt + ClassLoader加密
实施中: 🟡 中 风险 ✅ 当前
  ↓ GraalVM Native Image  
实施后: 🟢 低 风险 🎯 目标
```

---

## 📚 相关文档

- `GraalVM-Native-Image实施指南.md` - 完整实施文档
- `build-native.bat` - Windows构建脚本
- `.github/workflows/native-image.yml` - GitHub Actions配置

---

## ✅ 配置已完成的项目文件

```
forpath-server/
├── pom.xml                              ← 已添加Native配置
├── build-native.bat                     ← 构建脚本
├── .github/workflows/native-image.yml   ← CI/CD配置
└── src/main/
    ├── java/com/forpath/
    │   ├── ForpathApplication.java      ← 已添加@ImportRuntimeHints
    │   └── config/
    │       └── NativeRuntimeHints.java  ← Native运行时提示
    └── resources/META-INF/native-image/
        ├── reflect-config.json          ← 反射配置
        ├── proxy-config.json            ← 代理配置
        ├── resource-config.json         ← 资源配置
        ├── jni-config.json              ← JNI配置
        ├── serialization-config.json    ← 序列化配置
        └── native-image.properties      ← 构建属性
```

---

**选择一种方式开始构建，获得🟢低安全等级的Native可执行文件！**
