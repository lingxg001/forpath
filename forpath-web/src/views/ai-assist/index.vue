<template>
  <div class="ai-assist-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h1><el-icon><MagicStick /></el-icon> AI辅助</h1>
        <p>智能质量分析与报告生成</p>
      </div>
      <div class="header-right">
        <div v-if="!hasAiFeature" class="status-badge locked">
          <el-icon><Lock /></el-icon> 功能已锁定
        </div>
        <div v-else class="status-badge active">
          <span class="pulse-dot"></span>
          <el-icon><Check /></el-icon> AI已开启
        </div>
      </div>
    </div>

    <!-- 无权限提示 -->
    <UpgradeTip 
      v-if="!hasAiFeature"
      title="AI辅助功能已锁定"
      message="AI辅助功能可帮助您自动分析质控数据、生成报告建议并检测异常"
      feature-code="AI_ASSIST"
    />

    <!-- AI功能区域 -->
    <template v-else>
      <el-row :gutter="20">
        <!-- 智能报告生成 -->
        <el-col :span="12">
          <el-card class="ai-card">
            <template #header>
              <div class="card-header">
                <span><el-icon><Document /></el-icon> 智能报告生成</span>
                <el-tag size="small" type="primary">AI驱动</el-tag>
              </div>
            </template>
            
            <div class="ai-content">
              <p class="desc">选择报告类型和时间范围，AI将自动分析数据并生成专业报告</p>
              
              <el-form :model="reportForm" label-position="top">
                <el-form-item label="报告类型">
                  <el-select v-model="reportForm.type" style="width: 100%">
                    <el-option label="室内质控分析报告" value="iqc" />
                    <el-option label="室间质评分析报告" value="eqa" />
                    <el-option label="危急值分析报告" value="critical" />
                    <el-option label="综合质量报告" value="comprehensive" />
                  </el-select>
                </el-form-item>
                
                <el-form-item label="时间范围">
                  <el-date-picker
                    v-model="reportForm.dateRange"
                    type="daterange"
                    start-placeholder="开始日期"
                    end-placeholder="结束日期"
                    style="width: 100%"
                  />
                </el-form-item>
                
                <el-button type="primary" :loading="generating" @click="generateReport">
                  <el-icon><MagicStick /></el-icon>
                  生成AI报告
                </el-button>
              </el-form>
              
              <!-- 报告预览 -->
              <div v-if="generatedReport" class="report-preview">
                <el-divider />
                <h4>报告预览</h4>
                <div class="report-content" v-html="generatedReport"></div>
                <div class="report-actions">
                  <el-button size="small" @click="downloadReport">
                    <el-icon><Download /></el-icon> 下载报告
                  </el-button>
                  <el-button size="small" type="primary" @click="saveReport">
                    <el-icon><DocumentChecked /></el-icon> 保存报告
                  </el-button>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 质量分析建议 -->
        <el-col :span="12">
          <el-card class="ai-card">
            <template #header>
              <div class="card-header">
                <span><el-icon><TrendCharts /></el-icon> 质量分析建议</span>
                <el-tag size="small" type="success">AI分析</el-tag>
              </div>
            </template>
            
            <div class="ai-content">
              <p class="desc">AI将分析您的质控数据，提供专业的改进建议</p>
              
              <div class="suggestion-list">
                <div 
                  v-for="(item, index) in suggestions" 
                  :key="index"
                  class="suggestion-item"
                  :class="item.type"
                >
                  <div class="suggestion-icon">
                    <el-icon v-if="item.type === 'warning'"><Warning /></el-icon>
                    <el-icon v-else-if="item.type === 'success'"><CircleCheck /></el-icon>
                    <el-icon v-else><InfoFilled /></el-icon>
                  </div>
                  <div class="suggestion-content">
                    <div class="suggestion-title">{{ item.title }}</div>
                    <div class="suggestion-desc">{{ item.description }}</div>
                    <div class="suggestion-action">
                      <el-link type="primary" @click="viewDetail(item)">查看详情 →</el-link>
                    </div>
                  </div>
                </div>
              </div>
              
              <el-button class="refresh-btn" text @click="refreshSuggestions">
                <el-icon><Refresh /></el-icon>
                刷新分析
              </el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 数据异常检测 -->
      <el-card class="ai-card mt-4">
        <template #header>
          <div class="card-header">
            <span><el-icon><Aim /></el-icon> 数据异常检测</span>
            <el-tag size="small" type="danger">AI监控</el-tag>
          </div>
        </template>
        
        <div class="anomaly-section">
          <el-row :gutter="20">
            <el-col :span="16">
              <div class="anomaly-chart">
                <div ref="chartRef" class="chart-container"></div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="anomaly-stats">
                <h4>检测统计</h4>
                <div class="stat-item">
                  <span class="stat-label">本月异常数</span>
                  <span class="stat-value text-danger">3</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">待处理</span>
                  <span class="stat-value text-warning">1</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">已解决</span>
                  <span class="stat-value text-success">2</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">AI准确率</span>
                  <span class="stat-value">96.5%</span>
                </div>
              </div>
            </el-col>
          </el-row>
        </div>
      </el-card>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { ElMessage } from 'element-plus';
import {
  MagicStick, Document, TrendCharts, Warning, CircleCheck,
  InfoFilled, Refresh, Download, DocumentChecked, Aim,
  Check, Lock
} from '@element-plus/icons-vue';
import { useUserStore } from '@/stores/user';
import UpgradeTip from '@/components/UpgradeTip.vue';

const userStore = useUserStore();

const hasAiFeature = computed(() => userStore.hasFeature('AI_ASSIST'));

// 报告生成
const reportForm = ref({
  type: 'iqc',
  dateRange: []
});
const generatings = ref(false);
const generatedReport = ref('');

const generateReport = () => {
  generatings.value = true;
  // 模拟AI生成报告
  setTimeout(() => {
    generatedReport.value = `
      <h3>室内质控智能分析报告</h3>
      <p><strong>分析时间：</strong>2024年1月1日 - 2024年1月31日</p>
      <p><strong>样本总数：</strong>1,234 份</p>
      <hr/>
      <h4>📊 关键发现</h4>
      <ul>
        <li>Westgard 多规则违约率为 2.3%，低于警戒线 5%</li>
        <li>Levey-Jennings 质控图显示趋势稳定</li>
        <li>检测到 2 个潜在的系统误差</li>
      </ul>
      <h4>💡 AI建议</h4>
      <ol>
        <li>建议调整质控品的目标范围，缩小到 ±2SD</li>
        <li>增加每日质控频率，尤其是早班</li>
        <li>对于高值标本，建议采用更严格的规则</li>
      </ol>
    `;
    generatings.value = false;
    ElMessage.success('AI报告生成成功');
  }, 2000);
};

const downloadReport = () => {
  ElMessage.success('报告下载中...');
};

const saveReport = () => {
  ElMessage.success('报告已保存');
};

// 质量建议
const suggestions = ref([
  {
    type: 'warning',
    title: '室内质控趋势异常',
    description: 'AI检测到IQC质控图有上升趋势，建议检查试剂批号变化'
  },
  {
    type: 'success',
    title: '室间质评表现优秀',
    description: '本月EQA结果全部合格，偏差在允许范围内'
  },
  {
    type: 'info',
    title: '危急值响应时间改善',
    description: 'AI分析显示危急值通知时间平均缩短了15%'
  }
]);

const viewDetail = (item: any) => {
  ElMessage.info(`查看: ${item.title}`);
};

const refreshSuggestions = () => {
  ElMessage.success('分析已刷新');
};

const chartRef = ref<HTMLElement | null>(null);
</script>

<style scoped lang="scss">
.ai-assist-page {
  padding: 24px;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #dbeafe 100%);
  min-height: 100vh;
  animation: fadeIn 0.5s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 28px;
  padding: 24px 28px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(102, 126, 234, 0.3);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: -50%;
    right: -10%;
    width: 400px;
    height: 400px;
    background: radial-gradient(circle, rgba(255,255,255,0.2) 0%, transparent 70%);
    border-radius: 50%;
  }

  .header-left {
    position: relative;
    z-index: 1;
    
    h1 {
      margin: 0 0 8px;
      font-size: 32px;
      display: flex;
      align-items: center;
      gap: 12px;
      color: white;
      font-weight: 700;

      .el-icon {
        color: #ffd700;
        font-size: 36px;
        animation: sparkle 2s infinite;
      }
    }

    p {
      margin: 0;
      color: rgba(255,255,255,0.9);
      font-size: 15px;
    }
  }

  .header-right {
    position: relative;
    z-index: 1;
    
    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 20px;
      font-size: 14px;
      font-weight: 600;
      border-radius: 24px;
      backdrop-filter: blur(10px);
      box-shadow: 0 4px 15px rgba(0,0,0,0.15);
      
      &.active {
        background: linear-gradient(135deg, #10b981 0%, #059669 100%);
        color: white;
        border: 1px solid rgba(255,255,255,0.3);
        
        .pulse-dot {
          width: 8px;
          height: 8px;
          background: #fff;
          border-radius: 50%;
          animation: pulse-dot 2s infinite;
        }
      }
      
      &.locked {
        background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
        color: white;
        border: 1px solid rgba(255,255,255,0.3);
      }
      
      .el-icon {
        font-size: 16px;
      }
    }
  }
}

@keyframes pulse-dot {
  0% {
    transform: scale(0.95);
    box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.7);
  }
  70% {
    transform: scale(1);
    box-shadow: 0 0 0 10px rgba(255, 255, 255, 0);
  }
  100% {
    transform: scale(0.95);
    box-shadow: 0 0 0 0 rgba(255, 255, 255, 0);
  }
}

@keyframes sparkle {
  0%, 100% { transform: scale(1) rotate(0deg); }
  50% { transform: scale(1.1) rotate(5deg); }
}

.ai-card {
  border-radius: 16px;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  
  &:hover {
    box-shadow: 0 8px 32px rgba(102, 126, 234, 0.15);
    transform: translateY(-2px);
  }
  
  :deep(.el-card__header) {
    padding: 18px 24px;
    border-bottom: 1px solid #f1f5f9;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 600;
    font-size: 16px;
    color: #1e293b;

    span {
      display: flex;
      align-items: center;
      gap: 10px;
      
      .el-icon {
        color: #667eea;
        font-size: 20px;
      }
    }
    
    .el-tag {
      border-radius: 12px;
      padding: 4px 12px;
      font-weight: 500;
    }
  }

  .ai-content {
    padding: 8px 4px;
    
    .desc {
      color: #64748b;
      margin-bottom: 24px;
      font-size: 14px;
      line-height: 1.6;
    }
    
    .el-button--primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border: none;
      border-radius: 10px;
      padding: 12px 24px;
      font-weight: 500;
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
      transition: all 0.3s ease;
      
      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
      }
    }
  }
}

.report-preview {
  margin-top: 24px;
  padding: 20px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 12px;
  border: 1px solid #e2e8f0;

  h4 {
    margin: 0 0 16px;
    color: #1e293b;
    font-size: 16px;
    font-weight: 600;
  }

  .report-content {
    font-size: 14px;
    line-height: 1.8;
    color: #475569;

    :deep(h3) {
      margin: 0 0 16px;
      color: #1e293b;
      font-size: 18px;
      font-weight: 600;
      padding-bottom: 8px;
      border-bottom: 2px solid #e2e8f0;
    }

    :deep(h4) {
      margin: 20px 0 12px;
      color: #334155;
      font-size: 15px;
      font-weight: 600;
    }

    :deep(ul), :deep(ol) {
      margin: 12px 0;
      padding-left: 24px;

      li {
        margin: 8px 0;
        color: #475569;
      }
    }
    
    :deep(strong) {
      color: #334155;
    }
    
    :deep(hr) {
      border: none;
      border-top: 1px solid #e2e8f0;
      margin: 16px 0;
    }
  }

  .report-actions {
    margin-top: 20px;
    display: flex;
    gap: 12px;
    
    .el-button {
      border-radius: 8px;
      padding: 10px 20px;
      font-weight: 500;
      transition: all 0.3s ease;
      
      &:hover {
        transform: translateY(-2px);
      }
    }
  }
}

.suggestion-list {
  .suggestion-item {
    display: flex;
    gap: 16px;
    padding: 20px;
    margin-bottom: 16px;
    background: white;
    border-radius: 12px;
    border-left: 4px solid #94a3b8;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
    transition: all 0.3s ease;
    
    &:hover {
      transform: translateX(4px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
    }

    &.warning {
      border-left-color: #f59e0b;
      background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);

      .suggestion-icon {
        color: #f59e0b;
        background: rgba(245, 158, 11, 0.15);
      }
    }

    &.success {
      border-left-color: #10b981;
      background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);

      .suggestion-icon {
        color: #10b981;
        background: rgba(16, 185, 129, 0.15);
      }
    }

    &.info {
      border-left-color: #0ea5e9;
      background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);

      .suggestion-icon {
        color: #0ea5e9;
        background: rgba(14, 165, 233, 0.15);
      }
    }

    .suggestion-icon {
      font-size: 24px;
      width: 44px;
      height: 44px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 12px;
      flex-shrink: 0;
    }

    .suggestion-content {
      flex: 1;

      .suggestion-title {
        font-weight: 600;
        margin-bottom: 6px;
        color: #1e293b;
        font-size: 15px;
      }

      .suggestion-desc {
        font-size: 13px;
        color: #64748b;
        margin-bottom: 10px;
        line-height: 1.5;
      }
      
      .suggestion-action {
        .el-link {
          font-weight: 500;
          font-size: 13px;
        }
      }
    }
  }
}

.refresh-btn {
  margin-top: 16px;
  width: 100%;
  border-radius: 10px;
  padding: 12px;
  font-weight: 500;
  color: #64748b;
  transition: all 0.3s ease;
  
  &:hover {
    color: #667eea;
    background: rgba(102, 126, 234, 0.05);
  }
}

.anomaly-section {
  .chart-container {
    height: 320px;
    background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #94a3b8;
    border: 2px dashed #e2e8f0;
    font-size: 16px;

    &::before {
      content: '📈 AI异常检测图表区域';
    }
  }

  .anomaly-stats {
    background: linear-gradient(135deg, #f8fafc 0%, #ffffff 100%);
    border-radius: 12px;
    padding: 24px;
    border: 1px solid #e2e8f0;
    
    h4 {
      margin: 0 0 20px;
      color: #1e293b;
      font-size: 16px;
      font-weight: 600;
      padding-bottom: 12px;
      border-bottom: 1px solid #e2e8f0;
    }

    .stat-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 0;
      border-bottom: 1px solid #f1f5f9;

      &:last-child {
        border-bottom: none;
      }

      .stat-label {
        color: #64748b;
        font-size: 14px;
      }

      .stat-value {
        font-weight: 700;
        font-size: 24px;

        &.text-danger {
          color: #ef4444;
        }

        &.text-warning {
          color: #f59e0b;
        }

        &.text-success {
          color: #10b981;
        }
      }
    }
  }
}

.mt-4 {
  margin-top: 24px;
}
</style>
