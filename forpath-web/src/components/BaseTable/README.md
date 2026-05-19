# BaseTable 公共表格组件

## 简介

BaseTable 是一个高度可复用的表格组件，封装了管理系统中常见的表格功能：
- 搜索筛选区域
- 表格列配置化
- 分页
- 操作按钮
- 导出

## 使用方法

### 基础用法

```vue
<template>
  <BaseTable
    :data="tableData"
    :columns="columns"
    :loading="loading"
    :total="total"
    @search="handleSearch"
    @edit="handleEdit"
    @delete="handleDelete"
  />
</template>

<script setup>
import BaseTable from '@/components/BaseTable/index.vue'

const columns = [
  { prop: 'name', label: '姓名', minWidth: 120 },
  { prop: 'code', label: '工号', width: 100 },
  { prop: 'dept', label: '部门', minWidth: 140 },
  { 
    prop: 'status', 
    label: '状态', 
    width: 100,
    tag: {
      type: (val) => ({ active: 'success', inactive: 'info' }[val] || 'info'),
      label: (val) => ({ active: '在职', inactive: '离职' }[val] || val)
    }
  }
]

const tableData = ref([])
const loading = ref(false)
const total = ref(0)

const handleSearch = (form) => {
  // 查询逻辑
}

const handleEdit = (row) => {
  // 编辑逻辑
}

const handleDelete = (row) => {
  // 删除逻辑
}
</script>
```

## Props

### 数据相关

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| data | 表格数据 | array | [] |
| loading | 加载状态 | boolean | false |
| columns | 列配置 | ColumnConfig[] | [] |

### 搜索配置

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| showSearch | 是否显示搜索区 | boolean | true |
| searchFields | 搜索字段配置 | SearchField[] | [] |
| actionSpan | 操作按钮列宽 | number | 6 |

### 工具栏

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| showToolbar | 是否显示工具栏 | boolean | true |
| showExport | 是否显示导出按钮 | boolean | true |

### 表格配置

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| showSelection | 是否显示多选列 | boolean | false |
| showIndex | 是否显示序号列 | boolean | true |
| showActions | 是否显示操作列 | boolean | true |
| border | 是否显示边框 | boolean | false |
| height | 表格高度 | number/string | - |
| emptyText | 空数据提示 | string | '暂无数据' |

### 操作按钮

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| showEdit | 显示编辑按钮 | boolean | true |
| showView | 显示查看按钮 | boolean | true |
| showDelete | 显示删除按钮 | boolean | true |
| actionWidth | 操作列宽度 | number | 150 |

### 分页配置

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| showPagination | 是否显示分页 | boolean | true |
| total | 总条数 | number | 0 |
| pageSize | 每页条数 | number | 10 |
| currentPage | 当前页 | number | 1 |
| pageSizes | 可选分页大小 | number[] | [10,20,50,100] |

## 列配置 ColumnConfig

```typescript
interface ColumnConfig {
  prop: string           // 字段名
  label: string          // 列标题
  width?: number|string  // 列宽
  minWidth?: number|string // 最小列宽
  fixed?: boolean|string // 固定列
  align?: 'left'|'center'|'right' // 对齐方式
  sortable?: boolean     // 是否可排序
  slot?: string          // 自定义插槽名
  formatter?: Function   // 格式化函数
  tag?: {               // 标签配置
    type?: string|Function
    label?: string|Function
  }
  emptyText?: string     // 空值显示文本
}
```

## 搜索字段配置 SearchField

```typescript
interface SearchField {
  type: 'input' | 'select' | 'daterange'
  prop: string
  placeholder?: string
  span?: number          // 占据的栅格数
  options?: {           // select选项
    label: string
    value: any
  }[]
}
```

## 事件

| 事件名 | 说明 | 参数 |
|--------|------|------|
| search | 搜索 | form: 搜索表单数据 |
| reset | 重置 | - |
| selectionChange | 多选变化 | selection: 选中的行 |
| edit | 点击编辑 | row: 行数据 |
| view | 点击查看 | row: 行数据 |
| delete | 点击删除 | row: 行数据 |
| export | 点击导出 | - |
| pageChange | 页码变化 | page: 新页码 |
| sizeChange | 每页条数变化 | size: 新条数 |

## 插槽

| 插槽名 | 说明 | 参数 |
|--------|------|------|
| search | 自定义搜索区域 | - |
| search-actions | 搜索操作按钮 | - |
| toolbar-left | 工具栏左侧 | - |
| toolbar-right | 工具栏右侧 | - |
| [column.slot] | 自定义列内容 | { row, index } |
| actions | 自定义操作列 | { row } |
| empty | 空数据自定义 | - |

## 完整示例

```vue
<template>
  <BaseTable
    :data="list"
    :columns="columns"
    :loading="loading"
    :total="total"
    :searchFields="searchFields"
    showSelection
    @search="fetchData"
    @edit="handleEdit"
    @delete="handleDelete"
    @export="handleExport"
  >
    <!-- 自定义搜索 -->
    <template #search>
      <el-col :span="6">
        <el-input v-model="searchForm.keyword" placeholder="关键词" />
      </el-col>
    </template>
    
    <!-- 自定义列 -->
    <template #name="{ row }">
      <div class="custom-name">{{ row.name }}</div>
    </template>
    
    <!-- 自定义操作 -->
    <template #actions="{ row }">
      <el-button @click="customAction(row)">自定义</el-button>
    </template>
  </BaseTable>
</template>
```

## 迁移指南

将原有表格代码迁移到BaseTable的步骤：

1. 复制原有的 columns 定义
2. 提取 searchFields 搜索配置
3. 删除重复的el-table、el-pagination代码
4. 使用BaseTable替换，保留业务逻辑
5. 测试功能是否正常

## 预期收益

- 减少重复代码 60%+
- 统一表格交互体验
- 降低维护成本
- 加快新页面开发速度
