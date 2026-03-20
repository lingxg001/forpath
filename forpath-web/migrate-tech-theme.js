#!/usr/bin/env node
/**
 * Forpath 科技风格批量迁移脚本
 * 用法: node migrate-tech-theme.js [页面名称|all]
 * 示例: node migrate-tech-theme.js equipment-management
 *       node migrate-tech-theme.js all
 */

const fs = require('fs');
const path = require('path');

// 页面分类配置
const PAGE_CATEGORIES = {
  // 核心管理页面 - 完整的表格+表单结构
  core: [
    'equipment-management',
    'document-management',
    'user-management',
    'department-management',
    'personnel-management',
    'training-management',
    'audit',
    'risk-management',
    'reagent-management',
    'specimen-management',
    'qc-management',
    'record-control',
    'external-service-management',
    'complaint-management',
    'corrective-action',
    'management-review-management',
    'internal-audit-management',
    'nonconformity-management',
    'continuous-improvement-management',
    'facility-management'
  ],
  // 业务管理页面 - 中等复杂度
  business: [
    'equipment',
    'document',
    'user',
    'department',
    'personnel',
    'training',
    'role',
    'permission',
    'communication',
    'competence',
    'confidentiality',
    'legal-entity',
    'lab-director',
    'quality-responsibility',
    'information-system',
    'method-validation',
    'reference-material-management',
    'data-backup',
    'system-config',
    'system-log',
    'statistics',
    'statistics-report',
    'inspection-management',
    'customer-requirement-management',
    'report-management'
  ],
  // 辅助页面 - 简单列表或单一功能
  auxiliary: [
    'color-vision',
    'color-vision-management',
    'communication-management',
    'competence-verification',
    'personnel-competence-verification',
    'sample-disposal',
    'processing-tracking',
    'pathology-report',
    'nonconforming-results',
    'critical-value',
    'critical-value-management',
    'eqa',
    'help',
    'quick-start-guide',
    'improvement',
    'corrective',
    'iso15189-wizard',
    'dashboard',
    'dashboard-pathology',
    'management-approach'
  ],
  // 特殊页面 - 需要单独处理
  special: [
    'login',
    'index',
    'document-hierarchy',
    'iso15189',
    'inspection',
    'resource',
    'resource-management',
    'management-system-documents',
    'role-permission-management',
    'legal-entity-management'
  ]
};

// CNAS条款映射
const CNAS_CLAUSES = {
  'equipment-management': { code: '6.4 设备', title: '设备应定期校准、维护，确保检测结果的准确性', docs: '设备管理程序、校准管理程序' },
  'document-management': { code: '7.5 文件控制', title: '实验室应控制管理体系要求的文件，包括定期评审和更新', docs: '文件控制程序' },
  'user-management': { code: '6.2 人员', title: '实验室应确保所有人员具备相应能力并进行授权', docs: '人员管理程序' },
  'department-management': { code: '5.3 实验室活动', title: '实验室应规定其组织结构和管理职责', docs: '组织架构管理程序' },
  'personnel-management': { code: '6.2 人员', title: '人员能力的保持和评估', docs: '人员培训程序、能力评估程序' },
  'training-management': { code: '6.2 人员', title: '人员培训和能力验证', docs: '培训管理程序' },
  'audit': { code: '8.8 内部审核', title: '实验室应按照计划进行内部审核', docs: '内部审核程序' },
  'risk-management': { code: '8.5 风险和机遇的管理', title: '实验室应考虑风险和机遇的管理措施', docs: '风险管理程序' },
  'reagent-management': { code: '6.6 试剂和耗材', title: '试剂和耗材的验收、储存和使用', docs: '试剂耗材管理程序' },
  'specimen-management': { code: '7.4 检验过程', title: '标本的采集、处理和保存', docs: '标本管理程序' },
  'qc-management': { code: '7.3 检验过程的质量保证', title: '室内质量控制和室间质量评价', docs: '质量控制程序' },
  'record-control': { code: '7.5 文件控制', title: '记录的标识、存储、保护和处置', docs: '记录控制程序' },
  'external-service-management': { code: '6.5 外部提供的产品和服务', title: '外部服务和供应的评估和选择', docs: '外部服务管理程序' },
  'complaint-management': { code: '7.9 投诉', title: '投诉的处理和记录', docs: '投诉处理程序' },
  'corrective-action': { code: '8.7 纠正措施', title: '不符合项的纠正措施', docs: '纠正措施程序' },
  'management-review-management': { code: '8.9 管理评审', title: '最高管理者应定期评审管理体系', docs: '管理评审程序' },
  'internal-audit-management': { code: '8.8 内部审核', title: '内部审核的计划和实施', docs: '内部审核程序' },
  'nonconformity-management': { code: '8.6 不符合工作的管理', title: '不符合工作的识别、记录和控制', docs: '不符合工作控制程序' },
  'continuous-improvement-management': { code: '8.10 持续改进', title: '持续改进管理体系的适宜性、充分性和有效性', docs: '持续改进程序' },
  'facility-management': { code: '6.3 设施和环境条件', title: '设施和环境条件的确定、控制和监测', docs: '设施环境管理程序' }
};

// 标题映射
const PAGE_TITLES = {
  'equipment-management': '设备管理',
  'document-management': '文件管理',
  'user-management': '用户管理',
  'department-management': '科室管理',
  'personnel-management': '人员管理',
  'training-management': '培训管理',
  'audit': '内部审核',
  'risk-management': '风险管理',
  'reagent-management': '试剂管理',
  'specimen-management': '标本管理',
  'qc-management': '质控管理',
  'record-control': '记录控制',
  'external-service-management': '外部服务管理',
  'complaint-management': '投诉管理',
  'corrective-action': '纠正措施',
  'management-review-management': '管理评审',
  'internal-audit-management': '内审管理',
  'nonconformity-management': '不符合项管理',
  'continuous-improvement-management': '持续改进',
  'facility-management': '设施管理'
};

// 图标映射（简化版，实际使用需匹配 Element Plus 图标）
const PAGE_ICONS = {
  'equipment-management': 'Tools',
  'document-management': 'Document',
  'user-management': 'User',
  'department-management': 'OfficeBuilding',
  'personnel-management': 'UserFilled',
  'training-management': 'Reading',
  'audit': 'Search',
  'risk-management': 'Warning',
  'reagent-management': 'FirstAidKit',
  'specimen-management': 'Collection',
  'qc-management': 'CircleCheck',
  'record-control': 'DocumentCopy',
  'external-service-management': 'Connection',
  'complaint-management': 'ChatLineRound',
  'corrective-action': 'RefreshRight',
  'management-review-management': 'Management',
  'internal-audit-management': 'View',
  'nonconformity-management': 'RemoveFilled',
  'continuous-improvement-management': 'TrendCharts',
  'facility-management': 'House'
};

/**
 * 分析页面内容并提取关键信息
 */
function analyzePage(content) {
  const analysis = {
    hasPageHeader: content.includes('class="page-header"'),
    hasStatCard: content.includes('class="stat-card"') || content.includes('stat-value'),
    hasTable: content.includes('<el-table'),
    hasForm: content.includes('<el-form'),
    hasDialog: content.includes('<el-dialog'),
    hasTabs: content.includes('<el-tabs'),
    hasSearch: content.includes('placeholder="搜索') || content.includes('@keyup.enter='),
    hasClause: content.includes('CNAS') || content.includes('Clause'),
    title: '',
    originalScript: '',
    originalStyle: ''
  };

  // 提取标题
  const titleMatch = content.match(/<h[13][^>]*>(?:<el-icon>.*?<\/el-icon>)?\s*(.+?)<\/h[13]>/);
  if (titleMatch) {
    analysis.title = titleMatch[1].trim();
  }

  return analysis;
}

/**
 * 生成科技风格模板
 */
function generateTechTemplate(pageName, analysis) {
  const clause = CNAS_CLAUSES[pageName] || { code: '', title: '', docs: '' };
  const title = PAGE_TITLES[pageName] || analysis.title || pageName;
  const icon = PAGE_ICONS[pageName] || 'Document';
  
  // 基础模板
  let template = `<template>
  <TechPageLayout
    title="${title}"
    subtitle="${clause.code ? `CNAS-CL02:2023 ${clause.code}` : ''}"
    :icon="${icon}"`;

  // 根据页面特性添加功能
  if (analysis.hasPageHeader) {
    template += `
    show-back
    show-add
    add-text="新增${title.replace(/管理|控制/g, '')}"
    @back="$router.back()"
    @add="openAddModal"`;
  }

  if (clause.code) {
    template += `
    :clause="{
      code: '${clause.code}',
      title: '${clause.title}',
      docs: '${clause.docs}'
    }"`;
  }

  template += `
  >`;

  // 添加统计卡片区域
  if (analysis.hasStatCard) {
    template += `
    <!-- 统计卡片 -->
    <el-row :gutter="12" class="mb-4">
      <el-col :xs="12" :sm="12" :md="6" :lg="6">
        <TechStatCard :value="statistics.total" label="总数" type="primary" clickable />
      </el-col>
      <el-col :xs="12" :sm="12" :md="6" :lg="6" v-if="statistics.active !== undefined">
        <TechStatCard :value="statistics.active" label="正常" type="success" clickable />
      </el-col>
      <el-col :xs="12" :sm="12" :md="6" :lg="6" v-if="statistics.pending !== undefined">
        <TechStatCard :value="statistics.pending" label="待处理" type="warning" clickable />
      </el-col>
      <el-col :xs="12" :sm="12" :md="6" :lg="6" v-if="statistics.draft !== undefined">
        <TechStatCard :value="statistics.draft" label="草稿" type="info" clickable />
      </el-col>
    </el-row>
`;
  }

  // 添加主内容面板
  template += `
    <!-- 主内容面板 -->
    <div class="tech-panel">
      <div class="panel-body">`;

  // 添加筛选区
  if (analysis.hasSearch) {
    template += `
        <!-- 搜索筛选 -->
        <div class="tech-filter-section">
          <el-row :gutter="12" class="tech-form">
            <el-col :xs="24" :sm="12" :md="8" :lg="6">
              <el-input 
                v-model="searchForm.keyword" 
                placeholder="搜索关键词..." 
                clearable 
                @keyup.enter="handleSearch"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
            </el-col>
            <el-col :xs="24" :sm="12" :md="6" :lg="4" class="text-end">
              <el-button class="tech-btn" @click="handleSearch">
                <el-icon><Search /></el-icon> 查询
              </el-button>
              <el-button class="tech-btn" style="color: #10b981; border-color: rgba(16, 185, 129, 0.3);" @click="handleExport">
                <el-icon><Download /></el-icon> 导出
              </el-button>
            </el-col>
          </el-row>
        </div>
`;
  }

  // 添加表格
  if (analysis.hasTable) {
    template += `
        <!-- 数据表格 -->
        <div class="tech-table">
          <el-table :data="tableData" v-loading="loading" stripe>
            <!-- 原有表格列 -->
            <slot name="table-columns"></slot>
            <el-table-column label="操作" fixed="right" min-width="200">
              <template #default="{ row }">
                <el-button size="small" class="tech-btn" @click="handleView(row)">查看</el-button>
                <el-button size="small" class="tech-btn" style="color: #10b981; border-color: rgba(16, 185, 129, 0.3);" @click="handleEdit(row)">编辑</el-button>
                <el-button size="small" class="tech-btn" style="color: #ef4444; border-color: rgba(239, 68, 68, 0.3);" @click="handleDelete(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 分页 -->
        <div class="tech-pagination mt-4">
          <el-pagination
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.pageSize"
            :total="pagination.total"
            layout="total, sizes, prev, pager, next, jumper"
            :page-sizes="[10, 20, 50, 100]"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
          />
        </div>
`;
  }

  template += `
      </div>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="700px"
      destroy-on-close
      class="tech-dialog"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" class="tech-form">
        <!-- 表单内容 -->
        <slot name="form-content"></slot>
      </el-form>
      <template #footer>
        <el-button class="tech-btn" @click="dialogVisible = false">取消</el-button>
        <el-button class="tech-btn primary" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>
  </TechPageLayout>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ${icon},
  Search,
  Download,
  View,
  Edit,
  Delete
} from '@element-plus/icons-vue'
import { TechPageLayout, TechStatCard } from '@/components/TechLayout'

const router = useRouter()

// 统计数据
const statistics = reactive({
  total: 0,
  active: 0,
  pending: 0,
  draft: 0
})

// 搜索表单
const searchForm = reactive({
  keyword: ''
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 加载状态
const loading = ref(false)

// 表格数据
const tableData = ref([])

// 弹窗相关
const dialogVisible = ref(false)
const dialogTitle = ref('新增')
const formRef = ref()
const formData = reactive({})
const formRules = {}

// 方法
const handleSearch = () => {
  console.log('搜索:', searchForm.keyword)
  loadData()
}

const handleExport = () => {
  ElMessage.success('导出成功')
}

const handleView = (row: any) => {
  router.push(\`/${pageName.replace('-management', '')}/\${row.id}\`)
}

const handleEdit = (row: any) => {
  dialogTitle.value = '编辑'
  Object.assign(formData, row)
  dialogVisible.value = true
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm(
    \`确定要删除该记录吗？\`,
    '确认删除',
    { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
  ).then(() => {
    ElMessage.success('删除成功')
    loadData()
  })
}

const openAddModal = () => {
  dialogTitle.value = '新增'
  dialogVisible.value = true
}

const submitForm = async () => {
  if (!formRef.value) return
  await formRef.value.validate((valid: boolean) => {
    if (valid) {
      ElMessage.success(dialogTitle.value + '成功')
      dialogVisible.value = false
      loadData()
    }
  })
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  loadData()
}

const handlePageChange = (page: number) => {
  pagination.page = page
  loadData()
}

const loadData = () => {
  // 加载数据的逻辑
  loading.value = true
  setTimeout(() => {
    loading.value = false
    // 模拟数据
    tableData.value = []
  }, 300)
}

onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
@use "@/styles/tech-theme.scss" as *;

// 自定义样式
</style>
`;

  return template;
}

/**
 * 迁移单个页面
 */
function migratePage(pageName) {
  const pagePath = path.join('src/views', pageName, 'index.vue');
  const backupPath = path.join('src/views', pageName, 'index-backup.vue');

  if (!fs.existsSync(pagePath)) {
    console.log(`❌ 页面不存在: ${pagePath}`);
    return false;
  }

  try {
    // 读取原文件
    const content = fs.readFileSync(pagePath, 'utf-8');
    
    // 备份
    fs.writeFileSync(backupPath, content);
    console.log(`✅ 已备份: ${backupPath}`);

    // 分析页面
    const analysis = analyzePage(content);
    console.log(`📊 分析结果:`, {
      标题: analysis.title,
      头部: analysis.hasPageHeader,
      统计卡: analysis.hasStatCard,
      表格: analysis.hasTable,
      表单: analysis.hasForm,
      弹窗: analysis.hasDialog,
      标签页: analysis.hasTabs
    });

    // 生成新模板
    const newContent = generateTechTemplate(pageName, analysis);

    // 写入新文件
    fs.writeFileSync(pagePath, newContent);
    console.log(`✅ 已迁移: ${pagePath}`);

    return true;
  } catch (error) {
    console.error(`❌ 迁移失败: ${pageName}`, error.message);
    return false;
  }
}

/**
 * 批量迁移
 */
function migrateBatch(category) {
  const pages = PAGE_CATEGORIES[category];
  if (!pages) {
    console.error(`❌ 未知分类: ${category}`);
    return;
  }

  console.log(`\n🚀 开始迁移 [${category}] 分类，共 ${pages.length} 个页面\n`);

  let success = 0;
  let failed = 0;

  for (const page of pages) {
    console.log(`\n📄 处理: ${page}`);
    if (migratePage(page)) {
      success++;
    } else {
      failed++;
    }
  }

  console.log(`\n✅ 迁移完成: 成功 ${success} 个, 失败 ${failed} 个\n`);
}

/**
 * 主函数
 */
function main() {
  const args = process.argv.slice(2);
  const target = args[0] || 'help';

  console.log('\n========================================');
  console.log('   Forpath 科技风格批量迁移工具');
  console.log('========================================\n');

  if (target === 'help' || target === '-h' || target === '--help') {
    console.log(`
用法:
  node migrate-tech-theme.js <命令>

命令:
  core        迁移核心管理页面 (20个)
  business    迁移业务管理页面 (25个)
  auxiliary   迁移辅助页面 (25个)
  special     迁移特殊页面 (需要手动调整)
  all         迁移所有页面
  <页面名>    迁移指定页面，如: equipment-management

示例:
  node migrate-tech-theme.js equipment-management
  node migrate-tech-theme.js core
  node migrate-tech-theme.js all
`);
    return;
  }

  if (target === 'all') {
    migrateBatch('core');
    migrateBatch('business');
    migrateBatch('auxiliary');
    console.log('\n⚠️  special 分类页面需要手动处理\n');
  } else if (PAGE_CATEGORIES[target]) {
    migrateBatch(target);
  } else {
    // 尝试迁移单个页面
    migratePage(target);
  }
}

main();
