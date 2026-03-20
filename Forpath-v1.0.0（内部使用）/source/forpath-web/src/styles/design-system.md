# Forpath 设计系统文档

> 病理科质量管理系统 UI 设计规范

---

## 一、明亮医疗科技风格【推荐主风格】

### 概述
专为医疗行业打造的现代科技风格，以医疗蓝为主色调，搭配渐变效果和现代化卡片设计，既专业严谨又不失活力。

### 色彩体系

| 用途 | 色值 | CSS 变量 |
|------|------|----------|
| 主色 | `#0077b6` | `--primary: #0077b6` |
| 辅色 | `#00b4d8` | `--secondary: #00b4d8` |
| 点缀色 | `#48cae4` | `--accent: #48cae4` |
| 页面背景 | `#f0f5f9` | `--bg-page: #f0f5f9` |
| 卡片背景 | `#ffffff` | `--bg-card: #ffffff` |
| 成功色 | `#00b894` | `--success: #00b894` |
| 警告色 | `#f59e0b` | `--warning: #f59e0b` |
| 危险色 | `#ef4444` | `--danger: #ef4444` |

### 头部设计

```scss
.page-header {
  background: linear-gradient(135deg, #0077b6 0%, #00b4d8 50%, #48cae4 100%);
  color: white;
  padding: 1.5rem 2rem;
  box-shadow: 0 4px 20px rgba(0, 119, 182, 0.3);
  position: relative;
  overflow: hidden;

  // 装饰性光晕
  &::before {
    content: '';
    position: absolute;
    top: -50%;
    right: -10%;
    width: 400px;
    height: 400px;
    background: radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%);
    border-radius: 50%;
  }
}
```

### 按钮样式

**主按钮（渐变）**
```scss
.btn-primary {
  background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
  border: none;
  box-shadow: 0 2px 8px rgba(0, 119, 182, 0.3);
  
  &:hover {
    background: linear-gradient(135deg, #005a8d 0%, #0077b6 100%);
    box-shadow: 0 4px 12px rgba(0, 119, 182, 0.4);
    transform: translateY(-1px);
  }
}
```

**次要按钮（Outline）**
```scss
.btn-outline {
  background: transparent;
  border: 1px solid #00b4d8;
  color: #0077b6;
  
  &:hover {
    background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
    color: white;
  }
}
```

**头部白色按钮（高对比度）**
```scss
.btn-header-light {
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.9);
  color: #0077b6;
  font-weight: 500;
  
  &:hover {
    background: white;
    color: #005a8c;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  }
}
```

**头部主按钮（深蓝）**
```scss
.btn-header-primary {
  background: #004d7a;
  border-color: #004d7a;
  color: white;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(0,0,0,0.2);
  
  &:hover {
    background: #003d5c;
    border-color: #003d5c;
  }
}
```

### 卡片设计

**统计卡片**
```scss
.stat-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  border: 1px solid rgba(0, 119, 182, 0.08);
  box-shadow: 
    0 4px 12px rgba(0, 119, 182, 0.06),
    0 1px 3px rgba(0, 0, 0, 0.04);
  position: relative;
  overflow: hidden;
  
  // 顶部彩色条
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 4px;
    background: linear-gradient(90deg, #0077b6 0%, #00b4d8 100%);
  }
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 
      0 8px 24px rgba(0, 119, 182, 0.12),
      0 2px 8px rgba(0, 0, 0, 0.06);
  }
}

.stat-value {
  font-size: 2.2rem;
  font-weight: 700;
  background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
```

**内容卡片**
```scss
.content-card {
  background: white;
  border-radius: 16px;
  border: 1px solid rgba(0, 119, 182, 0.08);
  box-shadow: 0 4px 16px rgba(0, 119, 182, 0.05);
  
  .card-header {
    padding: 1rem 1.5rem;
    background: linear-gradient(135deg, #f8fafc 0%, #f0f5f9 100%);
    border-bottom: 1px solid rgba(0, 119, 182, 0.1);
    border-radius: 16px 16px 0 0;
  }
}
```

### 对话框样式

```scss
:deep(.el-dialog__header) {
  background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
  color: white;
  padding: 16px 20px;
  
  .el-dialog__title {
    color: white;
    font-weight: 600;
  }
}

:deep(.el-dialog__headerbtn) {
  top: 16px;
  right: 16px;
  
  .el-dialog__close {
    color: white;
    
    &:hover {
      color: #e6f4f9;
    }
  }
}
```

### 筛选栏样式

```scss
.filter-bar {
  background: white;
  padding: 16px;
  border-radius: 12px;
  border: 1px solid rgba(0, 119, 182, 0.08);
  box-shadow: 0 4px 12px rgba(0, 119, 182, 0.06);
}
```

### 标签样式

**类型标签**
```scss
// 内部沟通
.type-internal {
  background: rgba(0, 119, 182, 0.1);
  color: #0077b6;
  border: 1px solid rgba(0, 119, 182, 0.2);
}

// 外部沟通
.type-external {
  background: rgba(0, 180, 216, 0.1);
  color: #00b4d8;
  border: 1px solid rgba(0, 180, 216, 0.2);
}
```

### 表格规范

```scss
// 响应式容器
.table-wrapper {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  
  .el-table {
    min-width: 1100px; // 根据内容调整
  }
  
  .el-table .cell {
    white-space: nowrap; // 禁止换行
  }
}

// 表头
.el-table thead th {
  background: #f8f9fa;
  font-weight: 600;
  color: #0077b6;
  border-bottom: 2px solid rgba(0, 119, 182, 0.15);
  padding: 0.75rem 1rem;
}

// 代码样式
.code-text {
  background: rgba(0, 180, 216, 0.1);
  color: #0077b6;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
  font-size: 0.85em;
}

// 轻量标签
.badge-light {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
  color: #212529;
  background: #f8f9fa;
  border-radius: 4px;
  border: 1px solid #dee2e6;
}

// 状态标签
.badge-status {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
  border-radius: 4px;
  
  &.bg-success {
    color: white;
    background: #00b894;
  }
  
  &.bg-secondary {
    color: white;
    background: #6c757d;
  }
}
```

### 别称
- **明亮医疗科技风格**（正式名称）
- 医疗蓝渐变风格

### 适用页面
- ✅ 法律实体管理 (`legal-entity-management`)
- ✅ ISO 15189 向导 (`iso15189-wizard`)
- ✅ 文档层级管理 (`document-hierarchy`)
- ✅ 实验室主任管理 (`lab-director-management`)
- ✅ 质量职责管理 (`quality-responsibility-management`)
- ✅ 沟通机制管理 (`communication-management`)
- 推荐作为系统主风格全面推广

---

## 二、紫色渐变风格（原系统风格）

### 概述
原 Tomcat 系统的经典风格，紫色渐变头部，稳重专业。

### 色彩体系
| 用途 | 色值 |
|------|------|
| 主色 | `#667eea` |
| 深色 | `#6b46c1` |
| 浅色 | `#8b5cf6` |
| 背景 | `#f8fafc` |

### 头部设计
```scss
.page-header {
  background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
  color: white;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
}
```

### 适用场景
- 原系统保持兼容性
- 需要稳重传统感的页面

---

## 三、风格应用检查清单

### 新页面开发
- [ ] 使用新医疗科技风格（明亮版）
- [ ] 头部使用三色拉光渐变
- [ ] 统计卡片添加顶部彩色条
- [ ] 按钮使用渐变或 outline 风格
- [ ] 表格使用响应式横向滚动方案

### 存量页面迁移
- [ ] 头部背景色改为医疗蓝渐变
- [ ] 统计卡片样式更新
- [ ] 按钮颜色统一
- [ ] 表格布局检查

---

## 四、文件索引

| 页面 | 路径 | 应用风格 |
|------|------|----------|
| 法律实体管理 | `src/views/legal-entity-management/index.vue` | 明亮医疗科技风格 |
| ISO 15189 向导 | `src/views/iso15189-wizard/index.vue` | 明亮医疗科技风格 |
| 文档层级管理 | `src/views/document-hierarchy/index.vue` | 明亮医疗科技风格 |
| 实验室主任管理 | `src/views/lab-director-management/index.vue` | 明亮医疗科技风格 |
| 质量职责管理 | `src/views/quality-responsibility-management/index.vue` | 明亮医疗科技风格 |
| 沟通机制管理 | `src/views/communication-management/index.vue` | 明亮医疗科技风格 |

---

*文档版本: v1.1*  
*最后更新: 2026-03-16*  
*作者: Kimi Code CLI*
