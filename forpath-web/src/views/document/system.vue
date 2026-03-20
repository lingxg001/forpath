<template>
  <div class="system-documents-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2><el-icon><Document /></el-icon> 8.2 管理体系文件</h2>
      <p class="subtitle">Management System Documents | ISO 15189:2022 Clause 8.2</p>
    </div>

    <!-- 条款说明 -->
    <el-alert
      type="info"
      :closable="false"
      class="clause-alert"
    >
      <template #title>
        <span class="clause-title"><el-icon><InfoFilled /></el-icon> 条款要求</span>
      </template>
      <span class="clause-content">
        实验室应建立、编制、实施并保持文件化的管理体系，包括质量手册、程序文件、作业指导书和记录表格等。管理体系文件应传达至所有相关人员，并确保其理解和执行。
      </span>
    </el-alert>

    <!-- 文档分类卡片 -->
    <el-row :gutter="20" class="doc-cards-row">
      <!-- 质量手册 -->
      <el-col :xs="24" :md="12">
        <el-card class="doc-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span class="card-title">
                <el-icon><Document /></el-icon> 质量手册
              </span>
              <el-button
                type="primary"
                size="small"
                plain
                @click="handleAdd('quality_manual')"
              >
                <el-icon><Plus /></el-icon> 新增
              </el-button>
            </div>
          </template>
          <div v-if="loading" class="loading-text">
            <el-icon class="is-loading"><Loading /></el-icon> 加载中...
          </div>
          <div v-else-if="getDocumentsByType('quality_manual').length === 0" class="empty-text">
            暂无质量手册
          </div>
          <div v-else class="doc-list">
            <div
              v-for="doc in getDocumentsByType('quality_manual')"
              :key="doc.id"
              class="doc-item"
            >
              <div class="doc-main">
                <div class="doc-icon-wrapper">
                  <el-icon class="doc-icon" :size="24"><DocumentChecked /></el-icon>
                </div>
                <div class="doc-info">
                  <div class="doc-title">{{ doc.name }}</div>
                  <div class="doc-meta">
                    编号: {{ doc.code }} | 版本: {{ doc.version }} | 生效日期: {{ doc.effectiveDate }}
                  </div>
                </div>
              </div>
              <div class="doc-actions">
                <el-tag :type="getStatusType(doc.status)" size="small" effect="light">
                  {{ STATUS_TYPES[doc.status] }}
                </el-tag>
                <el-button
                  type="primary"
                  size="small"
                  plain
                  circle
                  @click="handleEdit(doc)"
                >
                  <el-icon><Edit /></el-icon>
                </el-button>
                <el-button
                  type="danger"
                  size="small"
                  plain
                  circle
                  @click="handleDelete(doc)"
                >
                  <el-icon><Delete /></el-icon>
                </el-button>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 程序文件 -->
      <el-col :xs="24" :md="12">
        <el-card class="doc-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span class="card-title">
                <el-icon><Folder /></el-icon> 程序文件清单
              </span>
              <el-button
                type="primary"
                size="small"
                plain
                @click="handleAdd('procedure')"
              >
                <el-icon><Plus /></el-icon> 新增
              </el-button>
            </div>
          </template>
          <div v-if="loading" class="loading-text">
            <el-icon class="is-loading"><Loading /></el-icon> 加载中...
          </div>
          <div v-else-if="getDocumentsByType('procedure').length === 0" class="empty-text">
            暂无程序文件
          </div>
          <div v-else class="doc-list">
            <div
              v-for="doc in getDocumentsByType('procedure')"
              :key="doc.id"
              class="doc-item"
            >
              <div class="doc-main">
                <div class="doc-icon-wrapper">
                  <el-icon class="doc-icon" :size="24"><Document /></el-icon>
                </div>
                <div class="doc-info">
                  <div class="doc-title">{{ doc.name }}</div>
                  <div class="doc-meta">
                    编号: {{ doc.code }} | 版本: {{ doc.version }} | 生效日期: {{ doc.effectiveDate }}
                  </div>
                </div>
              </div>
              <div class="doc-actions">
                <el-tag :type="getStatusType(doc.status)" size="small" effect="light">
                  {{ STATUS_TYPES[doc.status] }}
                </el-tag>
                <el-button
                  type="primary"
                  size="small"
                  plain
                  circle
                  @click="handleEdit(doc)"
                >
                  <el-icon><Edit /></el-icon>
                </el-button>
                <el-button
                  type="danger"
                  size="small"
                  plain
                  circle
                  @click="handleDelete(doc)"
                >
                  <el-icon><Delete /></el-icon>
                </el-button>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="doc-cards-row">
      <!-- 质量政策 -->
      <el-col :xs="24" :md="12">
        <el-card class="doc-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span class="card-title">
                <el-icon><CircleCheck /></el-icon> 质量政策
              </span>
              <el-button
                type="primary"
                size="small"
                plain
                @click="handleAdd('policy')"
              >
                <el-icon><Plus /></el-icon> 新增
              </el-button>
            </div>
          </template>
          <div v-if="loading" class="loading-text">
            <el-icon class="is-loading"><Loading /></el-icon> 加载中...
          </div>
          <div v-else-if="getDocumentsByType('policy').length === 0" class="empty-text">
            暂无质量政策
          </div>
          <div v-else class="doc-list">
            <div
              v-for="doc in getDocumentsByType('policy')"
              :key="doc.id"
              class="doc-item"
            >
              <div class="doc-main">
                <div class="doc-icon-wrapper">
                  <el-icon class="doc-icon" :size="24"><Lock /></el-icon>
                </div>
                <div class="doc-info">
                  <div class="doc-title">{{ doc.name }}</div>
                  <div class="doc-meta">
                    编号: {{ doc.code }} | 版本: {{ doc.version }} | 生效日期: {{ doc.effectiveDate }}
                  </div>
                </div>
              </div>
              <div class="doc-actions">
                <el-tag :type="getStatusType(doc.status)" size="small" effect="light">
                  {{ STATUS_TYPES[doc.status] }}
                </el-tag>
                <el-button
                  type="primary"
                  size="small"
                  plain
                  circle
                  @click="handleEdit(doc)"
                >
                  <el-icon><Edit /></el-icon>
                </el-button>
                <el-button
                  type="danger"
                  size="small"
                  plain
                  circle
                  @click="handleDelete(doc)"
                >
                  <el-icon><Delete /></el-icon>
                </el-button>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 组织架构 -->
      <el-col :xs="24" :md="12">
        <el-card class="doc-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span class="card-title">
                <el-icon><Connection /></el-icon> 组织架构与职责
              </span>
              <el-button
                type="primary"
                size="small"
                plain
                @click="handleAdd('organization')"
              >
                <el-icon><Plus /></el-icon> 新增
              </el-button>
            </div>
          </template>
          <div v-if="loading" class="loading-text">
            <el-icon class="is-loading"><Loading /></el-icon> 加载中...
          </div>
          <div v-else-if="getDocumentsByType('organization').length === 0" class="empty-text">
            暂无组织架构文档
          </div>
          <div v-else class="doc-list">
            <div
              v-for="doc in getDocumentsByType('organization')"
              :key="doc.id"
              class="doc-item"
            >
              <div class="doc-main">
                <div class="doc-icon-wrapper">
                  <el-icon class="doc-icon" :size="24"><OfficeBuilding /></el-icon>
                </div>
                <div class="doc-info">
                  <div class="doc-title">{{ doc.name }}</div>
                  <div class="doc-meta">
                    编号: {{ doc.code }} | 版本: {{ doc.version }} | 生效日期: {{ doc.effectiveDate }}
                  </div>
                </div>
              </div>
              <div class="doc-actions">
                <el-tag :type="getStatusType(doc.status)" size="small" effect="light">
                  {{ STATUS_TYPES[doc.status] }}
                </el-tag>
                <el-button
                  type="primary"
                  size="small"
                  plain
                  circle
                  @click="handleEdit(doc)"
                >
                  <el-icon><Edit /></el-icon>
                </el-button>
                <el-button
                  type="danger"
                  size="small"
                  plain
                  circle
                  @click="handleDelete(doc)"
                >
                  <el-icon><Delete /></el-icon>
                </el-button>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- MOCK控制面板 -->
    <el-card class="mock-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span class="card-title">
            <el-icon><Setting /></el-icon> MOCK 数据控制面板
          </span>
        </div>
      </template>
      <el-row :gutter="20">
        <el-col :xs="24" :md="12">
          <el-alert type="info" :closable="false">
            <template #title>
              当前模式: <strong>MOCK模式已启用</strong>
            </template>
            <span class="mock-desc">数据存储于浏览器 localStorage，可进行增删改查操作</span>
          </el-alert>
        </el-col>
        <el-col :xs="24" :md="12" class="mock-actions">
          <el-button type="warning" @click="handleResetData">
            <el-icon><RefreshLeft /></el-icon> 重置数据
          </el-button>
          <el-button type="success" @click="loadDocuments">
            <el-icon><Refresh /></el-icon> 刷新列表
          </el-button>
        </el-col>
      </el-row>
    </el-card>

    <!-- 快速导航 -->
    <el-card class="nav-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span class="card-title">
            <el-icon><Link /></el-icon> 相关链接
          </span>
        </div>
      </template>
      <el-row :gutter="12">
        <el-col :xs="24" :sm="8">
          <router-link to="/document/control" class="nav-link">
            <el-button class="nav-btn" type="primary" plain>
              <el-icon><FolderChecked /></el-icon> 8.3 体系文件控制
            </el-button>
          </router-link>
        </el-col>
        <el-col :xs="24" :sm="8">
          <router-link to="/record/control" class="nav-link">
            <el-button class="nav-btn" type="primary" plain>
              <el-icon><Notebook /></el-icon> 8.4 记录控制
            </el-button>
          </router-link>
        </el-col>
        <el-col :xs="24" :sm="8">
          <router-link to="/management/approach" class="nav-link">
            <el-button class="nav-btn" type="primary" plain>
              <el-icon><Back /></el-icon> 8.1 管理要求方式
            </el-button>
          </router-link>
        </el-col>
      </el-row>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑文件' : '新增文件'"
      width="600px"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="文件编号" prop="code">
          <el-input v-model="formData.code" placeholder="请输入文件编号" />
        </el-form-item>
        <el-form-item label="文件名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入文件名称" />
        </el-form-item>
        <el-form-item label="文件类型" prop="type">
          <el-select v-model="formData.type" placeholder="请选择文件类型" style="width: 100%">
            <el-option label="质量手册" value="quality_manual" />
            <el-option label="程序文件" value="procedure" />
            <el-option label="政策声明" value="policy" />
            <el-option label="组织架构" value="organization" />
            <el-option label="作业指导书" value="instruction" />
            <el-option label="记录表格" value="record" />
          </el-select>
        </el-form-item>
        <el-form-item label="版本号" prop="version">
          <el-input v-model="formData.version" placeholder="例如: V1.0" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="formData.status" placeholder="请选择状态" style="width: 100%">
            <el-option label="现行有效" value="effective" />
            <el-option label="待评审" value="review" />
            <el-option label="已废止" value="obsolete" />
            <el-option label="草稿" value="draft" />
          </el-select>
        </el-form-item>
        <el-form-item label="生效日期" prop="effectiveDate">
          <el-date-picker
            v-model="formData.effectiveDate"
            type="date"
            placeholder="选择生效日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="负责人" prop="owner">
          <el-input v-model="formData.owner" placeholder="请输入负责人" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入文件描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Document, InfoFilled, Plus, Edit, Delete, Folder } from '@element-plus/icons-vue'
// ==================== 类型定义 ====================
interface SystemDocument {
  id: string
  code: string
  name: string
  type: string
  version: string
  status: 'effective' | 'review' | 'obsolete' | 'draft'
  effectiveDate: string
  owner: string
  description: string
  createTime: string
  updateTime: string

}
// ==================== 常量定义 ====================
const STATUS_TYPES: Record<string, string> = {
  effective: '现行有效',
  review: '待评审',
  obsolete: '已废止',
  draft: '草稿'
}

// ==================== 响应式数据 ====================
const loading = ref(false)
const documents = ref<SystemDocument[]>([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const currentId = ref('')
const formRef = ref<FormInstance>()

const formData = reactive({
  code: '',
  name: '',
  type: '',
  version: 'V1.0',
  status: 'draft' as 'effective' | 'review' | 'obsolete' | 'draft',
  effectiveDate: '',
  owner: '当前用户',
  description: ''
})

const formRules: FormRules = {
  code: [{ required: true, message: '请输入文件编号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入文件名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择文件类型', trigger: 'change' }],
  version: [{ required: true, message: '请输入版本号', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }],
  effectiveDate: [{ required: true, message: '请选择生效日期', trigger: 'change' }],
  owner: [{ required: true, message: '请输入负责人', trigger: 'blur' }]
}

// ==================== 方法 ====================
// 获取状态对应的tag类型
const getStatusType = (status: string): 'success' | 'warning' | 'info' | 'danger' => {
  const typeMap: Record<string, 'success' | 'warning' | 'info' | 'danger'> = {
    effective: 'success',
    review: 'warning',
    obsolete: 'info',
    draft: 'info'
  }
  return typeMap[status] || 'info'
}

// 根据类型获取文档列表
const getDocumentsByType = (type: string): SystemDocument[] => {
  return documents.value.filter(doc => doc.type === type)
}

// 初始化MOCK数据
const initMockData = () => {
  const savedData = localStorage.getItem('mockSystemDocuments')
  if (savedData) {
    try {
      documents.value = JSON.parse(savedData)
      console.log('[MOCK] 从localStorage加载数据:', documents.value.length, '条记录')
      return
    } catch (e) {
      console.warn('[MOCK] 解析localStorage数据失败，使用默认数据')
    }
  }

  // 默认数据 - 8条管理体系文件记录
  documents.value = [
    {
      id: 'DOC001',
      code: 'QM-01',
      name: '病理科质量手册',
      type: 'quality_manual',
      version: 'V3.2',
      status: 'effective',
      effectiveDate: '2026-01-01',
      owner: '质量负责人',
      description: '病理科质量管理体系的纲领性文件',
      createTime: '2025-12-15T10:00:00Z',
      updateTime: '2026-01-01T08:00:00Z'
    },
    {
      id: 'DOC002',
      code: 'QP-01',
      name: '文件控制程序',
      type: 'procedure',
      version: 'V2.1',
      status: 'effective',
      effectiveDate: '2025-12-01',
      owner: '文件管理员',
      description: '规范文件的编制、审批、发放和更新流程',
      createTime: '2025-11-20T14:30:00Z',
      updateTime: '2025-12-01T09:00:00Z'
    },
    {
      id: 'DOC003',
      code: 'QP-02',
      name: '记录控制程序',
      type: 'procedure',
      version: 'V2.0',
      status: 'effective',
      effectiveDate: '2025-12-01',
      owner: '质量管理员',
      description: '规范记录的标识、存储、保护和处置',
      createTime: '2025-11-15T11:00:00Z',
      updateTime: '2025-12-01T10:00:00Z'
    },
    {
      id: 'DOC004',
      code: 'QP-03',
      name: '内部审核程序',
      type: 'procedure',
      version: 'V1.9',
      status: 'review',
      effectiveDate: '2025-10-15',
      owner: '内审组长',
      description: '内部质量管理体系审核的组织和实施',
      createTime: '2025-10-01T09:00:00Z',
      updateTime: '2026-02-10T16:00:00Z'
    },
    {
      id: 'DOC005',
      code: 'POL-01',
      name: '质量方针声明',
      type: 'policy',
      version: 'V1.0',
      status: 'effective',
      effectiveDate: '2026-01-01',
      owner: '科主任',
      description: '病理科质量管理的宗旨和方向',
      createTime: '2025-12-20T10:00:00Z',
      updateTime: '2026-01-01T08:00:00Z'
    },
    {
      id: 'DOC006',
      code: 'POL-02',
      name: '公正性承诺',
      type: 'policy',
      version: 'V1.0',
      status: 'effective',
      effectiveDate: '2026-01-01',
      owner: '科主任',
      description: '确保检验活动公正性的承诺声明',
      createTime: '2025-12-20T10:30:00Z',
      updateTime: '2026-01-01T08:00:00Z'
    },
    {
      id: 'DOC007',
      code: 'ORG-01',
      name: '组织架构图',
      type: 'organization',
      version: 'V2.0',
      status: 'effective',
      effectiveDate: '2026-02-01',
      owner: '行政管理员',
      description: '病理科组织架构和部门设置',
      createTime: '2026-01-15T09:00:00Z',
      updateTime: '2026-02-01T10:00:00Z'
    },
    {
      id: 'DOC008',
      code: 'WI-01',
      name: '常规组织切片作业指导书',
      type: 'instruction',
      version: 'V1.5',
      status: 'effective',
      effectiveDate: '2025-11-01',
      owner: '技术负责人',
      description: '规范组织切片制作的操作流程',
      createTime: '2025-10-15T14:00:00Z',
      updateTime: '2025-11-01T09:00:00Z'
    }
  ]

  saveMockData()
  console.log('[MOCK] 初始化默认数据:', documents.value.length, '条记录')
}

// 保存MOCK数据到localStorage
const saveMockData = () => {
  try {
    localStorage.setItem('mockSystemDocuments', JSON.stringify(documents.value))
  } catch (e) {
    console.warn('[MOCK] 保存到localStorage失败:', e)
  }
}

// 加载文档列表
const loadDocuments = async () => {
  loading.value = true
  try {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 200))
    // 从localStorage重新加载
    const savedData = localStorage.getItem('mockSystemDocuments')
    if (savedData) {
      documents.value = JSON.parse(savedData)
    }
    console.log('[MOCK] 加载文件列表成功:', documents.value.length, '条')
  } catch (error) {
    console.error('[MOCK] 加载失败:', error)
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

// 重置MOCK数据
const handleResetData = () => {
  ElMessageBox.confirm(
    '确定要重置所有数据吗？这将清空localStorage中的所有文件记录。',
    '确认重置',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    localStorage.removeItem('mockSystemDocuments')
    initMockData()
    ElMessage.success('数据已重置！')
  }).catch(() => {
    // 取消操作
  })
}

// 新增文档
const handleAdd = (type: string) => {
  isEdit.value = false
  currentId.value = ''
  Object.assign(formData, {
    code: '',
    name: '',
    type: type,
    version: 'V1.0',
    status: 'draft',
    effectiveDate: new Date().toISOString().split('T')[0],
    owner: '当前用户',
    description: ''
  })
  dialogVisible.value = true
}

// 编辑文档
const handleEdit = (doc: SystemDocument) => {
  isEdit.value = true
  currentId.value = doc.id
  Object.assign(formData, {
    code: doc.code,
    name: doc.name,
    type: doc.type,
    version: doc.version,
    status: doc.status,
    effectiveDate: doc.effectiveDate,
    owner: doc.owner,
    description: doc.description
  })
  dialogVisible.value = true
}

// 删除文档
const handleDelete = (doc: SystemDocument) => {
  ElMessageBox.confirm(
    `确定要删除文件 "${doc.name}" 吗？`,
    '确认删除',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const index = documents.value.findIndex(d => d.id === doc.id)
    if (index > -1) {
      documents.value.splice(index, 1)
      saveMockData()
      ElMessage.success('删除成功！')
    }
  }).catch(() => {
    // 取消操作
  })
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate((valid) => {
    if (valid) {
      if (isEdit.value) {
        // 更新
        const index = documents.value.findIndex(d => d.id === currentId.value)
        if (index > -1) {
          documents.value[index] = {
            ...documents.value[index],
            ...formData,
            updateTime: new Date().toISOString()
          }
          saveMockData()
          ElMessage.success('文件更新成功')
        }
      } else {
        // 新增
        const newId = 'DOC' + String(documents.value.length + 1).padStart(3, '0')
        const newDoc: SystemDocument = {
          id: newId,
          ...formData,
          createTime: new Date().toISOString(),
          updateTime: new Date().toISOString()
        }
        documents.value.push(newDoc)
        saveMockData()
        ElMessage.success('文件创建成功')
      }
      dialogVisible.value = false
    }
  })
}

// ==================== 生命周期 ====================
onMounted(() => {
  initMockData()
})
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

.system-documents-page {
  padding: 20px;
  background: $cc-bg;
  min-height: 100vh;
}

// 页面头部
.page-header {
  background: $cc-primary;
  border-bottom: 4px solid $cc-accent;
  color: white;
  padding: 30px;
  border-radius: 15px;
  margin-bottom: 25px;

  h2 {
    margin: 0 0 8px 0;
    font-size: 24px;
    display: flex;
    align-items: center;
    gap: 10px;

    .el-icon {
      color: $cc-accent;
    }
  }

  .subtitle {
    margin: 0;
    opacity: 0.9;
    font-size: 14px;
  }
}

// 条款提示
.clause-alert {
  margin-bottom: 20px;

  :deep(.el-alert__title) {
    font-weight: 600;
  }
}

.clause-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 15px;
}

.clause-content {
  font-size: 14px;
  line-height: 1.6;
  color: #606266;
}

// 文档卡片
.doc-cards-row {
  margin-bottom: 20px;
}

.doc-card {
  margin-bottom: 20px;
  border-radius: 12px;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: $cc-primary;
    box-shadow: 0 8px 24px rgba(0, 51, 102, 0.1);
  }

  :deep(.el-card__header) {
    padding: 15px 20px;
    border-bottom: 1px solid #e8ecf1;
    background: #f8fafc;
  }

  :deep(.el-card__body) {
    padding: 15px 20px;
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: $cc-primary;
  display: flex;
  align-items: center;
  gap: 8px;

  .el-icon {
    color: $cc-accent;
  }
}

// 加载和空状态
.loading-text {
  text-align: center;
  padding: 30px;
  color: #909399;

  .el-icon {
    margin-right: 8px;
  }
}

.empty-text {
  text-align: center;
  padding: 30px;
  color: #909399;
  font-size: 14px;
}

// 文档列表
.doc-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.doc-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 15px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #f8fafc;
  transition: all 0.3s ease;

  &:hover {
    background: #edf2f7;
    border-color: $cc-accent;
  }
}

.doc-main {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
}

.doc-icon-wrapper {
  margin-right: 15px;
  flex-shrink: 0;
}

.doc-icon {
  color: $cc-accent;
}

.doc-info {
  flex: 1;
  min-width: 0;
}

.doc-title {
  font-weight: 600;
  color: #2d3748;
  font-size: 14px;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.doc-meta {
  font-size: 12px;
  color: #718096;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.doc-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  margin-left: 12px;
}

// MOCK控制面板
.mock-card {
  margin-bottom: 20px;
  border-radius: 12px;

  :deep(.el-card__header) {
    padding: 15px 20px;
    border-bottom: 1px solid #ebeef5;
  }
}

.mock-desc {
  font-size: 13px;
  color: #606266;
}

.mock-actions {
  display: flex;
  justify-content: flex-end;
  align-items: flex-start;
  gap: 10px;

  @media (max-width: 768px) {
    margin-top: 15px;
    justify-content: flex-start;
  }
}

// 导航卡片
.nav-card {
  border-radius: 12px;

  :deep(.el-card__header) {
    padding: 15px 20px;
    border-bottom: 1px solid #ebeef5;
  }

  :deep(.el-card__body) {
    padding: 20px;
  }
}

.nav-link {
  display: block;
  text-decoration: none;
}

.nav-btn {
  width: 100%;
  margin-bottom: 12px;

  :deep(.el-icon) {
    margin-right: 6px;
  }
}

// 响应式调整
@media (max-width: 768px) {
  .system-documents-page {
    padding: 10px;
  }

  .page-header {
    padding: 20px;

    h2 {
      font-size: 20px;
    }
  }

  .doc-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .doc-actions {
    margin-left: 0;
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
