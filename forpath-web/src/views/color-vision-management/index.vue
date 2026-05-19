<template>
  <div class="color-vision-page">
    <PageHeader title="色觉筛查管理" subtitle="CNAS-CL02:2023 人员能力要求 - 色觉检查">
      <template #actions>
        <el-button type="primary" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增筛查记录
        </el-button>
      </template>
    </PageHeader>

    <ClauseAlert
      title="CNAS-CL02:2023 医学实验室质量和能力认可准则"
      content="6.2.3 从事特定工作的人员（如细胞学筛查人员、色觉检查人员等）应具备相应的色觉能力要求，并定期进行色觉筛查。"
      class="page-alert"
    />

    <StatCards :stats="stats" class="page-stats" />

    <BaseTable
      :data="testList"
      :columns="tableColumns"
      :loading="loading"
      :show-search="true"
      :search-fields="[{ type: 'input', prop: 'keyword', placeholder: '搜索人员姓名', span: 6 }]"
      :show-toolbar="true"
      :show-export="false"
      :show-edit="false"
      :show-view="true"
      :show-delete="false"
      :action-width="80"
      @search="loadTests"
      @view="viewTest"
    >
      <template #toolbar-left><span class="table-title">色觉筛查记录</span></template>
    </BaseTable>

    <!-- 新增弹窗 -->
    <el-dialog v-model="dialogVisible" title="新增色觉筛查" width="500px" :close-on-click-modal="false">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="120px">
        <el-form-item label="人员" prop="personnelId">
          <el-select v-model="formData.personnelId" placeholder="请选择" filterable class="w-full">
            <el-option
              v-for="item in personnelList"
              :key="item.id"
              :label="`${item.name} (${item.position})`"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="检查日期" prop="testDate">
          <el-date-picker
            v-model="formData.testDate"
            type="date"
            placeholder="选择日期"
            value-format="YYYY-MM-DD"
            class="w-full"
          />
        </el-form-item>
        <el-form-item label="检查方式" prop="testMethod">
          <el-select v-model="formData.testMethod" placeholder="请选择" class="w-full">
            <el-option
              v-for="item in TEST_METHOD_OPTIONS"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="色觉类型" prop="colorVisionType">
          <el-select v-model="formData.colorVisionType" placeholder="请选择" class="w-full">
            <el-option
              v-for="item in VISION_TYPE_OPTIONS"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="有效期至" prop="expiryDate">
          <el-date-picker
            v-model="formData.expiryDate"
            type="date"
            placeholder="选择日期"
            value-format="YYYY-MM-DD"
            class="w-full"
          />
        </el-form-item>
        <el-form-item label="备注" prop="remarks">
          <el-input v-model="formData.remarks" type="textarea" :rows="2" placeholder="请输入备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveTest" :loading="saveLoading">保存</el-button>
      </template>
    </el-dialog>

    <!-- 查看弹窗 -->
    <el-dialog v-model="viewDialogVisible" title="色觉筛查详情" width="500px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="人员">{{ currentViewTest?.personnelName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="职位">{{ currentViewTest?.personnelPosition || '-' }}</el-descriptions-item>
        <el-descriptions-item label="检查日期">{{ currentViewTest?.testDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="检查方式">{{ getTestMethodText(currentViewTest?.testMethod) }}</el-descriptions-item>
        <el-descriptions-item label="色觉类型">
          <span :class="getVisionTypeClass(currentViewTest?.colorVisionType)">
            {{ getVisionTypeText(currentViewTest?.colorVisionType) }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="有效期至">{{ currentViewTest?.expiryDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentViewTest?.expiryDate)" size="small">
            {{ getStatusText(currentViewTest?.expiryDate) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注">{{ currentViewTest?.remarks || '-' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="viewDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import PageHeader from '@/components/PageHeader/index.vue'
import StatCards from '@/components/StatCards/index.vue'
import ClauseAlert from '@/components/ClauseAlert/index.vue'
import BaseTable from '@/components/BaseTable/index.vue'

// Composables
import { useColorVisionData, useColorVisionForm, useColorVisionDetail } from './composables'

// Utils
import {
  TEST_METHOD_OPTIONS,
  VISION_TYPE_OPTIONS,
  getTestMethodText,
  getVisionTypeText,
  getVisionTypeClass,
  getStatusType,
  getStatusText
} from './utils'

// ===== 数据管理 =====
const {
  personnelList,
  testList,
  loading,
  stats,
  loadPersonnel,
  loadTests,
  getMockTests,
  saveMockTests
} = useColorVisionData()

// ===== 表单管理 =====
const {
  dialogVisible,
  saveLoading,
  formRef,
  formData,
  formRules,
  openAddModal,
  saveTest
} = useColorVisionForm(
  personnelList.value,
  getMockTests,
  saveMockTests,
  loadTests
)

// ===== 详情管理 =====
const {
  viewDialogVisible,
  currentViewTest,
  viewTest
} = useColorVisionDetail()

// 表格列配置
const tableColumns = [
  { prop: 'personnelName', label: '人员', minWidth: 120 },
  { prop: 'personnelPosition', label: '职位', minWidth: 120 },
  { prop: 'testDate', label: '检查日期', minWidth: 120 },
  {
    prop: 'testMethod',
    label: '检查方式',
    minWidth: 180,
    formatter: (v: string) => getTestMethodText(v)
  },
  {
    prop: 'colorVisionType',
    label: '色觉类型',
    minWidth: 140,
    formatter: (v: string) => getVisionTypeText(v)
  },
  { prop: 'expiryDate', label: '有效期至', minWidth: 120 },
  {
    prop: 'status',
    label: '状态',
    minWidth: 100,
    formatter: (_: any, row: any) => getStatusText(row.expiryDate),
    tag: { type: (_: any, row: any) => getStatusType(row.expiryDate) }
  }
]

// ===== 初始化 =====
onMounted(() => {
  loadPersonnel()
  loadTests()
})
</script>

<style scoped lang="scss">
.color-vision-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);
}

.page-alert {
  margin: 1rem 2rem;
}

.page-stats {
  padding: 1.5rem 2rem;
}

.table-title {
  font-size: 1rem;
  font-weight: 600;
  color: var(--medical-blue);
}

.w-full {
  width: 100%;
}

.text-success {
  color: #10b981;
  font-weight: 600;
  background: rgba(16, 185, 129, 0.1);
  padding: 2px 8px;
  border-radius: 4px;
}

.text-danger {
  color: #ef4444;
  font-weight: 600;
  background: rgba(239, 68, 68, 0.1);
  padding: 2px 8px;
  border-radius: 4px;
}
</style>
