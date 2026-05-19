<template>
  <div class="ci-page">
    <!-- 头部 -->
    <div class="ci-header">
      <div class="ci-header__left">
        <h3><el-icon><CircleCheck /></el-icon>持续改进</h3>
        <p>CNAS-CL02:2023 Clause 8.6 持续改进</p>
      </div>
      <div class="ci-header__actions">
        <el-button plain @click="$router.back()"><el-icon><ArrowLeft /></el-icon>返回</el-button>
        <el-button type="success" @click="openDialog()"><el-icon><Plus /></el-icon>新增</el-button>
      </div>
    </div>

    <!-- CNAS提示 -->
    <div class="ci-notice">
      <el-alert 
        title="CNAS-CL02:2023 条款 8.6.2 - 实验室应通过实施质量方针和目标、应用审核结果、数据分析、纠正措施、管理评审、人员建议以及风险评估来持续改进管理体系的有效性" 
        type="info" 
        :closable="false" 
        show-icon 
      />
    </div>

    <div class="ci-content">
      <!-- 统计 -->
      <el-row :gutter="12" class="ci-stats">
        <el-col v-for="s in stats" :key="s.key" :xs="12" :sm="6">
          <div class="ci-stat" :class="`ci-stat--${s.key}`">
            <div class="ci-stat__icon"><el-icon><component :is="s.icon" /></el-icon></div>
            <div>
              <div class="ci-stat__val">{{ s.value }}</div>
              <div class="ci-stat__lbl">{{ s.label }}</div>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- PDCA -->
      <el-card class="ci-pdca" shadow="never">
        <template #header><span><el-icon><Refresh /></el-icon>PDCA 持续改进循环</span></template>
        <div class="ci-pdca__cycle">
          <div 
            v-for="p in pdcaList" 
            :key="p.key" 
            class="ci-pdca__item" 
            :class="{active: activePDCA === p.key}" 
            @click="activePDCA = activePDCA === p.key ? '' : p.key"
          >
            <div class="ci-pdca__icon" :style="{background: p.color}"><el-icon><component :is="p.icon" /></el-icon></div>
            <div class="ci-pdca__title">{{ p.name }}</div>
          </div>
        </div>
        <el-alert 
          v-if="activePDCA" 
          :title="pdcaDetail.title" 
          :type="pdcaDetail.type" 
          :description="pdcaDetail.content" 
          :closable="false" 
          show-icon 
          style="margin-top:12px" 
        />
      </el-card>

      <!-- 类别 -->
      <el-row :gutter="12" class="ci-cats">
        <el-col v-for="c in categories" :key="c.key" :xs="12" :sm="6">
          <div class="ci-cat" :class="{active: activeCategory === c.key}" @click="activeCategory = activeCategory === c.key ? '' : c.key">
            <div class="ci-cat__icon" :style="{background: c.color}"><el-icon><component :is="c.icon" /></el-icon></div>
            <div>
              <div class="ci-cat__name">{{ c.name }}</div>
              <div class="ci-cat__count">{{ c.count }}个项目</div>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 表格 -->
      <BaseTable 
        :data="filteredList" 
        :columns="columns" 
        :loading="loading" 
        :total="filteredList.length"
        :searchFields="searchFields" 
        :showExport="false" 
        :showEdit="false" 
        :showView="false" 
        :showDelete="false"
        actionWidth="120" 
        @search="handleSearch" 
        @reset="handleReset"
      >
        <template #code="{row}"><el-tag type="primary" size="small">{{ row.code }}</el-tag></template>
        <template #category="{row}"><el-tag :type="catType(row.category)" size="small">{{ row.category }}</el-tag></template>
        <template #status="{row}"><el-tag :type="statusType(row.status)" size="small" effect="dark">{{ row.status }}</el-tag></template>
        <template #actions="{row}">
          <el-button link type="primary" size="small" @click="viewItem = row; viewVisible = true">查看</el-button>
          <el-button link type="success" size="small" @click="compareItem = row; compareVisible = true">对比</el-button>
        </template>
      </BaseTable>
    </div>

    <!-- 新增/编辑 -->
    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑' : '新增'" width="720px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="90px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="编号" prop="code"><el-input v-model="form.code" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="类别" prop="category">
              <el-select v-model="form.category" style="width:100%">
                <el-option v-for="c in catOptions" :key="c" :label="c" :value="c" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="主题" prop="theme"><el-input v-model="form.theme" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人" prop="owner"><el-input v-model="form.owner" /></el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="现状" prop="currentStatus"><el-input v-model="form.currentStatus" type="textarea" :rows="2" /></el-form-item>
        <el-form-item label="目标" prop="target"><el-input v-model="form.target" type="textarea" :rows="2" /></el-form-item>
        <el-form-item label="措施" prop="measures"><el-input v-model="form.measures" type="textarea" :rows="2" /></el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="PDCA" prop="pdcaStage">
              <el-select v-model="form.pdcaStage" style="width:100%">
                <el-option v-for="p in pdcaOptions" :key="p.key" :label="p.label" :value="p.key" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="form.status" style="width:100%">
                <el-option v-for="s in statusOptions" :key="s" :label="s" :value="s" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="开始日期" prop="startDate">
              <el-date-picker v-model="form.startDate" type="date" value-format="YYYY-MM-DD" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="完成期限" prop="deadline">
              <el-date-picker v-model="form.deadline" type="date" value-format="YYYY-MM-DD" style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注"><el-input v-model="form.remarks" type="textarea" :rows="2" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="success" @click="save">保存</el-button>
      </template>
    </el-dialog>

    <!-- 查看 -->
    <el-dialog v-model="viewVisible" title="详情" width="700px" destroy-on-close>
      <el-descriptions v-if="viewItem" :column="2" border>
        <el-descriptions-item label="编号"><el-tag type="primary">{{ viewItem.code }}</el-tag></el-descriptions-item>
        <el-descriptions-item label="状态"><el-tag :type="statusType(viewItem.status)" effect="dark">{{ viewItem.status }}</el-tag></el-descriptions-item>
        <el-descriptions-item label="主题" :span="2"><strong>{{ viewItem.theme }}</strong></el-descriptions-item>
        <el-descriptions-item label="类别">{{ viewItem.category }}</el-descriptions-item>
        <el-descriptions-item label="负责人">{{ viewItem.owner }}</el-descriptions-item>
        <el-descriptions-item label="PDCA" :span="2">
          <el-tag :type="pdcaType(viewItem.pdcaStage)">{{ pdcaLabel(viewItem.pdcaStage) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="现状" :span="2">{{ viewItem.currentStatus || '-' }}</el-descriptions-item>
        <el-descriptions-item label="目标" :span="2">{{ viewItem.target || '-' }}</el-descriptions-item>
        <el-descriptions-item label="措施" :span="2">{{ viewItem.measures || '-' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="viewVisible = false">关闭</el-button>
        <el-button type="primary" @click="viewVisible = false; openDialog(viewItem)">编辑</el-button>
      </template>
    </el-dialog>

    <!-- 对比 -->
    <el-dialog v-model="compareVisible" title="对比" width="560px">
      <div v-if="compareItem" class="ci-compare">
        <h4>{{ compareItem.theme }}</h4>
        <div class="ci-compare__box ci-compare__box--before">
          <div class="ci-compare__label">改进前</div>
          {{ compareItem.currentStatus }}
        </div>
        <div class="ci-compare__arrow"><el-icon><Bottom /></el-icon></div>
        <div class="ci-compare__box ci-compare__box--after">
          <div class="ci-compare__label">改进后</div>
          {{ compareItem.target }}
        </div>
        <div v-if="compareItem.improvementPercent" class="ci-compare__badge">
          <el-icon><Top /></el-icon>{{ compareItem.improvementPercent }}%
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import {
  CircleCheck, ArrowLeft, Plus, Refresh, EditPen, VideoPlay, Search,
  RefreshRight, Bottom, Top, Collection, Loading, TrendCharts, Money, Cpu
} from '@element-plus/icons-vue'
import BaseTable from '@/components/BaseTable/index.vue'
import { useContinuousImprovement } from './composables/useContinuousImprovement'

const {
  loading, activePDCA, activeCategory, dialogVisible, viewVisible, compareVisible,
  viewItem, compareItem, formRef, form, stats, pdcaDetail, categories, filteredList,
  catOptions, statusOptions, pdcaList, columns, searchFields, formRules,
  statusType, catType, pdcaType, pdcaLabel, handleSearch, handleReset, openDialog, save, initData
} = useContinuousImprovement()

onMounted(() => {
  initData()
})
</script>

<style lang="scss" scoped>
.ci-page { min-height: 100vh; background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%); }
.ci-header { background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 50%, var(--medical-blue-lighter) 100%); color: white; padding: 1.25rem 1.5rem; display: flex; justify-content: space-between; align-items: center;
  &__left h3 { margin: 0; font-weight: 600; display: flex; align-items: center; gap: 8px; font-size: 1.25rem; }
  &__left p { margin: 4px 0 0; opacity: 0.9; font-size: 0.875rem; }
  &__actions { display: flex; gap: 8px; }
}
.ci-notice { padding: 12px 16px 0; }
.ci-content { padding: 12px 16px 16px; }
.ci-stats { margin-bottom: 12px; }
.ci-stat { background: white; border-radius: 10px; padding: 1rem; display: flex; align-items: center; gap: 12px; border: 1px solid #e8ecf1;
  &__icon { width: 44px; height: 44px; border-radius: 10px; display: flex; align-items: center; justify-content: center; color: white; font-size: 1.25rem; background: #6b7280; }
  &__val { font-size: 1.5rem; font-weight: 700; color: #1f2937; }
  &__lbl { color: #6b7280; font-size: 0.75rem; }
  &--total &__icon { background: linear-gradient(135deg,var(--medical-blue),var(--medical-blue-light)); } &--progress &__icon { background: linear-gradient(135deg,#f59e0b,#d97706); }
  &--completed &__icon { background: linear-gradient(135deg,#10b981,#059669); } &--verification &__icon { background: linear-gradient(135deg,#3b82f6,#2563eb); }
}
.ci-pdca { margin-bottom: 12px; border-radius: 10px;
  :deep(.el-card__header) { padding: 12px 16px; background: linear-gradient(135deg,#f3f0ff,#e9d8fd); font-weight: 600; color: var(--medical-blue); }
  &__cycle { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
  &__item { flex: 1; min-width: 140px; max-width: 180px; padding: 12px; border-radius: 10px; text-align: center; cursor: pointer; border: 2px solid transparent; transition: all 0.2s; background: #f3f4f6;
    &:nth-child(1) { background: #dbeafe; } &:nth-child(2) { background: #fef3c7; } &:nth-child(3) { background: #d1fae5; } &:nth-child(4) { background: #fee2e2; }
    &.active { border-color: var(--medical-blue); transform: scale(1.02); }
  }
  &__icon { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 8px; color: white; }
  &__title { font-weight: 600; font-size: 0.875rem; }
}
.ci-cats { margin-bottom: 12px; }
.ci-cat { background: white; border-radius: 10px; padding: 12px; display: flex; align-items: center; gap: 10px; border: 2px solid transparent; cursor: pointer; transition: all 0.2s;
  &:hover, &.active { border-color: var(--medical-blue); }
  &__icon { width: 40px; height: 40px; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: white; }
  &__name { font-weight: 600; font-size: 0.875rem; }
  &__count { font-size: 0.75rem; color: #6b7280; }
}
.ci-compare { text-align: center; h4 { margin: 0 0 16px; }
  &__box { padding: 16px; border-radius: 8px; margin-bottom: 8px; text-align: left;
    &--before { background: #f3f4f6; } &--after { background: #d1fae5; }
  }
  &__label { font-weight: 600; margin-bottom: 4px; }
  &__arrow { color: var(--medical-blue); padding: 4px; }
  &__badge { display: inline-flex; align-items: center; gap: 4px; background: #10b981; color: white; padding: 4px 12px; border-radius: 20px; font-size: 0.875rem; margin-top: 8px; }
}
:deep(.el-dialog__header) { background: linear-gradient(135deg,var(--medical-blue),var(--medical-blue-light)); margin: 0; padding: 12px 16px; .el-dialog__title { color: white; font-weight: 600; } .el-dialog__headerbtn .el-dialog__close { color: white; } }
@media (max-width: 768px) { .ci-header { flex-direction: column; gap: 12px; text-align: center; } .ci-pdca__cycle { flex-direction: column; align-items: center; } .ci-pdca__item { max-width: 100%; width: 100%; } }
</style>
