<template>
  <div class="department-management">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon><Connection /></el-icon> 部门管理</h3>
        <p>CNAS-CL02:2023 Clause 5 - 组织与管理</p>
      </div>
      <div class="header-right">
        <el-button type="info" plain @click="goBack">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增部门
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <div class="cnas-notice">
      <el-alert
        title="CNAS-CL02:2023 条款要求"
        description="实验室应有清晰的组织结构，明确各科室职责与权限，确保质量管理体系有效运行。科室管理应符合ISO 15189标准要求。"
        type="info"
        :closable="false"
        show-icon
      />
    </div>

    <!-- 统计卡片 -->
    <div class="statistics-cards">
      <el-row :gutter="16">
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon" style="background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);">
              <el-icon><OfficeBuilding /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.totalDepts }}</div>
              <div class="stat-label">科室总数</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon" style="background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);">
              <el-icon><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.totalPersonnel }}</div>
              <div class="stat-label">人员总数</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
              <el-icon><FirstAidKit /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.clinicalDepts }}</div>
              <div class="stat-label">临床科室</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
              <el-icon><SetUp /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.functionalDepts }}</div>
              <div class="stat-label">职能科室</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 主内容区 -->
    <div class="main-content">
      <el-row :gutter="20">
        <!-- 左侧：科室树形列表 -->
        <el-col :span="8">
          <el-card class="tree-card" shadow="never">
            <template #header>
              <div class="card-header">
                <span><el-icon><Folder /></el-icon> 部门结构</span>
                <el-button 
                  type="primary" 
                  plain 
                  circle 
                  size="small"
                  @click="loadDepartmentTree"
                  class="refresh-btn"
                >
                  <el-icon><Refresh /></el-icon>
                </el-button>
              </div>
            </template>
            <div v-loading="treeLoading" class="tree-container">
              <el-tree
                v-if="departmentTree.length > 0"
                :data="departmentTree"
                :props="TREE_PROPS"
                node-key="id"
                highlight-current
                default-expand-all
                @node-click="handleNodeClick"
              >
                <template #default="{ data }">
                  <div class="tree-node" :class="{ 'is-active': currentDeptId === data.id }">
                    <el-icon class="node-icon">
                      <component :is="getDeptIcon(data.name, data.children?.length ? 1 : 2)" />
                    </el-icon>
                    <span class="node-label">{{ data.name }}</span>
                    <el-tag v-if="data._count?.personnel" size="small" type="info" class="node-count">
                      {{ data._count.personnel }}
                    </el-tag>
                  </div>
                </template>
              </el-tree>
              <el-empty v-else description="暂无部门" />
            </div>
          </el-card>
        </el-col>

        <!-- 右侧：科室详情 -->
        <el-col :span="16">
          <!-- 空状态 -->
          <el-card v-if="!currentDept" class="detail-card empty-card" shadow="never">
            <div class="empty-state">
              <el-icon :size="64" color="#dcdfe6"><OfficeBuilding /></el-icon>
              <p>请从左侧选择一个部门查看详情</p>
            </div>
          </el-card>

          <!-- 详情卡片 -->
          <el-card v-else class="detail-card" shadow="never">
            <template #header>
              <div class="card-header">
                <span>
                  <el-icon><OfficeBuilding /></el-icon>
                  {{ currentDept.name }}
                </span>
                <div class="header-actions">
                  <el-button type="primary" plain size="small" @click="openEditModal">
                    <el-icon><Edit /></el-icon> 编辑
                  </el-button>
                  <el-button type="danger" plain size="small" @click="deleteDepartment">
                    <el-icon><Delete /></el-icon> 删除
                  </el-button>
                </div>
              </div>
            </template>

            <div class="detail-content">
              <!-- 基本信息网格 -->
              <el-row :gutter="16" class="info-grid">
                <el-col :span="12">
                  <div class="info-cell">
                    <label>部门编码</label>
                    <div class="value">{{ currentDept.code || '-' }}</div>
                  </div>
                </el-col>
                <el-col :span="12">
                  <div class="info-cell">
                    <label>部门名称</label>
                    <div class="value">{{ currentDept.name || '-' }}</div>
                  </div>
                </el-col>
                <el-col :span="12">
                  <div class="info-cell">
                    <label>上级部门</label>
                    <div class="value">{{ currentDept.parent?.name || '无' }}</div>
                  </div>
                </el-col>
                <el-col :span="12">
                  <div class="info-cell">
                    <label>排序号</label>
                    <div class="value">{{ currentDept.sortOrder ?? 0 }}</div>
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="info-cell full-width">
                    <label>描述</label>
                    <div class="value description">{{ currentDept.description || '-' }}</div>
                  </div>
                </el-col>
                <el-col :span="12">
                  <div class="info-cell">
                    <label>人员数量</label>
                    <div class="value">
                      <el-tag type="success">{{ currentDept._count?.personnel || 0 }} 人</el-tag>
                    </div>
                  </div>
                </el-col>
                <el-col :span="12">
                  <div class="info-cell">
                    <label>部门状态</label>
                    <div class="value">
                      <el-tag :type="currentDept.status === 'active' ? 'success' : 'info'">
                        {{ currentDept.status === 'active' ? '启用' : '停用' }}
                      </el-tag>
                    </div>
                  </div>
                </el-col>
                <el-col :span="12">
                  <div class="info-cell">
                    <label>创建时间</label>
                    <div class="value">{{ formatDate(currentDept.createdAt) }}</div>
                  </div>
                </el-col>
                <el-col :span="12">
                  <div class="info-cell">
                    <label>更新时间</label>
                    <div class="value">{{ formatDate(currentDept.updatedAt) }}</div>
                  </div>
                </el-col>
              </el-row>

              <el-divider />

              <!-- 人员列表 -->
              <div class="personnel-section">
                <div class="section-header">
                  <h4><el-icon><User /></el-icon> 部门人员</h4>
                  <el-button type="primary" size="small" @click="openAddPersonnelModal">
                    <el-icon><Plus /></el-icon> 添加人员
                  </el-button>
                </div>
                
                <el-table :data="deptPersonnelList" v-loading="personnelLoading" size="small">
                  <el-table-column prop="employeeNo" label="工号" width="100" />
                  <el-table-column prop="name" label="姓名" width="100" />
                  <el-table-column prop="position" label="职位" />
                  <el-table-column prop="phone" label="电话" />
                  <el-table-column label="状态" width="80">
                    <template #default="{ row }">
                      <el-tag :type="row.status === 'active' ? 'success' : 'info'" size="small">
                        {{ row.status === 'active' ? '在职' : '离职' }}
                      </el-tag>
                    </template>
                  </el-table-column>
                </el-table>
                
                <el-empty v-if="deptPersonnelList.length === 0 && !personnelLoading" description="暂无人员" />
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 新增/编辑部门弹窗 -->
    <el-dialog
      v-model="deptModalVisible"
      :title="isEditMode ? '编辑部门' : '新增部门'"
      width="500px"
      destroy-on-close
      @close="closeModal"
    >
      <el-form ref="deptFormRef" :model="deptForm" :rules="deptRules" label-width="100px">
        <el-form-item label="部门名称" prop="name">
          <el-input v-model="deptForm.name" placeholder="请输入部门名称" />
        </el-form-item>
        <el-form-item label="部门编码" prop="code">
          <el-input v-model="deptForm.code" placeholder="如：DEPT001" :disabled="isEditMode" />
        </el-form-item>
        <el-form-item label="上级部门">
          <el-tree-select
            v-model="deptForm.parentId"
            :data="departmentTree"
            :props="TREE_PROPS"
            node-key="id"
            clearable
            placeholder="无（一级部门）"
            style="width: 100%"
            :disabled="isEditMode && deptForm.id === currentDeptId"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="deptForm.status" style="width: 100%">
            <el-option label="启用" value="active" />
            <el-option label="停用" value="inactive" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序号">
          <el-input-number v-model="deptForm.sortOrder" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input
            v-model="deptForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入部门描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="closeModal">取消</el-button>
        <el-button type="primary" :loading="loading" @click="saveDepartment">保存</el-button>
      </template>
    </el-dialog>

    <!-- 添加人员弹窗 - 从已有人员中选择 -->
    <el-dialog
      v-model="personnelModalVisible"
      title="添加人员到部门"
      width="700px"
      destroy-on-close
    >
      <div class="personnel-selector">
        <el-input
          v-model="personnelSearchKey"
          placeholder="搜索姓名或工号"
          clearable
          @input="searchPersonnel"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        
        <el-table
          :data="availablePersonnelList"
          v-loading="availablePersonnelLoading"
          size="small"
          max-height="400"
          @selection-change="handlePersonnelSelectionChange"
          class="personnel-table"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column prop="employeeNo" label="工号" width="100" />
          <el-table-column prop="name" label="姓名" width="100" />
          <el-table-column prop="gender" label="性别" width="80">
            <template #default="{ row }">
              {{ row.gender === 'male' ? '男' : row.gender === 'female' ? '女' : '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="position" label="职位" />
          <el-table-column prop="department" label="当前部门">
            <template #default="{ row }">
              <el-tag v-if="row.department" size="small" type="info">{{ row.department.name || '未分配' }}</el-tag>
              <span v-else class="text-gray">未分配</span>
            </template>
          </el-table-column>
        </el-table>
        
        <div class="selection-info">
          已选择 {{ selectedPersonnel.length }} 人
        </div>
      </div>
      
      <template #footer>
        <el-button @click="personnelModalVisible = false">取消</el-button>
        <el-button type="primary" :loading="personnelSaving" @click="savePersonnelToDept">
          添加到部门
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch, type Component } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

import {
  Connection, ArrowLeft, Plus, OfficeBuilding, User, FirstAidKit, SetUp,
  Folder, FolderOpened, Refresh, Edit, Delete, Management, Tools, CircleCheck,
  Collection, Female, TrendCharts, Brush, Warning, Money, Medal, CopyDocument,
  Scissor, DocumentChecked, TakeawayBox, Search
} from '@element-plus/icons-vue'

// Composables
import { useDepartmentData, useDepartmentForm } from './composables'

// Utils
import { TREE_PROPS } from './utils'
import { formatDate } from './utils/helpers'
import { PersonnelAPI } from '@/api/personnel'

// 图标映射（用于树节点）
const iconMap: Record<string, Component> = {
  hospital: FirstAidKit, diagnosis: FirstAidKit, tech: Tools, qc: CircleCheck,
  auxiliary: SetUp, management: Management, research: Collection, folder: FolderOpened,
  breast: Female, gi: TrendCharts, urinary: Delete, he: Brush, ihc: Warning,
  molecular: Money, cytology: Medal, assurance: Medal, section: CopyDocument,
  sampling: Scissor, receive: DocumentChecked, archive: TakeawayBox, building: OfficeBuilding
}

const router = useRouter()

// ===== 数据管理 =====
const {
  departmentTree,
  currentDeptId,
  currentDept,
  statistics,
  loading,
  treeLoading,
  loadDepartmentTree,
  handleNodeClick,
  handleDelete
} = useDepartmentData()

// ===== 部门表单 =====
const {
  deptModalVisible,
  isEditMode,
  deptFormRef,
  deptForm,
  deptRules,
  openAddModal,
  openEditModal,
  saveDepartment,
  closeModal
} = useDepartmentForm(
  () => departmentTree.value,
  loadDepartmentTree,
  () => currentDeptId.value,
  () => currentDept.value
)

// 删除部门
const deleteDepartment = async () => {
  if (!currentDeptId.value) {
    ElMessage.error('请先选择一个部门')
    return
  }
  const success = await handleDelete(currentDeptId.value)
  if (success) {
    currentDeptId.value = null
    currentDept.value = null
  }
}

// ===== 获取部门图标 =====
const getDeptIcon = (name: string, level: number): any => {
  const nameLower = name.toLowerCase()

  if (level === 0) return iconMap.hospital
  if (level === 1) {
    if (nameLower.includes('诊断')) return iconMap.diagnosis
    if (nameLower.includes('技术')) return iconMap.tech
    if (nameLower.includes('质控') || nameLower.includes('质量')) return iconMap.qc
    if (nameLower.includes('辅助')) return iconMap.auxiliary
    if (nameLower.includes('管理')) return iconMap.management
    if (nameLower.includes('科研')) return iconMap.research
    return iconMap.folder
  }

  if (nameLower.includes('乳腺')) return iconMap.breast
  if (nameLower.includes('胃肠') || nameLower.includes('消化')) return iconMap.gi
  if (nameLower.includes('泌尿')) return iconMap.urinary
  if (nameLower.includes('he') || nameLower.includes('染色')) return iconMap.he
  if (nameLower.includes('免疫')) return iconMap.ihc
  if (nameLower.includes('分子')) return iconMap.molecular
  if (nameLower.includes('细胞')) return iconMap.cytology
  if (nameLower.includes('检验')) return iconMap.cytology
  if (nameLower.includes('保证')) return iconMap.assurance
  if (nameLower.includes('切片')) return iconMap.section
  if (nameLower.includes('取材')) return iconMap.sampling
  if (nameLower.includes('接收') || nameLower.includes('登记')) return iconMap.receive
  if (nameLower.includes('档案') || nameLower.includes('资料')) return iconMap.archive
  return iconMap.building
}

// ===== 人员管理 =====
const deptPersonnelList = ref<any[]>([])
const personnelLoading = ref(false)
const personnelModalVisible = ref(false)
const personnelSaving = ref(false)

// 可选人员列表
const availablePersonnelList = ref<any[]>([])
const availablePersonnelLoading = ref(false)
const personnelSearchKey = ref('')
const selectedPersonnel = ref<any[]>([])

// 加载部门人员列表
const loadDeptPersonnel = async () => {
  if (!currentDeptId.value) return
  
  personnelLoading.value = true
  try {
    const res: any = await PersonnelAPI.getList({
      departmentId: currentDeptId.value,
      size: 999
    })
    if (res && res.code === 200) {
      deptPersonnelList.value = res.data.list || []
    }
  } catch (error) {
    console.error('加载部门人员失败:', error)
  } finally {
    personnelLoading.value = false
  }
}

// 加载可选人员列表（未分配部门或当前部门的人员）
const loadAvailablePersonnel = async () => {
  availablePersonnelLoading.value = true
  try {
    // 获取所有人员
    const res: any = await PersonnelAPI.getList({ size: 999 })
    if (res && res.code === 200) {
      // 过滤掉已在当前部门的人员
      const currentDeptPersonIds = deptPersonnelList.value.map(p => p.id)
      availablePersonnelList.value = (res.data.list || []).filter(
        (p: any) => !currentDeptPersonIds.includes(p.id)
      )
    }
  } catch (error) {
    console.error('加载可选人员失败:', error)
  } finally {
    availablePersonnelLoading.value = false
  }
}

// 搜索人员
const searchPersonnel = () => {
  if (!personnelSearchKey.value) {
    loadAvailablePersonnel()
    return
  }
  
  const keyword = personnelSearchKey.value.toLowerCase()
  availablePersonnelList.value = availablePersonnelList.value.filter(
    (p: any) => p.name.toLowerCase().includes(keyword) || 
                p.employeeNo.toLowerCase().includes(keyword)
  )
}

// 选择变化
const handlePersonnelSelectionChange = (selection: any[]) => {
  selectedPersonnel.value = selection
}

// 打开添加人员弹窗
const openAddPersonnelModal = () => {
  if (!currentDeptId.value) {
    ElMessage.error('请先选择一个部门')
    return
  }
  
  personnelSearchKey.value = ''
  selectedPersonnel.value = []
  loadAvailablePersonnel()
  personnelModalVisible.value = true
}

// 保存人员到部门
const savePersonnelToDept = async () => {
  if (selectedPersonnel.value.length === 0) {
    ElMessage.warning('请选择要添加的人员')
    return
  }
  
  personnelSaving.value = true
  try {
    let successCount = 0
    for (const person of selectedPersonnel.value) {
      const res: any = await PersonnelAPI.update(person.id, {
        departmentId: currentDeptId.value || undefined
      })
      if (res && res.code === 200) {
        successCount++
      }
    }
    
    ElMessage.success(`成功添加 ${successCount} 人到部门`)
    personnelModalVisible.value = false
    loadDeptPersonnel()
    // 刷新部门树以更新人员数量
    loadDepartmentTree()
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败：' + (error?.message || '未知错误'))
  } finally {
    personnelSaving.value = false
  }
}

// 监听部门选择变化，加载人员列表
watch(() => currentDeptId.value, (newVal) => {
  if (newVal) {
    loadDeptPersonnel()
  } else {
    deptPersonnelList.value = []
  }
})

// ===== 导航 =====
const goBack = () => {
  router.back()
}

// ===== 初始化 =====
onMounted(() => {
  loadDepartmentTree()
})
</script>

<style lang="scss" scoped>
// 明亮新医疗科技风格配色
$primary-color: var(--medical-blue);
$primary-dark: #005a8d;
$primary-light: var(--medical-blue-light);
$cc-bg: #f0f5f9;

.department-management {
  min-height: 100vh;
  background-color: $cc-bg;

  // 渐变头部 - 天蓝色渐变
  .page-header {
    background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 50%, var(--medical-blue-lighter) 100%);
    color: white;
    padding: 1.5rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border: none;
    box-shadow: 0 2px 8px rgba(0,0,0,0.15);
    
    .header-left {
      h3, p { color: white; }
    }
    
    .header-right {
      :deep(.el-button--primary) {
        background-color: white;
        border-color: white;
        color: var(--medical-blue);
        font-weight: 600;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        
        &:hover {
          background-color: #f8fafc;
          border-color: white;
          color: #005a8d;
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(0,0,0,0.2);
        }
      }
      
      :deep(.el-button--info.is-plain) {
        background-color: rgba(255,255,255,0.15);
        border-color: rgba(255,255,255,0.4);
        color: white;
        backdrop-filter: blur(8px);
        
        &:hover {
          background-color: rgba(255,255,255,0.9);
          border-color: white;
          color: var(--medical-blue);
        }
      }
    }

    .header-left {
      h3 {
        margin: 0;
        font-weight: 600;
        font-size: 1.5rem;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      p {
        margin: 0.25rem 0 0 0;
        opacity: 0.95;
        font-size: 0.9rem;
      }
    }

    .header-right {
      display: flex;
      gap: 12px;
    }
  }

  // CNAS条款提示条
  .cnas-notice {
    padding: 16px 24px;
    background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);
    
    :deep(.el-alert) {
      background: linear-gradient(135deg, rgba(var(--medical-blue-rgb), 0.08) 0%, rgba(var(--medical-blue-light-rgb), 0.08) 100%);
      border: 1px solid rgba(var(--medical-blue-rgb), 0.15);
      border-radius: 12px;
      
      .el-alert__title {
        font-weight: 600;
        color: var(--medical-blue);
      }
      
      .el-alert__description {
        color: #4a5568;
        line-height: 1.6;
      }
      
      .el-alert__icon {
        color: var(--medical-blue-light);
        font-size: 1.2rem;
      }
    }
  }

  // 统计卡片
  .statistics-cards {
    padding: 20px 24px;
    background: linear-gradient(180deg, #e8f4f8 0%, #f0f5f9 100%);

    .stat-card {
      background: white;
      border-radius: 16px;
      padding: 1.5rem;
      border: 1px solid rgba(var(--medical-blue-rgb), 0.08);
      box-shadow: 0 4px 12px rgba(var(--medical-blue-rgb), 0.06);
      display: flex;
      align-items: center;
      gap: 16px;
      transition: all 0.3s ease;
      position: relative;
      overflow: hidden;

      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 4px;
        background: linear-gradient(90deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
      }

      &:hover {
        border-color: rgba(var(--medical-blue-rgb), 0.15);
        box-shadow: 0 8px 24px rgba(var(--medical-blue-rgb), 0.12);
        transform: translateY(-4px);
      }

      .stat-icon {
        width: 56px;
        height: 56px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 28px;
      }

      .stat-info {
        .stat-value {
          font-size: 2.2rem;
          font-weight: 700;
          background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .stat-label {
          color: #64748b;
          font-size: 0.9rem;
          margin-top: 0.25rem;
          font-weight: 500;
        }
      }
    }
  }

  // 主内容区
  .main-content {
    padding: 24px;
    background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);

    :deep(.el-card) {
      border-radius: 16px;
      border: 1px solid rgba(var(--medical-blue-rgb), 0.08);
      box-shadow: 0 4px 16px rgba(var(--medical-blue-rgb), 0.05);
      background-color: white;

      .el-card__header {
        padding: 16px 20px;
        border-bottom: 1px solid rgba(var(--medical-blue-rgb), 0.1);
        background: linear-gradient(135deg, #f8fafc 0%, #f0f5f9 100%);
        border-radius: 16px 16px 0 0;
        font-weight: 600;
        color: var(--medical-blue);
      }
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 600;
      color: #303133;

      span {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .header-actions {
        display: flex;
        gap: 8px;
      }

      .refresh-btn {
        background: linear-gradient(135deg, rgba(var(--medical-blue-rgb), 0.1) 0%, rgba(var(--medical-blue-light-rgb), 0.1) 100%);
        border-color: rgba(var(--medical-blue-light-rgb), 0.5);
        color: var(--medical-blue);
        
        &:hover {
          background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
          border-color: transparent;
          color: white;
          transform: rotate(180deg);
          transition: all 0.3s ease;
        }
        
        .el-icon {
          font-weight: bold;
        }
      }
    }

    // 树形卡片
    .tree-card {
      .tree-container {
        max-height: 600px;
        overflow-y: auto;
        padding: 8px 0;

        .tree-node {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          border-radius: 8px;
          transition: all 0.2s;

          &:hover {
            background: linear-gradient(90deg, rgba(var(--medical-blue-light-rgb), 0.1) 0%, rgba(var(--medical-blue-rgb), 0.05) 100%);
          }

          &.is-active {
            color: var(--medical-blue);
            font-weight: 600;
            background: linear-gradient(90deg, rgba(var(--medical-blue-light-rgb), 0.15) 0%, rgba(var(--medical-blue-rgb), 0.08) 100%);
          }

          .node-icon { color: #909399; }

          .node-label {
            flex: 1;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          .node-count {
            font-size: 12px;
            padding: 0 6px;
            height: 18px;
            line-height: 16px;
          }
        }
      }
    }

    // 按钮颜色覆盖 - 使用医疗科技蓝
    :deep(.el-button--primary) {
      background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
      border: none;
      box-shadow: 0 2px 8px rgba(var(--medical-blue-rgb), 0.3);
      
      &:hover {
        background: linear-gradient(135deg, #005a8d 0%, var(--medical-blue) 100%);
        box-shadow: 0 4px 12px rgba(var(--medical-blue-rgb), 0.4);
        transform: translateY(-1px);
      }
    }
    
    :deep(.el-button--primary.is-plain) {
      background: rgba(var(--medical-blue-light-rgb), 0.1);
      border: 1px solid var(--medical-blue-light);
      color: var(--medical-blue);
      
      &:hover {
        background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
        border-color: transparent;
        color: white;
      }
    }
    
    // 详情卡片
    .detail-card {
      min-height: 600px;

      &.empty-card {
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .empty-state {
        text-align: center;
        padding: 80px 20px;

        p {
          margin-top: 16px;
          color: #64748b;
          font-size: 14px;
        }
      }

      .detail-content {
        padding: 8px;

        .info-grid {
          .el-col { margin-bottom: 16px; }
        }

        .info-cell {
          background: linear-gradient(135deg, rgba(var(--medical-blue-rgb), 0.05) 0%, rgba(var(--medical-blue-light-rgb), 0.05) 100%);
          border-radius: 12px;
          padding: 16px;
          height: 100%;
          border: 1px solid rgba(var(--medical-blue-rgb), 0.08);

          &.full-width {
            .description {
              min-height: 40px;
              line-height: 1.6;
            }
          }

          label {
            display: block;
            font-size: 12px;
            font-weight: 600;
            color: var(--medical-blue);
            text-transform: uppercase;
            margin-bottom: 8px;
          }

          .value {
            font-size: 15px;
            font-weight: 600;
            color: #1e293b;
          }
        }

        // 人员部分
        .personnel-section {
          margin-top: 24px;
          
          .section-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 16px;

            h4 {
              margin: 0;
              font-size: 16px;
              font-weight: 600;
              color: #303133;
              display: flex;
              align-items: center;
              gap: 8px;
            }
          }

          .el-table {
            border-radius: 8px;
            overflow: hidden;
          }
        }
      }
    }
  }
}

// 响应式调整
@media (max-width: 1200px) {
  .department-management {
    .main-content {
      .el-col {
        width: 100%;
        margin-bottom: 20px;
      }
    }
  }
}

@media (max-width: 768px) {
  .department-management {
    .page-header {
      flex-direction: column;
      gap: 16px;
      text-align: center;

      .header-right {
        flex-wrap: wrap;
        justify-content: center;
      }
    }

    .statistics-cards {
      .el-col {
        width: 50%;
        margin-bottom: 16px;
      }
    }
  }
}

// 人员选择器样式
.personnel-selector {
  .el-input {
    margin-bottom: 16px;
  }
  
  .personnel-table {
    border: 1px solid #e4e7ed;
    border-radius: 8px;
    
    :deep(.el-table__header) {
      th {
        background-color: #f5f7fa;
        font-weight: 600;
        color: #606266;
      }
    }
    
    :deep(.el-table__row) {
      cursor: pointer;
    }
  }
  
  .selection-info {
    margin-top: 12px;
    padding: 8px 12px;
    background: linear-gradient(135deg, rgba(var(--medical-blue-rgb), 0.08) 0%, rgba(var(--medical-blue-light-rgb), 0.08) 100%);
    border-radius: 6px;
    font-size: 14px;
    color: var(--medical-blue);
    font-weight: 500;
  }
  
  .text-gray {
    color: #909399;
    font-size: 13px;
  }
}
</style>
