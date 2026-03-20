# 🚀 科技风格快速上手指南

## 30秒改造一个页面

### Step 1: 修改 `<template>`

```vue
<!-- 改造前 -->
<div class="xxx-management">
  <div class="page-header">...</div>
  <div class="content">...</div>
</div>

<!-- 改造后 -->
<TechPageLayout
  title="页面标题"
  subtitle="CNAS-CL02:2023 Clause X.X"
  :icon="YourIcon"
  show-back
  show-add
  add-text="新增"
  @add="openAddModal"
>
  <!-- 原 content 内容 -->
</TechPageLayout>
```

### Step 2: 修改 `<script setup>`

```javascript
// 添加导入
import { YourIcon } from '@element-plus/icons-vue'
import { TechPageLayout, TechStatCard } from '@/components/TechLayout'

// 保持原有逻辑不变
```

### Step 3: 修改 `<style>`

```scss
<style lang="scss" scoped>
@use "@/styles/tech-theme.scss" as *;

// 添加自定义样式（可选）
</style>
```

---

## 常用样式类速查表

| 目标元素 | 添加的 class |
|---------|-------------|
| 表格 | `class="tech-table"` |
| 表单 | `class="tech-form"` |
| 标签页 | `class="tech-tabs"` |
| 分页 | `class="tech-pagination"` |
| 弹窗 | `class="tech-dialog"` |
| 面板 | `class="tech-panel"` |
| 筛选区 | `class="tech-filter-section"` |

---

## 统计卡片用法

```vue
<el-row :gutter="12">
  <el-col :span="6">
    <TechStatCard 
      :value="stats.total" 
      label="总数" 
      type="primary"      <!-- primary/success/warning/danger/info/secondary -->
      trend="+12%"       <!-- 趋势文字 -->
      :trend-up="true"   <!-- true=上升绿色, false=下降红色 -->
      clickable          <!-- 可点击 -->
      @click="handleClick"
    />
  </el-col>
</el-row>
```

---

## 状态徽章样式

```vue
<!-- 模板 -->
<span :class="['status-badge', `status-${row.status}`]">
  {{ statusLabel }}
</span>

<!-- 样式已在 tech-theme.scss 定义 -->
<!-- DRAFT/REVIEWING/APPROVED/PUBLISHED/OBSOLETE -->
```

---

## 按钮样式

```vue
<!-- 普通按钮 -->
<el-button class="tech-btn">取消</el-button>

<!-- 主要按钮 -->
<el-button class="tech-btn primary">确定</el-button>

<!-- 自定义颜色 -->
<el-button class="tech-btn" style="color: #10b981; border-color: rgba(16, 185, 129, 0.3);">
  导出
</el-button>
```

---

## 一页纸迁移流程

```
┌─────────────────────────────────────────────────────┐
│  1. 备份原文件                                       │
│     cp index.vue index-backup.vue                   │
├─────────────────────────────────────────────────────┤
│  2. 添加导入                                         │
│     import { TechPageLayout } from '@/components/...│
├─────────────────────────────────────────────────────┤
│  3. 替换根元素                                       │
│     <div class="xxx"> → <TechPageLayout ...>       │
├─────────────────────────────────────────────────────┤
│  4. 替换统计卡片                                     │
│     <div class="stat-card"> → <TechStatCard ...>   │
├─────────────────────────────────────────────────────┤
│  5. 添加表格样式                                     │
│     <el-table class="tech-table">                  │
├─────────────────────────────────────────────────────┤
│  6. 添加主题样式导入                                  │
│     @use "@/styles/tech-theme.scss" as *;          │
├─────────────────────────────────────────────────────┤
│  7. 测试验证                                         │
│     npm run dev → 浏览器访问                         │
└─────────────────────────────────────────────────────┘
```

---

## 文件清单

| 文件 | 用途 |
|------|------|
| `src/components/TechLayout/TechPageLayout.vue` | 页面布局组件 |
| `src/components/TechLayout/TechStatCard.vue` | 统计卡片组件 |
| `src/styles/tech-theme.scss` | 主题样式系统 |
| `src/views/document-management/index-tech.vue` | 完整示例 |

---

## 遇到问题？

1. **样式不生效** → 检查是否导入 `tech-theme.scss`
2. **组件找不到** → 检查导入路径 `@/components/TechLayout`
3. **表格颜色不对** → 添加 `class="tech-table"`
4. **按钮样式丢失** → 添加 `class="tech-btn"`

---

## 批量迁移脚本（高级用户）

```bash
# 在项目根目录执行
# 将 pages.txt 中列出的页面全部改造

while read page; do
  echo "Processing: $page"
  cp "src/views/$page/index.vue" "src/views/$page/index-backup.vue"
  # 这里可以添加自动替换逻辑
done < pages.txt
```

---

**现在你可以开始改造了！先试试改造一个简单页面。**
