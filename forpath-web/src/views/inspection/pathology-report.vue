<template>
  <div class="pathology-report-page">
    <div class="page-header">
      <div>
        <h3><el-icon class="me-2"><Files /></el-icon>7.4 检验后过程 - 病理报告</h3>
        <p>CNAS-CL02:2023 Clause 7.4 - 检验后过程管理</p>
      </div>
      <el-button @click="$router.back()">
        <el-icon><ArrowLeft /></el-icon> 返回
      </el-button>
    </div>

    <div class="content-wrapper">
      <el-card>
        <template #header>
          <div class="card-header">
            <span>病理报告管理</span>
            <el-button type="primary" @click="openAddDialog">
              <el-icon><Plus /></el-icon> 新增报告
            </el-button>
          </div>
        </template>

        <el-table :data="reportList" stripe>
          <el-table-column prop="reportNo" label="报告编号" width="140" />
          <el-table-column prop="patient" label="患者" width="100" />
          <el-table-column prop="specimenType" label="标本类型" width="120" />
          <el-table-column prop="diagnosis" label="病理诊断" min-width="250" show-overflow-tooltip />
          <el-table-column prop="pathologist" label="病理医师" width="100" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="reportDate" label="报告日期" width="120" />
          <el-table-column label="操作" width="200">
            <template #default="{ row }">
              <el-button link type="primary" @click="viewReport(row)">查看</el-button>
              <el-button link @click="printReport(row)">打印</el-button>
              <el-button link type="success" v-if="row.status === '待审核'" @click="approveReport(row)">审核</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 新增报告弹窗 -->
    <el-dialog v-model="dialogVisible" title="病理报告" width="800px">
      <el-form :model="form" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="患者姓名">
              <el-input v-model="form.patient" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="标本类型">
              <el-select v-model="form.specimenType" style="width: 100%">
                <el-option label="活检组织" value="biopsy" />
                <el-option label="细胞学" value="cytology" />
                <el-option label="手术切除" value="surgical" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="大体描述">
          <el-input type="textarea" v-model="form.macroscopic" rows="3" />
        </el-form-item>
        <el-form-item label="镜下描述">
          <el-input type="textarea" v-model="form.microscopic" rows="4" />
        </el-form-item>
        <el-form-item label="病理诊断">
          <el-input type="textarea" v-model="form.diagnosis" rows="3" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input type="textarea" v-model="form.remarks" rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveReport">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Plus } from '@element-plus/icons-vue'
const reportList = ref([
  { reportNo: 'P202603001', patient: '张三', specimenType: '活检组织', diagnosis: '（胃窦）慢性萎缩性胃炎伴肠上皮化生', pathologist: '李医师', status: '已发布', reportDate: '2026-03-12' },
  { reportNo: 'P202603002', patient: '李四', specimenType: '细胞学', diagnosis: '（宫颈TCT）未见上皮内病变', pathologist: '王医师', status: '待审核', reportDate: '2026-03-12' }
])

const dialogVisible = ref(false)
const form = reactive({
  patient: '',
  specimenType: '',
  macroscopic: '',
  microscopic: '',
  diagnosis: '',
  remarks: ''
})

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    '待审核': 'warning',
    '已审核': 'primary',
    '已发布': 'success'
  }
  return map[status] || 'info'
}

const openAddDialog = () => {
  dialogVisible.value = true
}

const saveReport = () => {
  ElMessage.success('保存成功')
  dialogVisible.value = false
}

const viewReport = (row: any) => {
  ElMessage.info('查看报告: ' + row.reportNo)
}

const printReport = (row: any) => {
  ElMessage.info('打印报告: ' + row.reportNo)
}

const approveReport = (row: any) => {
  ElMessage.success('审核通过: ' + row.reportNo)
}
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

.pathology-report-page {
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

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
}
</style>
