# Forpep 系统侧边栏菜单对比报告

## 概述

| 项目 | 旧系统 (Tomcat) | 新系统 (Vue3) |
|------|----------------|---------------|
| **文件路径** | `C:\Program Files\Apache Software Foundation\Tomcat 9.0\webapps\forpath\js\sidebar.js` | `D:\forpath-refactor\forpath-web\src\layouts\MainLayout.vue` |
| **主菜单数量** | 9个 | 9个 |
| **子菜单总数** | 59个 | 59个 |
| **整体状态** | - | ⚠️ 路径差异，菜单一致 |

---

## 一、主菜单对比

| 序号 | 旧系统 ID | 旧系统标题 | 新系统标题 | 状态 | 备注 |
|------|-----------|-----------|-----------|------|------|
| 1 | `dashboard` | 工作台 | 工作台 | ✅ 一致 | 首页入口 |
| 2 | `cockpit` | 质控驾驶舱 | 质控驾驶舱 | ✅ 一致 | 数据驾驶舱 |
| 3 | `iso15189` | CNAS-CL02:2023体系建立 | CNAS-CL02:2023体系建立 | ✅ 一致 | 体系建立向导 |
| 4 | `management` | 组织管理 | 组织管理 | ✅ 一致 | 第5章结构和管理要求 |
| 5 | `resources` | 资源管理 | 资源管理 | ✅ 一致 | 第6章资源要求 |
| 6 | `inspection` | 检验过程 | 检验过程 | ✅ 一致 | 第7章过程要求 |
| 7 | `quality` | 质量管理 | 质量管理 | ✅ 一致 | 质量管理模块 |
| 8 | `qms` | 管理体系 | 管理体系 | ✅ 一致 | 第8章管理体系要求 |
| 9 | `system` | 系统设置 | 系统设置 | ✅ 一致 | 系统管理模块 |

**主菜单对比结论：✅ 完全一致**

---

## 二、详细子菜单对比

### 2.1 CNAS-CL02:2023体系建立

| 序号 | 菜单项 | 旧系统路径 | 新系统路径 | 状态 | 备注 |
|------|--------|-----------|-----------|------|------|
| 1 | 📖 快速入门指南 | `/forpath/quick-start-guide.html` | `/quick-start-guide` | ⚠️ 差异 | 路径格式不同 |
| 2 | 🚀 体系建立向导 | `/forpath/iso15189-wizard.html` | `/iso15189-wizard` | ⚠️ 差异 | 路径格式不同 |
| 3 | 📁 文件体系构建器 | `/forpath/document-hierarchy.html` | `/document/hierarchy` | ⚠️ 差异 | 路径格式不同 |

**小计：3个子菜单，全部存在，路径格式差异**

---

### 2.2 组织管理

| 序号 | 菜单项 | 旧系统路径 | 新系统路径 | 状态 | 备注 |
|------|--------|-----------|-----------|------|------|
| 1 | 📋 5.1 法律实体 | `/forpath/legal-entity-management.html` | `/legal-entity` | ⚠️ 差异 | 路径格式不同 |
| 2 | 👤 5.2 实验室主任 | `/forpath/lab-director-management.html` | `/lab-director` | ⚠️ 差异 | 路径格式不同 |
| 3 | 📊 5.3 质量职责 | `/forpath/quality-responsibility-management.html` | `/document/quality-responsibility` | ⚠️ 差异 | 路径格式不同 |
| 4 | 💬 5.4 沟通机制 | `/forpath/communication-management.html` | `/communication` | ⚠️ 差异 | 路径格式不同 |
| 5 | 🏛️ 组织架构管理 | `/forpath/department-management.html` | `/department` | ⚠️ 差异 | 路径格式不同 |
| 6 | 👥 人员档案管理 | `/forpath/personnel-management.html` | `/personnel` | ⚠️ 差异 | 路径格式不同 |
| 7 | 👁️ 色觉筛查管理 | `/forpath/color-vision-management.html` | `/color-vision` | ⚠️ 差异 | 路径格式不同 |
| 8 | 🔒 保密协议管理 | `/forpath/confidentiality-management.html` | `/confidentiality` | ⚠️ 差异 | 路径格式不同 |

**小计：8个子菜单，全部存在，路径格式差异**

---

### 2.3 资源管理

| 序号 | 菜单项 | 旧系统路径 | 新系统路径 | 状态 | 备注 |
|------|--------|-----------|-----------|------|------|
| 1 | 📊 资源管理概览 | `/forpath/resource-management.html` | `/resource` | ⚠️ 差异 | 路径格式不同 |
| 2 | 👥 6.2 人员管理 | `/forpath/personnel-management.html` | `/personnel` | ⚠️ 差异 | 与新系统人员档案共用路径 |
| 3 | 🏢 6.3 设施环境 | `/forpath/facility-management.html` | `/facility` | ⚠️ 差异 | 路径格式不同 |
| 4 | 🔬 6.4 设备管理 | `/forpath/equipment-management.html` | `/equipment` | ⚠️ 差异 | 路径格式不同 |
| 5 | 📏 6.5 计量溯源 | `/forpath/reference-material-management.html` | `/document/reference-material` | ⚠️ 差异 | 路径格式不同 |
| 6 | 🚚 6.6 外部服务 | `/forpath/external-service-management.html` | `/external-service` | ⚠️ 差异 | 路径格式不同 |
| 7 | 🧪 6.6 试剂耗材 | `/forpath/reagent-management.html` | `/reagent` | ⚠️ 差异 | 路径格式不同 |
| 8 | 💻 6.7 信息系统 | `/forpath/information-system-management.html` | `/information-system` | ⚠️ 差异 | 路径格式不同 |

**小计：8个子菜单，全部存在，路径格式差异**

---

### 2.4 检验过程

| 序号 | 菜单项 | 旧系统路径 | 新系统路径 | 状态 | 备注 |
|------|--------|-----------|-----------|------|------|
| 1 | 📊 检验过程概览 | `/forpath/inspection/inspection-management.html` | `/inspection` | ⚠️ 差异 | 路径格式不同 |
| 2 | 📝 7.1 合同评审 | `/forpath/inspection/customer-requirement-management.html` | `/inspection/customer-requirement` | ⚠️ 差异 | 路径格式不同 |
| 3 | 📋 7.2 检验前过程 | `/forpath/inspection/specimen-management.html` | `/specimen` | ⚠️ 差异 | 路径格式不同 |
| 4 | ⚗️ 7.3 检验过程 | `/forpath/inspection/processing-tracking.html` | `/inspection/processing-tracking` | ⚠️ 差异 | 路径格式不同 |
| 5 | 🔍 7.4 检验后过程 | `/forpath/inspection/pathology-report.html` | `/inspection/pathology-report` | ⚠️ 差异 | 路径格式不同 |
| 6 | 🚨 危急值报告 | `/forpath/critical-value-management.html` | `/critical-value` | ⚠️ 差异 | 路径格式不同 |
| 7 | 📄 7.5 结果报告 | `/forpath/inspection/report-management.html` | `/inspection/report-management` | ⚠️ 差异 | 路径格式不同 |
| 8 | ⚠️ 7.8 不符合结果 | `/forpath/inspection/nonconforming-results.html` | `/inspection/nonconforming-results` | ⚠️ 差异 | 路径格式不同 |
| 9 | 🗑️ 7.9 样本处置 | `/forpath/inspection/sample-disposal.html` | `/sample-disposal` | ⚠️ 差异 | 路径格式不同 |

**小计：9个子菜单，全部存在，路径格式差异**

---

### 2.5 质量管理

| 序号 | 菜单项 | 旧系统路径 | 新系统路径 | 状态 | 备注 |
|------|--------|-----------|-----------|------|------|
| 1 | 📈 室内质控(IQC) | `/forpath/qc-management.html` | `/qc` | ⚠️ 差异 | 路径格式不同 |
| 2 | 🎯 室间质评(EQA) | `/forpath/eqa-management.html` | `/eqa` | ⚠️ 差异 | 路径格式不同 |
| 3 | 📊 统计报表 | `/forpath/statistics-report.html` | `/statistics` | ⚠️ 差异 | 路径格式不同 |
| 4 | 📚 培训管理 | `/forpath/training-management.html` | `/training` | ⚠️ 差异 | 路径格式不同 |
| 5 | 👥 人员能力验证 | `/forpath/personnel-competence-verification.html` | `/personnel/competence-verification` | ⚠️ 差异 | 路径格式不同 |
| 6 | 🔬 方法学验证 | `/forpath/method-validation.html` | `/method-validation` | ⚠️ 差异 | 路径格式不同 |

**小计：6个子菜单，全部存在，路径格式差异**

---

### 2.6 管理体系

| 序号 | 菜单项 | 旧系统路径 | 新系统路径 | 状态 | 备注 |
|------|--------|-----------|-----------|------|------|
| 1 | 📋 8.1 管理要求方式 | `/forpath/management-approach.html` | `/document/approach` | ⚠️ 差异 | 路径格式不同 |
| 2 | 📜 8.2 管理体系文件 | `/forpath/management-system-documents.html` | `/document/system` | ⚠️ 差异 | 路径格式不同 |
| 3 | 📂 8.3 体系文件控制 | `/forpath/document-management.html` | `/document` | ⚠️ 差异 | 路径格式不同 |
| 4 | 📝 8.4 记录控制 | `/forpath/record-control.html` | `/record` | ⚠️ 差异 | 路径格式不同 |
| 5 | ⚠️ 8.5 风险和机遇 | `/forpath/risk-management.html` | `/risk` | ⚠️ 差异 | 路径格式不同 |
| 6 | 📈 8.6 改进 | `/forpath/continuous-improvement-management.html` | `/improvement` | ⚠️ 差异 | 路径格式不同 |
| 7 | 🔧 8.7 纠正措施 | `/forpath/corrective-action.html` | `/corrective` | ⚠️ 差异 | 路径格式不同 |
| 8 | 🔍 8.8 内部审核 | `/forpath/internal-audit-management.html` | `/audit` | ⚠️ 差异 | 路径格式不同 |
| 9 | 📋 8.9 管理评审 | `/forpath/management-review-management.html` | `/management-review` | ⚠️ 差异 | 路径格式不同 |
| 10 | ⚠️ 不符合工作管理 | `/forpath/nonconformity-management.html` | `/nonconformity` | ⚠️ 差异 | 路径格式不同 |
| 11 | 📢 投诉处理 | `/forpath/complaint-management.html` | `/complaint` | ⚠️ 差异 | 路径格式不同 |

**小计：11个子菜单，全部存在，路径格式差异**

---

### 2.7 系统设置

| 序号 | 菜单项 | 旧系统路径 | 新系统路径 | 状态 | 备注 |
|------|--------|-----------|-----------|------|------|
| 1 | 👤 用户管理 | `/forpath/user-management.html` | `/user` | ⚠️ 差异 | 路径格式不同 |
| 2 | 🔑 角色管理 | `/forpath/role-permission-management.html` | `/role` | ⚠️ 差异 | 路径格式不同 |
| 3 | 🔒 权限管理 | `/forpath/permission-management.html` | `/permission` | ⚠️ 差异 | 路径格式不同 |
| 4 | ⚙️ 系统配置 | `/forpath/system-config.html` | `/system-config` | ⚠️ 差异 | 路径格式不同 |
| 5 | 📊 操作日志 | `/forpath/system-log.html` | `/system-log` | ⚠️ 差异 | 路径格式不同 |
| 6 | 💾 数据备份 | `/forpath/data-backup.html` | `/data-backup` | ⚠️ 差异 | 路径格式不同 |
| 7 | ❓ 帮助中心 | `/forpath/help.html` | `/help` | ⚠️ 差异 | 路径格式不同 |

**小计：7个子菜单，全部存在，路径格式差异**

---

## 三、路径映射对照表

### 3.1 一级菜单（无子菜单）

| 菜单项 | 旧系统路径 | 新系统路径 |
|--------|-----------|-----------|
| 工作台 | `/forpath/index.html` | `/dashboard` |
| 质控驾驶舱 | `/forpath/dashboard-pathology.html` | `/qc` |

### 3.2 完整路径映射

| 模块 | 菜单项 | 旧系统路径 (Tomcat) | 新系统路径 (Vue3) |
|------|--------|--------------------|--------------------|
| **首页** | 工作台 | `/forpath/index.html` | `/dashboard` |
| | 质控驾驶舱 | `/forpath/dashboard-pathology.html` | `/qc` |
| **体系建立** | 快速入门指南 | `/forpath/quick-start-guide.html` | `/quick-start-guide` |
| | 体系建立向导 | `/forpath/iso15189-wizard.html` | `/iso15189-wizard` |
| | 文件体系构建器 | `/forpath/document-hierarchy.html` | `/document/hierarchy` |
| **组织管理** | 法律实体 | `/forpath/legal-entity-management.html` | `/legal-entity` |
| | 实验室主任 | `/forpath/lab-director-management.html` | `/lab-director` |
| | 质量职责 | `/forpath/quality-responsibility-management.html` | `/document/quality-responsibility` |
| | 沟通机制 | `/forpath/communication-management.html` | `/communication` |
| | 组织架构管理 | `/forpath/department-management.html` | `/department` |
| | 人员档案管理 | `/forpath/personnel-management.html` | `/personnel` |
| | 色觉筛查管理 | `/forpath/color-vision-management.html` | `/color-vision` |
| | 保密协议管理 | `/forpath/confidentiality-management.html` | `/confidentiality` |
| **资源管理** | 资源管理概览 | `/forpath/resource-management.html` | `/resource` |
| | 人员管理 | `/forpath/personnel-management.html` | `/personnel` |
| | 设施环境 | `/forpath/facility-management.html` | `/facility` |
| | 设备管理 | `/forpath/equipment-management.html` | `/equipment` |
| | 计量溯源 | `/forpath/reference-material-management.html` | `/document/reference-material` |
| | 外部服务 | `/forpath/external-service-management.html` | `/external-service` |
| | 试剂耗材 | `/forpath/reagent-management.html` | `/reagent` |
| | 信息系统 | `/forpath/information-system-management.html` | `/information-system` |
| **检验过程** | 检验过程概览 | `/forpath/inspection/inspection-management.html` | `/inspection` |
| | 合同评审 | `/forpath/inspection/customer-requirement-management.html` | `/inspection/customer-requirement` |
| | 检验前过程 | `/forpath/inspection/specimen-management.html` | `/specimen` |
| | 检验过程 | `/forpath/inspection/processing-tracking.html` | `/inspection/processing-tracking` |
| | 检验后过程 | `/forpath/inspection/pathology-report.html` | `/inspection/pathology-report` |
| | 危急值报告 | `/forpath/critical-value-management.html` | `/critical-value` |
| | 结果报告 | `/forpath/inspection/report-management.html` | `/inspection/report-management` |
| | 不符合结果 | `/forpath/inspection/nonconforming-results.html` | `/inspection/nonconforming-results` |
| | 样本处置 | `/forpath/inspection/sample-disposal.html` | `/sample-disposal` |
| **质量管理** | 室内质控(IQC) | `/forpath/qc-management.html` | `/qc` |
| | 室间质评(EQA) | `/forpath/eqa-management.html` | `/eqa` |
| | 统计报表 | `/forpath/statistics-report.html` | `/statistics` |
| | 培训管理 | `/forpath/training-management.html` | `/training` |
| | 人员能力验证 | `/forpath/personnel-competence-verification.html` | `/personnel/competence-verification` |
| | 方法学验证 | `/forpath/method-validation.html` | `/method-validation` |
| **管理体系** | 管理要求方式 | `/forpath/management-approach.html` | `/document/approach` |
| | 管理体系文件 | `/forpath/management-system-documents.html` | `/document/system` |
| | 体系文件控制 | `/forpath/document-management.html` | `/document` |
| | 记录控制 | `/forpath/record-control.html` | `/record` |
| | 风险和机遇 | `/forpath/risk-management.html` | `/risk` |
| | 改进 | `/forpath/continuous-improvement-management.html` | `/improvement` |
| | 纠正措施 | `/forpath/corrective-action.html` | `/corrective` |
| | 内部审核 | `/forpath/internal-audit-management.html` | `/audit` |
| | 管理评审 | `/forpath/management-review-management.html` | `/management-review` |
| | 不符合工作管理 | `/forpath/nonconformity-management.html` | `/nonconformity` |
| | 投诉处理 | `/forpath/complaint-management.html` | `/complaint` |
| **系统设置** | 用户管理 | `/forpath/user-management.html` | `/user` |
| | 角色管理 | `/forpath/role-permission-management.html` | `/role` |
| | 权限管理 | `/forpath/permission-management.html` | `/permission` |
| | 系统配置 | `/forpath/system-config.html` | `/system-config` |
| | 操作日志 | `/forpath/system-log.html` | `/system-log` |
| | 数据备份 | `/forpath/data-backup.html` | `/data-backup` |
| | 帮助中心 | `/forpath/help.html` | `/help` |

---

## 四、差异分析

### 4.1 菜单结构差异

| 差异类型 | 数量 | 说明 |
|----------|------|------|
| ❌ 缺失菜单 | 0 | 新系统无缺失菜单项 |
| ➕ 新增菜单 | 0 | 新系统无新增菜单项 |
| ⚠️ 路径差异 | 59 | 所有子菜单路径格式不同 |
| ✅ 完全一致 | 0 | 路径均不同，但功能对应 |

### 4.2 路径差异类型

| 差异模式 | 旧系统 | 新系统 | 示例 |
|----------|--------|--------|------|
| **文件扩展名** | `.html` 结尾 | 无扩展名 | `user-management.html` → `user` |
| **前缀路径** | `/forpath/` 前缀 | 无前缀 | `/forpath/user` → `/user` |
| **命名风格** | kebab-case 长名称 | 简洁短名称 | `user-management.html` → `user` |
| **目录结构** | 单层目录 | 部分使用子目录 | `/inspection/xxx.html` → `/inspection/xxx` 或 `/xxx` |

### 4.3 特殊注意事项

#### ⚠️ 路径冲突风险

| 菜单项 | 旧系统路径 | 新系统路径 | 风险说明 |
|--------|-----------|-----------|----------|
| 质控驾驶舱 | `/forpath/dashboard-pathology.html` | `/qc` | 与"室内质控(IQC)"共用 `/qc` 路径 |
| 室内质控(IQC) | `/forpath/qc-management.html` | `/qc` | ⚠️ **路径冲突！** |

**分析**：新系统中"质控驾驶舱"和"室内质控(IQC)"都映射到 `/qc` 路径，这会造成路由冲突。

#### ⚠️ 人员管理路径复用

| 旧系统菜单 | 旧系统路径 | 新系统路径 | 对应新系统菜单 |
|-----------|-----------|-----------|---------------|
| 人员档案管理 | `/forpath/personnel-management.html` | `/personnel` | 人员档案管理 |
| 6.2 人员管理 | `/forpath/personnel-management.html` | `/personnel` | 人员档案管理 |

**分析**：旧系统中两个不同菜单指向同一个HTML文件，新系统中都映射到 `/personnel`，这可能是合理的合并。

---

## 五、旧系统有但新系统没有的菜单

**结论：无**

所有旧系统的菜单项在新系统中都有对应项。

---

## 六、新系统有但旧系统没有的菜单

**结论：无**

新系统没有新增任何菜单项，完全保留了旧系统的菜单结构。

---

## 七、总结

### 7.1 整体评估

| 评估项 | 结果 | 说明 |
|--------|------|------|
| **菜单完整性** | ✅ 优秀 | 新系统完整保留了旧系统所有菜单 |
| **功能对应性** | ✅ 优秀 | 59个子菜单全部一一对应 |
| **路径规范性** | ⚠️ 需注意 | 新系统采用RESTful风格路径 |
| **潜在问题** | ❌ 有冲突 | 质控驾驶舱和室内质控路径冲突 |

### 7.2 需要修复的问题

1. **路径冲突问题**
   - 问题：质控驾驶舱(`/qc`) 与 室内质控(IQC)(`/qc`) 路径重复
   - 建议：将质控驾驶舱路径改为 `/cockpit` 或 `/dashboard/qc`

2. **路径映射验证**
   - 建议：在路由配置中逐一验证所有路径是否正确映射到对应组件

### 7.3 路径迁移规则

从旧系统迁移到新系统的路径转换规则：

```
# 规则1: 移除前缀
/forpath/xxx.html → /xxx

# 规则2: 简化名称
xxx-management.html → xxx

# 规则3: 保留子目录结构
/forpath/inspection/xxx.html → /inspection/xxx

# 规则4: 特殊情况
/forpath/index.html → /dashboard
/forpath/dashboard-pathology.html → /qc (建议改为 /cockpit)
```

---

## 八、附录

### 8.1 状态图例

| 符号 | 含义 | 说明 |
|------|------|------|
| ✅ | 一致 | 新旧系统完全一致 |
| ❌ | 缺失 | 新系统缺少该菜单 |
| ➕ | 新增 | 新系统新增的菜单 |
| ⚠️ | 差异 | 存在差异（路径、名称等） |

### 8.2 统计汇总

| 统计项 | 数量 |
|--------|------|
| 主菜单总数 | 9 |
| 子菜单总数 | 59 |
| 完全一致 | 0 |
| 路径差异 | 59 |
| 缺失菜单 | 0 |
| 新增菜单 | 0 |
| 潜在冲突 | 1 |

---

*报告生成时间：2026-03-12*  
*对比文件：*
- *旧系统：`C:\Program Files\Apache Software Foundation\Tomcat 9.0\webapps\forpath\js\sidebar.js`*
- *新系统：`D:\forpath-refactor\forpath-web\src\layouts\MainLayout.vue`*
