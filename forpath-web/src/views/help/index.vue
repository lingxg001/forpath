<template>
  <div class="help-page">
    <div class="page-header">
      <div>
        <h3><el-icon><QuestionFilled /></el-icon> 帮助中心</h3>
        <p>系统使用帮助和文档</p>
      </div>
      <div>
        <el-button @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
      </div>
    </div>

    <div class="content-wrapper">
      <el-card class="content-card">
        <template #header>
          <div class="card-header">
            <span>使用帮助</span>
          </div>
        </template>
        
        <h4>系统简介</h4>
        <p>Forpath 病理科质量管理系统是专为病理科设计的质量管理软件，符合 CNAS-CL02:2023 标准要求。</p>
        
        <h4>主要功能模块</h4>
        <ul>
          <li><strong>体系文件管理</strong>：管理质量手册、程序文件等</li>
          <li><strong>记录控制</strong>：管理各类质量记录和技术记录</li>
          <li><strong>人员管理</strong>：人员档案、能力验证、培训管理</li>
          <li><strong>设备管理</strong>：设备台账、校准维护</li>
          <li><strong>检验过程管理</strong>：样本全流程跟踪</li>
          <li><strong>质控管理</strong>：室内质控、室间质评</li>
        </ul>
        
        <h4>联系方式</h4>
        <p>如有问题请联系系统管理员。</p>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { QuestionFilled, ArrowLeft } from '@element-plus/icons-vue'
</script>

<style scoped lang="scss">
.help-page {
  min-height: 100vh;
  background: #f8fafc;
}
.page-header {
  background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.page-header h3 { margin: 0; font-weight: 600; }
.page-header p { margin: 0.25rem 0 0 0; opacity: 0.9; font-size: 0.9rem; }
.content-wrapper { padding: 1.5rem; }
.content-card :deep(.el-card__header) { background: #f8fafc; border-bottom: 1px solid #e2e8f0; }
.card-header { font-weight: 600; }
h4 { margin-top: 1.5rem; margin-bottom: 0.75rem; color: #1e293b; }
ul { padding-left: 1.5rem; }
li { margin-bottom: 0.5rem; color: #475569; }
p { color: #475569; line-height: 1.8; }
</style>
