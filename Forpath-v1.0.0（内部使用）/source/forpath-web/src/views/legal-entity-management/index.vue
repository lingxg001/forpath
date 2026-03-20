<template>
  <div class="legal-entity-page">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3>
          <el-icon class="header-icon"><OfficeBuilding /></el-icon>
          法律实体管理
        </h3>
        <p>CNAS-CL02:2023 Clause 5.1 - 法律实体与组织结构</p>
      </div>
      <div class="header-right">
        <el-button @click="goBack" plain class="back-btn">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" @click="showLegalEntityModal()" class="add-btn">
          <el-icon><Plus /></el-icon> 新增法律实体
        </el-button>
      </div>
    </div>

    <!-- 内容区域 -->
    <div class="content-wrapper">
      <!-- CNAS条款提示条 -->
      <el-alert
        title="CNAS-CL02:2023 条款5.1 要求"
        description="实验室或其所属的组织应是法律上可识别、可负责的实体，具有明确的法律地位和责任。实验室应明确其组织结构、管理架构和隶属关系。"
        type="info"
        show-icon
        :closable="false"
        class="cnas-alert"
      />

      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stat-cards">
        <el-col :span="6">
          <div class="stat-card border-primary" @click="handleStatClick('total')">
            <div class="stat-value">{{ statTotal }}</div>
            <div class="stat-label">法律实体总数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success" @click="handleStatClick('active')">
            <div class="stat-value">{{ statActive }}</div>
            <div class="stat-label">正常运营</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning" @click="handleStatClick('expiring')">
            <div class="stat-value">{{ statExpiring }}</div>
            <div class="stat-label">即将过期许可</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-info" @click="handleStatClick('medical')">
            <div class="stat-value">{{ statMedical }}</div>
            <div class="stat-label">医疗机构许可</div>
          </div>
        </el-col>
      </el-row>

      <!-- 筛选栏 -->
      <el-card class="filter-card" shadow="never">
        <el-row :gutter="16" align="middle">
          <el-col :span="6">
            <el-input
              v-model="searchForm.keyword"
              placeholder="搜索名称/统一代码/法人..."
              clearable
              :prefix-icon="Search"
            />
          </el-col>
          <el-col :span="4">
            <el-select v-model="searchForm.entityType" placeholder="实体类型" clearable>
              <el-option label="医疗机构" value="MEDICAL_INSTITUTION" />
              <el-option label="第三方实验室" value="THIRD_PARTY_LAB" />
              <el-option label="独立法人" value="INDEPENDENT_LEGAL" />
              <el-option label="分支机构" value="BRANCH" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-select v-model="searchForm.status" placeholder="状态" clearable>
              <el-option label="正常" value="ACTIVE" />
              <el-option label="停用" value="INACTIVE" />
            </el-select>
          </el-col>
          <el-col :span="10">
            <el-button type="primary" @click="loadLegalEntities()">
              <el-icon><Search /></el-icon> 查询
            </el-button>
            <el-button @click="resetFilters">
              <el-icon><RefreshRight /></el-icon> 重置
            </el-button>
          </el-col>
        </el-row>
      </el-card>

      <!-- 数据表格 -->
      <el-card class="table-card" shadow="never">
        <template #header>
          <div class="table-header">
            <span>
              <el-icon><List /></el-icon>
              法律实体列表
            </span>
            <span class="pagination-info">共 {{ totalElements }} 条记录</span>
          </div>
        </template>

        <div class="table-responsive-wrapper">
          <el-table
            :data="legalEntityList"
            v-loading="loading"
            stripe
            class="legal-entity-table"
          >
            <el-table-column prop="entityName" label="实体名称" show-overflow-tooltip>
              <template #default="{ row }">
                <strong>{{ row.entityName }}</strong>
              </template>
            </el-table-column>
            <el-table-column prop="unifiedCode" label="统一社会信用代码">
              <template #default="{ row }">
                <code>{{ row.unifiedCode }}</code>
              </template>
            </el-table-column>
            <el-table-column prop="entityType" label="类型" align="center">
              <template #default="{ row }">
                <span class="badge-light">{{ getEntityTypeText(row.entityType) }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="legalRepresentative" label="法定代表人" align="center" />
            <el-table-column prop="medicalLicenseNo" label="医疗机构许可证" align="center">
              <template #default="{ row }">
                {{ row.medicalLicenseNo || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="licenseExpiryDate" label="许可有效期" align="center">
              <template #default="{ row }">
                <span v-if="row.licenseExpiryDate" :class="getExpiryClass(row.licenseExpiryDate)">
                  <el-icon v-if="isExpiringSoon(row.licenseExpiryDate)"><WarningFilled /></el-icon>
                  {{ row.licenseExpiryDate }}
                </span>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" align="center">
              <template #default="{ row }">
                <span :class="['badge-status', row.status === 'ACTIVE' ? 'bg-success' : 'bg-secondary']">
                  {{ row.status === 'ACTIVE' ? '正常' : '停用' }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="操作" fixed="right" align="center">
              <template #default="{ row }">
                <el-button size="small" class="btn-outline-primary" @click="viewEntity(row)">
                  <el-icon><View /></el-icon>
                </el-button>
                <el-button size="small" class="btn-outline-secondary" @click="editEntity(row)">
                  <el-icon><Edit /></el-icon>
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 分页 -->
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :total="totalElements"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-card>
    </div>

    <!-- 新增/编辑法律实体弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
      :close-on-click-modal="false"
      class="legal-entity-dialog"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
        class="legal-entity-form"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="实体名称" prop="entityName">
              <el-input v-model="formData.entityName" placeholder="请输入实体名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="实体类型" prop="entityType">
              <el-select v-model="formData.entityType" placeholder="请选择实体类型" style="width: 100%">
                <el-option label="医疗机构" value="MEDICAL_INSTITUTION" />
                <el-option label="第三方实验室" value="THIRD_PARTY_LAB" />
                <el-option label="独立法人" value="INDEPENDENT_LEGAL" />
                <el-option label="分支机构" value="BRANCH" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="统一社会信用代码" prop="unifiedCode">
              <el-input v-model="formData.unifiedCode" placeholder="请输入统一社会信用代码" maxlength="18" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="法定代表人" prop="legalRepresentative">
              <el-input v-model="formData.legalRepresentative" placeholder="请输入法定代表人" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="注册地址" prop="registeredAddress">
          <el-input v-model="formData.registeredAddress" placeholder="请输入注册地址" />
        </el-form-item>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="经营地址">
              <el-input v-model="formData.businessAddress" placeholder="请输入经营地址" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话">
              <el-input v-model="formData.contactPhone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="电子邮箱">
              <el-input v-model="formData.email" placeholder="请输入电子邮箱" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="诊疗科目">
              <el-input v-model="formData.medicalSubjects" placeholder="多个科目用逗号分隔" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="医疗机构许可证号">
              <el-input v-model="formData.medicalLicenseNo" placeholder="请输入医疗机构许可证号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="许可证有效期">
              <el-date-picker
                v-model="formData.licenseExpiryDate"
                type="date"
                placeholder="请选择许可证有效期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="实验室隶属关系">
              <el-select v-model="formData.labAffiliation" placeholder="请选择隶属关系" style="width: 100%" clearable>
                <el-option label="独立" value="INDEPENDENT" />
                <el-option label="医院科室" value="HOSPITAL_DEPARTMENT" />
                <el-option label="第三方" value="THIRD_PARTY" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="实验室独立性">
              <el-select v-model="formData.labIndependence" placeholder="请选择独立性" style="width: 100%" clearable>
                <el-option label="完全独立" value="FULLY_INDEPENDENT" />
                <el-option label="部分独立" value="PARTIALLY_INDEPENDENT" />
                <el-option label="非独立" value="NON_INDEPENDENT" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="备注">
          <el-input
            v-model="formData.remarks"
            type="textarea"
            :rows="2"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveLegalEntity" :loading="saving">
          <el-icon><Check /></el-icon> 保存
        </el-button>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      title="法律实体详情"
      width="800px"
      class="detail-dialog"
    >
      <el-descriptions :column="2" border v-if="currentEntity">
        <el-descriptions-item label="实体名称" :span="2">
          <strong>{{ currentEntity.entityName }}</strong>
        </el-descriptions-item>
        <el-descriptions-item label="实体类型">
          {{ getEntityTypeText(currentEntity.entityType) }}
        </el-descriptions-item>
        <el-descriptions-item label="统一社会信用代码">
          {{ currentEntity.unifiedCode }}
        </el-descriptions-item>
        <el-descriptions-item label="法定代表人">
          {{ currentEntity.legalRepresentative }}
        </el-descriptions-item>
        <el-descriptions-item label="联系电话">
          {{ currentEntity.contactPhone || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="电子邮箱">
          {{ currentEntity.email || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="注册地址" :span="2">
          {{ currentEntity.registeredAddress }}
        </el-descriptions-item>
        <el-descriptions-item label="经营地址" :span="2">
          {{ currentEntity.businessAddress || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="诊疗科目" :span="2">
          {{ currentEntity.medicalSubjects || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="医疗机构许可证号">
          {{ currentEntity.medicalLicenseNo || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="许可证有效期">
          <span :class="getExpiryClass(currentEntity.licenseExpiryDate)">
            {{ currentEntity.licenseExpiryDate || '-' }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="实验室隶属关系">
          {{ getLabAffiliationText(currentEntity.labAffiliation) }}
        </el-descriptions-item>
        <el-descriptions-item label="实验室独立性">
          {{ getLabIndependenceText(currentEntity.labIndependence) }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="currentEntity.status === 'ACTIVE' ? 'success' : 'info'">
            {{ currentEntity.status === 'ACTIVE' ? '正常' : '停用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">
          {{ currentEntity.createTime || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">
          {{ currentEntity.remarks || '-' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { OfficeBuilding, ArrowLeft, Plus, List, Search, RefreshRight, View, Edit } from '@element-plus/icons-vue'
const router = useRouter()

// ========== 类型定义 ==========
interface LegalEntity {
  id?: number
  entityName: string
  entityType: string
  unifiedCode: string
  legalRepresentative: string
  registeredAddress: string
  businessAddress?: string
  contactPhone?: string
  email?: string
  medicalSubjects?: string
  medicalLicenseNo?: string
  licenseExpiryDate?: string
  labAffiliation?: string
  labIndependence?: string
  remarks?: string
  status?: string
  createTime?: string

}
// ========== 响应式数据 ==========
const loading = ref(false)
const saving = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const dialogTitle = ref('新增法律实体')
const currentPage = ref(1)
const pageSize = ref(20)
const totalElements = ref(0)
const legalEntityList = ref<LegalEntity[]>([])
const currentEntity = ref<LegalEntity | null>(null)
const formRef = ref<FormInstance>()

// 统计卡片数据
const statTotal = ref(0)
const statActive = ref(0)
const statExpiring = ref(0)
const statMedical = ref(0)

// 搜索表单
const searchForm = reactive({
  keyword: '',
  entityType: '',
  status: ''
})

// 表单数据
const formData = reactive<LegalEntity>({
  entityName: '',
  entityType: '',
  unifiedCode: '',
  legalRepresentative: '',
  registeredAddress: '',
  businessAddress: '',
  contactPhone: '',
  email: '',
  medicalSubjects: '',
  medicalLicenseNo: '',
  licenseExpiryDate: '',
  labAffiliation: '',
  labIndependence: '',
  remarks: ''
})

// 表单验证规则
const formRules: FormRules = {
  entityName: [
    { required: true, message: '请输入实体名称', trigger: 'blur' },
    { min: 2, max: 100, message: '长度在 2 到 100 个字符', trigger: 'blur' }
  ],
  entityType: [
    { required: true, message: '请选择实体类型', trigger: 'change' }
  ],
  unifiedCode: [
    { required: true, message: '请输入统一社会信用代码', trigger: 'blur' },
    { pattern: /^[A-Z0-9]{18}$/, message: '统一社会信用代码为18位字母数字组合', trigger: 'blur' }
  ],
  legalRepresentative: [
    { required: true, message: '请输入法定代表人', trigger: 'blur' }
  ],
  registeredAddress: [
    { required: true, message: '请输入注册地址', trigger: 'blur' }
  ]
}

// Mock数据存储
const USE_MOCK = true
let mockLegalEntities: LegalEntity[] = []

// ========== 计算属性 ==========
const isEdit = computed(() => !!formData.id)

// ========== 方法 ==========

// 初始化Mock数据
const initMockData = () => {
  const saved = localStorage.getItem('mockLegalEntities')
  if (saved) {
    mockLegalEntities = JSON.parse(saved)
  } else {
    mockLegalEntities = [
      {
        id: 1,
        entityName: 'XX市人民医院',
        entityType: 'MEDICAL_INSTITUTION',
        unifiedCode: '91110108MA0012345X',
        legalRepresentative: '张三',
        medicalLicenseNo: 'PDY00123X',
        licenseExpiryDate: '2026-12-31',
        status: 'ACTIVE',
        registeredAddress: 'XX市XX区XX路123号',
        contactPhone: '010-12345678',
        createTime: '2024-01-15'
      },
      {
        id: 2,
        entityName: 'XX市中医院',
        entityType: 'MEDICAL_INSTITUTION',
        unifiedCode: '91110108MA0056789Y',
        legalRepresentative: '李四',
        medicalLicenseNo: 'PDY00456Y',
        licenseExpiryDate: '2025-06-30',
        status: 'ACTIVE',
        registeredAddress: 'XX市XX区YY路456号',
        contactPhone: '010-87654321',
        createTime: '2024-02-20'
      },
      {
        id: 3,
        entityName: 'XX检验中心',
        entityType: 'THIRD_PARTY_LAB',
        unifiedCode: '91110108MA0098765Z',
        legalRepresentative: '王五',
        medicalLicenseNo: 'PDY00789Z',
        licenseExpiryDate: '2025-03-15',
        status: 'ACTIVE',
        registeredAddress: 'XX市XX区ZZ路789号',
        contactPhone: '010-11112222',
        createTime: '2023-08-10'
      }
    ]
    localStorage.setItem('mockLegalEntities', JSON.stringify(mockLegalEntities))
  }
}

// 加载统计
const loadStatistics = async () => {
  if (USE_MOCK) {
    const totalCount = mockLegalEntities.length
    const activeCount = mockLegalEntities.filter(e => e.status === 'ACTIVE').length
    const expiringCount = mockLegalEntities.filter(e => {
      if (!e.licenseExpiryDate) return false
      const expiryDate = new Date(e.licenseExpiryDate)
      const warningDate = new Date()
      warningDate.setDate(warningDate.getDate() + 90)
      return expiryDate < warningDate
    }).length
    const medicalCount = mockLegalEntities.filter(e => e.medicalLicenseNo).length

    statTotal.value = totalCount
    statActive.value = activeCount
    statExpiring.value = expiringCount
    statMedical.value = medicalCount
    return
  }

  try {
    const response = await fetch('http://localhost:8082/api/organization/statistics', {
      credentials: 'include'
    })
    const data = await response.json()
    if (data.code === 0) {
      statTotal.value = data.data.legalEntityTotal || 0
      statActive.value = data.data.legalEntityActive || 0
      // 其他统计字段根据实际情况设置
    }
  } catch (error) {
    console.error('加载统计失败:', error)
  }
}

// 加载法律实体列表
const loadLegalEntities = async () => {
  loading.value = true
  try {
    if (USE_MOCK) {
      let filtered = [...mockLegalEntities]

      // 关键词搜索
      if (searchForm.keyword) {
        const keyword = searchForm.keyword.toLowerCase()
        filtered = filtered.filter(e =>
          (e.entityName && e.entityName.toLowerCase().includes(keyword)) ||
          (e.unifiedCode && e.unifiedCode.toLowerCase().includes(keyword)) ||
          (e.legalRepresentative && e.legalRepresentative.toLowerCase().includes(keyword))
        )
      }

      // 实体类型筛选
      if (searchForm.entityType) {
        filtered = filtered.filter(e => e.entityType === searchForm.entityType)
      }

      // 状态筛选
      if (searchForm.status) {
        filtered = filtered.filter(e => e.status === searchForm.status)
      }

      totalElements.value = filtered.length

      // 分页
      const start = (currentPage.value - 1) * pageSize.value
      const end = start + pageSize.value
      legalEntityList.value = filtered.slice(start, end)

      loading.value = false
      return
    }

    // 真实API调用
    const params = new URLSearchParams()
    params.append('page', String(currentPage.value - 1))
    params.append('size', String(pageSize.value))
    if (searchForm.keyword) params.append('keyword', searchForm.keyword)
    if (searchForm.entityType) params.append('entityType', searchForm.entityType)
    if (searchForm.status) params.append('status', searchForm.status)

    const response = await fetch(`http://localhost:8082/api/organization/legal-entities?${params}`, {
      credentials: 'include'
    })
    const data = await response.json()

    if (data.code === 0) {
      legalEntityList.value = data.data.content || []
      totalElements.value = data.data.totalElements || 0
    } else {
      ElMessage.error(data.message || '加载数据失败')
    }
  } catch (error) {
    ElMessage.error('加载数据失败: ' + (error as Error).message)
  } finally {
    loading.value = false
  }
}

// 重置筛选
const resetFilters = () => {
  searchForm.keyword = ''
  searchForm.entityType = ''
  searchForm.status = ''
  currentPage.value = 1
  loadLegalEntities()
}

// 显示新增/编辑弹窗
const showLegalEntityModal = (entity?: LegalEntity) => {
  dialogVisible.value = true
  if (entity) {
    dialogTitle.value = '编辑法律实体'
    Object.assign(formData, entity)
  } else {
    dialogTitle.value = '新增法律实体'
    resetForm()
  }
}

// 重置表单
const resetForm = () => {
  Object.assign(formData, {
    id: undefined,
    entityName: '',
    entityType: '',
    unifiedCode: '',
    legalRepresentative: '',
    registeredAddress: '',
    businessAddress: '',
    contactPhone: '',
    email: '',
    medicalSubjects: '',
    medicalLicenseNo: '',
    licenseExpiryDate: '',
    labAffiliation: '',
    labIndependence: '',
    remarks: ''
  })
  formRef.value?.resetFields()
}

// 保存法律实体
const saveLegalEntity = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const entity: LegalEntity = {
      ...formData,
      status: 'ACTIVE'
    }

    if (USE_MOCK) {
      if (isEdit.value) {
        // 更新
        const index = mockLegalEntities.findIndex(e => e.id === formData.id)
        if (index !== -1) {
          mockLegalEntities[index] = { ...mockLegalEntities[index], ...entity }
        }
        ElMessage.success('更新成功')
      } else {
        // 新增
        const newId = Date.now()
        entity.id = newId
        entity.createTime = new Date().toISOString().split('T')[0]
        mockLegalEntities.push(entity)
        ElMessage.success('创建成功')
      }
      localStorage.setItem('mockLegalEntities', JSON.stringify(mockLegalEntities))
      dialogVisible.value = false
      loadLegalEntities()
      loadStatistics()
      return
    }

    // 真实API调用
    const url = isEdit.value
      ? `http://localhost:8082/api/organization/legal-entities/${formData.id}`
      : 'http://localhost:8082/api/organization/legal-entities'

    const response = await fetch(url, {
      method: isEdit.value ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(entity)
    })

    const data = await response.json()
    if (data.code === 0) {
      ElMessage.success(isEdit.value ? '更新成功' : '创建成功')
      dialogVisible.value = false
      loadLegalEntities()
      loadStatistics()
    } else {
      ElMessage.error(data.message || '保存失败')
    }
  } catch (error) {
    ElMessage.error('保存失败: ' + (error as Error).message)
  } finally {
    saving.value = false
  }
}

// 查看实体详情
const viewEntity = (row: LegalEntity) => {
  currentEntity.value = row
  detailVisible.value = true
}

// 编辑实体
const editEntity = (row: LegalEntity) => {
  showLegalEntityModal(row)
}

// 统计卡片点击
const handleStatClick = (type: string) => {
  switch (type) {
    case 'active':
      searchForm.status = 'ACTIVE'
      break
    case 'expiring':
      // 即将过期的筛选逻辑
      searchForm.status = ''
      break
    case 'medical':
      searchForm.entityType = 'MEDICAL_INSTITUTION'
      break
    default:
      searchForm.status = ''
      searchForm.entityType = ''
  }
  currentPage.value = 1
  loadLegalEntities()
}

// 分页处理
const handleSizeChange = (val: number) => {
  pageSize.value = val
  loadLegalEntities()
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
  loadLegalEntities()
}

// 返回
const goBack = () => {
  router.back()
}

// 获取实体类型文本
const getEntityTypeText = (type?: string) => {
  const typeMap: Record<string, string> = {
    'MEDICAL_INSTITUTION': '医疗机构',
    'THIRD_PARTY_LAB': '第三方实验室',
    'INDEPENDENT_LEGAL': '独立法人',
    'BRANCH': '分支机构'
  }
  return typeMap[type || ''] || type || '-'
}

// 获取实验室隶属关系文本
const getLabAffiliationText = (affiliation?: string) => {
  const map: Record<string, string> = {
    'INDEPENDENT': '独立',
    'HOSPITAL_DEPARTMENT': '医院科室',
    'THIRD_PARTY': '第三方'
  }
  return map[affiliation || ''] || '-'
}

// 获取实验室独立性文本
const getLabIndependenceText = (independence?: string) => {
  const map: Record<string, string> = {
    'FULLY_INDEPENDENT': '完全独立',
    'PARTIALLY_INDEPENDENT': '部分独立',
    'NON_INDEPENDENT': '非独立'
  }
  return map[independence || ''] || '-'
}

// 判断是否即将过期
const isExpiringSoon = (expiryDate?: string) => {
  if (!expiryDate) return false
  const expiry = new Date(expiryDate)
  const warningDate = new Date()
  warningDate.setDate(warningDate.getDate() + 90)
  return expiry < warningDate
}

// 获取有效期样式类
const getExpiryClass = (expiryDate?: string) => {
  if (!expiryDate) return ''
  const expiry = new Date(expiryDate)
  const now = new Date()
  const warningDate = new Date()
  warningDate.setDate(warningDate.getDate() + 90)

  if (expiry < now) return 'expiry-warning'
  if (expiry < warningDate) return 'expiry-soon'
  return 'expiry-ok'
}

// ========== 生命周期 ==========
onMounted(() => {
  initMockData()
  loadLegalEntities()
  loadStatistics()
})
</script>

<style scoped lang="scss">
// 明亮医疗科技风格配色
$primary: #0077b6;
$primary-dark: #005a8d;
$primary-light: #00b4d8;
$secondary: #48cae4;
$bg-color: #f0f5f9;

.legal-entity-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);
}

// Element Plus 主题色覆盖
:deep(.el-button--primary) {
  background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
  border: none;
  box-shadow: 0 2px 8px rgba(0, 119, 182, 0.3);

  &:hover,
  &:focus {
    background: linear-gradient(135deg, #005a8d 0%, #0077b6 100%);
    box-shadow: 0 4px 12px rgba(0, 119, 182, 0.4);
    transform: translateY(-1px);
  }

  &:active {
    background: linear-gradient(135deg, #004c75 0%, #005a8d 100%);
    transform: translateY(0);
  }
}

:deep(.el-button--primary.is-plain) {
  background: rgba(0, 180, 216, 0.1);
  border: 1px solid #00b4d8;
  color: #0077b6;

  &:hover,
  &:focus {
    background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
    border-color: transparent;
    color: white;
  }
}

:deep(.el-pagination.is-background .el-pager li.is-active) {
  background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
}

:deep(.el-tabs__item.is-active) {
  color: #0077b6;
  font-weight: 600;
}

:deep(.el-tabs__active-bar) {
  background: linear-gradient(90deg, #0077b6 0%, #00b4d8 100%);
}

// 渐变头部
.page-header {
  background: linear-gradient(135deg, #0077b6 0%, #00b4d8 50%, #48cae4 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 4px 20px rgba(0, 119, 182, 0.3);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: -50%;
    right: -10%;
    width: 400px;
    height: 400px;
    background: radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%);
    border-radius: 50%;
    pointer-events: none;
  }

  .header-left {
    position: relative;
    z-index: 1;

    h3 {
      margin: 0;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 1.6rem;
      text-shadow: 0 2px 4px rgba(0,0,0,0.1);

      .header-icon {
        font-size: 1.6rem;
        filter: drop-shadow(0 2px 2px rgba(0,0,0,0.1));
      }
    }

    p {
      margin: 0.5rem 0 0 0;
      opacity: 0.95;
      font-size: 0.95rem;
      font-weight: 400;
      letter-spacing: 0.3px;
    }
  }

  .header-right {
    display: flex;
    gap: 12px;
    position: relative;
    z-index: 1;

    .back-btn {
      background: rgba(255, 255, 255, 0.15);
      border: 1px solid rgba(255, 255, 255, 0.4);
      color: white;
      backdrop-filter: blur(8px);

      &:hover {
        background: rgba(255, 255, 255, 0.9);
        color: #0077b6;
        border-color: white;
      }
    }

    .add-btn {
      background: white;
      border: none;
      color: #0077b6;
      font-weight: 600;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);

      &:hover {
        background: #f8fafc;
        transform: translateY(-2px);
        box-shadow: 0 6px 16px rgba(0,0,0,0.2);
      }
    }
  }
}

// 内容区域
.content-wrapper {
  padding: 1.5rem;
  max-width: 1600px;
  margin: 0 auto;
}

// CNAS条款提示条
.cnas-alert {
  margin-bottom: 1.5rem;
  border-radius: 12px;
  overflow: hidden;

  :deep(.el-alert) {
    background: linear-gradient(135deg, rgba(0, 119, 182, 0.08) 0%, rgba(0, 180, 216, 0.08) 100%);
    border: 1px solid rgba(0, 119, 182, 0.15);
  }

  :deep(.el-alert__title) {
    font-weight: 600;
    color: #0077b6;
  }

  :deep(.el-alert__description) {
    margin-top: 8px;
    line-height: 1.6;
    color: #4a5568;
  }

  :deep(.el-alert__icon) {
    color: #00b4d8;
    font-size: 1.2rem;
  }
}

// 统计卡片
.stat-cards {
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  border: 1px solid rgba(0, 119, 182, 0.08);
  box-shadow: 
    0 4px 12px rgba(0, 119, 182, 0.06),
    0 1px 3px rgba(0, 0, 0, 0.04);
  cursor: pointer;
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
    background: linear-gradient(90deg, #0077b6 0%, #00b4d8 100%);
  }

  &:hover {
    transform: translateY(-4px);
    box-shadow: 
      0 8px 24px rgba(0, 119, 182, 0.12),
      0 2px 8px rgba(0, 0, 0, 0.06);
    border-color: rgba(0, 119, 182, 0.15);
  }

  &.border-primary::before {
    background: linear-gradient(90deg, #0077b6 0%, #00b4d8 100%);
  }

  &.border-success::before {
    background: linear-gradient(90deg, #00b894 0%, #00d4aa 100%);
  }

  &.border-warning::before {
    background: linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%);
  }

  &.border-info::before {
    background: linear-gradient(90deg, #48cae4 0%, #90e0ef 100%);
  }
}

.stat-value {
  font-size: 2.2rem;
  font-weight: 700;
  background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.stat-label {
  color: #64748b;
  font-size: 0.9rem;
  margin-top: 0.5rem;
  font-weight: 500;
}

// 筛选卡片
.filter-card {
  margin-bottom: 1rem;
  background: white;
  border-radius: 16px;
  border: 1px solid rgba(0, 119, 182, 0.08);
  box-shadow: 0 4px 12px rgba(0, 119, 182, 0.04);

  :deep(.el-card__body) {
    padding: 1.25rem;
  }
}

// 表格卡片
.table-card {
  background: white;
  border-radius: 16px;
  border: 1px solid rgba(0, 119, 182, 0.08);
  box-shadow: 0 4px 16px rgba(0, 119, 182, 0.05);

  :deep(.el-card__header) {
    padding: 1rem 1.5rem;
    background: linear-gradient(135deg, #f8fafc 0%, #f0f5f9 100%);
    border-bottom: 1px solid rgba(0, 119, 182, 0.1);
    border-radius: 16px 16px 0 0;
  }

  .table-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 600;
    color: #0077b6;

    .el-icon {
      margin-right: 8px;
      color: #00b4d8;
    }

    .pagination-info {
      font-weight: normal;
      color: #64748b;
      font-size: 0.875rem;
    }
  }
}

// 表格响应式容器 - Bootstrap 风格
.table-responsive-wrapper {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  
  :deep(.el-table) {
    min-width: 1100px;
  }
  
  :deep(.el-table .cell) {
    white-space: nowrap;
  }
}

// 表格样式 - 完全复制 Tomcat Bootstrap 风格
.legal-entity-table {
  :deep(thead th) {
    background: #f8f9fa;
    font-weight: 600;
    color: #495057;
    border-bottom: 2px solid #dee2e6;
    padding: 0.75rem 1rem;
    font-size: 0.875rem;
  }

  :deep(tbody td) {
    padding: 0.75rem 1rem;
    font-size: 0.875rem;
    vertical-align: middle;
    border-bottom: 1px solid #e9ecef;
  }

  :deep(.el-table__row:hover) {
    background: #f8f9fa;
  }

  :deep(.el-table__row.striped) {
    background: #f8f9fa;
  }

  code {
    background: #f4f4f5;
    padding: 2px 6px;
    border-radius: 4px;
    font-family: 'Courier New', monospace;
    font-size: 0.85em;
    color: #0077b6;
  }

  // 类型 badge - Bootstrap bg-light 风格
  .badge-light {
    display: inline-block;
    padding: 0.25rem 0.5rem;
    font-size: 0.75rem;
    font-weight: 500;
    color: #212529;
    background: #f8f9fa;
    border-radius: 4px;
    border: 1px solid #dee2e6;
  }

  // 有效期样式 - Tomcat 原始风格
  .expiry-warning {
    color: #dc3545;
    font-weight: 600;
    
    .el-icon {
      margin-right: 4px;
    }
  }

  .expiry-soon {
    color: #ffc107;
    font-weight: 600;
    
    .el-icon {
      margin-right: 4px;
    }
  }

  .expiry-ok {
    color: #28a745;
  }

  // 状态 badge - Bootstrap 风格
  .badge-status {
    display: inline-block;
    padding: 0.25rem 0.5rem;
    font-size: 0.75rem;
    font-weight: 500;
    border-radius: 4px;
    
    &.bg-success {
      color: white;
      background: #28a745;
    }
    
    &.bg-secondary {
      color: white;
      background: #6c757d;
    }
  }

  // 操作按钮 - Bootstrap outline 风格
  .btn-outline-primary {
    color: #0077b6;
    background: transparent;
    border: 1px solid #0077b6;
    
    &:hover {
      color: white;
      background: #0077b6;
    }
  }

  .btn-outline-secondary {
    color: #6c757d;
    background: transparent;
    border: 1px solid #6c757d;
    margin-left: 4px;
    
    &:hover {
      color: white;
      background: #6c757d;
    }
  }
}

// 分页
.pagination-wrapper {
  padding-top: 1rem;
  display: flex;
  justify-content: flex-end;
}

// 弹窗样式
.legal-entity-dialog {
  :deep(.el-dialog) {
    border-radius: 20px;
    overflow: hidden;
  }

  :deep(.el-dialog__header) {
    background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
    margin-right: 0;
    padding: 1.25rem 1.5rem;

    .el-dialog__title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 600;
      color: white;
    }

    .el-dialog__headerbtn .el-dialog__close {
      color: white;
    }
  }

  :deep(.el-dialog__body) {
    padding: 1.5rem;
    background: #fafbfc;
  }

  :deep(.el-dialog__footer) {
    border-top: 1px solid rgba(0, 119, 182, 0.1);
    padding: 1rem 1.5rem;
    background: white;
  }
}

.detail-dialog {
  :deep(.el-dialog) {
    border-radius: 20px;
    overflow: hidden;
  }

  :deep(.el-dialog__header) {
    background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
    margin-right: 0;
    padding: 1.25rem 1.5rem;

    .el-dialog__title {
      font-weight: 600;
      color: white;
    }

    .el-dialog__headerbtn .el-dialog__close {
      color: white;
    }
  }

  :deep(.el-dialog__body) {
    padding: 1.5rem;
  }
}

// 操作按钮样式
:deep(.el-button--primary.is-link) {
  color: #0077b6;
  
  &:hover {
    color: #00b4d8;
  }
}

// 表单样式优化
.legal-entity-form {
  :deep(.el-form-item__label) {
    color: #475569;
    font-weight: 500;
  }

  :deep(.el-input__wrapper),
  :deep(.el-textarea__inner) {
    box-shadow: 0 0 0 1px rgba(0, 119, 182, 0.2) inset;
    
    &:hover, &:focus {
      box-shadow: 0 0 0 1px #0077b6 inset;
    }
  }

  :deep(.el-select .el-input.is-focus .el-input__wrapper) {
    box-shadow: 0 0 0 1px #0077b6 inset;
  }
}

// 详情描述列表样式
.detail-dialog {
  :deep(.el-descriptions__label) {
    color: #0077b6;
    font-weight: 600;
    background: rgba(0, 119, 182, 0.05);
  }

  :deep(.el-descriptions__content) {
    color: #334155;
  }
}

// 标签样式优化
:deep(.el-tag) {
  border-radius: 6px;
  font-weight: 500;
  
  &.el-tag--success {
    background: rgba(0, 184, 148, 0.1);
    border-color: rgba(0, 184, 148, 0.3);
    color: #00b894;
  }
  
  &.el-tag--info {
    background: rgba(100, 116, 139, 0.1);
    border-color: rgba(100, 116, 139, 0.3);
    color: #64748b;
  }
}

// 输入框聚焦效果
:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #0077b6 inset, 0 0 0 3px rgba(0, 119, 182, 0.1);
}

// 分页按钮样式
:deep(.el-pagination.is-background .el-pager li) {
  border-radius: 8px;
  
  &:hover {
    color: #0077b6;
  }
  
  &.is-active {
    background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
    box-shadow: 0 2px 8px rgba(0, 119, 182, 0.3);
  }
}

// 响应式
@media (max-width: 1200px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;

    .header-right {
      width: 100%;
      justify-content: flex-end;
    }
  }

  .stat-cards .el-col {
    margin-bottom: 1rem;
  }
}
</style>
