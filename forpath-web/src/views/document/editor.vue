<template>
  <div class="document-editor">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <el-icon class="header-icon"><Document /></el-icon>
        <span class="header-title">文档编辑器</span>
      </div>
      <div class="header-right">
        <el-button type="info" plain @click="goBack">
          <el-icon><ArrowLeft /></el-icon>
          返回
        </el-button>
        <el-button type="primary" @click="saveDocument">
          <el-icon><Check /></el-icon>
          保存
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <div class="cnas-notice">
      <el-alert
        :title="`CNAS-CL02:2023 医学实验室质量和能力认可准则 - ${nodeCode || '--'} ${nodeName || '--'}`"
        type="info"
        show-icon
        :closable="false"
      />
    </div>

    <!-- 节点信息 -->
    <div class="node-info">
      <div class="node-info-content">
        <div class="node-info-left">
          <el-tag type="primary" size="large" class="node-code">{{ nodeCode || '--' }}</el-tag>
          <span class="node-name">{{ nodeName || '--' }}</span>
        </div>
        <el-tag type="info" class="node-level">{{ nodeLevelText }}</el-tag>
      </div>
    </div>

    <!-- 编辑器容器 -->
    <div class="editor-container">
      <!-- 左侧边栏 - 文档结构 -->
      <div class="editor-sidebar">
        <h6 class="sidebar-title">文档结构</h6>
        <div class="doc-structure">
          <div
            v-for="(item, index) in docStructureItems"
            :key="index"
            :class="['structure-item', { active: activeStructure === index }]"
            @click="selectStructure(index)"
          >
            {{ item }}
          </div>
        </div>
      </div>

      <!-- 主编辑区 -->
      <div class="editor-main">
        <!-- 工具栏 -->
        <div class="editor-toolbar">
          <el-tooltip content="粗体" placement="top">
            <el-button size="small" @click="formatText('bold')">
              <el-icon><ArrowLeftBold /></el-icon>
            </el-button>
          </el-tooltip>
          <el-tooltip content="斜体" placement="top">
            <el-button size="small" @click="formatText('italic')">
              <el-icon><ArrowRight /></el-icon>
            </el-button>
          </el-tooltip>
          <el-tooltip content="下划线" placement="top">
            <el-button size="small" @click="formatText('underline')">
              <el-icon><Bottom /></el-icon>
            </el-button>
          </el-tooltip>
          <el-divider direction="vertical" />
          <el-tooltip content="标题1" placement="top">
            <el-button size="small" @click="formatText('h1')">H1</el-button>
          </el-tooltip>
          <el-tooltip content="标题2" placement="top">
            <el-button size="small" @click="formatText('h2')">H2</el-button>
          </el-tooltip>
          <el-tooltip content="标题3" placement="top">
            <el-button size="small" @click="formatText('h3')">H3</el-button>
          </el-tooltip>
          <el-divider direction="vertical" />
          <el-tooltip content="列表" placement="top">
            <el-button size="small" @click="insertText('列表')">
              <el-icon><List /></el-icon>
            </el-button>
          </el-tooltip>
          <el-tooltip content="表格" placement="top">
            <el-button size="small" @click="insertText('表格')">
              <el-icon><Grid /></el-icon>
            </el-button>
          </el-tooltip>
        </div>

        <!-- 编辑内容区 -->
        <div class="editor-content">
          <textarea
            ref="docContentRef"
            v-model="docContent"
            class="editor-textarea"
            placeholder="在此输入文档内容..."
            @input="updatePreview"
          />
        </div>
      </div>

      <!-- 右侧预览 -->
      <div class="editor-preview">
        <h6 class="preview-title">实时预览</h6>
        <div class="preview-content" v-html="previewHtml" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Check, ArrowLeftBold, ArrowRight, Bottom, List, Grid } from '@element-plus/icons-vue'
import DOMPurify from 'dompurify'
import { getDocumentHierarchyById, updateDocumentHierarchy } from '@/views/document-hierarchy/api/document-hierarchy'

const route = useRoute()
const router = useRouter()

// 状态
const currentNodeId = ref<string | null>(null)
const nodeData = ref<any>(null)
const docContent = ref('')
const docContentRef = ref<HTMLTextAreaElement>()
const activeStructure = ref(0)
const loading = ref(false)

// 文档结构项
const docStructureItems = ['概述', '目的', '范围', '责任', '程序', '相关文件', '记录']

// 计算属性
const nodeCode = computed(() => nodeData.value?.code || '')
const nodeName = computed(() => nodeData.value?.name || '')

const nodeLevelText = computed(() => {
  const level = nodeData.value?.documentLevel
  const levels: Record<string, string> = {
    'LEVEL_1': '一级：质量手册',
    'LEVEL_2': '二级：程序文件',
    'LEVEL_3': '三级：作业指导书',
    'LEVEL_4': '四级：记录表单'
  }
  return levels[level] || level || '--'
})

// 简单的 HTML 转义，防止 XSS
function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

const previewHtml = computed(() => {
  if (!docContent.value.trim()) {
    return '<p class="empty-preview">暂无内容</p>'
  }

  // 先转义原始 HTML，防止 XSS
  let html = escapeHtml(docContent.value)
    // 再将 Markdown 语法转换为 HTML
    .replace(/&quot;(.*?)&quot;/g, '"$1"')
    .replace(/&amp;(.{0,20}?);/g, (m) => {
      // 保留已编码的实体，但恢复用于 Markdown 解析
      return m;
    })
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/&lt;u&gt;(.*?)&lt;\/u&gt;/g, '<u>$1</u>')
    .replace(/^# (.*$)/gm, '<h1>$1</h1>')
    .replace(/^## (.*$)/gm, '<h2>$1</h2>')
    .replace(/^### (.*$)/gm, '<h3>$1</h3>')
    .replace(/^- (.*$)/gm, '<li>$1</li>')
    .replace(/\n\n/g, '<br><br>')

  return DOMPurify.sanitize(html)
})

// 方法
const goBack = () => {
  router.back()
}

const selectStructure = (index: number) => {
  activeStructure.value = index
}

const formatText = (format: string) => {
  const textarea = docContentRef.value
  if (!textarea) return
  
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selectedText = docContent.value.substring(start, end)
  let formattedText = ''
  
  switch (format) {
    case 'bold':
      formattedText = `**${selectedText}**`
      break
    case 'italic':
      formattedText = `*${selectedText}*`
      break
    case 'underline':
      formattedText = `<u>${selectedText}</u>`
      break
    case 'h1':
      formattedText = `# ${selectedText}`
      break
    case 'h2':
      formattedText = `## ${selectedText}`
      break
    case 'h3':
      formattedText = `### ${selectedText}`
      break
    default:
      formattedText = selectedText
  }
  
  docContent.value = docContent.value.substring(0, start) + formattedText + docContent.value.substring(end)
  updatePreview()
}

const insertText = (type: string) => {
  const textarea = docContentRef.value
  if (!textarea) return
  
  const start = textarea.selectionStart
  let insertText = ''
  
  switch (type) {
    case '列表':
      insertText = '\n- 列表项1\n- 列表项2\n- 列表项3\n'
      break
    case '表格':
      insertText = '\n| 表头1 | 表头2 | 表头3 |\n|------|------|------|\n| 内容1 | 内容2 | 内容3 |\n'
      break
    default:
      insertText = ''
  }
  
  docContent.value = docContent.value.substring(0, start) + insertText + docContent.value.substring(start)
  updatePreview()
}

const updatePreview = () => {
  // 实时预览通过计算属性自动更新
}

const saveDocument = async () => {
  if (!currentNodeId.value) {
    ElMessage.error('未指定节点ID')
    return
  }
  
  loading.value = true
  try {
    const res: any = await updateDocumentHierarchy(currentNodeId.value, {
      code: nodeData.value?.code || '',
      name: nodeData.value?.name || '',
      type: nodeData.value?.type || '',
      description: docContent.value,
      remarks: nodeData.value?.remarks || ''
    } as any)
    
    if (res.code === 200) {
      ElMessage.success('文档保存成功')
    } else {
      ElMessage.error(res.message || '保存失败')
    }
  } catch (error) {
    ElMessage.error('保存失败: ' + (error as Error).message)
  } finally {
    loading.value = false
  }
}

// 加载节点数据
const loadNodeData = async (nodeId: string) => {
  loading.value = true
  try {
    const res: any = await getDocumentHierarchyById(nodeId)
    if (res.code === 200 && res.data) {
      nodeData.value = res.data
      // 从 description 字段加载文档内容
      docContent.value = res.data.description || ''
    } else {
      ElMessage.error('未找到节点信息')
    }
  } catch (error) {
    console.error('加载节点数据失败:', error)
    ElMessage.error('加载节点数据失败')
  } finally {
    loading.value = false
  }
}

// 生命周期
onMounted(() => {
  const nodeId = route.query.nodeId as string
  
  if (!nodeId) {
    ElMessage.error('未指定节点ID')
    router.back()
    return
  }
  
  currentNodeId.value = nodeId
  loadNodeData(nodeId)
})
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

.document-editor {
  min-height: 100vh;
  background-color: $cc-bg;
}

// 页面头部
.page-header {
  background: $cc-primary;
  border-bottom: 4px solid $cc-accent;
  color: white;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .header-left {
    display: flex;
    align-items: center;
    gap: 0.5rem;

    .header-icon {
      font-size: 1.5rem;
      color: $cc-accent;
    }

    .header-title {
      font-size: 1.25rem;
      font-weight: 600;
    }
  }

  .header-right {
    display: flex;
    gap: 0.5rem;
  }
}

// CNAS条款提示条
.cnas-notice {
  padding: 1rem 2rem 0;
}

// 节点信息
.node-info {
  margin: 1rem 2rem;
  background: white;
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);

  .node-info-content {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .node-info-left {
      display: flex;
      align-items: center;
      gap: 0.75rem;

      .node-code {
        font-weight: 600;
      }

      .node-name {
        font-weight: 600;
        font-size: 1rem;
        color: #303133;
      }
    }
  }
}

// 编辑器容器
.editor-container {
  display: flex;
  height: calc(100vh - 240px);
  gap: 1rem;
  padding: 0 2rem 1rem;
}

// 左侧边栏
.editor-sidebar {
  width: 250px;
  background: #f8fafc;
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);

  .sidebar-title {
    font-size: 0.875rem;
    font-weight: 600;
    color: #606266;
    margin-bottom: 1rem;
    padding-bottom: 0.5rem;
    border-bottom: 1px solid #e4e7ed;
  }

  .doc-structure {
    .structure-item {
      padding: 0.625rem 0.875rem;
      margin-bottom: 0.25rem;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.875rem;
      color: #606266;
      transition: all 0.2s;

      &:hover {
        background-color: #ecf5ff;
        color: #409eff;
      }

      &.active {
        background-color: #409eff;
        color: white;
      }
    }
  }
}

// 主编辑区
.editor-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

// 工具栏
.editor-toolbar {
  background: white;
  border-radius: 8px;
  padding: 0.75rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

// 编辑内容区
.editor-content {
  flex: 1;
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;

  .editor-textarea {
    width: 100%;
    height: 100%;
    border: none;
    padding: 1.5rem;
    font-size: 14px;
    line-height: 1.8;
    resize: none;
    outline: none;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;

    &::placeholder {
      color: #c0c4cc;
    }
  }
}

// 右侧预览
.editor-preview {
  width: 300px;
  background: white;
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow-y: auto;

  .preview-title {
    font-size: 0.875rem;
    font-weight: 600;
    color: #606266;
    margin-bottom: 1rem;
    padding-bottom: 0.5rem;
    border-bottom: 1px solid #e4e7ed;
  }

  .preview-content {
    font-size: 14px;
    line-height: 1.8;
    color: #606266;

    :deep(h1) {
      font-size: 1.5rem;
      font-weight: 600;
      margin-bottom: 1rem;
      color: #303133;
    }

    :deep(h2) {
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 0.75rem;
      color: #303133;
    }

    :deep(h3) {
      font-size: 1.125rem;
      font-weight: 600;
      margin-bottom: 0.5rem;
      color: #303133;
    }

    :deep(strong) {
      font-weight: 600;
    }

    :deep(em) {
      font-style: italic;
    }

    :deep(u) {
      text-decoration: underline;
    }

    :deep(li) {
      margin-left: 1.5rem;
      list-style-type: disc;
    }

    .empty-preview {
      text-align: center;
      color: #909399;
      padding: 2rem 0;
    }
  }
}
</style>
