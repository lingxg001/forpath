<template>
  <div
    class="hierarchy-node"
    :class="[
      requiredClass,
      statusClass,
      { active: isActive }
    ]"
  >
    <div class="node-header" @click="handleSelect">
      <div class="node-icon" :class="levelClass">
        <el-icon><component :is="levelIcon" /></el-icon>
      </div>
      <div class="node-title">
        {{ node.name }}
        <span v-if="node.isRequired" class="required-mark">*</span>
      </div>
      <span v-if="node.code" class="node-code">{{ node.code }}</span>
      <span v-if="node.isoClause" class="iso-clause-badge">{{ node.isoClause }}</span>
      <el-tag :type="getStatusType(node.fileStatus || node.status)" size="small" effect="plain">
        {{ getStatusLabel(node.fileStatus || node.status) }}
      </el-tag>
    </div>
    <div class="node-actions">
      <el-button size="small" circle @click.stop="handleAddChild" title="添加子节点">
        <el-icon><Plus /></el-icon>
      </el-button>
      <el-button size="small" circle @click.stop="handleEdit" title="编辑">
        <el-icon><Edit /></el-icon>
      </el-button>
      <el-button size="small" circle type="danger" plain @click.stop="handleDelete" title="删除">
        <el-icon><Delete /></el-icon>
      </el-button>
    </div>
    <div v-if="hasChildren && isExpanded" class="node-children">
      <HierarchyNode
        v-for="child in node.children"
        :key="child.id"
        :node="child"
        :active-id="activeId"
        :expanded-keys="expandedKeys"
        @select="$emit('select', $event)"
        @add-child="$emit('add-child', $event)"
        @edit="$emit('edit', $event)"
        @delete="$emit('delete', $event)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Plus, Edit, Delete, Collection, Folder, Document, Tickets } from '@element-plus/icons-vue'

interface HierarchyNodeData {
  id: number
  name: string
  code?: string
  documentLevel: string
  isoClause?: string
  fileStatus?: string
  status?: string
  isRequired?: boolean
  children?: HierarchyNodeData[]

}
const props = defineProps<{
  node: HierarchyNodeData
  activeId?: number | null
  expandedKeys?: number[]
}>()

const emit = defineEmits<{
  (e: 'select', id: number): void
  (e: 'add-child', id: number): void
  (e: 'edit', id: number): void
  (e: 'delete', id: number): void
}>()

const isExpanded = computed(() => {
  // 如果没有传入 expandedKeys，默认展开
  if (!props.expandedKeys) return true
  // 检查当前节点的 id 是否在 expandedKeys 中
  return props.expandedKeys.includes(props.node.id)
})

// 计算属性
const levelClass = computed(() => {
  return `level-${props.node.documentLevel?.replace('LEVEL_', '') || '1'}`
})

const requiredClass = computed(() => {
  return props.node.isRequired ? 'required' : 'not-required'
})

const statusClass = computed(() => {
  const status = props.node.fileStatus || props.node.status || 'NOT_CREATED'
  return `status-${status.toLowerCase()}`
})

const isActive = computed(() => {
  return props.activeId === props.node.id
})

const hasChildren = computed(() => {
  return props.node.children && props.node.children.length > 0
})

const levelIcon = computed(() => {
  const iconMap: Record<string, any> = {
    'LEVEL_1': Collection,
    'LEVEL_2': Folder,
    'LEVEL_3': Document,
    'LEVEL_4': Tickets
  }
  return iconMap[props.node.documentLevel] || Document
})

// 状态标签映射
const statusLabels: Record<string, string> = {
  'NOT_CREATED': '未创建',
  'DRAFT': '草稿',
  'REVIEWING': '审核中',
  'APPROVED': '已批准',
  'PUBLISHED': '已发布',
  'OBSOLETE': '已作废'
}

const getStatusLabel = (status?: string) => {
  return statusLabels[status || 'NOT_CREATED'] || '未创建'
}

const getStatusType = (status?: string) => {
  const typeMap: Record<string, any> = {
    'NOT_CREATED': 'info',
    'DRAFT': 'warning',
    'REVIEWING': 'primary',
    'APPROVED': 'success',
    'PUBLISHED': 'success',
    'OBSOLETE': 'danger'
  }
  return typeMap[status || 'NOT_CREATED'] || 'info'
}

// 事件处理
const handleSelect = () => {
  emit('select', props.node.id)
  if (hasChildren.value) {
    isExpanded.value = !isExpanded.value
  }
}

const handleAddChild = () => {
  emit('add-child', props.node.id)
}

const handleEdit = () => {
  emit('edit', props.node.id)
}

const handleDelete = () => {
  emit('delete', props.node.id)
}
</script>

<style lang="scss" scoped>
.hierarchy-node {
  border: 1px solid #e8ecf1;
  border-radius: 8px;
  padding: 12px 15px;
  margin-bottom: 8px;
  background: white;
  transition: all 0.25s ease;
  cursor: pointer;
  position: relative;

  &:hover {
    border-color: #003366;
    box-shadow: 0 8px 24px rgba(0, 51, 102, 0.1);
    transform: translateY(-2px);

    .node-actions {
      display: flex;
    }
  }

  &.active {
    border-color: #409eff;
    background: #f0f7ff;
  }

  &.not-required {
    border-left: 3px solid #909399;
  }

  &.required {
    border-left: 3px solid #f56c6c;
  }

  &.status-published {
    border-left-color: #67c23a;
  }

  &.status-approved {
    border-left-color: #67c23a;
  }
}

.node-header {
  display: flex;
  align-items: center;
  gap: 10px;
}

.node-icon {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;

  &.level-1 {
    background: #e3f2fd;
    color: #1565c0;
  }

  &.level-2 {
    background: #e8f5e9;
    color: #2e7d32;
  }

  &.level-3 {
    background: #fff3e0;
    color: #ef6c00;
  }

  &.level-4 {
    background: #f3e5f5;
    color: #7b1fa2;
  }

  .el-icon {
    font-size: 14px;
  }
}

.node-title {
  flex: 1;
  font-weight: 500;
  font-size: 14px;

  .required-mark {
    color: #f56c6c;
    margin-left: 4px;
  }
}

.node-code {
  font-size: 12px;
  color: #78909c;
  background: #f5f7fa;
  padding: 2px 8px;
  border-radius: 4px;
}

.iso-clause-badge {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2px 10px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
}

.node-actions {
  display: none;
  gap: 5px;
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(255, 255, 255, 0.9);
  padding: 4px;
  border-radius: 4px;
}

.node-children {
  margin-left: 25px;
  margin-top: 8px;
  padding-left: 15px;
  border-left: 2px dashed #e0e6ed;
}
</style>
