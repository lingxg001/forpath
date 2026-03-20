<template>
  <div class="competence-verification-page">
    <div class="page-header">
      <div>
        <h3><el-icon class="me-2"><UserFilled /></el-icon>人员能力验证</h3>
        <p>CNAS-CL02:2023 人员能力评价与授权管理</p>
      </div>
      <el-button @click="$router.back()">
        <el-icon><ArrowLeft /></el-icon> 返回
      </el-button>
    </div>

    <div class="content-wrapper">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stats-row">
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-value">{{ stats.total }}</div>
            <div class="stat-label">总人数</div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card success">
            <div class="stat-value">{{ stats.authorized }}</div>
            <div class="stat-label">已授权</div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card warning">
            <div class="stat-value">{{ stats.expiring }}</div>
            <div class="stat-label">即将到期</div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card danger">
            <div class="stat-value">{{ stats.expired }}</div>
            <div class="stat-label">已过期</div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 人员能力列表 -->
      <el-card>
        <template #header>
          <div class="card-header">
            <span>人员能力验证记录</span>
            <el-button type="primary" @click="openAddDialog">
              <el-icon><Plus /></el-icon> 新增验证
            </el-button>
          </div>
        </template>

        <el-table :data="verificationList" stripe>
          <el-table-column prop="name" label="姓名" width="100" />
          <el-table-column prop="dept" label="科室" width="120" />
          <el-table-column prop="position" label="岗位" width="120" />
          <el-table-column prop="authItems" label="授权项目" min-width="200">
            <template #default="{ row }">
              <el-tag v-for="item in row.authItems" :key="item" size="small" class="me-1">{{ item }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="verifyMethod" label="验证方式" width="120" />
          <el-table-column prop="verifyDate" label="验证日期" width="120" />
          <el-table-column prop="expiryDate" label="到期日期" width="120">
            <template #default="{ row }">
              <span :class="{ 'text-danger': isExpiring(row.expiryDate) }">{{ row.expiryDate }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150">
            <template #default="{ row }">
              <el-button link type="primary" @click="editRecord(row)">编辑</el-button>
              <el-button link @click="viewDetail(row)">详情</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" title="能力验证记录" width="700px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="人员">
          <el-select v-model="form.personId" style="width: 100%">
            <el-option v-for="p in personnelList" :key="p.id" :label="p.name" :value="p.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="授权项目">
          <el-select v-model="form.authItems" multiple style="width: 100%">
            <el-option label="报告签发" value="报告签发" />
            <el-option label="细胞学诊断" value="细胞学诊断" />
            <el-option label="组织病理诊断" value="组织病理诊断" />
            <el-option label="免疫组化判读" value="免疫组化判读" />
            <el-option label="分子病理检测" value="分子病理检测" />
          </el-select>
        </el-form-item>
        <el-form-item label="验证方式">
          <el-radio-group v-model="form.verifyMethod">
            <el-radio label="盲样测试">盲样测试</el-radio>
            <el-radio label="留样复测">留样复测</el-radio>
            <el-radio label="室间比对">室间比对</el-radio>
            <el-radio label="现场考核">现场考核</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="验证日期">
          <el-date-picker v-model="form.verifyDate" type="date" style="width: 100%" />
        </el-form-item>
        <el-form-item label="有效期">
          <el-input-number v-model="form.validityMonths" :min="1" :max="36" /> 个月
        </el-form-item>
        <el-form-item label="备注">
          <el-input type="textarea" v-model="form.remarks" rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveRecord">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { UserFilled, ArrowLeft, Plus } from '@element-plus/icons-vue'
const stats = reactive({
  total: 28,
  authorized: 25,
  expiring: 3,
  expired: 2
})

const verificationList = ref([
  { name: '张医生', dept: '病理科', position: '主治医师', authItems: ['细胞学诊断', '报告签发'], verifyMethod: '盲样测试', verifyDate: '2025-03-01', expiryDate: '2027-03-01', status: '有效' },
  { name: '李医生', dept: '病理科', position: '副主任医师', authItems: ['组织病理诊断', '免疫组化判读'], verifyMethod: '室间比对', verifyDate: '2025-01-15', expiryDate: '2026-04-15', status: '即将到期' },
  { name: '王技师', dept: '检验科', position: '技师', authItems: ['分子病理检测'], verifyMethod: '现场考核', verifyDate: '2024-03-01', expiryDate: '2025-03-01', status: '已过期' }
])

const personnelList = ref([
  { id: 1, name: '张医生' },
  { id: 2, name: '李医生' },
  { id: 3, name: '王技师' }
])

const dialogVisible = ref(false)
const form = reactive({
  personId: null,
  authItems: [],
  verifyMethod: '盲样测试',
  verifyDate: '',
  validityMonths: 12,
  remarks: ''
})

const isExpiring = (date: string) => {
  const expiry = new Date(date)
  const now = new Date()
  const diff = expiry.getTime() - now.getTime()
  return diff < 90 * 24 * 60 * 60 * 1000 // 90天内
}

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    '有效': 'success',
    '即将到期': 'warning',
    '已过期': 'danger'
  }
  return map[status] || 'info'
}

const openAddDialog = () => {
  dialogVisible.value = true
}

const saveRecord = () => {
  ElMessage.success('保存成功')
  dialogVisible.value = false
}

const editRecord = (row: any) => {
  ElMessage.info('编辑: ' + row.name)
}

const viewDetail = (row: any) => {
  ElMessage.info('查看: ' + row.name)
}
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

.competence-verification-page {
  min-height: 100vh;
  background: #f8fafc;
}

.page-header {
  background: $cc-primary;
  border-bottom: 4px solid $cc-accent;
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;

  h3 {
    margin: 0;
    font-weight: 600;
  }

  p {
    margin: 0.25rem 0 0 0;
    opacity: 0.9;
  }
}

.content-wrapper {
  padding: 1.5rem;
}

.stats-row {
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: $cc-primary;
    box-shadow: 0 8px 24px rgba(0, 51, 102, 0.1);
    transform: translateY(-2px);
  }
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: $cc-primary;
}

.stat-label {
  color: #6c757d;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
}

.me-1 {
  margin-right: 0.25rem;
  margin-bottom: 0.25rem;
}

.text-danger {
  color: #ef4444;
}
</style>
