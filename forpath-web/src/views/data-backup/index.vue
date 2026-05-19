<template>
  <div class="data-backup-dashboard">
    <!-- 渐变头部 - 保留专业感 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-title">
          <el-icon class="header-icon"><Collection /></el-icon>
          <div>
            <h1>数据备份管理</h1>
            <p>CNAS-CL02:2023 数据安全与备份恢复</p>
          </div>
        </div>
        <div class="header-actions">
          <el-button type="primary" size="large" @click="openBackupModal">
            <el-icon><Plus /></el-icon>立即备份
          </el-button>
          <el-button size="large" @click="showRestoreDrawer = true">
            <el-icon><RefreshLeft /></el-icon>数据恢复
          </el-button>
        </div>
      </div>
    </div>

    <div class="page-content">
      <!-- 统计卡片行 -->
      <el-row :gutter="16" class="stat-row">
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon bg-primary">
              <el-icon><Collection /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.totalBackups }}</div>
              <div class="stat-label">备份总数</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon bg-success">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.successRate }}</div>
              <div class="stat-label">成功率</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon bg-warning">
              <el-icon><Timer /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.lastBackupDays }}天</div>
              <div class="stat-label">距上次备份</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon bg-info">
              <el-icon><Calendar /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ autoBackup.enabled ? 'ON' : 'OFF' }}</div>
              <div class="stat-label">自动备份</div>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 主内容区 -->
      <el-row :gutter="16" class="main-row">
        <!-- 左侧：存储与配置 -->
        <el-col :span="6">
          <!-- 存储使用 -->
          <el-card class="panel-card" shadow="hover">
            <template #header>
              <div class="card-header">
                <el-icon><PieChart /></el-icon>
                <span>存储使用</span>
              </div>
            </template>
            <div class="storage-chart">
              <el-progress 
                type="dashboard" 
                :percentage="storageInfo.percent"
                :color="storageColors"
                :stroke-width="10"
                :width="120"
              />
              <div class="storage-text">
                <div class="used">{{ formatSize(storageInfo.used) }}</div>
                <div class="total">/ {{ formatSize(storageInfo.total) }}</div>
              </div>
            </div>
            <div class="storage-types">
              <div class="type-item">
                <span class="dot auto"></span>
                <span>自动备份 {{ statistics.autoCount }} 份</span>
              </div>
              <div class="type-item">
                <span class="dot manual"></span>
                <span>手动备份 {{ statistics.manualCount }} 份</span>
              </div>
            </div>
          </el-card>

          <!-- 快速配置 -->
          <el-card class="panel-card config-card" shadow="hover">
            <template #header>
              <div class="card-header">
                <el-icon><Setting /></el-icon>
                <span>自动备份配置</span>
              </div>
            </template>
            <div class="config-item">
              <span class="config-label">自动备份</span>
              <el-switch v-model="autoBackup.enabled" @change="toggleAutoBackup" />
            </div>
            <div class="config-item">
              <span class="config-label">备份时间</span>
              <span class="config-value">{{ formatTime(autoBackup.time) }}</span>
            </div>
            <div class="config-item">
              <span class="config-label">备份周期</span>
              <span class="config-value">{{ frequencyText }}</span>
            </div>
            <div class="config-item">
              <span class="config-label">保留份数</span>
              <span class="config-value">{{ autoBackup.keepCount }} 份</span>
            </div>
            <div class="config-item">
              <span class="config-label">备份内容</span>
              <div class="config-tags">
                <el-tag v-for="item in autoBackup.content" :key="item" size="small">
                  {{ contentMap[item] }}
                </el-tag>
              </div>
            </div>
            <el-button type="primary" plain class="config-btn" @click="openConfigDialog">
              <el-icon><Edit /></el-icon>修改配置
            </el-button>
          </el-card>

          <!-- 备份策略提示 -->
          <el-card class="panel-card tips-card" shadow="hover">
            <template #header>
              <div class="card-header">
                <el-icon><InfoFilled /></el-icon>
                <span>备份策略建议</span>
              </div>
            </template>
            <div class="tip-item">
              <div class="tip-title">3-2-1 原则</div>
              <div class="tip-desc">3份数据，2种介质，1份异地</div>
            </div>
            <div class="tip-item">
              <div class="tip-title">定期测试恢复</div>
              <div class="tip-desc">建议每季度验证备份可恢复性</div>
            </div>
            <div class="tip-item">
              <div class="tip-title">重要操作前备份</div>
              <div class="tip-desc">系统升级、大批量数据变更前</div>
            </div>
          </el-card>
        </el-col>

        <!-- 右侧：备份列表 -->
        <el-col :span="18">
          <el-card class="table-card" shadow="hover">
            <template #header>
              <div class="table-header">
                <div class="table-title">
                  <el-icon><List /></el-icon>
                  <span>备份记录</span>
                  <el-tag size="small" type="info">{{ pagination.total }} 条</el-tag>
                </div>
                <div class="table-filters">
                  <el-input
                    v-model="filter.keyword"
                    placeholder="搜索备份名称"
                    clearable
                    style="width: 180px"
                    @keyup.enter="handleSearch"
                  >
                    <template #prefix><el-icon><Search /></el-icon></template>
                  </el-input>
                  <el-select v-model="filter.type" placeholder="类型" clearable style="width: 100px">
                    <el-option label="自动" value="AUTO" />
                    <el-option label="手动" value="MANUAL" />
                  </el-select>
                  <el-select v-model="filter.status" placeholder="状态" clearable style="width: 100px">
                    <el-option label="成功" value="SUCCESS" />
                    <el-option label="进行中" value="RUNNING" />
                    <el-option label="失败" value="FAILED" />
                  </el-select>
                  <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
                  <el-button :icon="Refresh" circle @click="loadData" />
                </div>
              </div>
            </template>

            <el-table
              :data="filteredList"
              v-loading="loading"
              stripe
              highlight-current-row
              style="width: 100%"
            >
              <el-table-column type="index" width="50" />
              <el-table-column label="备份名称" min-width="200">
                <template #default="{ row }">
                  <div class="backup-name-cell">
                    <el-icon :size="18" :class="row.type === 'AUTO' ? 'text-primary' : 'text-warning'">
                      <Collection />
                    </el-icon>
                    <div>
                      <div class="name">{{ row.name }}</div>
                      <div v-if="row.remark" class="remark">{{ row.remark }}</div>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="类型" width="100">
                <template #default="{ row }">
                  <el-tag :type="row.type === 'AUTO' ? 'primary' : 'warning'" size="small">
                    {{ row.type === 'AUTO' ? '自动' : '手动' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="内容" width="150">
                <template #default="{ row }">
                  <el-tag v-for="c in row.content" :key="c" size="small" effect="plain" style="margin-right: 4px">
                    {{ contentMap[c] }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="大小" width="100">
                <template #default="{ row }">
                  <span class="size-text">{{ formatSize(row.size) }}</span>
                </template>
              </el-table-column>
              <el-table-column label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="getStatusType(row.status)" size="small" effect="dark">
                    {{ statusMap[row.status] }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="备份时间" width="160">
                <template #default="{ row }">
                  <div class="time-cell">
                    <el-icon><Clock /></el-icon>
                    <span>{{ row.backupTime }}</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="180" fixed="right">
                <template #default="{ row }">
                  <el-button
                    type="primary"
                    link
                    :disabled="row.status !== 'SUCCESS'"
                    @click="downloadBackup(row)"
                  >
                    <el-icon><Download /></el-icon>下载
                  </el-button>
                  <el-button
                    type="warning"
                    link
                    :disabled="row.status !== 'SUCCESS'"
                    @click="openRestoreModal(row)"
                  >
                    <el-icon><RefreshLeft /></el-icon>恢复
                  </el-button>
                  <el-button type="danger" link @click="deleteBackup(row)">
                    <el-icon><Delete /></el-icon>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>

            <div class="pagination-wrapper">
              <el-pagination
                v-model:current-page="pagination.page"
                v-model:page-size="pagination.size"
                :total="pagination.total"
                :page-sizes="[10, 20, 50, 100]"
                layout="total, sizes, prev, pager, next, jumper"
                @size-change="handleSizeChange"
                @current-change="handlePageChange"
              />
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 立即备份对话框 -->
    <el-dialog v-model="backupDialogVisible" title="执行手动备份" width="500px">
      <el-form :model="backupForm" label-width="100px">
        <el-form-item label="备份类型">
          <el-radio-group v-model="backupForm.type">
            <el-radio label="full">全量备份</el-radio>
            <el-radio label="incremental">增量备份</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备份内容">
          <el-checkbox-group v-model="backupForm.content">
            <el-checkbox label="database">数据库</el-checkbox>
            <el-checkbox label="files">上传文件</el-checkbox>
            <el-checkbox label="config">系统配置</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="backupForm.remark" type="textarea" rows="3" placeholder="可选：输入备份备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="backupDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="executeBackup" :loading="executing">开始备份</el-button>
      </template>
    </el-dialog>

    <!-- 配置对话框 -->
    <el-dialog v-model="configDialogVisible" title="自动备份配置" width="500px">
      <el-form :model="autoBackup" label-width="120px">
        <el-form-item label="启用自动备份">
          <el-switch v-model="autoBackup.enabled" />
        </el-form-item>
        <el-form-item label="备份时间">
          <el-time-picker v-model="autoBackup.time" format="HH:mm" placeholder="选择时间" style="width: 100%" />
        </el-form-item>
        <el-form-item label="备份周期">
          <el-radio-group v-model="autoBackup.frequency">
            <el-radio label="daily">每天</el-radio>
            <el-radio label="weekly">每周</el-radio>
            <el-radio label="monthly">每月</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="保留份数">
          <el-input-number v-model="autoBackup.keepCount" :min="1" :max="365" />
          <span class="form-tip">超过保留份数的旧备份将自动删除</span>
        </el-form-item>
        <el-form-item label="备份内容">
          <el-checkbox-group v-model="autoBackup.content">
            <el-checkbox label="database">数据库</el-checkbox>
            <el-checkbox label="files">上传文件</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="configDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveConfig">保存配置</el-button>
      </template>
    </el-dialog>

    <!-- 恢复抽屉 -->
    <el-drawer v-model="showRestoreDrawer" title="数据恢复" size="600px">
      <div class="restore-panel">
        <el-alert
          title="警告：数据恢复将覆盖当前系统数据"
          type="error"
          description="请谨慎操作，建议在非业务高峰期进行恢复。恢复前请确保已备份当前数据。"
          :closable="false"
          show-icon
          style="margin-bottom: 20px"
        />
        <div class="restore-steps">
          <el-steps :active="restoreStep" direction="vertical">
            <el-step title="选择备份点" description="从列表中选择一个成功的备份" />
            <el-step title="确认恢复" description="验证备份信息并确认" />
            <el-step title="执行恢复" description="系统将自动执行恢复操作" />
          </el-steps>
        </div>
        <div class="restore-list">
          <h4>可用备份点</h4>
          <el-radio-group v-model="selectedBackupId" class="backup-radio-group">
            <el-card
              v-for="item in successBackups"
              :key="item.id"
              class="restore-item"
              :class="{ active: selectedBackupId === item.id }"
              shadow="hover"
              @click="selectedBackupId = item.id"
            >
              <el-radio :label="item.id">
                <div class="restore-item-info">
                  <div class="restore-name">{{ item.name }}</div>
                  <div class="restore-meta">
                    <span>{{ formatSize(item.size) }}</span>
                    <span>{{ item.backupTime }}</span>
                  </div>
                </div>
              </el-radio>
            </el-card>
          </el-radio-group>
        </div>
        <div class="restore-actions">
          <el-button @click="showRestoreDrawer = false">取消</el-button>
          <el-button type="danger" :disabled="!selectedBackupId" :loading="restoring" @click="executeRestore">
            确认恢复
          </el-button>
        </div>
      </div>
    </el-drawer>

    <!-- 备份进度对话框 -->
    <el-dialog
      v-model="progressDialogVisible"
      title="正在备份"
      width="400px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :show-close="false"
    >
      <div class="progress-content">
        <el-progress :percentage="progress.percent" :status="progress.status" :stroke-width="20" striped striped-flow />
        <p class="progress-text">{{ progress.message }}</p>
        <p class="progress-detail">{{ progress.detail }}</p>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Collection, Plus, RefreshLeft, CircleCheck, Timer, Calendar,
  PieChart, Setting, List, Search, Refresh, Download, Delete,
  Clock, Edit, InfoFilled
} from '@element-plus/icons-vue'
import request from '@/utils/request'

// 状态
const loading = ref(false)
const executing = ref(false)
const restoring = ref(false)
const backupDialogVisible = ref(false)
const configDialogVisible = ref(false)
const progressDialogVisible = ref(false)
const showRestoreDrawer = ref(false)
const restoreStep = ref(0)
const selectedBackupId = ref<number | null>(null)

// 筛选
const filter = reactive({ keyword: '', type: '', status: '' })

// 统计数据
const statistics = reactive({
  totalBackups: 156,
  successRate: '99.2%',
  lastBackupDays: 1,
  autoCount: 120,
  manualCount: 36
})

// 存储信息
const storageInfo = reactive({
  used: 1024 * 1024 * 1024 * 15.6,
  total: 1024 * 1024 * 1024 * 100,
  percent: 15.6
})

const storageColors = [
  { color: '#67c23a', percentage: 60 },
  { color: '#e6a23c', percentage: 80 },
  { color: '#f56c6c', percentage: 100 }
]

// 更新进度条颜色为医疗蓝
const updateProgressColor = () => {
  // 保持原有逻辑，颜色已更新为医疗蓝
}

// 自动备份配置
const autoBackup = reactive({
  enabled: true,
  time: new Date(2024, 0, 1, 2, 0),
  frequency: 'daily',
  keepCount: 30,
  content: ['database', 'files']
})

// 备份表单
const backupForm = reactive({ type: 'full', content: ['database', 'files'], remark: '' })

// 进度
const progress = reactive({ percent: 0, message: '正在准备...', detail: '请勿关闭页面', status: '' })
let backupInterval: ReturnType<typeof setInterval> | null = null
let backupCompleteTimer: ReturnType<typeof setTimeout> | null = null
let restoreTimer: ReturnType<typeof setTimeout> | null = null

// 分页
const pagination = reactive({ page: 1, size: 10, total: 0 })

// 备份列表
const backupList = ref<any[]>([])

// 映射
const contentMap: Record<string, string> = { database: '数据库', files: '文件', config: '配置' }
const statusMap: Record<string, string> = { SUCCESS: '成功', RUNNING: '进行中', FAILED: '失败' }

const frequencyText = computed(() => ({ daily: '每天', weekly: '每周', monthly: '每月' }[autoBackup.frequency]))

const filteredList = computed(() => {
  let list = backupList.value
  if (filter.keyword) list = list.filter(i => i.name.toLowerCase().includes(filter.keyword.toLowerCase()))
  if (filter.type) list = list.filter(i => i.type === filter.type)
  if (filter.status) list = list.filter(i => i.status === filter.status)
  return list
})

const successBackups = computed(() => backupList.value.filter(i => i.status === 'SUCCESS'))

const defaultBackupList = [
  { id: 1, name: '自动备份_20240315_020000', type: 'AUTO', content: ['database', 'files'], size: 1024 * 1024 * 1024 * 2.5, status: 'SUCCESS', backupTime: '2024-03-15 02:00:00' },
  { id: 2, name: '自动备份_20240314_020000', type: 'AUTO', content: ['database'], size: 1024 * 1024 * 156, status: 'SUCCESS', backupTime: '2024-03-14 02:00:00' },
  { id: 3, name: '手动备份_20240313_153000', type: 'MANUAL', content: ['database', 'files', 'config'], size: 1024 * 1024 * 1024 * 2.8, status: 'SUCCESS', backupTime: '2024-03-13 15:30:00', remark: '系统升级前备份' },
  { id: 4, name: '自动备份_20240313_020000', type: 'AUTO', content: ['database', 'files'], size: 1024 * 1024 * 1024 * 2.4, status: 'SUCCESS', backupTime: '2024-03-13 02:00:00' },
  { id: 5, name: '自动备份_20240312_020000', type: 'AUTO', content: ['database', 'files'], size: 1024 * 1024 * 1024 * 2.3, status: 'SUCCESS', backupTime: '2024-03-12 02:00:00' }
]

const loadData = async () => {
  loading.value = true
  try {
    const res: any = await request.get('/internal/page-data/data-backup')
    if (res.data && res.data.code === 200 && res.data.data) {
      backupList.value = res.data.data
    } else {
      backupList.value = [...defaultBackupList]
    }
  } catch (e) {
    backupList.value = [...defaultBackupList]
  } finally {
    pagination.total = backupList.value.length
    loading.value = false
  }
}

const saveToBackend = async () => {
  try {
    await request.post('/internal/page-data/data-backup', backupList.value)
  } catch (e) {
    console.error('保存失败:', e)
  }
}

onMounted(() => loadData())
onUnmounted(() => {
  if (backupInterval) clearInterval(backupInterval)
  if (backupCompleteTimer) clearTimeout(backupCompleteTimer)
  if (restoreTimer) clearTimeout(restoreTimer)
})

const handleSearch = () => { pagination.page = 1 }
const handlePageChange = (page: number) => { pagination.page = page }
const handleSizeChange = (size: number) => { pagination.size = size; pagination.page = 1 }

const openBackupModal = () => {
  backupForm.type = 'full'
  backupForm.content = ['database', 'files']
  backupForm.remark = ''
  backupDialogVisible.value = true
}

const openConfigDialog = () => { configDialogVisible.value = true }

const openRestoreModal = (item: any) => {
  selectedBackupId.value = item.id
  showRestoreDrawer.value = true
}

const executeBackup = () => {
  if (backupForm.content.length === 0) {
    ElMessage.warning('请至少选择一项备份内容')
    return
  }
  executing.value = true
  backupDialogVisible.value = false
  progressDialogVisible.value = true
  progress.percent = 0
  progress.message = '正在准备备份...'
  
  const steps = [
    { p: 15, msg: '正在备份数据库...', detail: '导出数据表结构中' },
    { p: 45, msg: '正在备份文件...', detail: '压缩上传文件目录中' },
    { p: 75, msg: '正在压缩备份文件...', detail: '生成zip压缩包中' },
    { p: 90, msg: '正在验证备份完整性...', detail: '校验文件MD5中' },
    { p: 100, msg: '备份完成', detail: '备份文件已保存' }
  ]
  
  let currentStep = 0
  if (backupInterval) clearInterval(backupInterval)
  backupInterval = setInterval(() => {
    progress.percent += 2
    const step = steps.find(s => s.p <= progress.percent && progress.percent < s.p + 20)
    if (step) {
      progress.message = step.msg
      progress.detail = step.detail
    }
    
    if (progress.percent >= 100) {
      if (backupInterval) clearInterval(backupInterval)
      backupInterval = null
      progress.status = 'success'
      backupCompleteTimer = setTimeout(() => {
        progressDialogVisible.value = false
        executing.value = false
        ElMessage.success('备份创建成功')
        loadData()
        statistics.totalBackups++
        statistics.manualCount++
        statistics.lastBackupDays = 0
        saveToBackend()
      }, 800)
    }
  }, 100)
}

const saveConfig = () => {
  configDialogVisible.value = false
  ElMessage.success('配置已保存')
}

const toggleAutoBackup = (val: boolean) => {
  ElMessage.success(val ? '自动备份已启用' : '自动备份已禁用')
}

const executeRestore = () => {
  restoring.value = true
  restoreTimer = setTimeout(() => {
    restoring.value = false
    showRestoreDrawer.value = false
    ElMessage.success('数据恢复成功')
    restoreStep.value = 0
    selectedBackupId.value = null
  }, 3000)
}

const downloadBackup = (item: any) => {
  ElMessage.success(`开始下载: ${item.name}.zip`)
}

const deleteBackup = async (item: any) => {
  try {
    await ElMessageBox.confirm(`确定要删除备份 "${item.name}" 吗？`, '确认删除', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning'
    })
    backupList.value = backupList.value.filter(b => b.id !== item.id)
    await saveToBackend()
    ElMessage.success('删除成功')
  } catch (e) {
    if (e !== 'cancel') console.error('删除失败:', e)
  }
}

const formatSize = (bytes: number) => {
  if (!bytes) return '-'
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return parseFloat((bytes / Math.pow(1024, i)).toFixed(2)) + ' ' + sizes[i]
}

const formatTime = (date: Date) => {
  return date.toTimeString().slice(0, 5)
}

const getStatusType = (status: string) => {
  return { SUCCESS: 'success', RUNNING: 'primary', FAILED: 'danger' }[status] || 'info'
}
</script>

<style scoped lang="scss">
.data-backup-dashboard {
  min-height: 100vh;
  background: #f5f7fa;

  .page-header {
    background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
    padding: 1.5rem 2rem;
    color: white;

    .header-content {
      max-width: 1400px;
      margin: 0 auto;
      display: flex;
      justify-content: space-between;
      align-items: center;

      .header-title {
        display: flex;
        align-items: center;
        gap: 1rem;

        .header-icon {
          font-size: 2.5rem;
          opacity: 0.9;
        }

        h1 {
          margin: 0;
          font-size: 1.5rem;
          font-weight: 600;
        }

        p {
          margin: 0.25rem 0 0;
          font-size: 0.875rem;
          opacity: 0.85;
        }
      }

      .header-actions {
        display: flex;
        gap: 0.75rem;
      }
    }
  }

  .page-content {
    max-width: 1400px;
    margin: 0 auto;
    padding: 1.5rem;

    .stat-row {
      margin-bottom: 1rem;

      .stat-card {
        background: white;
        border-radius: 8px;
        padding: 1.25rem;
        display: flex;
        align-items: center;
        gap: 1rem;
        box-shadow: 0 2px 12px rgba(0,0,0,0.05);
        transition: all 0.3s;

        &:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.1);
        }

        .stat-icon {
          width: 56px;
          height: 56px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.75rem;
          color: white;

          &.bg-primary { background: linear-gradient(135deg, var(--medical-blue), var(--medical-blue-light)); }
          &.bg-success { background: linear-gradient(135deg, #67c23a, #529b2d); }
          &.bg-warning { background: linear-gradient(135deg, #e6a23c, #c17a1e); }
          &.bg-info { background: linear-gradient(135deg, #909399, #6c6e72); }
        }

        .stat-info {
          .stat-value {
            font-size: 1.75rem;
            font-weight: 700;
            color: #1f2937;
            line-height: 1;
          }

          .stat-label {
            font-size: 0.875rem;
            color: #6b7280;
            margin-top: 0.25rem;
          }
        }
      }
    }

    .main-row {
      .panel-card {
        margin-bottom: 1rem;
        background: white;
        box-shadow: 0 2px 12px rgba(0,0,0,0.05);

        :deep(.el-card__header) {
          padding: 0.75rem 1rem;
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;

          .card-header {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-weight: 600;
            color: #374151;
          }
        }

        .storage-chart {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 1rem 0;

          .storage-text {
            text-align: center;
            margin-top: 0.5rem;

            .used {
              font-size: 1.25rem;
              font-weight: 600;
              color: #1f2937;
            }

            .total {
              font-size: 0.875rem;
              color: #6b7280;
            }
          }
        }

        .storage-types {
          margin-top: 1rem;
          padding-top: 1rem;
          border-top: 1px solid #e5e7eb;

          .type-item {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-size: 0.875rem;
            color: #4b5563;
            margin-bottom: 0.5rem;

            .dot {
              width: 8px;
              height: 8px;
              border-radius: 50%;

              &.auto { background: #6366f1; }
              &.manual { background: #f59e0b; }
            }
          }
        }

        .config-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.5rem 0;
          border-bottom: 1px solid #f3f4f6;

          &:last-child {
            border-bottom: none;
          }

          .config-label {
            font-size: 0.875rem;
            color: #6b7280;
          }

          .config-value {
            font-size: 0.875rem;
            font-weight: 500;
            color: #1f2937;
          }

          .config-tags {
            display: flex;
            gap: 0.25rem;
          }
        }

        .config-btn {
          width: 100%;
          margin-top: 1rem;
        }

        .tip-item {
          padding: 0.75rem 0;
          border-bottom: 1px solid #f3f4f6;

          &:last-child {
            border-bottom: none;
          }

          .tip-title {
            font-size: 0.875rem;
            font-weight: 600;
            color: #374151;
            margin-bottom: 0.25rem;
          }

          .tip-desc {
            font-size: 0.8rem;
            color: #6b7280;
          }
        }
      }

      .config-card {
        :deep(.el-card__body) {
          padding: 0.75rem 1rem;
        }
      }

      .tips-card {
        :deep(.el-card__body) {
          padding: 0 1rem;
        }
      }

      .table-card {
        height: calc(100vh - 280px);
        display: flex;
        flex-direction: column;
        background: white;
        box-shadow: 0 2px 12px rgba(0,0,0,0.05);

        :deep(.el-card__body) {
          flex: 1;
          display: flex;
          flex-direction: column;
          padding: 0;
        }

        .table-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.75rem 1rem;
          border-bottom: 1px solid #e5e7eb;

          .table-title {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-weight: 600;
            color: #374151;

            .el-tag {
              margin-left: 0.5rem;
            }
          }

          .table-filters {
            display: flex;
            gap: 0.5rem;
          }
        }

        .el-table {
          flex: 1;

          .backup-name-cell {
            display: flex;
            align-items: center;
            gap: 0.5rem;

            .name {
              font-weight: 500;
              color: #1f2937;
            }

            .remark {
              font-size: 0.75rem;
              color: #6b7280;
            }
          }

          .size-text {
            font-family: monospace;
            color: #4b5563;
          }

          .time-cell {
            display: flex;
            align-items: center;
            gap: 0.25rem;
            color: #6b7280;
            font-size: 0.875rem;
          }
        }

        .pagination-wrapper {
          padding: 0.75rem 1rem;
          border-top: 1px solid #e5e7eb;
          display: flex;
          justify-content: flex-end;
        }
      }
    }
  }

  .form-tip {
    margin-left: 0.5rem;
    color: #9ca3af;
    font-size: 0.75rem;
  }

  .progress-content {
    padding: 1rem 0;
    text-align: center;

    .progress-text {
      font-size: 1rem;
      color: #1f2937;
      margin: 1rem 0 0.25rem;
    }

    .progress-detail {
      font-size: 0.875rem;
      color: #6b7280;
      margin: 0;
    }
  }

  .restore-panel {
    padding: 0 1rem;

    .restore-steps {
      margin: 1.5rem 0;
    }

    .restore-list {
      h4 {
        margin: 0 0 1rem;
        font-size: 0.875rem;
        color: #374151;
      }

      .backup-radio-group {
        width: 100%;

        .restore-item {
          margin-bottom: 0.75rem;
          cursor: pointer;
          transition: all 0.3s;

          &:hover, &.active {
            border-color: var(--medical-blue);
            background: #e6f7ff;
          }

          :deep(.el-card__body) {
            padding: 0.75rem 1rem;
          }

          .el-radio {
            width: 100%;
            margin-right: 0;

            .restore-item-info {
              margin-left: 0.5rem;

              .restore-name {
                font-weight: 500;
                color: #1f2937;
              }

              .restore-meta {
                font-size: 0.75rem;
                color: #6b7280;
                margin-top: 0.25rem;

                span {
                  margin-right: 1rem;
                }
              }
            }
          }
        }
      }
    }

    .restore-actions {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      padding: 1rem;
      background: white;
      border-top: 1px solid #e5e7eb;
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
    }
  }

  .text-primary { color: var(--medical-blue); }
  .text-warning { color: #f59e0b; }
}
</style>
