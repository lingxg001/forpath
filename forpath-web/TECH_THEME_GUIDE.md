# Forpath 科技感主题迁移指南

## 概述

本指南介绍如何将现有页面迁移到科技感暗色主题。主题系统包含：

1. **SCSS 主题文件** - `src/styles/tech-theme.scss` - 变量和混合器
2. **TechPageLayout 组件** - 页面布局包装器
3. **TechStatCard 组件** - 统计卡片组件

## 快速开始

### 方式一：使用 TechPageLayout 组件（推荐）

最简单的方式，只需用 `TechPageLayout` 包裹页面内容：

```vue
<template>
  <TechPageLayout
    title="设备管理"
    subtitle="CNAS-CL02:2023 Clause 6.4"
    :icon="Tools"
    show-back
    show-add
    add-text="新增设备"
    @add="openAddModal"
    :clause="{
      code: '6.4 设备',
      title: '设备应定期校准、维护...',
      docs: '设备管理程序、校准管理程序'
    }"
  >
    <!-- 页面内容 -->
    <el-row :gutter="12" class="mb-4">
      <el-col :span="4">
        <TechStatCard :value="stats.total" label="设备总数" type="primary" />
      </el-col>
      <!-- 更多卡片... -->
    </el-row>
    
    <!-- 表格、表单等内容 -->
  </TechPageLayout>
</template>

<script setup>
import { Tools } from '@element-plus/icons-vue'
import { TechPageLayout, TechStatCard } from '@/components/TechLayout'

const openAddModal = () => {
  // 处理新增
}
</script>
```

### 方式二：手动导入 SCSS（更灵活）

如果页面结构复杂，可以手动导入主题样式：

```vue
<template>
  <div class="tech-page">
    <!-- 动态背景 -->
    <div class="bg-animation">
      <div class="bg-gradient"></div>
      <div class="bg-grid"></div>
    </div>
    
    <!-- 页面内容 -->
    <div class="page-wrapper">
      <!-- 自定义头部 -->
      <header class="tech-page-header">
        <!-- 自定义内容 -->
      </header>
      
      <!-- 主内容 -->
      <main>
        <!-- 使用 tech-stat-card 等样式类 -->
        <div class="tech-stat-card primary">
          <div class="stat-value">100</div>
          <div class="stat-label">总数</div>
        </div>
      </main>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "@/styles/tech-theme.scss" as *;

// 可以使用所有 tech-* 类和 mixin
</style>
```

## TechPageLayout Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `showHeader` | boolean | true | 是否显示页面头部 |
| `title` | string | '' | 页面标题 |
| `subtitle` | string | '' | 页面副标题 |
| `icon` | Component | - | 头部图标（Element Plus 图标组件） |
| `showBack` | boolean | false | 显示返回按钮 |
| `showAdd` | boolean | false | 显示新增按钮 |
| `addText` | string | '新增' | 新增按钮文字 |
| `clause` | ClauseInfo | - | CNAS 条款信息 |

### ClauseInfo 类型

```typescript
interface ClauseInfo {
  code: string      // 条款编号，如 "6.4 设备"
  title: string     // 条款标题
  desc?: string     // 详细描述（可选）
  docs?: string     // 关联文件（可选）
}
```

## TechPageLayout Slots

| 插槽名 | 说明 |
|--------|------|
| `default` | 页面主内容 |
| `title` | 自定义标题（覆盖 title prop） |
| `actions` | 自定义头部操作按钮（覆盖默认按钮） |

## TechStatCard Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `value` | string/number | '0' | 数值 |
| `label` | string | '' | 标签 |
| `type` | string | 'primary' | 主题色：primary/success/warning/danger/info/secondary |
| `trend` | string | - | 趋势文字 |
| `trendUp` | boolean | true | 趋势方向（true=上升，false=下降） |
| `trendIcon` | boolean | true | 显示趋势图标 |
| `clickable` | boolean | false | 是否可点击 |

## 可用样式类

### 布局类

| 类名 | 说明 |
|------|------|
| `.tech-page` | 页面根容器 |
| `.page-wrapper` | 内容包装器 |
| `.tech-page-header` | 页面头部 |
| `.tech-panel` | 玻璃拟态面板 |
| `.tech-filter-section` | 过滤器区域 |

### 组件类

| 类名 | 说明 |
|------|------|
| `.tech-stat-card` | 统计卡片 |
| `.tech-clause-alert` | CNAS 条款提示 |
| `.tech-table` | 科技风格表格 |
| `.tech-form` | 科技风格表单 |
| `.tech-btn` | 科技风格按钮 |
| `.tech-tabs` | 科技风格标签页 |
| `.tech-pagination` | 科技风格分页 |
| `.tech-dialog` | 科技风格对话框 |

## SCSS 变量和 Mixin

### 颜色变量

```scss
$tech-bg-primary: #0f172a;        // 主背景色
$tech-bg-secondary: #1e293b;      // 次要背景色
$tech-text-primary: #ffffff;      // 主文字色
$tech-text-secondary: rgba(255,255,255,0.8);  // 次要文字
$tech-text-muted: rgba(255,255,255,0.5);      // 辅助文字

$tech-accent-purple: #667eea;     // 紫色强调
$tech-accent-cyan: #06b6d4;       // 青色强调
$tech-accent-blue: #3b82f6;       // 蓝色强调
$tech-accent-green: #10b981;      // 绿色强调
$tech-accent-orange: #f59e0b;     // 橙色强调
$tech-accent-red: #ef4444;        // 红色强调
```

### 可用 Mixin

```scss
// 玻璃拟态效果
@include glass-effect($bg-opacity: 0.03, $blur: 10px);

// 霓虹发光效果
@include neon-glow($color, $intensity: 0.3);

// 卡片悬停效果
@include card-hover();

// 渐变文字
@include gradient-text($from: $tech-accent-purple, $to: $tech-accent-cyan);
```

## 迁移步骤

以"设备管理"页面为例：

### 1. 备份原文件

```bash
cp src/views/equipment-management/index.vue src/views/equipment-management/index-backup.vue
```

### 2. 修改模板结构

**修改前：**
```vue
<template>
  <div class="equipment-management">
    <div class="page-header">...</div>
    <div class="mx-4 mt-3">
      <el-alert ...>...</el-alert>
    </div>
    <div class="p-4">
      <!-- 内容 -->
    </div>
  </div>
</template>
```

**修改后：**
```vue
<template>
  <TechPageLayout
    title="设备管理"
    subtitle="CNAS-CL02:2023 Clause 6.4"
    :icon="Tools"
    show-back
    show-add
    add-text="新增设备"
    @add="openAddModal"
    :clause="{...}"
  >
    <!-- 原 p-4 内的内容 -->
  </TechPageLayout>
</template>
```

### 3. 替换统计卡片

**修改前：**
```vue
<div class="stat-card border-primary">
  <div class="stat-value">{{ stats.total }}</div>
  <div class="stat-label">设备总数</div>
</div>
```

**修改后：**
```vue
<TechStatCard 
  :value="stats.total" 
  label="设备总数" 
  type="primary"
  clickable
  @click="filterByStatus('')"
/>
```

### 4. 添加样式类

为 Element Plus 组件添加科技风格类：

```vue
<!-- 表格 -->
<el-table class="tech-table" ...>

<!-- 表单 -->
<el-form class="tech-form" ...>

<!-- 标签页 -->
<el-tabs class="tech-tabs" ...>

<!-- 分页 -->
<el-pagination class="tech-pagination" ...>
```

### 5. 导入组件和样式

```vue
<script setup>
import { TechPageLayout, TechStatCard } from '@/components/TechLayout'
import { Tools } from '@element-plus/icons-vue'
</script>

<style lang="scss" scoped>
@use "@/styles/tech-theme.scss" as *;
</style>
```

## 完整示例

参考文件：
- `src/views/equipment-management/index-tech.vue` - 改造后的设备管理页面
- `src/components/TechLayout/TechPageLayout.vue` - 布局组件
- `src/components/TechLayout/TechStatCard.vue` - 统计卡片组件
- `src/styles/tech-theme.scss` - 主题样式

## 批量迁移脚本（可选）

可以创建脚本批量替换常用类名：

```javascript
// migrate-tech-theme.js
const replacements = {
  'class="page-header"': 'class="tech-page-header"',
  'class="stat-card': 'class="tech-stat-card',
  'class="alert-clause"': 'class="tech-clause-alert"',
  'class="table-modern"': 'class="tech-table"',
  'class="nav-tabs-custom"': 'class="tech-tabs"',
  'class="filter-section"': 'class="tech-filter-section"'
};
```

## 注意事项

1. **原有样式冲突**：如果原有页面有大量自定义样式，可能需要调整
2. **Element Plus 组件**：部分组件样式会自动适配，复杂的组件可能需要额外覆盖
3. **响应式**：主题已包含基础响应式，复杂布局可能需要额外调整
4. **图标**：建议使用 Element Plus 图标，会自动适配主题色

## 技术支持

如有问题，请参考：
- 工作台页面：`src/views/index/index.vue` - 完整科技风格示例
- 设备管理（新）：`src/views/equipment-management/index-tech.vue` - 改造示例
