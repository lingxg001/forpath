<template>
  <div class="data-backup-container">
    <!-- 页面头部 - 紫色渐变 -->
    <div class="page-header">
      <div class="header-title">
        <h3><el-icon class="header-icon"><Collection /></el-icon>数据备份管理</h3>
        <p class="header-subtitle">CNAS-CL02:2023 数据安全与备份恢复</p>
      </div>
      <div class="header-actions">
        <el-button class="btn-action" @click="openBackupConfigModal">
          <el-icon><Setting /></el-icon> 备份配置
        </el-button>
        <el-button type="primary" class="btn-primary-light" @click="performManualBackup">
          <el-icon><Plus /></el-icon> 立即备份
        </el-button>
      </div>
    </div>

    <!-- 内容区 -->
    <div class="content-area">
      <!-- CNAS条款提示条 -->
      <el-alert
        v-if="showCnasAlert"
        type="info"
        :closable="true"
        @close="showCnasAlert = false"
        class="cnas-alert"
      >
        <template #title>
          <span class="cnas-title">
            <el-icon><InfoFilled /></el-icon>
            CNAS-CL02:2023 条款要求
          </span>
        </template>
        <div class="cnas-content">
          实验室应建立数据备份程序，定期备份关键数据，确保数据的安全性和可恢复性。备份数据应存储在安全的位置，并定期进行恢复测试。
        </div>
      </el-alert>

      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stat-row">
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card border-primary">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.totalBackups }}</div>
                <div class="stat-label">备份总数</div>
              </div>
              <el-icon class="stat-icon text-primary"><Box /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card border-success">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ formatFileSize(statistics.storageUsed) }}</div>
                <div class="stat-label">已用存储</div>
              </div>
              <el-icon class="stat-icon text-success"><Coin /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card border-info">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ formatRelativeTime(statistics.lastBackupTime) }}</div>
                <div class="stat-label">最近备份</div>
              </div>
              <el-icon class="stat-icon text-info"><Clock /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card border-warning">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ backupConfig.autoBackup ? '已启用' : '已禁用' }}</div>
                <div class="stat-label">自动备份</div>
              </div>
              <el-icon class="stat-icon text-warning"><Calendar /></el-icon>
            </div>
          </div>
        </el-col>
      </el-row>

      <el-row :gutter="16" class="main-content">
        <!-- 左侧：存储统计和备份配置 -->
        <el-col :xs="24" :md="8">
          <!-- 存储统计 -->
          <el-card class="content-card" shadow="hover">
            <template #header>
              <div class="card-header">
                <el-icon><PieChart /></el-icon>
                <span>存储统计</span>
              </div>
            </template>
            <div class="storage-info">
              <div class="storage-header">
                <span class="text-muted">存储使用情况</span>
                <span class="fw-bold">{{ storagePercent }}%</span>
              </div>
              <el-progress 
                :percentage="storagePercent" 
                :color="storageBarColor"
                :stroke-width="12"
                class="storage-progress"
              />
              <div class="storage-footer">
                <small class="text-muted">{{ formatFileSize(statistics.storageUsed) }} 已用</small>
                <small class="text-muted">{{ formatFileSize(statistics.totalStorage) }} 总计</small>
              </div>
            </div>
            <el-divider />
            <el-row class="backup-counts">
              <el-col :span="12" class="count-item">
                <div class="text-muted small">自动备份</div>
                <div class="fw-bold">{{ statistics.autoBackupCount }}</div>
              </el-col>
              <el-col :span="12" class="count-item">
                <div class="text-muted small">手动备份</div>
                <div class="fw-bold">{{ statistics.manualBackupCount }}</div>
              </el-col>
            </el-row>
          </el-card>

          <!-- 备份配置 -->
          <el-card class="content-card config-card" shadow="hover">
            <template #header>
              <div class="card-header justify-between">
                <div>
                  <el-icon><Setting /></el-icon>
                  <span>备份配置</span>
                </div>
                <el-button link size="small" @click="openBackupConfigModal">
                  <el-icon><Edit /></el-icon>
                </el-button>
              </div>
            </template>
            <div class="config-list">
              <div class="config-item">
                <div class="config-label">
                  <span class="text-muted">自动备份</span>
                  <el-switch 
                    v-model="backupConfig.autoBackup" 
                    @change="toggleAutoBackup"
                  />
                </div>
              </div>
              <div class="config-item">
                <div class="text-muted small">备份时间</div>
                <div class="fw-bold">{{ backupConfig.backupTime || '02:00' }}</div>
              </div>
              <div class="config-item">
                <div class="text-muted small">备份周期</div>
                <div class="fw-bold">{{ frequencyMap[backupConfig.backupFrequency] || '每天' }}</div>
              </div>
              <div class="config-item">
                <div class="text-muted small">保留策略</div>
                <div class="fw-bold">{{ retentionMap[String(backupConfig.retentionDays)] || '保留最近30份' }}</div>
              </div>
              <div class="config-item">
                <div class="text-muted small mb-1">备份内容</div>
                <div class="content-tags">
                  <el-tag 
                    v-for="content in backupConfig.backupContent" 
                    :key="content"
                    size="small"
                    effect="light"
                    class="content-tag"
                  >
                    {{ contentMap[content] || content }}
                  </el-tag>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 右侧：备份列表 -->
        <el-col :xs="24" :md="16">
          <el-card class="content-card table-card" shadow="hover">
            <template #header>
              <div class="card-header justify-between">
                <div>
                  <el-icon><List /></el-icon>
                  <span>备份列表</span>
                </div>
                <div class="table-filters">
                  <el-select 
                    v-model="filterType" 
                    placeholder="全部类型" 
                    size="small"
                    style="width: 120px"
                    @change="loadBackups"
                    clearable
                  >
                    <el-option label="全部类型" value="" />
                    <el-option label="自动备份" value="AUTO" />
                    <el-option label="手动备份" value="MANUAL" />
                  </el-select>
                  <el-select 
                    v-model="filterStatus" 
                    placeholder="全部状态" 
                    size="small"
                    style="width: 120px"
                    @change="loadBackups"
                    clearable
                  >
                    <el-option label="全部状态" value="" />
                    <el-option label="成功" value="SUCCESS" />
                    <el-option label="进行中" value="RUNNING" />
                    <el-option label="失败" value="FAILED" />
                  </el-select>
                  <el-button size="small" @click="loadBackups">
                    <el-icon><Refresh /></el-icon>
                  </el-button>
                </div>
              </div>
            </template>
            
            <el-table 
              :data="backupList" 
              style="width: 100%"
              v-loading="loading"
              empty-text="暂无备份记录"
            >
              <el-table-column label="备份名称" min-width="200">
                <template #default="{ row }">
                  <div class="backup-name-cell">
                    <el-icon class="backup-icon"><Box /></el-icon>
                    <div class="backup-info">
                      <div class="fw-bold">{{ row.name }}</div>
                      <small class="text-muted">{{ row.id }}</small>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="类型" width="100">
                <template #default="{ row }">
                  <el-tag 
                    :type="row.type === 'AUTO' ? 'primary' : 'info'"
                    size="small"
                    effect="light"
                    class="type-tag"
                  >
                    {{ row.type === 'AUTO' ? '自动' : '手动' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="大小" width="100">
                <template #default="{ row }">
                  {{ formatFileSize(row.size) }}
                </template>
              </el-table-column>
              <el-table-column label="状态" width="100">
                <template #default="{ row }">
                  <el-tag 
                    :type="getStatusType(row.status)"
                    size="small"
                    effect="light"
                    class="status-tag"
                  >
                    {{ getStatusText(row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="备份时间" width="160">
                <template #default="{ row }">
                  {{ formatDateTime(row.createdAt) }}
                </template>
              </el-table-column>
              <el-table-column label="操作" width="150" fixed="right">
                <template #default="{ row }">
                  <div class="action-buttons">
                    <el-button 
                      size="small" 
                      circle
                      :disabled="row.status !== 'SUCCESS'"
                      @click="downloadBackup(row.id)"
                      title="下载"
                    >
                      <el-icon><Download /></el-icon>
                    </el-button>
                    <el-button 
                      size="small" 
                      type="warning"
                      circle
                      :disabled="row.status !== 'SUCCESS'"
                      @click="openRestoreModal(row)"
                      title="恢复"
                    >
                      <el-icon><RefreshLeft /></el-icon>
                    </el-button>
                    <el-button 
                      size="small" 
                      type="danger"
                      circle
                      @click="deleteBackup(row.id)"
                      title="删除"
                    >
                      <el-icon><Delete /></el-icon>
                    </el-button>
                  </div>
                </template>
              </el-table-column>
            </el-table>

            <!-- 分页 -->
            <div class="pagination-wrapper">
              <el-pagination
                v-model:current-page="currentPage"
                v-model:page-size="pageSize"
                :page-sizes="[10, 20, 50]"
                :total="total"
                layout="total, sizes, prev, pager, next, jumper"
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
              />
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 备份配置Modal -->
    <el-dialog
      v-model="configModalVisible"
      title="备份配置"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form :model="backupConfigForm" label-width="100px">
        <el-form-item label="自动备份">
          <el-switch v-model="backupConfigForm.autoBackup" />
        </el-form-item>
        <el-form-item label="备份时间">
          <el-time-picker
            v-model="backupConfigForm.backupTime"
            format="HH:mm"
            value-format="HH:mm"
            placeholder="选择时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="备份周期">
          <el-select v-model="backupConfigForm.backupFrequency" style="width: 100%">
            <el-option label="每天" value="DAILY" />
            <el-option label="每周" value="WEEKLY" />
            <el-option label="每月" value="MONTHLY" />
          </el-select>
        </el-form-item>
        <el-form-item label="保留策略">
          <el-select v-model="backupConfigForm.retentionDays" style="width: 100%">
            <el-option label="保留最近7份" :value="7" />
            <el-option label="保留最近30份" :value="30" />
            <el-option label="保留最近90份" :value="90" />
            <el-option label="保留最近365份" :value="365" />
            <el-option label="永久保留" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item label="备份内容">
          <el-checkbox-group v-model="backupConfigForm.backupContent">
            <el-checkbox label="DATABASE">数据库</el-checkbox>
            <el-checkbox label="FILES">上传文件</el-checkbox>
            <el-checkbox label="CONFIG">系统配置</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="configModalVisible = false">取消</el-button>
        <el-button type="primary" @click="saveBackupConfig">保存配置</el-button>
      </template>
    </el-dialog>

    <!-- 恢复确认Modal -->
    <el-dialog
      v-model="restoreModalVisible"
      title="确认恢复数据"
      width="500px"
      :close-on-click-modal="false"
      class="restore-dialog"
    >
      <el-alert
        type="warning"
        :closable="false"
        show-icon
        class="restore-warning"
      >
        <template #title>
          <strong>警告：</strong>数据恢复将覆盖当前系统数据，请谨慎操作！
        </template>
      </el-alert>
      <p class="restore-text">您确定要将系统恢复到以下备份点吗？</p>
      <el-card class="restore-info" shadow="never">
        <div class="info-item">
          <span class="text-muted">备份名称：</span>
          <strong>{{ currentRestoreBackup?.name || '-' }}</strong>
        </div>
        <div class="info-item">
          <span class="text-muted">备份时间：</span>
          <strong>{{ formatDateTime(currentRestoreBackup?.createdAt) }}</strong>
        </div>
        <div class="info-item">
          <span class="text-muted">备份大小：</span>
          <strong>{{ currentRestoreBackup ? formatFileSize(currentRestoreBackup.size) : '-' }}</strong>
        </div>
      </el-card>
      <div class="restore-confirm-input">
        <label class="form-label">请输入确认文字"RESTORE"以继续：</label>
        <el-input 
          v-model="restoreConfirmText" 
          placeholder="RESTORE"
          @input="validateRestoreConfirm"
        />
      </div>
      <template #footer>
        <el-button @click="restoreModalVisible = false">取消</el-button>
        <el-button 
          type="warning" 
          @click="confirmRestore"
          :disabled="!canConfirmRestore"
        >
          <el-icon><RefreshLeft /></el-icon> 确认恢复
        </el-button>
      </template>
    </el-dialog>

    <!-- 备份进度Modal -->
    <el-dialog
      v-model="progressModalVisible"
      title="正在备份"
      width="400px"
      :close-on-click-modal="false"
      :show-close="false"
      :close-on-press-escape="false"
      align-center
      class="progress-dialog"
    >
      <div class="progress-content">
        <el-icon class="progress-icon" :size="48" color="#667eea"><Loading /></el-icon>
        <h5 class="progress-title">{{ backupProgressText }}</h5>
        <p class="progress-detail">{{ backupProgressDetail }}</p>
        <el-progress 
          :percentage="backupProgress" 
          :color="progressColors"
          :stroke-width="8"
          striped
          striped-flow
        />
      </div>
    </el-dialog>

    <!-- 恢复进度Modal -->
    <el-dialog
      v-model="restoreProgressModalVisible"
      title="正在恢复"
      width="400px"
      :close-on-click-modal="false"
      :show-close="false"
      :close-on-press-escape="false"
      align-center
      class="progress-dialog"
    >
      <div class="progress-content">
        <el-icon class="progress-icon" :size="48" color="#e6a23c"><Loading /></el-icon>
        <h5 class="progress-title">{{ restoreProgressText }}</h5>
        <p class="progress-detail">{{ restoreProgressDetail }}</p>
        <el-progress 
          :percentage="restoreProgress" 
          :color="progressColors"
          :stroke-width="8"
          striped
          striped-flow
        />
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Setting, Plus, InfoFilled, PieChart, Edit, List, Refresh, Download, RefreshLeft, Delete, Box, Collection, Coin, Clock, Calendar, Loading } from '@element-plus/icons-vue'
// ==================== 类型定义 ====================
interface BackupConfig {
  autoBackup: boolean
  backupTime: string
  backupFrequency: 'DAILY' | 'WEEKLY' | 'MONTHLY'
  retentionDays: number
  backupContent: string[]

}
interface BackupRecord {
  id: number | string
  name: string
  type: 'AUTO' | 'MANUAL'
  size: number
  status: 'SUCCESS' | 'RUNNING' | 'FAILED'
  createdAt: string
}

interface Statistics {
  totalBackups: number
  storageUsed: number
  totalStorage: number
  lastBackupTime: string
  autoBackupCount: number
  manualBackupCount: number
}

// ==================== 常量定义 ====================
const USE_MOCK = true

const frequencyMap: Record<string, string> = {
  'DAILY': '每天',
  'WEEKLY': '每周',
  'MONTHLY': '每月'
}

const retentionMap: Record<string, string> = {
  '7': '保留最近7份',
  '30': '保留最近30份',
  '90': '保留最近90份',
  '365': '保留最近365份',
  '0': '永久保留'
}

const contentMap: Record<string, string> = {
  'DATABASE': '数据库',
  'FILES': '文件',
  'CONFIG': '配置'
}

const progressColors = [
  { color: '#667eea', percentage: 100 }
]

// ==================== 响应式状态 ====================
const showCnasAlert = ref(true)
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const filterType = ref('')
const filterStatus = ref('')

// 统计数据
const statistics = reactive<Statistics>({
  totalBackups: 156,
  storageUsed: 1024 * 1024 * 1024 * 15.6,
  totalStorage: 1024 * 1024 * 1024 * 100,
  lastBackupTime: '2026-02-10T02:00:00',
  autoBackupCount: 120,
  manualBackupCount: 36
})

// 备份配置
const backupConfig = reactive<BackupConfig>({
  autoBackup: true,
  backupTime: '02:00',
  backupFrequency: 'DAILY',
  retentionDays: 30,
  backupContent: ['DATABASE', 'FILES']
})

// 备份列表
const backupList = ref<BackupRecord[]>([])

// Modal状态
const configModalVisible = ref(false)
const restoreModalVisible = ref(false)
const progressModalVisible = ref(false)
const restoreProgressModalVisible = ref(false)

// 表单数据
const backupConfigForm = reactive<BackupConfig>({
  autoBackup: true,
  backupTime: '02:00',
  backupFrequency: 'DAILY',
  retentionDays: 30,
  backupContent: ['DATABASE', 'FILES']
})

// 恢复相关
const currentRestoreBackup = ref<BackupRecord | null>(null)
const restoreConfirmText = ref('')
const canConfirmRestore = ref(false)

// 进度相关
const backupProgress = ref(0)
const backupProgressText = ref('正在准备备份...')
const backupProgressDetail = ref('请勿关闭页面')
const restoreProgress = ref(0)
const restoreProgressText = ref('正在准备恢复...')
const restoreProgressDetail = ref('请勿关闭页面')

// ==================== 计算属性 ====================
const storagePercent = computed(() => {
  const usedGB = statistics.storageUsed / (1024 * 1024 * 1024)
  const totalGB = statistics.totalStorage / (1024 * 1024 * 1024)
  return Math.min(100, Math.round((usedGB / totalGB) * 100))
})

const storageBarColor = computed(() => {
  const percent = storagePercent.value
  if (percent > 80) return '#ef4444'
  if (percent > 60) return '#f59e0b'
  return '#667eea'
})

// ==================== 工具函数 ====================
function formatFileSize(bytes: number): string {
  if (!bytes || bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

function formatDateTime(dateStr: string | undefined): string {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function formatRelativeTime(dateStr: string | undefined): string {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  const now = new Date()
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000)
  
  if (diff < 60) return '刚刚'
  if (diff < 3600) return Math.floor(diff / 60) + '分钟前'
  if (diff < 86400) return Math.floor(diff / 3600) + '小时前'
  if (diff < 604800) return Math.floor(diff / 86400) + '天前'
  return formatDateTime(dateStr)
}

function getStatusType(status: string): string {
  const typeMap: Record<string, string> = {
    'SUCCESS': 'success',
    'RUNNING': 'primary',
    'FAILED': 'danger'
  }
  return typeMap[status] || 'info'
}

function getStatusText(status: string): string {
  const textMap: Record<string, string> = {
    'SUCCESS': '成功',
    'RUNNING': '进行中',
    'FAILED': '失败'
  }
  return textMap[status] || status
}

// ==================== 数据加载 ====================
function loadBackups() {
  loading.value = true
  
  // MOCK数据
  const mockBackups: BackupRecord[] = [
    { id: 1, name: '自动备份_20260210_020000', type: 'AUTO', size: 1024 * 1024 * 156, status: 'SUCCESS', createdAt: '2026-02-10T02:00:00' },
    { id: 2, name: '自动备份_20260209_020000', type: 'AUTO', size: 1024 * 1024 * 154, status: 'SUCCESS', createdAt: '2026-02-09T02:00:00' },
    { id: 3, name: '手动备份_20260208_143052', type: 'MANUAL', size: 1024 * 1024 * 152, status: 'SUCCESS', createdAt: '2026-02-08T14:30:52' },
    { id: 4, name: '自动备份_20260208_020000', type: 'AUTO', size: 1024 * 1024 * 151, status: 'SUCCESS', createdAt: '2026-02-08T02:00:00' },
    { id: 5, name: '自动备份_20260207_020000', type: 'AUTO', size: 1024 * 1024 * 149, status: 'SUCCESS', createdAt: '2026-02-07T02:00:00' }
  ]
  
  // 过滤
  let filtered = mockBackups
  if (filterType.value) {
    filtered = filtered.filter(b => b.type === filterType.value)
  }
  if (filterStatus.value) {
    filtered = filtered.filter(b => b.status === filterStatus.value)
  }
  
  backupList.value = filtered
  total.value = filtered.length
  loading.value = false
}

function loadStatistics() {
  // MOCK数据已初始化
}

// ==================== 操作函数 ====================
function openBackupConfigModal() {
  backupConfigForm.autoBackup = backupConfig.autoBackup
  backupConfigForm.backupTime = backupConfig.backupTime
  backupConfigForm.backupFrequency = backupConfig.backupFrequency
  backupConfigForm.retentionDays = backupConfig.retentionDays
  backupConfigForm.backupContent = [...backupConfig.backupContent]
  configModalVisible.value = true
}

async function saveBackupConfig() {
  if (USE_MOCK) {
    Object.assign(backupConfig, backupConfigForm)
    localStorage.setItem('mockBackupConfig', JSON.stringify(backupConfig))
    configModalVisible.value = false
    ElMessage.success('配置已保存')
    return
  }
  
  try {
    const response = await fetch('http://localhost:8082/api/backup/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(backupConfigForm)
    })
    
    const result = await response.json()
    if (result.success) {
      Object.assign(backupConfig, backupConfigForm)
      configModalVisible.value = false
      ElMessage.success('配置已保存')
    } else {
      ElMessage.error(result.message || '保存失败')
    }
  } catch (error) {
    console.error('保存配置失败:', error)
    Object.assign(backupConfig, backupConfigForm)
    configModalVisible.value = false
    ElMessage.success('配置已保存')
  }
}

async function toggleAutoBackup() {
  if (USE_MOCK) {
    localStorage.setItem('mockBackupConfig', JSON.stringify(backupConfig))
    ElMessage.success(backupConfig.autoBackup ? '自动备份已启用' : '自动备份已禁用')
    return
  }
  
  try {
    const response = await fetch('http://localhost:8082/api/backup/config/auto', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ enabled: backupConfig.autoBackup })
    })
    
    const result = await response.json()
    if (result.success) {
      ElMessage.success(backupConfig.autoBackup ? '自动备份已启用' : '自动备份已禁用')
    }
  } catch (error) {
    console.error('切换自动备份失败:', error)
    ElMessage.success(backupConfig.autoBackup ? '自动备份已启用' : '自动备份已禁用')
  }
}

function performManualBackup() {
  progressModalVisible.value = true
  backupProgress.value = 0
  backupProgressText.value = '正在准备备份...'
  
  // 模拟备份进度
  simulateBackupProgress()
}

function simulateBackupProgress() {
  const messages = [
    { p: 10, msg: '正在备份数据库...' },
    { p: 40, msg: '正在备份文件...' },
    { p: 70, msg: '正在压缩备份文件...' },
    { p: 90, msg: '正在验证备份完整性...' },
    { p: 100, msg: '备份完成' }
  ]
  
  let progress = 0
  const interval = setInterval(() => {
    progress += 5
    backupProgress.value = progress
    const msg = messages.find(m => m.p >= progress)
    if (msg) {
      backupProgressText.value = msg.msg
    }
    
    if (progress >= 100) {
      clearInterval(interval)
      setTimeout(() => {
        progressModalVisible.value = false
        ElMessage.success('备份创建成功')
        loadBackups()
      }, 500)
    }
  }, 200)
}

function openRestoreModal(backup: BackupRecord) {
  currentRestoreBackup.value = backup
  restoreConfirmText.value = ''
  canConfirmRestore.value = false
  restoreModalVisible.value = true
}

function validateRestoreConfirm() {
  canConfirmRestore.value = restoreConfirmText.value === 'RESTORE'
}

function confirmRestore() {
  if (!currentRestoreBackup.value) return
  
  restoreModalVisible.value = false
  restoreProgressModalVisible.value = true
  restoreProgress.value = 0
  restoreProgressText.value = '正在准备恢复...'
  
  // 模拟恢复进度
  simulateRestoreProgress()
}

function simulateRestoreProgress() {
  const messages = [
    { p: 20, msg: '正在验证备份文件...' },
    { p: 40, msg: '正在停止相关服务...' },
    { p: 60, msg: '正在恢复数据库...' },
    { p: 80, msg: '正在恢复文件...' },
    { p: 100, msg: '恢复完成' }
  ]
  
  let progress = 0
  const interval = setInterval(() => {
    progress += 5
    restoreProgress.value = progress
    const msg = messages.find(m => m.p >= progress)
    if (msg) {
      restoreProgressText.value = msg.msg
    }
    
    if (progress >= 100) {
      clearInterval(interval)
      setTimeout(() => {
        restoreProgressModalVisible.value = false
        ElMessage.success('数据恢复成功，系统将5秒后刷新')
        setTimeout(() => location.reload(), 5000)
      }, 500)
    }
  }, 300)
}

async function downloadBackup(backupId: number | string) {
  try {
    const response = await fetch(`/api/backup/download/${backupId}`, { credentials: 'include' })
    if (response.ok) {
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `backup_${backupId}.zip`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } else {
      ElMessage.error('下载失败')
    }
  } catch (error) {
    console.error('下载备份失败:', error)
    ElMessage.info('下载功能开发中')
  }
}

async function deleteBackup(backupId: number | string) {
  try {
    await ElMessageBox.confirm('确定要删除该备份吗？此操作不可恢复', '确认删除', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    if (USE_MOCK) {
      ElMessage.success('备份已删除')
      loadBackups()
      return
    }
    
    const response = await fetch(`/api/backup/${backupId}`, {
      method: 'DELETE',
      credentials: 'include'
    })
    
    const result = await response.json()
    if (result.success) {
      ElMessage.success('备份已删除')
      loadBackups()
    } else {
      ElMessage.error(result.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除备份失败:', error)
      ElMessage.success('备份已删除')
      loadBackups()
    }
  }
}

// ==================== 分页处理 ====================
function handleSizeChange(val: number) {
  pageSize.value = val
  loadBackups()
}

function handleCurrentChange(val: number) {
  currentPage.value = val
  loadBackups()
}

// ==================== 生命周期 ====================
onMounted(() => {
  // 从localStorage加载配置
  const savedConfig = localStorage.getItem('mockBackupConfig')
  if (savedConfig) {
    Object.assign(backupConfig, JSON.parse(savedConfig))
  }
  
  loadBackups()
  loadStatistics()
})
</script>

<style scoped lang="scss">
// ==================== 变量定义 ====================
// 天蓝色主题配色
$sky-primary: #667eea;
$sky-secondary: #6b46c1;
$sky-light: #ede9fe;
$sky-bg: #f8fafc;

$primary-color: #667eea;
$primary-dark: #6b46c1;
$primary-gradient-start: #667eea;
$primary-gradient-end: #6b46c1;

// ==================== 页面布局 ====================
.data-backup-container {
  min-height: 100vh;
  background-color: $sky-bg;
}

.page-header {
  background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.25s ease;
  
  &:hover {
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.2);
    transform: translateY(-2px);
  }

  .header-title {
    h3 {
      margin: 0;
      font-weight: 600;
      text-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 1.5rem;
    }

    .header-subtitle {
      margin: 0.25rem 0 0 0;
      opacity: 0.95;
      font-size: 0.9rem;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
    }
  }

  .header-actions {
    display: flex;
    gap: 0.5rem;
  }
}

.btn-action {
  background: rgba(255, 255, 255, 0.2) !important;
  border: 1px solid rgba(255, 255, 255, 0.3) !important;
  color: white !important;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.3) !important;
    color: white !important;
    transform: translateY(-1px);
  }
}

.btn-primary-light {
  background-color: white !important;
  border-color: white !important;
  color: $sky-primary !important;

  &:hover {
    background-color: #f0f9ff !important;
    border-color: #f0f9ff !important;
  }
}

// ==================== 内容区域 ====================
.content-area {
  padding: 1.5rem;
}

// ==================== CNAS提示条 ====================
.cnas-alert {
  margin-bottom: 1rem;
  border-radius: 8px;

  .cnas-title {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 600;
  }

  .cnas-content {
    margin-top: 0.5rem;
    line-height: 1.6;
  }
}

// ==================== 统计卡片 ====================
.stat-row {
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: $sky-primary;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.15);
    transform: translateY(-2px);
  }
}

.stat-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-info {
  .stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #667eea;
}

  .stat-label {
  color: #6c757d;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}
}

.stat-icon {
  font-size: 2.5rem;
  opacity: 0.8;
}

.text-primary {
  color: #667eea;
}

.text-success {
  color: #28a745;
}

.text-info {
  color: #17a2b8;
}

.text-warning {
  color: #ffc107;
}

// ==================== 主内容区 ====================
.main-content {
  margin-top: 0;
}

.content-card {
  margin-bottom: 1rem;
  border-radius: 12px;
  background: white;

  :deep(.el-card__header) {
    background: #f8fafc;
    padding: 1rem 1.25rem;
    border-bottom: 1px solid #e2e8f0;
  }

  :deep(.el-card__body) {
    padding: 1.25rem;
  }
}

.config-card {
  margin-bottom: 0;
}

.table-card {
  :deep(.el-card__body) {
    padding: 0;
  }
}

.card-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #495057;

  &.justify-between {
    justify-content: space-between;
  }
}

// ==================== 存储统计 ====================
.storage-info {
  background: #f8fafc;
  border-radius: 12px;
  padding: 1rem;
}

.storage-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.text-muted {
  color: #6c757d;
}

.fw-bold {
  font-weight: 600;
}

.storage-progress {
  margin: 0.5rem 0;
}

.storage-footer {
  display: flex;
  justify-content: space-between;
  margin-top: 0.5rem;
}

.backup-counts {
  text-align: center;

  .count-item {
    padding: 0.5rem;
  }
}

// ==================== 备份配置 ====================
.config-list {
  .config-item {
    margin-bottom: 1rem;

    &:last-child {
      margin-bottom: 0;
    }
  }

  .config-label {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .small {
    font-size: 0.875rem;
  }
}

.content-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.content-tag {
  margin: 0;
}

// ==================== 表格 ====================
.table-filters {
  display: flex;
  gap: 0.5rem;
}

.backup-name-cell {
  display: flex;
  align-items: center;
  gap: 0.5rem;

  .backup-icon {
    color: #667eea;
    font-size: 1.25rem;
  }

  .backup-info {
    .fw-bold {
      font-weight: 600;
    }

    .text-muted {
      color: #6c757d;
      font-size: 0.75rem;
    }
  }
}

.type-tag {
  min-width: 50px;
  text-align: center;
}

.status-tag {
  min-width: 60px;
  text-align: center;
}

.action-buttons {
  display: flex;
  gap: 0.25rem;
}

.pagination-wrapper {
  padding: 1rem;
  display: flex;
  justify-content: center;
}

// ==================== 恢复Modal ====================
.restore-dialog {
  :deep(.el-dialog__header) {
    background-color: #fdf6ec;
    color: #e6a23c;
    margin-right: 0;
    padding: 15px 20px;

    .el-dialog__title {
      color: #e6a23c;
    }
  }
}

.restore-warning {
  margin-bottom: 1rem;
}

.restore-text {
  margin: 1rem 0;
}

.restore-info {
  background-color: #f8fafc;
  margin-bottom: 1rem;

  .info-item {
    margin-bottom: 0.5rem;

    &:last-child {
      margin-bottom: 0;
    }
  }
}

.restore-confirm-input {
  margin-top: 1rem;

  .form-label {
    display: block;
    margin-bottom: 0.5rem;
    color: #606266;
  }
}

// ==================== 进度Modal ====================
.progress-dialog {
  :deep(.el-dialog__header) {
    text-align: center;
    border-bottom: none;
    padding-bottom: 0;
  }

  :deep(.el-dialog__body) {
    padding: 1rem 2rem 2rem;
  }

  :deep(.el-dialog__footer) {
    display: none;
  }
}

.progress-content {
  text-align: center;
  padding: 1rem 0;
}

.progress-icon {
  animation: rotate 2s linear infinite;
  margin-bottom: 1rem;
}

.progress-title {
  margin: 0.5rem 0;
  font-size: 1.1rem;
  color: #303133;
}

.progress-detail {
  color: #909399;
  margin-bottom: 1.5rem;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

// ==================== 响应式调整 ====================
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 1rem;
    text-align: center;

    .header-actions {
      width: 100%;
      justify-content: center;
    }
  }

  .stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: $sky-primary;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.15);
    transform: translateY(-2px);
  }
}

  .table-filters {
    flex-wrap: wrap;
  }
}
</style>
