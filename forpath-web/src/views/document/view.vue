<template>
  <div class="document-view-page">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-content">
        <el-button
          type="primary"
          text
          class="back-btn"
          @click="goBack"
        >
          <el-icon><ArrowLeft /></el-icon>
          返回文档体系
        </el-button>
        <h1 class="page-title">文档查看</h1>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <div class="cnas-notice-bar">
      <el-alert
        type="info"
        :closable="false"
        show-icon
      >
        <template #title>
          <span class="cnas-title">CNAS-CL02:2023 医学实验室质量和能力认可准则</span>
          <span class="cnas-clause">第4.3条款：文档控制</span>
        </template>
        <template #default>
          <span class="cnas-desc">实验室应建立和维护文件控制程序，确保所有文件现行有效并易于获取</span>
        </template>
      </el-alert>
    </div>

    <!-- 操作栏 -->
    <div class="action-bar">
      <el-button type="primary" @click="editDocument">
        <el-icon><Edit /></el-icon>
        编辑
      </el-button>
      <el-button @click="handlePrint">
        <el-icon><Printer /></el-icon>
        打印
      </el-button>
      <el-button @click="exportPDF">
        <el-icon><Document /></el-icon>
        导出PDF
      </el-button>
    </div>

    <!-- 文档头部信息 -->
    <div class="document-header-card">
      <div class="header-main">
        <h1 class="document-title">{{ documentData.title || '加载中...' }}</h1>
        <div class="document-meta">
          <span class="meta-item">
            <el-icon><Folder /></el-icon>
            {{ documentData.category || '-' }}
          </span>
          <span class="meta-item">
            <el-icon><User /></el-icon>
            {{ documentData.author || '-' }}
          </span>
          <span class="meta-item">
            <el-icon><Calendar /></el-icon>
            {{ documentData.date || '-' }}
          </span>
          <el-tag
            :type="documentData.status === 'published' ? 'success' : 'warning'"
            size="small"
            class="status-tag"
          >
            {{ documentData.status === 'published' ? '已发布' : '草稿' }}
          </el-tag>
        </div>
      </div>
    </div>

    <!-- 文档内容区域 -->
    <div class="document-content-card">
      <div v-if="loading" class="loading-wrapper">
        <el-skeleton :rows="10" animated />
        <p class="loading-text">正在加载文档内容...</p>
      </div>
      
      <div v-else-if="error" class="error-wrapper">
        <el-empty
          description="未指定文档ID"
          :image-size="120"
        >
          <template #image>
            <el-icon :size="48" class="error-icon"><Warning /></el-icon>
          </template>
          <el-button type="primary" @click="goBack">返回文档体系</el-button>
        </el-empty>
      </div>
      
      <div v-else-if="!documentData.title" class="error-wrapper">
        <el-empty
          :description="`找不到ID为 ${docId} 的文档`"
          :image-size="120"
        >
          <template #image>
            <el-icon :size="48" class="error-icon"><DocumentDelete /></el-icon>
          </template>
          <el-button type="primary" @click="goBack">返回文档体系</el-button>
        </el-empty>
      </div>
      
      <div v-else class="document-body" v-html="sanitizedContent"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Edit, Printer, Document, Folder, User, Calendar } from '@element-plus/icons-vue'
import DOMPurify from 'dompurify'
// 路由
const route = useRoute()
const router = useRouter()

// 响应式数据
const loading = ref(true)
const error = ref(false)
const docId = ref('')

// 文档数据结构
interface DocumentData {
  title: string
  category: string
  author: string
  date: string
  status: 'published' | 'draft'
  content: string

}
const documentData = reactive<DocumentData>({
  title: '',
  category: '',
  author: '',
  date: '',
  status: 'draft',
  content: ''
})

// 对文档内容进行 XSS 消毒
const sanitizedContent = computed(() => {
  const content = documentData.content
  if (!content) return ''
  return DOMPurify.sanitize(content)
})

// 模拟文档数据
const mockDocuments: Record<string, DocumentData> = {
  '1': {
    title: '质量手册',
    category: '一级文件',
    author: '质量管理组',
    date: '2024-01-15',
    status: 'draft',
    content: `
      <h1>1. 前言</h1>
      <p>本质量手册依据CNAS-CL02:2023《医学实验室质量和能力认可准则》编制，是实验室质量管理体系的纲领性文件。</p>
      
      <h1>2. 范围</h1>
      <p>本手册适用于实验室质量管理体系的建立、实施和持续改进，涵盖所有检验检测活动。</p>
      
      <h1>3. 质量方针</h1>
      <p>准确、及时、优质、创新</p>
      
      <h1>4. 质量目标</h1>
      <p>检验报告准确率 ≥ 99.5%，客户满意度 ≥ 95%</p>
    `
  },
  '11': {
    title: '质量方针和目标',
    category: '二级文件',
    author: '质量主管',
    date: '2024-01-20',
    status: 'published',
    content: `
      <h1>1. 质量方针</h1>
      <p>坚持"准确、及时、优质、创新"的质量方针，为患者和临床提供高质量的检验服务。</p>
      
      <h1>2. 质量目标</h1>
      <h2>2.1 检验质量目标</h2>
      <ul>
        <li>室内质控开展率：100%</li>
        <li>室间质评参加率：100%</li>
        <li>室间质评合格率：≥ 95%</li>
      </ul>
      
      <h2>2.2 服务质量目标</h2>
      <ul>
        <li>检验报告及时率：≥ 98%</li>
        <li>客户投诉处理率：100%</li>
        <li>客户满意度：≥ 95%</li>
      </ul>
    `
  },
  '12': {
    title: '管理体系文件',
    category: '二级文件',
    author: '质量主管',
    date: '2024-02-01',
    status: 'draft',
    content: '<p>管理体系文件结构说明...</p>'
  },
  '2': {
    title: '程序文件',
    category: '一级文件',
    author: '质量管理组',
    date: '2024-01-25',
    status: 'draft',
    content: '<p>程序文件总览...</p>'
  },
  '21': {
    title: '人员管理程序',
    category: '二级文件',
    author: '人力资源部',
    date: '2024-02-10',
    status: 'published',
    content: `
      <h1>1. 目的</h1>
      <p>规范实验室人员管理，确保人员能力和资质满足工作要求。</p>
      
      <h1>2. 范围</h1>
      <p>适用于实验室所有技术人员和管理人员。</p>
      
      <h1>3. 职责</h1>
      <ul>
        <li>实验室主任：负责人力资源总体规划</li>
        <li>质量主管：负责人员培训和资质管理</li>
        <li>技术主管：负责技术能力评价</li>
      </ul>
      
      <h1>4. 程序要求</h1>
      <h2>4.1 人员资质要求</h2>
      <p>所有检验人员应具备相应专业学历和资格证书...</p>
    `
  },
  '22': {
    title: '设备管理程序',
    category: '二级文件',
    author: '设备管理员',
    date: '2024-02-15',
    status: 'draft',
    content: '<p>设备管理程序内容...</p>'
  }
}

// 返回文档体系
const goBack = () => {
  router.push('/document/hierarchy')
}

// 加载文档
const loadDocument = async () => {
  loading.value = true
  error.value = false
  
  const id = route.query.id as string
  docId.value = id
  
  if (!id) {
    loading.value = false
    error.value = true
    return
  }
  
  // 模拟API调用延迟
  loadTimer = setTimeout(() => {
    const doc = mockDocuments[id]
    if (doc) {
      Object.assign(documentData, doc)
    } else {
      // 文档不存在，清空数据
      Object.assign(documentData, {
        title: '',
        category: '',
        author: '',
        date: '',
        status: 'draft',
        content: ''
      })
    }
    loading.value = false
  }, 500)
}

let loadTimer: ReturnType<typeof setTimeout> | null = null

onUnmounted(() => {
  if (loadTimer) clearTimeout(loadTimer)
})

// 编辑文档
const editDocument = () => {
  if (!docId.value) {
    ElMessage.warning('文档ID不存在')
    return
  }
  router.push({
    path: '/document/edit',
    query: { id: docId.value }
  })
}

// 打印
const handlePrint = () => {
  window.print()
}

// 导出PDF
const exportPDF = () => {
  ElMessage.info('PDF导出功能开发中...')
}

// 页面挂载时加载文档
onMounted(() => {
  loadDocument()
})
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

.document-view-page {
  min-height: 100vh;
  background: $cc-bg;
  padding: 1.5rem;
}

// 页面头部
.page-header {
  background: $cc-primary;
  border-bottom: 4px solid $cc-accent;
  border-radius: 12px;
  padding: 1.5rem 2rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 51, 102, 0.3);

  .header-content {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .back-btn {
    align-self: flex-start;
    color: rgba(255, 255, 255, 0.9);
    font-size: 0.875rem;
    padding: 0;

    &:hover {
      color: $cc-primary;
      background: white;
    }

    .el-icon {
      margin-right: 0.5rem;
      color: $cc-accent;
    }
  }

  .page-title {
    margin: 0;
    font-size: 1.5rem;
    font-weight: 600;
    color: #ffffff;
  }
}

// CNAS条款提示条
.cnas-notice-bar {
  margin-bottom: 1.5rem;

  :deep(.el-alert) {
    background: #e6f7ff;
    border: 1px solid #91d5ff;
    border-radius: 8px;
    padding: 12px 16px;
  }

  :deep(.el-alert__icon) {
    color: #1890ff;
    font-size: 18px;
  }

  .cnas-title {
    font-weight: 600;
    color: #1e293b;
    margin-right: 12px;
  }

  .cnas-clause {
    color: #1890ff;
    font-weight: 500;
    background: rgba(24, 144, 255, 0.1);
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 0.875rem;
  }

  .cnas-desc {
    color: #64748b;
    font-size: 0.875rem;
    margin-top: 4px;
    display: block;
  }

  :deep(.el-alert__content) {
    width: 100%;
  }
}

// 操作栏
.action-bar {
  background: white;
  border-radius: 12px;
  padding: 1rem 1.5rem;
  margin-bottom: 1.5rem;
  border: 1px solid #e8ecf1;
  display: flex;
  gap: 0.75rem;
  transition: all 0.25s ease;

  .el-button {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;

    .el-icon {
      font-size: 1rem;
    }
  }
}

// 文档头部卡片
.document-header-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem 2rem;
  margin-bottom: 1.5rem;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;

  .header-main {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .document-title {
    font-size: 1.5rem;
    font-weight: 600;
    color: #1e293b;
    margin: 0;
    line-height: 1.4;
  }

  .document-meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 1rem;
    color: #64748b;
    font-size: 0.875rem;

    .meta-item {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;

      .el-icon {
        font-size: 1rem;
        color: #94a3b8;
      }
    }

    .status-tag {
      font-weight: 500;
    }
  }
}

// 文档内容卡片
.document-content-card {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  border: 1px solid #e8ecf1;
  min-height: 500px;
  transition: all 0.25s ease;

  .loading-wrapper {
    padding: 2rem 0;

    .loading-text {
      text-align: center;
      color: #64748b;
      margin-top: 1rem;
      font-size: 0.875rem;
    }
  }

  .error-wrapper {
    padding: 3rem 0;

    .error-icon {
      color: #f59e0b;
      margin-bottom: 1rem;
    }
  }

  // 文档正文样式
  .document-body {
    line-height: 1.8;
    color: #334155;

    :deep(h1) {
      font-size: 1.5rem;
      color: #1e293b;
      margin: 1.5rem 0 1rem;
      padding-bottom: 0.5rem;
      border-bottom: 2px solid #e2e8f0;
      font-weight: 600;

      &:first-child {
        margin-top: 0;
      }
    }

    :deep(h2) {
      font-size: 1.25rem;
      color: #334155;
      margin: 1.25rem 0 0.75rem;
      font-weight: 600;
    }

    :deep(p) {
      margin-bottom: 1rem;
      text-align: justify;
    }

    :deep(ul) {
      margin-bottom: 1rem;
      padding-left: 1.5rem;

      li {
        margin-bottom: 0.5rem;
        position: relative;

        &::marker {
          color: $cc-accent;
        }
      }
    }

    :deep(ol) {
      margin-bottom: 1rem;
      padding-left: 1.5rem;

      li {
        margin-bottom: 0.5rem;
      }
    }
  }
}

// 打印样式
@media print {
  .page-header,
  .cnas-notice-bar,
  .action-bar {
    display: none;
  }

  .document-view-page {
    background: white;
    padding: 0;
  }

  .document-header-card,
  .document-content-card {
    box-shadow: none;
    border-radius: 0;
  }
}
</style>
