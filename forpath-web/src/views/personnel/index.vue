<template>
  <div class="personnel-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><el-icon><User /></el-icon> 人员管理</h3>
        <p>CNAS-CL02:2023 Clause 6.2 - 人员资质、培训与授权管理</p>
      </div>
      <div class="header-actions">
        <el-button type="default" @click="goBack">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="default" @click="openAddDialog">
          <el-icon><Plus /></el-icon> 新增人员
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <el-alert
      type="info"
      :closable="false"
      class="cnas-alert"
    >
      <template #title>
        <div class="cnas-title">
          <el-icon><Collection /></el-icon>
          <span><strong>CNAS-CL02:2023 Clause 6.2 人员</strong> - 所有人员应具备相应资质，定期培训并授权上岗</span>
        </div>
      </template>
      <div class="cnas-files">
        <el-icon><Document /></el-icon>
        <span>关联文件: 《人员管理程序》《培训管理程序》《人员授权表》《能力比对程序》</span>
      </div>
    </el-alert>

    <!-- 统计卡片 -->
    <div class="stats-row">
      <el-row :gutter="12">
        <el-col :span="4">
          <div class="stat-card border-primary" @click="filterStatus('all')">
            <div class="stat-value">{{ stats.total }}</div>
            <div class="stat-label">人员总数</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-success" @click="filterStatus('active')">
            <div class="stat-value">{{ stats.active }}</div>
            <div class="stat-label">在职授权</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-info" @click="filterStatus('training')">
            <div class="stat-value">{{ stats.training }}</div>
            <div class="stat-label">培训中</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-warning" @click="filterStatus('expiring')">
            <div class="stat-value">{{ stats.expiring }}</div>
            <div class="stat-label">即将到期</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-danger" @click="filterStatus('expired')">
            <div class="stat-value">{{ stats.expired }}</div>
            <div class="stat-label">已过期</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-secondary" @click="filterStatus('inactive')">
            <div class="stat-value">{{ stats.inactive }}</div>
            <div class="stat-label">已离职</div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 筛选栏 -->
    <div class="filter-bar">
      <el-row :gutter="12">
        <el-col :span="6">
          <el-input
            v-model="filterForm.name"
            placeholder="搜索姓名/工号..."
            clearable
            @input="debounceSearch"
          />
        </el-col>
        <el-col :span="4">
          <el-select v-model="filterForm.dept" placeholder="全部部门" clearable @change="applyFilter">
            <el-option label="诊断科" value="诊断科" />
            <el-option label="技术组" value="技术组" />
            <el-option label="细胞室" value="细胞室" />
            <el-option label="免疫组化" value="免疫组化" />
            <el-option label="分子病理" value="分子病理" />
            <el-option label="行政管理" value="行政管理" />
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-select v-model="filterForm.position" placeholder="全部职称" clearable @change="applyFilter">
            <el-option label="主任医师" value="主任医师" />
            <el-option label="副主任医师" value="副主任医师" />
            <el-option label="主治医师" value="主治医师" />
            <el-option label="住院医师" value="住院医师" />
            <el-option label="主任技师" value="主任技师" />
            <el-option label="副主任技师" value="副主任技师" />
            <el-option label="主管技师" value="主管技师" />
            <el-option label="技师" value="技师" />
            <el-option label="技士" value="技士" />
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-select v-model="filterForm.status" placeholder="全部状态" clearable @change="applyFilter">
            <el-option label="在职授权" value="active" />
            <el-option label="培训中" value="training" />
            <el-option label="即将到期" value="expiring" />
            <el-option label="已过期" value="expired" />
            <el-option label="已离职" value="inactive" />
          </el-select>
        </el-col>
        <el-col :span="6">
          <el-button type="primary" @click="applyFilter">
            <el-icon><Search /></el-icon> 查询
          </el-button>
          <el-button @click="resetFilter">
            <el-icon><RefreshLeft /></el-icon> 重置
          </el-button>
        </el-col>
      </el-row>
    </div>

    <!-- 人员列表 -->
    <div class="content-card">
      <div class="card-header">
        <span><el-icon><List /></el-icon> 人员列表</span>
        <el-button size="small" @click="exportData">
          <el-icon><Download /></el-icon> 导出
        </el-button>
      </div>
      <el-table
        :data="personnelList"
        stripe
        class="personnel-table"
        v-loading="loading"
      >
        <el-table-column type="index" label="#" width="50" />
        <el-table-column label="姓名" min-width="120">
          <template #default="{ row }">
            <div class="person-name-cell">
              <div class="person-avatar">{{ row.name ? row.name.charAt(0) : '?' }}</div>
              <span class="fw-medium">{{ row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="code" label="工号" min-width="80" />
        <el-table-column label="部门/岗位" min-width="140">
          <template #default="{ row }">
            <div>{{ row.dept || '-' }}</div>
            <div class="text-muted">{{ row.post || '-' }}</div>
          </template>
        </el-table-column>
        <el-table-column label="学历/学位" min-width="120">
          <template #default="{ row }">
            <div>{{ row.education || '-' }}</div>
            <div class="text-muted">{{ row.degree || '' }}</div>
          </template>
        </el-table-column>
        <el-table-column label="授权项目" min-width="160">
          <template #default="{ row }">
            <span v-if="row.authItems && row.authItems.length > 0">
              {{ row.authItems.slice(0, 2).join('、') }}
              <span v-if="row.authItems.length > 2">...</span>
            </span>
            <span v-else class="text-muted">未授权</span>
          </template>
        </el-table-column>
        <el-table-column label="资质有效期" min-width="100">
          <template #default="{ row }">
            <span :class="getExpiryClass(row.authExpiry)">{{ getExpiryText(row.authExpiry) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="editPerson(row.id)" title="编辑">
              <el-icon><Edit /></el-icon>
            </el-button>
            <el-button size="small" type="info" @click="viewDetail(row.id)" title="查看">
              <el-icon><View /></el-icon>
            </el-button>
            <el-button size="small" type="danger" @click="deletePerson(row.id)" title="删除">
              <el-icon><Delete /></el-icon>
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <span class="total-text">共 {{ total }} 条记录</span>
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          layout="sizes, prev, pager, next"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 新增/编辑人员弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="900px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" label-width="100px" class="person-form">
        <!-- 基本信息 -->
        <div class="form-section">
          <h6 class="section-title">基本信息</h6>
        </div>
        
        <!-- 第一行：身份信息 -->
        <el-row :gutter="16">
          <el-col :span="4">
            <el-form-item label="姓名" required>
              <el-input v-model="form.name" placeholder="" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="性别" required>
              <el-select v-model="form.gender" placeholder="请选择">
                <el-option label="男" value="男" />
                <el-option label="女" value="女" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="出生年月">
              <el-input v-model="form.birthMonth" type="month" placeholder="如：1985-06" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="身份证号">
              <el-input v-model="form.idCard" placeholder="18位身份证号码" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="工号" required>
              <el-input v-model="form.code" placeholder="" />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 第二行：入职信息 -->
        <el-row :gutter="16">
          <el-col :span="6">
            <el-form-item label="入职日期" required>
              <el-date-picker
                v-model="form.entryDate"
                type="date"
                placeholder=""
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="部门" required>
              <el-select v-model="form.dept" placeholder="请选择">
                <el-option label="诊断科" value="诊断科" />
                <el-option label="技术组" value="技术组" />
                <el-option label="细胞室" value="细胞室" />
                <el-option label="免疫组化" value="免疫组化" />
                <el-option label="分子病理" value="分子病理" />
                <el-option label="行政管理" value="行政管理" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="岗位" required>
              <el-select v-model="form.post" placeholder="请选择">
                <el-option label="科室主任" value="科室主任" />
                <el-option label="诊断医师" value="诊断医师" />
                <el-option label="技术人员" value="技术人员" />
                <el-option label="质控人员" value="质控人员" />
                <el-option label="行政人员" value="行政人员" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="职称">
              <el-select v-model="form.position" placeholder="请选择">
                <el-option label="主任医师" value="主任医师" />
                <el-option label="副主任医师" value="副主任医师" />
                <el-option label="主治医师" value="主治医师" />
                <el-option label="住院医师" value="住院医师" />
                <el-option label="主任技师" value="主任技师" />
                <el-option label="副主任技师" value="副主任技师" />
                <el-option label="主管技师" value="主管技师" />
                <el-option label="技师" value="技师" />
                <el-option label="技士" value="技士" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 第三行：学历信息 -->
        <el-row :gutter="16">
          <el-col :span="6">
            <el-form-item label="学历">
              <el-select v-model="form.education" placeholder="请选择">
                <el-option label="研究生" value="研究生" />
                <el-option label="本科" value="本科" />
                <el-option label="大专" value="大专" />
                <el-option label="中专" value="中专" />
                <el-option label="高中" value="高中" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="学位">
              <el-select v-model="form.degree" placeholder="请选择">
                <el-option label="博士" value="博士" />
                <el-option label="硕士" value="硕士" />
                <el-option label="学士" value="学士" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="毕业院校">
              <el-input v-model="form.school" placeholder="如：北京协和医学院" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="专业">
              <el-input v-model="form.major" placeholder="如：临床医学" />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 资质证书 -->
        <div class="form-section">
          <div class="section-header">
            <h6 class="section-title">资质证书</h6>
            <el-button size="small" type="primary" plain @click="addCertRow">
              <el-icon><Plus /></el-icon> 添加证书
            </el-button>
          </div>
        </div>
        <div class="cert-list">
          <div v-for="(cert, idx) in form.certs" :key="idx" class="cert-row">
            <el-row :gutter="8">
              <el-col :span="5">
                <el-input v-model="cert.name" size="small" placeholder="证书名称" />
              </el-col>
              <el-col :span="5">
                <el-input v-model="cert.number" size="small" placeholder="证书编号" />
              </el-col>
              <el-col :span="4">
                
              </el-col>
              <el-col :span="4">
                <el-date-picker
                  v-model="cert.issueDate"
                  type="date"
                  size="small"
                  placeholder="发证日期"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"
                />
              </el-col>
              <el-col :span="4">
                <el-date-picker
                  v-model="cert.expiryDate"
                  type="date"
                  size="small"
                  placeholder="有效期"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"
                />
              </el-col>
              <el-col :span="2">
                <el-button size="small" type="danger" plain @click="removeCertRow(idx)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </el-col>
            </el-row>
          </div>
          <div v-if="form.certs.length === 0" class="empty-certs">
            <el-text type="info">暂无证书，点击上方按钮添加</el-text>
          </div>
        </div>

        <!-- 岗位授权 -->
        <div class="form-section">
          <h6 class="section-title">岗位授权</h6>
        </div>
        <el-form-item label="授权检测项目">
          <el-row :gutter="8">
            <el-col :span="6" v-for="item in authItems" :key="item.value">
              <el-checkbox v-model="form.authItems" :label="item.value">
                {{ item.label }}
              </el-checkbox>
            </el-col>
          </el-row>
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="授权日期">
              <el-date-picker
                v-model="form.authDate"
                type="date"
                placeholder=""
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="授权有效期">
              <el-date-picker
                v-model="form.authExpiry"
                type="date"
                placeholder=""
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 其他 -->
        <div class="form-section">
          <h6 class="section-title">其他</h6>
        </div>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="联系电话">
              <el-input v-model="form.phone" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮箱">
              <el-input v-model="form.email" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="savePerson">
          <el-icon><Check /></el-icon> 保存
        </el-button>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      :title="detailTitle"
      width="700px"
      destroy-on-close
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="姓名">{{ detailData.name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="性别">{{ detailData.gender || '-' }}</el-descriptions-item>
        <el-descriptions-item label="出生年月">{{ detailData.birthMonth || '-' }}</el-descriptions-item>
        <el-descriptions-item label="工号">{{ detailData.code || '-' }}</el-descriptions-item>
        <el-descriptions-item label="部门">{{ detailData.dept || '-' }}</el-descriptions-item>
        <el-descriptions-item label="岗位">{{ detailData.post || '-' }}</el-descriptions-item>
        <el-descriptions-item label="职称">{{ detailData.position || '-' }}</el-descriptions-item>
        <el-descriptions-item label="入职日期">{{ detailData.entryDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="学历">{{ detailData.education || '-' }}</el-descriptions-item>
        <el-descriptions-item label="学位">{{ detailData.degree || '-' }}</el-descriptions-item>
        <el-descriptions-item label="毕业院校" :span="2">{{ detailData.school || '-' }}</el-descriptions-item>
        <el-descriptions-item label="专业" :span="2">{{ detailData.major || '-' }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ detailData.phone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ detailData.email || '-' }}</el-descriptions-item>
        <el-descriptions-item label="授权项目" :span="2">
          {{ detailData.authItems && detailData.authItems.length > 0 ? detailData.authItems.join('、') : '未授权' }}
        </el-descriptions-item>
        <el-descriptions-item label="授权有效期">{{ detailData.authExpiry || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(detailData.status)" size="small">
            {{ getStatusLabel(detailData.status) }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
      
      <div class="detail-certs">
        <h6 class="section-title">资质证书</h6>
        <el-table :data="detailData.certs || []" size="small" border>
          <el-table-column prop="name" label="证书名称" />
          <el-table-column prop="number" label="证书编号" />
          
          <el-table-column prop="issueDate" label="发证日期" />
          <el-table-column prop="expiryDate" label="有效期">
            <template #default="{ row }">
              {{ row.expiryDate || '长期' }}
            </template>
          </el-table-column>
        </el-table>
        <div v-if="!detailData.certs || detailData.certs.length === 0" class="empty-certs">
          <el-text type="info">暂无证书</el-text>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, Plus, List, Search, View, Edit, Delete, Download } from '@element-plus/icons-vue'
import { PersonnelAPI } from '@/api/personnel'
import type { Personnel, PersonnelForm, CertItem } from '@/types/personnel'

const router = useRouter()

// 加载状态
const loading = ref(false)

// 分页相关
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 统计数据
const stats = reactive({
  total: 0,
  active: 0,
  training: 0,
  expiring: 0,
  expired: 0,
  inactive: 0
})

// 筛选表单
const filterForm = reactive({
  name: '',
  dept: '',
  position: '',
  status: ''
})

// 人员列表
const personnelList = ref<Personnel[]>([])

// 授权检测项目选项
const authItems = [
  { label: '常规病理诊断', value: '常规病理诊断' },
  { label: '术中冰冻诊断', value: '术中冰冻诊断' },
  { label: '细胞学诊断', value: '细胞学诊断' },
  { label: '免疫组化判读', value: '免疫组化判读' },
  { label: '分子病理检测', value: '分子病理检测' },
  { label: '取材', value: '取材' },
  { label: '制片', value: '制片' },
  { label: '染色', value: '染色' },
  { label: '报告签发', value: '报告签发' }
]

// 弹窗相关
const dialogVisible = ref(false)
const dialogTitle = ref('新增人员')
const formRef = ref()
const isEdit = ref(false)
const currentId = ref<number | null>(null)

// 表单数据
const form = reactive<PersonnelForm>({
  name: '',
  gender: '',
  birthMonth: '',
  idCard: '',
  code: '',
  entryDate: '',
  dept: '',
  post: '',
  position: '',
  education: '',
  degree: '',
  school: '',
  major: '',
  certs: [],
  authItems: [],
  authDate: '',
  authExpiry: '',
  phone: '',
  email: '',
  remark: ''
})

// 详情弹窗
const detailVisible = ref(false)
const detailTitle = ref('')
const detailData = reactive<Partial<Personnel>>({})

// 防抖函数
let debounceTimer: number | null = null
const debounceSearch = () => {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = window.setTimeout(() => {
    applyFilter()
  }, 300)
}

// 初始化
onMounted(() => {
  loadData()
  updateStats()
})

// 加载人员列表
const loadData = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      size: pageSize.value
    }
    if (filterForm.name) params.name = filterForm.name
    if (filterForm.dept) params.department = filterForm.dept
    if (filterForm.position) params.position = filterForm.position
    if (filterForm.status) params.status = filterForm.status

    const res = await PersonnelAPI.getList(params)
    if (res.code === 200) {
      personnelList.value = res.data.list
      total.value = res.data.total
    }
  } catch (error) {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

// 更新统计
const updateStats = async () => {
  try {
    const res = await PersonnelAPI.getList({ size: 9999 })
    if (res.code === 200) {
      const allData = res.data.list
      stats.total = allData.length
      stats.active = allData.filter((p: Personnel) => p.status === 'active').length
      stats.training = allData.filter((p: Personnel) => p.status === 'training').length
      stats.expiring = allData.filter((p: Personnel) => p.status === 'expiring').length
      stats.expired = allData.filter((p: Personnel) => p.status === 'expired').length
      stats.inactive = allData.filter((p: Personnel) => p.status === 'inactive').length
    }
  } catch (error) {
    console.error('统计更新失败', error)
  }
}

// 筛选
const applyFilter = () => {
  currentPage.value = 1
  loadData()
}

// 重置筛选
const resetFilter = () => {
  filterForm.name = ''
  filterForm.dept = ''
  filterForm.position = ''
  filterForm.status = ''
  currentPage.value = 1
  loadData()
}

// 状态筛选
const filterStatus = (status: string) => {
  filterForm.status = status === 'all' ? '' : status
  applyFilter()
}

// 分页事件
const handleSizeChange = (val: number) => {
  pageSize.value = val
  loadData()
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
  loadData()
}

// 返回
const goBack = () => {
  router.push('/iso15189-wizard')
}

// 打开新增弹窗
const openAddDialog = () => {
  isEdit.value = false
  currentId.value = null
  dialogTitle.value = '新增人员'
  resetForm()
  dialogVisible.value = true
}

// 重置表单
const resetForm = () => {
  form.name = ''
  form.gender = ''
  form.birthMonth = ''
  form.idCard = ''
  form.code = ''
  form.entryDate = ''
  form.dept = ''
  form.post = ''
  form.position = ''
  form.education = ''
  form.degree = ''
  form.school = ''
  form.major = ''
  form.certs = []
  form.authItems = []
  form.authDate = ''
  form.authExpiry = ''
  form.phone = ''
  form.email = ''
  form.remark = ''
}

// 添加证书行
const addCertRow = () => {
  form.certs.push({
    name: '',
    number: '',
    
    issueDate: '',
    expiryDate: ''
  })
}

// 删除证书行
const removeCertRow = (idx: number) => {
  form.certs.splice(idx, 1)
}

// 编辑人员
const editPerson = async (id: number) => {
  try {
    const res = await PersonnelAPI.getById(id)
    if (res.code === 200 && res.data) {
      const p = res.data
      isEdit.value = true
      currentId.value = id
      dialogTitle.value = '编辑人员'
      
      form.name = p.name
      form.gender = p.gender || ''
      form.birthMonth = p.birthMonth || ''
      form.idCard = p.idCard || ''
      form.code = p.code
      form.entryDate = p.entryDate || ''
      form.dept = p.dept
      form.post = p.post || ''
      form.position = p.position || ''
      form.education = p.education || ''
      form.degree = p.degree || ''
      form.school = p.school || ''
      form.major = p.major || ''
      form.certs = p.certs || []
      form.authItems = p.authItems || []
      form.authDate = p.authDate || ''
      form.authExpiry = p.authExpiry || ''
      form.phone = p.phone || ''
      form.email = p.email || ''
      form.remark = p.remark || ''
      
      dialogVisible.value = true
    } else {
      ElMessage.error('获取人员信息失败')
    }
  } catch (error) {
    ElMessage.error('获取人员信息失败')
  }
}

// 保存人员
const savePerson = async () => {
  // 必填验证
  if (!form.name || !form.gender || !form.code || !form.dept || !form.post || !form.entryDate) {
    ElMessage.error('请填写必填项（姓名、性别、工号、部门、岗位、入职日期）')
    return
  }

  // 计算状态
  let status = 'active'
  if (form.authItems.length === 0) {
    status = 'training'
  } else {
    let minCertDays = 9999
    form.certs.forEach((cert: CertItem) => {
      if (cert.expiryDate) {
        const days = getDaysUntil(cert.expiryDate)
        if (days < minCertDays) minCertDays = days
      }
    })
    const authDays = getDaysUntil(form.authExpiry)
    const minDays = Math.min(minCertDays, authDays)
    
    if (minDays < 0) status = 'expired'
    else if (minDays < 90) status = 'expiring'
  }

  const personData = {
    ...form,
    status
  }

  try {
    if (isEdit.value && currentId.value) {
      const res = await PersonnelAPI.update(currentId.value, personData)
      if (res.code === 200) {
        ElMessage.success('修改成功')
        dialogVisible.value = false
        loadData()
        updateStats()
      } else {
        ElMessage.error('修改失败：' + res.message)
      }
    } else {
      const res = await PersonnelAPI.create(personData)
      if (res.code === 201) {
        ElMessage.success('添加成功')
        dialogVisible.value = false
        loadData()
        updateStats()
      } else {
        ElMessage.error('添加失败：' + res.message)
      }
    }
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

// 删除人员
const deletePerson = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除该人员吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    const res = await PersonnelAPI.delete(id)
    if (res.code === 200) {
      ElMessage.success('删除成功')
      loadData()
      updateStats()
    } else {
      ElMessage.error('删除失败：' + res.message)
    }
  } catch (error) {
    // 用户取消
  }
}

// 查看详情
const viewDetail = async (id: number) => {
  try {
    const res = await PersonnelAPI.getById(id)
    if (res.code === 200 && res.data) {
      Object.assign(detailData, res.data)
      detailTitle.value = `${res.data.name} - 详细信息`
      detailVisible.value = true
    } else {
      ElMessage.error('获取人员信息失败')
    }
  } catch (error) {
    ElMessage.error('获取人员信息失败')
  }
}

// 导出数据
const exportData = () => {
  let csv = '姓名,性别,出生年月,工号,部门,岗位,职称,学历,学位,毕业院校,专业,证书清单,授权项目,状态\n'
  personnelList.value.forEach((p: Personnel) => {
    const certSummary = p.certs ? p.certs.map((c: CertItem) => `${c.name}(${c.expiryDate || '长期'})`).join(';') : ''
    csv += `${p.name},${p.gender || ''},${p.birthMonth || ''},${p.code},${p.dept},${p.post || ''},${p.position || ''},${p.education || ''},${p.degree || ''},${p.school || ''},${p.major || ''},"${certSummary}","${p.authItems ? p.authItems.join(';') : ''}",${p.status}\n`
  })

  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `人员清单_${new Date().toISOString().split('T')[0]}.csv`
  link.click()

  ElMessage.success('导出成功')
}

// 获取状态标签类型
const getStatusType = (status?: string) => {
  const types: Record<string, string> = {
    active: 'success',
    training: 'info',
    expiring: 'warning',
    expired: 'danger',
    inactive: 'info'
  }
  return types[status || ''] || 'info'
}

// 获取状态标签文本
const getStatusLabel = (status?: string) => {
  const labels: Record<string, string> = {
    active: '在职授权',
    training: '培训中',
    expiring: '即将到期',
    expired: '已过期',
    inactive: '已离职'
  }
  return labels[status || ''] || status
}

// 获取过期样式类
const getExpiryClass = (authExpiry?: string) => {
  const days = getDaysUntil(authExpiry)
  if (days < 0) return 'expiry-warning'
  if (days < 90) return 'expiry-soon'
  return 'expiry-ok'
}

// 获取过期文本
const getExpiryText = (authExpiry?: string) => {
  const days = getDaysUntil(authExpiry)
  if (days < 0) return '已过期'
  if (days < 90) return `${days}天后到期`
  return '正常'
}

// 计算剩余天数
const getDaysUntil = (dateStr?: string) => {
  if (!dateStr) return 9999
  const target = new Date(dateStr)
  const today = new Date()
  const diff = target.getTime() - today.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}
</script>

<style scoped lang="scss">
// 天蓝色主题配色
$primary-color: #667eea;
$primary-dark: #6b46c1;
$success-color: #10b981;
$info-color: #06b6d4;
$warning-color: #f59e0b;
$danger-color: #ef4444;
$secondary-color: #6b7280;
$bg-color: #f8fafc;

.personnel-management {
  padding: 0;
  background: $bg-color;
  min-height: 100vh;
}

.page-header {
  background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);

  h3 {
    margin: 0;
    font-weight: 600;
    text-shadow: 0 1px 3px rgba(0,0,0,0.2);
    display: flex;
    align-items: center;
    gap: 8px;
  }

  p {
    margin: 0.25rem 0 0 0;
    opacity: 0.95;
    font-size: 0.9rem;
    text-shadow: 0 1px 2px rgba(0,0,0,0.15);
  }

  .header-actions {
    display: flex;
    gap: 8px;
  }
}

.cnas-alert {
  margin: 1rem 2rem 0;

  .cnas-title {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .cnas-files {
    margin-top: 4px;
    font-size: 0.85rem;
    display: flex;
    align-items: center;
    gap: 4px;
  }
}

.stats-row {
  padding: 1rem 2rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.25rem;
  border-left: 4px solid;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
  transition: all 0.25s ease;
  cursor: pointer;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  }
  
  &.border-primary {
    border-left-color: $primary-color;
  }
  
  &.border-success {
    border-left-color: $success-color;
  }
  
  &.border-info {
    border-left-color: $info-color;
  }
  
  &.border-warning {
    border-left-color: $warning-color;
  }
  
  &.border-danger {
    border-left-color: $danger-color;
  }
  
  &.border-secondary {
    border-left-color: $secondary-color;
  }
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #333;
  margin-bottom: 0.25rem;
}

.stat-label {
  color: #666;
  font-size: 0.875rem;
}

.filter-bar {
  background: #f8f9fa;
  padding: 1rem;
  margin: 0 2rem;
  border-radius: 8px;
}

.content-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  transition: all 0.25s ease;
  margin: 1rem 2rem;
  overflow: hidden;

  .card-header {
    background: #f8f9fa;
    padding: 1rem 1.25rem;
    border-bottom: 1px solid #e9ecef;
    font-weight: 600;
    color: #495057;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}

.personnel-management-table {
  .person-name-cell {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .person-avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: linear-gradient(135deg, #667eea, #764ba2);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    font-size: 1rem;
  }
}

.text-muted {
  color: #6c757d;
  font-size: 0.875rem;
}

.fw-medium {
  font-weight: 500;
}

.expiry-warning {
  color: #dc3545;
  font-weight: 600;
}

.expiry-soon {
  color: #ffc107;
  font-weight: 600;
}

.expiry-ok {
  color: #28a745;
}

.pagination-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  border-top: 1px solid #e9ecef;

  .total-text {
    color: #6c757d;
    font-size: 0.875rem;
  }
}

// 表单样式
.person-form {
  .form-section {
    margin-top: 1.5rem;
    margin-bottom: 1rem;

    &:first-child {
      margin-top: 0;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #e9ecef;
      padding-bottom: 0.5rem;
    }
  }

  .section-title {
    font-size: 1rem;
    font-weight: 600;
    color: #495057;
    margin: 0;
    padding-bottom: 0.5rem;
    border-bottom: 1px solid #e9ecef;
  }
}

.cert-list {
  margin-bottom: 1rem;

  .cert-row {
    margin-bottom: 8px;
  }

  .empty-certs {
    text-align: center;
    padding: 1rem;
    color: #909399;
  }
}

.detail-certs {
  margin-top: 1.5rem;

  .section-title {
    font-size: 1rem;
    font-weight: 600;
    color: #495057;
    margin-bottom: 0.75rem;
  }

  .empty-certs {
    text-align: center;
    padding: 1rem;
    color: #909399;
  }
}

:deep(.el-form-item__label) {
  font-weight: 500;
}

:deep(.el-form-item.is-required .el-form-item__label::before) {
  content: '* ';
  color: #f56c6c;
}

// Element Plus 按钮主题色覆盖
:deep(.el-button--primary) {
  background-color: #667eea;
  border-color: #667eea;
  
  &:hover,
  &:focus {
    background-color: #6b46c1;
    border-color: #6b46c1;
  }
  
  &:active {
    background-color: #0369a1;
    border-color: #0369a1;
  }
}

:deep(.el-button--primary.is-plain) {
  color: #667eea;
  background-color: #ede9fe;
  border-color: #7dd3fc;
  
  &:hover,
  &:focus {
    color: #fff;
    background-color: #667eea;
    border-color: #667eea;
  }
}

:deep(.el-pagination.is-background .el-pager li:not(.is-disabled).is-active) {
  background-color: #667eea;
}

:deep(.el-pagination.is-background .el-pager li:not(.is-disabled):hover) {
  color: #667eea;
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #667eea inset;
}

:deep(.el-select .el-input.is-focus .el-input__wrapper) {
  box-shadow: 0 0 0 1px #667eea inset;
}

:deep(.el-tag--success) {
  background-color: #d1fae5;
  border-color: #a7f3d0;
  color: #047857;
}

:deep(.el-tag--info) {
  background-color: #ede9fe;
  border-color: #ddd6fe;
  color: #0369a1;
}

:deep(.el-tag--warning) {
  background-color: #fef3c7;
  border-color: #fde68a;
  color: #b45309;
}

:deep(.el-tag--danger) {
  background-color: #fee2e2;
  border-color: #fecaca;
  color: #b91c1c;
}
</style>
