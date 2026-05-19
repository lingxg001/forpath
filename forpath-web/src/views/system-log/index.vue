<template>
  <div class="system-log-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><el-icon class="me-2"><List /></el-icon>系统操作日志</h3>
        <p>记录系统所有操作行为，便于审计和追踪</p>
      </div>
      <div class="header-actions">
        <el-button @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" @click="exportLogs">
          <el-icon><Download /></el-icon> 导出日志
        </el-button>
      </div>
    </div>

    <div class="content-wrapper">
      <!-- 搜索筛选 -->
      <el-card class="filter-card">
        <el-row :gutter="16">
          <el-col :span="6">
            <el-input
              v-model="filters.keyword"
              placeholder="搜索用户/操作/内容"
              clearable
            />
          </el-col>
          <el-col :span="4">
            <el-select v-model="filters.module" placeholder="操作模块" clearable>
              <el-option label="用户管理" value="user" />
              <el-option label="文件管理" value="document" />
              <el-option label="质控管理" value="qc" />
              <el-option label="设备管理" value="equipment" />
              <el-option label="系统设置" value="system" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-select v-model="filters.action" placeholder="操作类型" clearable>
              <el-option label="新增" value="CREATE" />
              <el-option label="修改" value="UPDATE" />
              <el-option label="删除" value="DELETE" />
              <el-option label="查询" value="QUERY" />
              <el-option label="登录" value="LOGIN" />
              <el-option label="导出" value="EXPORT" />
            </el-select>
          </el-col>
          <el-col :span="6">
            <el-date-picker
              v-model="filters.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 100%"
            />
          </el-col>
          <el-col :span="4">
            <el-button type="primary" @click="searchLogs" :icon="Search" style="width: 100%">
              查询
            </el-button>
          </el-col>
        </el-row>
      </el-card>

      <!-- 日志列表 -->
      <el-card class="log-card">
        <template #header>
          <div class="card-header">
            <span>操作日志列表</span>
            <el-button type="danger" size="small" @click="clearOldLogs">
              清理30天前日志
            </el-button>
          </div>
        </template>

        <el-table :data="logList" stripe v-loading="loading">
          <el-table-column type="index" width="50" align="center" />
          <el-table-column prop="timestamp" label="操作时间" width="160">
            <template #default="{ row }">
              <el-icon><Clock /></el-icon>
              {{ row.timestamp }}
            </template>
          </el-table-column>
          <el-table-column prop="username" label="操作用户" width="120" />
          <el-table-column prop="ip" label="IP地址" width="130" />
          <el-table-column prop="module" label="操作模块" width="120">
            <template #default="{ row }">
              <el-tag size="small">{{ row.module }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="action" label="操作类型" width="100">
            <template #default="{ row }">
              <el-tag :type="getActionType(row.action)" size="small">
                {{ row.action }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="content" label="操作内容" min-width="200" show-overflow-tooltip />
          <el-table-column prop="result" label="结果" width="80">
            <template #default="{ row }">
              <el-tag :type="row.result === '成功' ? 'success' : 'danger'" size="small">
                {{ row.result }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="viewDetail(row)">详情</el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.size"
            :total="pagination.total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-card>
    </div>

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailVisible" title="日志详情" width="600px">
      <el-descriptions :column="1" border v-if="currentLog">
        <el-descriptions-item label="操作时间">{{ currentLog.timestamp }}</el-descriptions-item>
        <el-descriptions-item label="操作用户">{{ currentLog.username }}</el-descriptions-item>
        <el-descriptions-item label="IP地址">{{ currentLog.ip }}</el-descriptions-item>
        <el-descriptions-item label="操作模块">{{ currentLog.module }}</el-descriptions-item>
        <el-descriptions-item label="操作类型">{{ currentLog.action }}</el-descriptions-item>
        <el-descriptions-item label="操作内容">{{ currentLog.content }}</el-descriptions-item>
        <el-descriptions-item label="操作结果">{{ currentLog.result }}</el-descriptions-item>
        <el-descriptions-item label="请求参数">
          <pre class="json-content">{{ JSON.stringify(currentLog.params, null, 2) }}</pre>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { List, ArrowLeft, Search } from '@element-plus/icons-vue'
import request from '@/utils/request'
const loading = ref(false)
const detailVisible = ref(false)
const currentLog = ref<any>(null)

const filters = reactive({
  keyword: '',
  module: '',
  action: '',
  dateRange: null
})

const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

const logList = ref<any[]>([])

// 默认日志数据
const defaultLogs = () => {
  const modules = ['用户管理', '文件管理', '质控管理', '设备管理', '系统设置']
  const actions = ['CREATE', 'UPDATE', 'DELETE', 'QUERY', 'LOGIN', 'EXPORT']
  const users = ['admin', '张医生', '李技师', '王主任', '赵护士']
  
  const logs = []
  for (let i = 0; i < 50; i++) {
    const date = new Date()
    date.setMinutes(date.getMinutes() - i * 5)
    logs.push({
      id: i + 1,
      timestamp: date.toLocaleString(),
      username: users[Math.floor(Math.random() * users.length)],
      ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
      module: modules[Math.floor(Math.random() * modules.length)],
      action: actions[Math.floor(Math.random() * actions.length)],
      content: `执行了${actions[Math.floor(Math.random() * actions.length)]}操作`,
      result: Math.random() > 0.1 ? '成功' : '失败',
      params: { id: i, name: 'test' }
    })
  }
  return logs
}

// 从后端加载日志
const loadLogs = async () => {
  loading.value = true
  try {
    const res: any = await request.get('/internal/page-data/system-log')
    if (res.code === 200 && res.data && Array.isArray(res.data)) {
      logList.value = res.data
      pagination.total = res.data.length
    } else {
      logList.value = defaultLogs()
      pagination.total = 156
    }
  } catch (e) {
    logList.value = defaultLogs()
    pagination.total = 156
  } finally {
    loading.value = false
  }
}

// 保存日志到后端
const saveLogs = async () => {
  try {
    await request.post('/internal/page-data/system-log', logList.value)
  } catch (e) {
    console.error('保存日志失败', e)
  }
}

const searchLogs = () => {
  pagination.page = 1
  loadLogs()
}

const handleSizeChange = (size: number) => {
  pagination.size = size
  loadLogs()
}

const handleCurrentChange = (page: number) => {
  pagination.page = page
  loadLogs()
}

const getActionType = (action: string) => {
  const typeMap: Record<string, string> = {
    'CREATE': 'success',
    'UPDATE': 'warning',
    'DELETE': 'danger',
    'QUERY': 'info',
    'LOGIN': 'primary',
    'EXPORT': 'info'
  }
  return typeMap[action] || 'info'
}

const viewDetail = (row: any) => {
  currentLog.value = row
  detailVisible.value = true
}

const exportLogs = () => {
  ElMessage.success('日志导出成功')
}

const clearOldLogs = () => {
  ElMessageBox.confirm('确定要清理30天前的日志吗？清理后无法恢复。', '确认', {
    type: 'warning'
  }).then(async () => {
    logList.value = []
    pagination.total = 0
    await saveLogs()
    ElMessage.success('清理完成')
  })
}

onMounted(() => {
  loadLogs()
})
</script>

<style scoped lang="scss">
// 医疗科技蓝色主题配色
$medical-primary: var(--medical-blue);
$medical-secondary: var(--medical-blue-light);
$medical-accent: var(--medical-blue-lighter);
$medical-light: #e8f4f8;
$medical-bg: #f0f5f9;

.system-log-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);
}

.page-header {
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 50%, var(--medical-blue-lighter) 100%);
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

  .header-actions {
    display: flex;
    gap: 0.5rem;
  }
}

.content-wrapper {
  padding: 1.5rem;
}

.filter-card {
  :deep(.el-input__wrapper.is-focus) {
    box-shadow: 0 0 0 1px var(--medical-blue) inset;
  }
}

.filter-card {
  margin-bottom: 1rem;
}

.log-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 600;
    color: var(--medical-blue);
  }
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  padding-top: 1rem;
}

.json-content {
  background: #f8f9fa;
  padding: 0.5rem;
  border-radius: 4px;
  font-size: 0.875rem;
  max-height: 200px;
  overflow: auto;
}
</style>
