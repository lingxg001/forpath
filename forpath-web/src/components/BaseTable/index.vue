<template>
  <div class="base-table-container">
    <!-- 搜索区域 -->
    <div v-if="showSearch && safeSearchFields.length > 0" class="search-area">
      <el-row :gutter="12">
        <slot name="search">
          <template v-for="(item, index) in safeSearchFields" :key="`search-${item.prop || index}`">
            <el-col :span="item.span || 6" v-if="item && item.prop">
              <!-- 输入框 (默认) -->
              <el-input
                v-if="!item.type || item.type === 'input'"
                v-model="searchForm[item.prop]"
                :placeholder="item.placeholder || ''"
                clearable
                @keyup.enter="handleSearch"
              />
              <!-- 选择器 -->
              <el-select
                v-else-if="item.type === 'select'"
                v-model="searchForm[item.prop]"
                :placeholder="item.placeholder || ''"
                clearable
                style="width: 100%"
              >
                <el-option
                  v-for="(opt, optIndex) in (item.options || [])"
                  :key="`opt-${index}-${optIndex}`"
                  :label="opt?.label || ''"
                  :value="opt?.value"
                />
              </el-select>
              <!-- 日期范围 -->
              <el-date-picker
                v-else-if="item.type === 'daterange'"
                v-model="searchForm[item.prop]"
                type="daterange"
                :placeholder="item.placeholder || ''"
                style="width: 100%"
              />
            </el-col>
          </template>
        </slot>
        <el-col :span="actionSpan">
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon><RefreshLeft /></el-icon> 重置
          </el-button>
          <slot name="search-actions" />
        </el-col>
      </el-row>
    </div>

    <!-- 操作区域 -->
    <div v-if="showToolbar" class="toolbar-area">
      <div class="toolbar-left">
        <slot name="toolbar-left" />
      </div>
      <div class="toolbar-right">
        <el-button v-if="showExport" size="small" @click="handleExport">
          <el-icon><Download /></el-icon> 导出
        </el-button>
        <slot name="toolbar-right" />
      </div>
    </div>

    <!-- 表格区域 -->
    <el-table
      :data="safeTableData"
      v-loading="loading"
      stripe
      :border="border"
      :height="height"
      @selection-change="handleSelectionChange"
      key="base-table"
    >
      <!-- 多选列 -->
      <el-table-column
        v-if="showSelection"
        type="selection"
        width="55"
        fixed="left"
      />

      <!-- 序号列 -->
      <el-table-column
        v-if="showIndex"
        type="index"
        label="#"
        width="50"
        :index="indexMethod"
        fixed="left"
      />

      <!-- 动态列 -->
      <template v-for="(col, index) in safeColumns" :key="`col-${col.prop || index}`">
        <el-table-column
          v-if="col && col.prop"
          :prop="col.prop"
          :label="col.label || ''"
          :width="col.width"
          :min-width="col.minWidth"
          :fixed="col.fixed"
          :align="col.align || 'left'"
          :sortable="col.sortable"
        >
          <template #default="scope">
            <template v-if="scope && scope.row">
              <!-- 自定义插槽 -->
              <slot
                v-if="col.slot"
                :name="col.slot"
                :row="scope.row"
                :index="scope.$index"
              />
              <!-- 格式化显示 -->
              <span v-else-if="col.formatter && typeof col.formatter === 'function'">
                {{ safeFormatter(col.formatter, scope.row[col.prop], scope.row) }}
              </span>
              <!-- 标签显示 -->
              <el-tag
                v-else-if="col.tag"
                :type="getTagType(col.tag, scope.row[col.prop], scope.row)"
                size="small"
              >
                {{ getTagLabel(col.tag, scope.row[col.prop], scope.row) }}
              </el-tag>
              <!-- 默认显示 -->
              <span v-else :class="getCellClass(col, scope.row)">
                {{ formatCellValue(scope.row[col.prop], col.emptyText) }}
              </span>
            </template>
            <span v-else>-</span>
          </template>
        </el-table-column>
      </template>

      <!-- 操作列 -->
      <el-table-column
        v-if="showActions"
        label="操作"
        :width="actionWidth"
        fixed="right"
      >
        <template #default="scope">
          <slot name="actions" :row="scope.row" v-if="scope && scope.row">
            <el-button
              v-if="showEdit"
              size="small"
              @click="handleEdit(scope.row)"
              title="编辑"
            >
              <el-icon><Edit /></el-icon>
            </el-button>
            <el-button
              v-if="showView"
              size="small"
              type="info"
              @click="handleView(scope.row)"
              title="查看"
            >
              <el-icon><View /></el-icon>
            </el-button>
            <el-button
              v-if="showDelete"
              size="small"
              type="danger"
              @click="handleDelete(scope.row)"
              title="删除"
            >
              <el-icon><Delete /></el-icon>
            </el-button>
          </slot>
        </template>
      </el-table-column>

      <!-- 空数据 -->
      <template #empty>
        <slot name="empty">
          <el-empty :description="emptyText" />
        </slot>
      </template>
    </el-table>

    <!-- 分页区域 -->
    <div v-if="showPagination" class="pagination-area">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="pageSizes"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue'
import { 
  Search, 
  RefreshLeft, 
  Download, 
  Edit, 
  View, 
  Delete 
} from '@element-plus/icons-vue'

// 列配置接口
interface ColumnConfig {
  prop: string
  label: string
  width?: number | string
  minWidth?: number | string
  fixed?: boolean | string
  align?: 'left' | 'center' | 'right'
  sortable?: boolean
  slot?: string
  formatter?: (value: any, row: any) => string
  tag?: {
    type?: string | ((value: any, row: any) => string)
    label?: string | ((value: any, row: any) => string)
  }
  emptyText?: string
}

// 搜索字段接口
interface SearchField {
  type: 'input' | 'select' | 'daterange'
  prop: string
  placeholder?: string
  span?: number
  options?: { label: string; value: any }[]
}

// Props定义
interface Props {
  // 数据
  data: any[]
  loading?: boolean
  
  // 列配置
  columns: ColumnConfig[]
  
  // 搜索配置
  showSearch?: boolean
  searchFields?: SearchField[]
  
  // 工具栏
  showToolbar?: boolean
  showExport?: boolean
  
  // 表格配置
  showSelection?: boolean
  showIndex?: boolean
  showActions?: boolean
  border?: boolean
  height?: number | string
  emptyText?: string
  
  // 操作按钮
  showEdit?: boolean
  showView?: boolean
  showDelete?: boolean
  actionWidth?: number
  
  // 分页配置
  showPagination?: boolean
  total?: number
  pageSize?: number
  currentPage?: number
  pageSizes?: number[]
  
  // 布局
  actionSpan?: number
}

const props = withDefaults(defineProps<Props>(), {
  data: () => [],
  loading: false,
  columns: () => [],
  showSearch: true,
  searchFields: () => [],
  showToolbar: true,
  showExport: true,
  showSelection: false,
  showIndex: true,
  showActions: true,
  border: false,
  emptyText: '暂无数据',
  showEdit: true,
  showView: true,
  showDelete: true,
  actionWidth: 150,
  showPagination: true,
  total: 0,
  pageSize: 10,
  currentPage: 1,
  pageSizes: () => [10, 20, 50, 100],
  actionSpan: 6
})

// Emits定义
const emit = defineEmits<{
  search: [form: any]
  reset: []
  selectionChange: [selection: any[]]
  edit: [row: any]
  view: [row: any]
  delete: [row: any]
  export: []
  pageChange: [page: number]
  sizeChange: [size: number]
}>()

// 搜索表单
const searchForm = reactive<Record<string, unknown>>({})

// 分页状态
const currentPage = ref(props.currentPage)
const pageSize = ref(props.pageSize)

// 监听分页props变化
watch(() => props.currentPage, (val) => {
  currentPage.value = val
})

watch(() => props.pageSize, (val) => {
  pageSize.value = val
})

// 安全的列配置
const safeColumns = computed(() => {
  return (props.columns || []).filter(col => col && typeof col === 'object' && col.prop)
})

// 安全的搜索字段
const safeSearchFields = computed(() => {
  return (props.searchFields || []).filter(field => field && typeof field === 'object' && field.prop)
})

// 初始化搜索表单
const initSearchForm = () => {
  safeSearchFields.value.forEach(field => {
    if (field && field.prop) {
      searchForm[field.prop] = ''
    }
  })
}
initSearchForm()

// 监听搜索字段变化
watch(() => props.searchFields, () => {
  initSearchForm()
}, { deep: true })

// 安全的表格数据
const safeTableData = computed(() => {
  const data = props.data || []
  // 过滤掉 null/undefined 的项
  const cleanData = data.filter(row => row != null)
  
  if (props.showPagination && props.total === 0) {
    // 前端分页模式
    const start = (currentPage.value - 1) * pageSize.value
    const end = start + pageSize.value
    return cleanData.slice(start, end)
  }
  return cleanData
})

// 序号计算方法
const indexMethod = (index: number) => {
  return (currentPage.value - 1) * pageSize.value + index + 1
}

// 格式化单元格值
const formatCellValue = (value: any, emptyText: string = '-') => {
  if (value === null || value === undefined || value === '') {
    return emptyText
  }
  return value
}

// 安全调用formatter
const safeFormatter = (formatter: Function, value: any, row: any): string => {
  try {
    const result = formatter(value, row)
    return result !== undefined && result !== null ? String(result) : '-'
  } catch (e) {
    return '-'
  }
}

// 获取单元格类名
const getCellClass = (col: ColumnConfig, row: any) => {
  if (!col?.prop || !row) return ''
  if (col.prop.includes('expiry') || col.prop.includes('expire')) {
    const value = row[col.prop]
    if (value && typeof value === 'string') {
      if (value.includes('已过期') || value.includes('expired')) {
        return 'text-danger'
      }
      if (value.includes('即将') || value.includes('soon')) {
        return 'text-warning'
      }
    }
  }
  return ''
}

// 获取标签类型
const getTagType = (tagConfig: any, value: any, row: any): string => {
  if (!tagConfig) return ''
  if (typeof tagConfig.type === 'function') {
    try {
      const result = tagConfig.type(value, row)
      return result || ''
    } catch (e) {
      return ''
    }
  }
  return tagConfig.type || ''
}

// 获取标签文本
const getTagLabel = (tagConfig: any, value: any, row: any): string => {
  if (!tagConfig) return String(value ?? '-')
  if (typeof tagConfig.label === 'function') {
    try {
      const result = tagConfig.label(value, row)
      return result !== undefined && result !== null ? String(result) : String(value ?? '-')
    } catch (e) {
      return String(value ?? '-')
    }
  }
  return tagConfig.label !== undefined ? String(tagConfig.label) : String(value ?? '-')
}

// 事件处理方法
const handleSearch = () => {
  currentPage.value = 1
  emit('search', { ...searchForm })
}

const handleReset = () => {
  initSearchForm()
  currentPage.value = 1
  emit('reset')
  emit('search', {})
}

const handleSelectionChange = (selection: any[]) => {
  emit('selectionChange', selection)
}

const handleEdit = (row: any) => {
  if (row) emit('edit', row)
}

const handleView = (row: any) => {
  if (row) emit('view', row)
}

const handleDelete = (row: any) => {
  if (row) emit('delete', row)
}

const handleExport = () => {
  emit('export')
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  emit('pageChange', page)
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  emit('sizeChange', size)
}

// 暴露方法给父组件
defineExpose({
  searchForm,
  currentPage,
  pageSize,
  reset: handleReset
})
</script>

<style scoped lang="scss">
.base-table-container {
  .search-area {
    margin-bottom: 16px;
    padding: 16px;
    background: #f5f7fa;
    border-radius: 8px;
  }

  .toolbar-area {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    
    .toolbar-left {
      display: flex;
      gap: 8px;
    }
    
    .toolbar-right {
      display: flex;
      gap: 8px;
    }
  }

  .pagination-area {
    margin-top: 16px;
    display: flex;
    justify-content: flex-end;
  }
}

// 文本颜色
.text-danger {
  color: #f56c6c;
}

.text-warning {
  color: #e6a23c;
}

.text-success {
  color: #67c23a;
}

.text-info {
  color: #909399;
}
</style>
