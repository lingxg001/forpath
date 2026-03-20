# 原系统代码保护指南

## 一、物理隔离保护

### 1. 代码仓库隔离
```
原系统代码（Tomcat）
├── 位置: C:\Program Files\Apache Software Foundation\Tomcat 9.0\webapps\forpath
├── 措施: 禁止任何修改、删除、复制操作
└── 备份: 必须做完整备份到安全位置

新开发系统（重构）
├── 位置: D:\forpath-refactor
├── 措施: 完全独立目录，不与原系统混合
└── 规则: 重构完成后，新系统替换原系统，原系统归档
```

### 2. 访问控制
- 原系统目录设置只读权限
- 禁止IDE、编辑器直接打开原系统目录
- 如需查看，使用只读方式浏览

---

## 二、备份策略

### 1. 完整备份（必须立即执行）
```powershell
# 创建带时间戳的备份
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$backupDir = "D:\forpath-backups\original_$timestamp"

# 复制原系统
Copy-Item -Path "C:\Program Files\Apache Software Foundation\Tomcat 9.0\webapps\forpath" `
          -Destination $backupDir -Recurse -Force

# 创建压缩包
Compress-Archive -Path $backupDir -DestinationPath "$backupDir.zip"
```

### 2. 备份位置建议
- **本地**: D:\forpath-backups\
- **外部硬盘**: 离线存储
- **加密云盘**: 7z压缩+强密码
- **版本控制**: 私有Git仓库（GitHub Enterprise / Gitee私有）

### 3. 备份检查清单
- [ ] HTML/JS/CSS 源码
- [ ] 配置文件
- [ ] 数据库（如果有）
- [ ] 文档资料
- [ ] 测试数据

---

## 三、防泄露措施

### 1. 代码审查清单
开发前必须检查：
- [ ] 新系统中无原系统代码片段
- [ ] 无原系统的业务数据
- [ ] 无原系统的敏感配置（密码、密钥）
- [ ] 注释中无内部信息泄露

### 2. 敏感信息扫描
```bash
# 搜索可能泄露的内容
grep -r "password" . --include="*.java" --include="*.vue"
grep -r "jdbc:" . --include="*.properties" --include="*.yml"
grep -r "公司名" . --include="*.html" --include="*.js"
grep -r "内部" . --include="*"
```

### 3. 提交前检查
```bash
# Git提交前必须执行
git diff --cached  # 查看待提交内容
git diff --cached | grep -i "password\|secret\|key"  # 检查敏感信息
```

---

## 四、开发期保护

### 1. 工作目录隔离
```
D:\
├── forpath-backups\          # 原系统备份（只读）
│   └── original_20260313_xxxxxx\
│
├── forpath-refactor\         # 新开发系统
│   ├── forpath-server\       # 后端（新代码）
│   ├── forpath-web\          # 前端（新代码）
│   └── CONVERSATION_LOG.md   # 对话记录
│
└── forpath-reference\        # 参考分析（只读副本）
    └── forpath-analysis\     # 功能分析文档
```

### 2. 开发规则
1. **禁止**直接从原系统复制代码
2. **禁止**将原系统文件提交到Git
3. **允许**参考原系统功能逻辑，用新代码重新实现
4. **必须**删除测试时临时复制的原系统文件

### 3. Git保护
```gitignore
# 禁止提交原系统代码
/original/
/reference/
*.original
*.backup

# 禁止提交敏感信息
*.properties
application-*.yml
!application-example.yml
```

---

## 五、部署期保护

### 1. 构建产物检查
- 检查JAR/WAR包中无源码
- 检查无调试信息
- 检查无测试数据

### 2. 服务器保护
- 禁止root运行应用
- 配置文件权限 600
- 日志定期清理
- 数据库密码环境变量注入

### 3. 代码混淆（可选）
```xml
<!-- Java代码混淆 -->
<plugin>
    <groupId>com.github.wvengen</groupId>
    <artifactId>proguard-maven-plugin</artifactId>
</plugin>
```

---

## 六、立即执行的保护操作

### 步骤1：创建只读备份（5分钟）
```powershell
# 管理员权限运行
$source = "C:\Program Files\Apache Software Foundation\Tomcat 9.0\webapps\forpath"
$backup = "D:\forpath-backups\original_$(Get-Date -Format 'yyyyMMdd_HHmmss')"

# 复制
Copy-Item $source $backup -Recurse

# 设置只读
Get-ChildItem $backup -Recurse | ForEach-Object { 
    $_.IsReadOnly = $true 
}

Write-Host "备份完成: $backup"
```

### 步骤2：创建参考分析目录（仅查看）
```powershell
# 创建只读参考副本（用于功能分析，不用于开发）
Copy-Item $backup "D:\forpath-reference\forpath-analysis" -Recurse
attrib +R "D:\forpath-reference\forpath-analysis" /S /D
```

### 步骤3：隔离开发目录
```powershell
# 确保开发目录干净
Remove-Item "D:\forpath-refactor\original" -Recurse -ErrorAction SilentlyContinue
Remove-Item "D:\forpath-refactor\reference" -Recurse -ErrorAction SilentlyContinue
```

---

## 七、检查命令

```powershell
# 1. 检查原系统是否被修改
Get-ChildItem $source -Recurse | Where-Object { $_.LastWriteTime -gt (Get-Date).AddHours(-24) }

# 2. 检查新系统是否包含原系统代码
Select-String -Path "D:\forpath-refactor\*" -Pattern "原系统特有的类名/函数名"

# 3. 检查敏感信息
git -C D:\forpath-refactor diff --cached | Select-String "password|secret|jdbc"
```

---

**记录时间**: 2026-03-13  
**保护级别**: 最高  
**执行状态**: 待用户确认后执行备份
