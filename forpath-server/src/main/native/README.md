# Forpath Native Library

JNI原生库，用于保护核心安全算法。

## 功能

- **License验证**: 原生层验证License密钥
- **硬件指纹**: 生成基于MAC地址和计算机名的硬件指纹
- **签名计算**: HMAC-SHA256签名计算
- **反调试检测**: 检测调试器和模拟器
- **JAR完整性验证**: 验证JAR文件是否被篡改

## 编译要求

### Windows

#### 选项1: Visual Studio 2022
1. 安装 Visual Studio 2022
2. 选择 "使用C++的桌面开发" 工作负载
3. 运行 `build.bat`

#### 选项2: MinGW-w64
1. 下载 [MinGW-w64](https://github.com/niXman/mingw-builds-binaries/releases)
2. 添加到 PATH
3. 运行 `build.bat`

### Linux/Mac

```bash
# 安装JDK开发包
sudo apt-get install openjdk-21-jdk  # Ubuntu

# 编译
gcc -shared -fPIC -o libforpath-native.so \
    -I${JAVA_HOME}/include \
    -I${JAVA_HOME}/include/linux \
    forpath_native.cpp \
    -lcrypto
```

## 加载方式

Java代码通过 `System.loadLibrary("forpath-native")` 加载。

加载顺序:
1. 尝试从 `java.library.path` 加载
2. 尝试从系统PATH加载
3. 失败时回退到Java实现

## 发布说明

发布时应包含:
- Windows: `forpath-native.dll`
- Linux: `libforpath-native.so`
- Mac: `libforpath-native.dylib`

## 安全说明

⚠️ **注意**: 
- 本机代码可被反汇编（assembly），但比Java字节码更难分析
- 建议使用代码虚拟化或加壳工具进一步提高安全性
- 考虑使用商业保护方案如 VMProtect、Themida 等
