# 技术方案 - Forpath 病理科质量管理系统重构

> 基于原项目 `C:\Program Files\Apache Software Foundation\Tomcat 9.0\webapps\forpath`

---

## 一、原项目分析

### 1.1 技术栈
- **前端**：纯 HTML + Bootstrap 5.3 + Vanilla JS
- **样式**：自定义 CSS + Bootstrap Icons
- **后端**：无（纯静态页面，数据用 Mock）
- **架构**：传统多页面应用（MPA）

### 1.2 页面结构（共 50+ 页面）

#### 核心模块：
1. **工作台/仪表盘** (index.html, dashboard-pathology.html)
2. **CNAS-CL02:2023 体系建立** (wizard, document-hierarchy, quick-start)
3. **组织管理** (legal-entity, lab-director, quality-responsibility, department, personnel)
4. **资源管理** (facility, equipment, reference-material, external-service, reagent, information-system)
5. **检验过程** (customer-requirement, specimen, processing, report, critical-value, nonconforming, sample-disposal)
6. **质量管理** (IQC, EQA, statistics, training, competence-verification, method-validation)
7. **管理体系** (management-approach, documents, record-control, risk, improvement, corrective-action, audit, review, nonconformity, complaint)
8. **系统管理** (user, role, permission, config, log, data-backup)

### 1.3 页面风格特点
- **配色**：蓝紫色渐变 (#5a67d8 → #6b46c1)，辅助色 #0ea5e9
- **布局**：左侧固定侧边栏 + 右侧主内容区
- **组件**：统计卡片、表格、表单、模态框、图表
- **图标**：Bootstrap Icons
- **字体**：系统默认，中文优先

### 1.4 数据特点
- 目前使用 Mock 数据
- 各页面独立的 JS 文件处理数据
- 配置集中管理 (config.js, sidebar.js)

---

## 二、重构技术方案

### 2.1 技术栈选择

| 层次 | 技术 | 版本 | 说明 |
|------|------|------|------|
| **后端** | Spring Boot | 3.2.x | 主流 Java 后端框架 |
| | Spring Security | 6.x | 安全认证授权 |
| | JWT | 0.12.x | Token 认证 |
| | JPA/Hibernate | 6.x | ORM 框架 |
| | H2 | 2.x | 开发数据库 |
| | MySQL | 8.x | 生产数据库 |
| **前端** | Vue | 3.4.x | 渐进式框架 |
| | Vue Router | 4.x | 路由管理 |
| | Pinia | 2.x | 状态管理 |
| | Element Plus | 2.5.x | UI 组件库 |
| | Axios | 1.6.x | HTTP 客户端 |
| | ECharts | 5.x | 图表库 |

### 2.2 架构设计

```
┌─────────────────────────────────────────────────────────────┐
│                      前端层 (Vue 3 SPA)                       │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Views   │  │ Components│  │  Store   │  │  Router  │   │
│  │  (页面)   │  │ (组件)   │  │ (Pinia) │  │ (Vue Router)│ │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
├─────────────────────────────────────────────────────────────┤
│                      API 层 (RESTful)                        │
├─────────────────────────────────────────────────────────────┤
│                    后端层 (Spring Boot)                      │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ Controller│  │  Service │  │ Repository│  │  Entity  │   │
│  │ (控制器) │  │ (业务层) │  │ (数据访问)│  │ (实体)   │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
├─────────────────────────────────────────────────────────────┤
│                      数据层                                  │
├─────────────────────────────────────────────────────────────┤
│     H2 (开发)    │    MySQL (生产)    │    Redis (缓存)      │
└─────────────────────────────────────────────────────────────┘
```

### 2.3 安全设计

1. **认证**：JWT Token + Spring Security
2. **授权**：RBAC 角色权限控制
3. **密码**：BCrypt 加密存储
4. **传输**：HTTPS（生产环境）
5. **跨域**：CORS 配置
6. **输入验证**：JSR-303 Bean Validation
7. **SQL 注入防护**：JPA 参数化查询
8. **XSS 防护**：前端转义 + 后端过滤

---

## 三、数据库设计

### 3.1 核心实体

```
sys_user (用户表)
sys_role (角色表)
sys_permission (权限表)
sys_user_role (用户角色关联)
sys_role_permission (角色权限关联)
sys_menu (菜单表)
sys_config (系统配置)
sys_log (操作日志)

org_department (部门表)
org_personnel (人员档案)

res_equipment (设备)
res_reagent (试剂)
res_reference_material (参考物质)
res_external_service (外部服务)

inspection_specimen (样本)
inspection_test (检验项目)
inspection_result (检验结果)
inspection_critical_value (危急值)

qc_internal (室内质控)
qc_external (室间质评)
qc_data_point (质控数据点)

mgmt_document (体系文件)
mgmt_record (记录)
mgmt_audit (内审)
mgmt_review (管理评审)
mgmt_nonconformity (不符合项)
mgmt_corrective_action (纠正措施)
```

### 3.2 设计原则
- 统一使用 `id` 作为主键，自增
- 统一时间字段：`created_at`, `updated_at`
- 统一逻辑删除：`deleted` (Boolean) 或 `deleted_at`
- 外键约束保持，但避免级联删除
- 索引优化查询字段

---

## 四、实施计划

### 第一阶段：基础架构搭建（3-4 天）
1. 创建 Spring Boot 项目，配置基础依赖
2. 配置 Spring Security + JWT
3. 设计并实现用户/角色/权限模块
4. 创建 Vue 3 项目，配置路由和状态管理
5. 实现登录页面和基础布局

### 第二阶段：核心模块开发（10-12 天）
1. 组织管理（部门、人员）
2. 资源管理（设备、试剂、参考物质、外部服务）
3. 检验过程（样本、危急值）
4. 质量管理（质控图、EQA）
5. 文档管理（体系文件、记录）

### 第三阶段：管理体系模块（6-8 天）
1. 不符合项管理
2. 纠正措施
3. 内部审核
4. 管理评审
5. 投诉处理

### 第四阶段：系统完善（3-4 天）
1. 系统管理（用户、角色、权限、配置、日志）
2. 数据备份
3. 仪表盘和报表
4. 测试和优化

---

## 五、代码安全原则

### 5.1 后端安全
- 所有接口默认需要认证
- 敏感操作需要特定权限
- 密码必须加密存储
- 参数必须校验
- 异常信息不暴露细节

### 5.2 前端安全
- Token 存储在 HttpOnly Cookie 或内存
- 路由守卫控制访问
- 敏感操作二次确认
- XSS 过滤

---

## 六、与原项目保持一致的要点

### 6.1 页面风格
- 保持蓝紫色主题 (#5a67d8 → #6b46c1)
- 保持侧边栏布局
- 保持统计卡片样式
- 保持表单和表格样式

### 6.2 功能完整性
- 保留所有 50+ 页面功能
- 保留 CNAS-CL02:2023 标准结构
- 保留各模块的业务逻辑

### 6.3 数据结构
- 分析原页面的数据结构
- 设计对应的数据库表
- 保持字段命名清晰

---

## 七、开发规范

### 7.1 代码规范
- Java：Google Java Style
- Vue：Vue Style Guide
- 命名：驼峰命名（Java），小写连字符（Vue 文件）

### 7.2 Git 规范
- 分支：main, develop, feature/*
- 提交：清晰描述，英文或中文

### 7.3 文档规范
- 每个阶段更新开发记录
- API 文档使用 Swagger
- 关键逻辑添加注释

---

## 八、风险与应对

| 风险 | 影响 | 应对措施 |
|------|------|----------|
| 页面数量多，工作量大 | 高 | 分阶段实施，优先核心模块 |
| 原项目逻辑复杂 | 中 | 仔细分析原 JS 代码，保持逻辑一致 |
| 样式还原难度 | 中 | 提取原 CSS，Element Plus 主题定制 |
| 数据迁移 | 低 | 目前 Mock 数据，无需迁移 |

---

## 九、确认事项

请确认以下事项：

1. **技术栈**：Spring Boot + Vue 3 + Element Plus 是否接受？
2. **数据库**：H2（开发）+ MySQL（生产）是否接受？
3. **安全方案**：JWT + RBAC 是否接受？
4. **实施计划**：分四阶段实施是否接受？
5. **页面风格**：基于 Element Plus 但保持原风格是否接受？

**请回复：确认开始 / 需要修改** 

---

**文档版本**：v1.0  
**创建时间**：2026-03-13
