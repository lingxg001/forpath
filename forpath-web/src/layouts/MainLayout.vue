<template>
  <el-container class="layout-container">
    <!-- 侧边栏 -->
    <el-aside width="260px" class="sidebar">
      <!-- 头部 -->
      <div class="sidebar-header">
        <h4><el-icon><FirstAidKit /></el-icon> Forpep系统</h4>
        <small>CNAS-CL02:2023质量管理体系</small>
      </div>
      
      <!-- 用户信息 -->
      <div class="sidebar-user">
        <div class="sidebar-user-info">
          <div class="sidebar-user-avatar">{{ userInitial }}</div>
          <div class="sidebar-user-details">
            <div class="sidebar-user-name">{{ userName }}</div>
            <div class="sidebar-user-role">{{ userRole }}</div>
          </div>
        </div>
      </div>
      
      <!-- 导航菜单 - 自定义结构参考Tomcat -->
      <nav class="sidebar-nav">
        <!-- 工作台 -->
        <router-link to="/index" class="nav-section-title" :class="{ active: isActive('/index') }">
          <span><el-icon><House /></el-icon> 工作台</span>
        </router-link>
        
        <!-- 质控驾驶舱 -->
        <router-link to="/dashboard-pathology" class="nav-section-title" :class="{ active: isActive('/dashboard-pathology') }">
          <span><el-icon><DataAnalysis /></el-icon> 质控驾驶舱</span>
        </router-link>
        
        <!-- CNAS-CL02:2023体系建立 -->
        <div class="nav-section" :class="{ collapsed: !isSectionOpen('iso15189') }">
          <div class="nav-section-title" @click="toggleSection('iso15189')">
            <span><el-icon><Flag /></el-icon> CNAS-CL02:2023体系建立</span>
            <el-icon class="nav-arrow"><ArrowDown /></el-icon>
          </div>
          <div class="nav-section-items">
            <router-link to="/quick-start-guide" class="nav-item" :class="{ active: isActive('/quick-start-guide') }">📖 快速入门指南</router-link>
            <router-link to="/iso15189-wizard" class="nav-item" :class="{ active: isActive('/iso15189-wizard') }">🚀 体系建立向导</router-link>
            <router-link to="/document-hierarchy" class="nav-item" :class="{ active: isActive('/document-hierarchy') }">📁 文件体系构建器</router-link>
          </div>
        </div>
        
        <!-- 组织管理 -->
        <div class="nav-section" :class="{ collapsed: !isSectionOpen('management') }">
          <div class="nav-section-title" @click="toggleSection('management')">
            <span><el-icon><OfficeBuilding /></el-icon> 组织管理</span>
            <el-icon class="nav-arrow"><ArrowDown /></el-icon>
          </div>
          <div class="nav-section-items">
            <router-link to="/legal-entity-management" class="nav-item" :class="{ active: isActive('/legal-entity-management') }">🏛️ 5.1 法律实体管理</router-link>
            <router-link to="/lab-director-management" class="nav-item" :class="{ active: isActive('/lab-director-management') }">👨‍⚕️ 5.2 实验室主任</router-link>
            <router-link to="/quality-responsibility-management" class="nav-item" :class="{ active: isActive('/quality-responsibility-management') }">📋 5.3 质量职责管理</router-link>
            <router-link to="/communication-management" class="nav-item" :class="{ active: isActive('/communication-management') }">💬 5.4 沟通机制</router-link>
            <router-link to="/department-management" class="nav-item" :class="{ active: isActive('/department-management') }">🏗️ 组织架构管理</router-link>
            <router-link to="/personnel-management" class="nav-item" :class="{ active: isActive('/personnel-management') }">👥 人员档案管理</router-link>
            <router-link to="/color-vision-management" class="nav-item" :class="{ active: isActive('/color-vision-management') }">🎨 色觉筛查管理</router-link>
            <router-link to="/confidentiality-management" class="nav-item" :class="{ active: isActive('/confidentiality-management') }">🔐 保密协议管理</router-link>
          </div>
        </div>
        
        <!-- AI辅助 (专业版功能) -->
        <router-link 
          to="/ai-assist" 
          class="nav-section-title" 
          :class="{ active: isActive('/ai-assist'), 'feature-locked': !hasAiFeature }"
        >
          <span><el-icon><MagicStick /></el-icon> AI辅助</span>
          <el-icon v-if="!hasAiFeature" class="lock-icon" title="需要专业版授权"><Lock /></el-icon>
        </router-link>
        
        <!-- 资源管理 -->
        <div class="nav-section" :class="{ collapsed: !isSectionOpen('resource') }">
          <div class="nav-section-title" @click="toggleSection('resource')">
            <span><el-icon><Box /></el-icon> 资源管理</span>
            <el-icon class="nav-arrow"><ArrowDown /></el-icon>
          </div>
          <div class="nav-section-items">
            <router-link to="/resource" class="nav-item" :class="{ active: isActive('/resource') }">📊 资源管理概览</router-link>
            <router-link to="/facility-management" class="nav-item" :class="{ active: isActive('/facility-management') }">🏢 设施环境管理</router-link>
            <router-link to="/equipment-management" class="nav-item" :class="{ active: isActive('/equipment-management') }">🔬 设备管理</router-link>
            <router-link to="/reagent-management" class="nav-item" :class="{ active: isActive('/reagent-management') }">🧪 试剂耗材</router-link>
            <router-link to="/external-service-management" class="nav-item" :class="{ active: isActive('/external-service-management') }">🔗 外部服务管理</router-link>
            <router-link to="/reference-material-management" class="nav-item" :class="{ active: isActive('/reference-material-management') }">⚖️ 计量溯源管理</router-link>
            <router-link to="/information-system-management" class="nav-item" :class="{ active: isActive('/information-system-management') }">💻 信息系统管理</router-link>
          </div>
        </div>
        
        <!-- 检测过程 -->
        <div class="nav-section" :class="{ collapsed: !isSectionOpen('inspection') }">
          <div class="nav-section-title" @click="toggleSection('inspection')">
            <span><el-icon><FirstAidKit /></el-icon> 检测过程</span>
            <el-icon class="nav-arrow"><ArrowDown /></el-icon>
          </div>
          <div class="nav-section-items">
            <router-link to="/inspection-management" class="nav-item" :class="{ active: isActive('/inspection-management') }">📊 检测过程概览</router-link>
            <router-link to="/customer-requirement-management" class="nav-item" :class="{ active: isActive('/customer-requirement-management') }">📝 7.1 合同评审</router-link>
            <router-link to="/specimen-management" class="nav-item" :class="{ active: isActive('/specimen-management') }">📋 7.2 检测前过程</router-link>
            <router-link to="/processing-tracking" class="nav-item" :class="{ active: isActive('/processing-tracking') }">🔬 7.3 检测过程</router-link>
            <router-link to="/pathology-report" class="nav-item" :class="{ active: isActive('/pathology-report') }">📄 7.4 检测后过程</router-link>
            <router-link to="/critical-value-management" class="nav-item" :class="{ active: isActive('/critical-value-management') }">⚠️ 危急值管理</router-link>
            <router-link to="/report-management" class="nav-item" :class="{ active: isActive('/report-management') }">📃 7.5 结果报告</router-link>
            <router-link to="/nonconforming-results" class="nav-item" :class="{ active: isActive('/nonconforming-results') }">❌ 7.8 不符合结果</router-link>
            <router-link to="/sample-disposal" class="nav-item" :class="{ active: isActive('/sample-disposal') }">🗑️ 7.9 样本处置</router-link>
          </div>
        </div>
        
        <!-- 质量管理 -->
        <div class="nav-section" :class="{ collapsed: !isSectionOpen('quality') }">
          <div class="nav-section-title" @click="toggleSection('quality')">
            <span><el-icon><TrendCharts /></el-icon> 质量管理</span>
            <el-icon class="nav-arrow"><ArrowDown /></el-icon>
          </div>
          <div class="nav-section-items">
            <router-link to="/qc-management" class="nav-item" :class="{ active: isActive('/qc-management') }">📈 室内质控(IQC)</router-link>
            <router-link to="/eqa" class="nav-item" :class="{ active: isActive('/eqa') }">🎯 室间质评(EQA)</router-link>
            <router-link to="/statistics-report" class="nav-item" :class="{ active: isActive('/statistics-report') }">📊 统计报表</router-link>
            <router-link to="/training-management" class="nav-item" :class="{ active: isActive('/training-management') }">📚 培训管理</router-link>
            <router-link to="/personnel-competence-verification" class="nav-item" :class="{ active: isActive('/personnel-competence-verification') }">👤 人员能力验证</router-link>
            <router-link to="/method-validation" class="nav-item" :class="{ active: isActive('/method-validation') }">✅ 方法学验证</router-link>
          </div>
        </div>
        
        <!-- 管理体系 -->
        <div class="nav-section" :class="{ collapsed: !isSectionOpen('qms') }">
          <div class="nav-section-title" @click="toggleSection('qms')">
            <span><el-icon><DocumentChecked /></el-icon> 管理体系</span>
            <el-icon class="nav-arrow"><ArrowDown /></el-icon>
          </div>
          <div class="nav-section-items">
            <router-link to="/management-approach" class="nav-item" :class="{ active: isActive('/management-approach') }">📋 8.1 管理要求方式</router-link>
            <router-link to="/management-system-documents" class="nav-item" :class="{ active: isActive('/management-system-documents') }">📂 8.2 管理体系文件</router-link>
            <router-link to="/document-management" class="nav-item" :class="{ active: isActive('/document-management') }">📄 8.3 体系文件控制</router-link>
            <router-link to="/record-control" class="nav-item" :class="{ active: isActive('/record-control') }">📝 8.4 记录控制</router-link>
            <router-link to="/risk-management" class="nav-item" :class="{ active: isActive('/risk-management') }">⚡ 8.5 风险和机遇</router-link>
            <router-link to="/continuous-improvement-management" class="nav-item" :class="{ active: isActive('/continuous-improvement-management') }">📈 8.6 改进</router-link>
            <router-link to="/corrective-action" class="nav-item" :class="{ active: isActive('/corrective-action') }">🔧 8.7 纠正措施</router-link>
            <router-link to="/internal-audit-management" class="nav-item" :class="{ active: isActive('/internal-audit-management') }">🔍 8.8 内部审核</router-link>
            <router-link to="/management-review-management" class="nav-item" :class="{ active: isActive('/management-review-management') }">📋 8.9 管理评审</router-link>
            <router-link to="/nonconformity-management" class="nav-item" :class="{ active: isActive('/nonconformity-management') }">⚠️ 不符合工作管理</router-link>
            <router-link to="/complaint-management" class="nav-item" :class="{ active: isActive('/complaint-management') }">📢 投诉处理</router-link>
          </div>
        </div>
        
        <!-- 系统设置 -->
        <div class="nav-section" :class="{ collapsed: !isSectionOpen('system') }">
          <div class="nav-section-title" @click="toggleSection('system')">
            <span><el-icon><Tools /></el-icon> 系统设置</span>
            <el-icon class="nav-arrow"><ArrowDown /></el-icon>
          </div>
          <div class="nav-section-items">
            <router-link to="/user-management" class="nav-item" :class="{ active: isActive('/user-management') }">👤 用户管理</router-link>
            <router-link to="/role-permission-management" class="nav-item" :class="{ active: isActive('/role-permission-management') }">🔑 角色管理</router-link>
            <router-link to="/permission-management" class="nav-item" :class="{ active: isActive('/permission-management') }">🔒 权限管理</router-link>
            <router-link to="/system-config" class="nav-item" :class="{ active: isActive('/system-config') }">⚙️ 系统配置</router-link>
            <router-link to="/system-log" class="nav-item" :class="{ active: isActive('/system-log') }">📋 操作日志</router-link>
            <router-link to="/data-backup" class="nav-item" :class="{ active: isActive('/data-backup') }">💾 数据备份</router-link>
            <router-link to="/help" class="nav-item" :class="{ active: isActive('/help') }">❓ 帮助中心</router-link>
          </div>
        </div>
      </nav>
      
      <!-- 底部信息 -->
      <div class="sidebar-footer">
        <small>© 2026 Forpep v1.0</small>
        <small>符合 CNAS-CL02:2023</small>
      </div>
    </el-aside>

    <el-container>
      <!-- 主内容区 -->
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import { 
  House, FirstAidKit, OfficeBuilding, Box, DocumentChecked, 
  TrendCharts, Tools, DataAnalysis, Flag, ArrowDown, MagicStick, Lock
} from '@element-plus/icons-vue';
import { useUserStore } from '@/stores/user';

const route = useRoute();
const userStore = useUserStore();

// 功能权限检查
const hasAiFeature = computed(() => userStore.hasFeature('AI_ASSIST'));

// 展开的菜单组
const openSections = ref<Set<string>>(new Set());

// 根据当前路由自动展开对应的菜单组
const currentSection = computed(() => {
  const path = route.path;
  if (path.startsWith('/iso15189') || path === '/quick-start-guide' || path === '/document-hierarchy') return 'iso15189';
  if ((path.startsWith('/management') && !path.startsWith('/management-')) || path === '/legal-entity-management' || path === '/lab-director-management' || path === '/quality-responsibility-management' || path === '/communication-management' || path === '/department-management' || path === '/personnel-management' || path === '/color-vision-management' || path === '/confidentiality-management') return 'management';
  if (path.startsWith('/resource') || path === '/facility-management' || path === '/equipment-management' || path === '/reagent-management' || path === '/external-service-management' || path === '/reference-material-management' || path === '/information-system-management') return 'resource';
  if (path.startsWith('/inspection') || path === '/customer-requirement-management' || path === '/specimen-management' || path === '/processing-tracking' || path === '/pathology-report' || path === '/critical-value-management' || path === '/report-management' || path === '/nonconforming-results' || path === '/sample-disposal') return 'inspection';
  if (path.startsWith('/quality') || path === '/qc-management' || path === '/eqa' || path === '/statistics-report' || path === '/training-management' || path === '/personnel-competence-verification' || path === '/method-validation') return 'quality';
  if (path.startsWith('/management-') || path === '/risk-management' || path === '/continuous-improvement-management' || path === '/corrective-action' || path === '/internal-audit-management' || path === '/management-review-management' || path === '/nonconformity-management' || path === '/complaint-management' || path === '/document-management' || path === '/record-control') return 'qms';
  if (path.startsWith('/system') || path === '/user-management' || path === '/role-permission-management' || path === '/permission-management' || path === '/system-config' || path === '/system-log' || path === '/data-backup' || path === '/help') return 'system';
  return null;
});

// 初始化时展开当前菜单组
if (currentSection.value) {
  openSections.value.add(currentSection.value);
}

// 监听路由变化，自动展开对应的菜单组
watch(currentSection, (newSection) => {
  if (newSection && !openSections.value.has(newSection)) {
    openSections.value.add(newSection);
  }
});

const isSectionOpen = (section: string) => openSections.value.has(section);

const toggleSection = (section: string) => {
  if (openSections.value.has(section)) {
    openSections.value.delete(section);
  } else {
    openSections.value.add(section);
  }
};

const isActive = (path: string) => route.path === path;

// 用户信息
const userName = computed(() => userStore.userInfo?.realName || userStore.userInfo?.username || '管理员');
const userRole = computed(() => userStore.userInfo?.position || '系统管理员');
const userInitial = computed(() => (userName.value || '管').charAt(0).toUpperCase());
</script>

<style scoped lang="scss">
/* 侧边栏样式 - 科技感深色主题 */
$sidebar-width: 260px;
$sidebar-bg: #0f172a;
$sidebar-border: rgba(255,255,255,0.1);
$sidebar-text: rgba(255,255,255,0.7);
$sidebar-text-active: #06b6d4;
$sidebar-bg-active: rgba(6, 182, 212, 0.1);
$sidebar-bg-hover: rgba(255,255,255,0.05);
$primary-color: #667eea;

.layout-container {
  min-height: 100vh;
  background: #f8fafc;
}

.sidebar {
  width: $sidebar-width;
  background: $sidebar-bg;
  border-right: 1px solid $sidebar-border;
  height: 100vh;
  position: fixed;
  left: 0;
  top: 0;
  overflow-y: auto;
  overflow-x: hidden;
  z-index: 1000;
  display: flex;
  flex-direction: column;
}

/* 侧边栏头部 - 霓虹发光效果 */
.sidebar-header {
  padding: 20px;
  border-bottom: 1px solid $sidebar-border;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.2) 0%, rgba(139, 92, 246, 0.2) 100%);
  backdrop-filter: blur(10px);
  color: white;
  flex-shrink: 0;
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(135deg, rgba(102, 126, 234, 0.3) 0%, transparent 50%);
    pointer-events: none;
  }
  
  h4 {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 10px;
    position: relative;
    z-index: 1;
    text-shadow: 0 0 20px rgba(102, 126, 234, 0.5);
    
    .el-icon {
      font-size: 20px;
      color: #06b6d4;
      filter: drop-shadow(0 0 8px rgba(6, 182, 212, 0.6));
    }
  }
  
  small {
    display: block;
    margin-top: 5px;
    opacity: 0.8;
    font-size: 12px;
    color: rgba(255,255,255,0.7);
    position: relative;
    z-index: 1;
  }
}

/* 用户信息 - 深色玻璃风格 */
.sidebar-user {
  padding: 15px 20px;
  border-bottom: 1px solid $sidebar-border;
  background: rgba(255,255,255,0.03);
  flex-shrink: 0;
}

.sidebar-user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.sidebar-user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #06b6d4 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 16px;
  box-shadow: 0 0 15px rgba(102, 126, 234, 0.4);
}

.sidebar-user-details {
  flex: 1;
}

.sidebar-user-name {
  font-weight: 600;
  color: white;
  font-size: 14px;
}

.sidebar-user-role {
  font-size: 12px;
  color: rgba(255,255,255,0.5);
}

/* 导航菜单 */
.sidebar-nav {
  flex: 1;
  padding: 10px 0;
  overflow-y: visible;
}

/* 菜单组 */
.nav-section {
  margin-bottom: 2px;
  
  &.collapsed {
    .nav-section-items {
      display: none;
    }
    
    .nav-arrow {
      transform: rotate(-90deg);
    }
  }
}

/* 菜单组标题 - 霓虹效果 */
.nav-section-title {
  padding: 12px 20px;
  font-size: 14px;
  font-weight: 500;
  color: rgba(255,255,255,0.8);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  user-select: none;
  transition: all 0.2s;
  text-decoration: none;
  border-left: 3px solid transparent;
  
  &:hover {
    background: $sidebar-bg-hover;
    color: white;
    
    span .el-icon {
      filter: drop-shadow(0 0 8px rgba(6, 182, 212, 0.6));
    }
  }
  
  &.active {
    background: rgba(6, 182, 212, 0.1);
    color: #06b6d4;
    border-left-color: #06b6d4;
    box-shadow: inset 4px 0 15px rgba(6, 182, 212, 0.2);
    
    span .el-icon {
      color: #06b6d4;
      filter: drop-shadow(0 0 8px rgba(6, 182, 212, 0.6));
    }
  }
  
  span {
    display: flex;
    align-items: center;
    gap: 10px;
    
    .el-icon {
      font-size: 18px;
      color: #667eea;
      transition: all 0.2s;
    }
  }
  
  .nav-arrow {
    font-size: 12px;
    color: rgba(255,255,255,0.4);
    transition: transform 0.2s;
  }
  
  .lock-icon {
    font-size: 12px;
    color: #f59e0b;
    margin-left: 8px;
  }
  
  &.feature-locked {
    opacity: 0.7;
  }
}

/* 子菜单容器 - 深色半透明 */
.nav-section-items {
  background: rgba(0,0,0,0.2);
  padding: 4px 0;
}

/* 菜单项 - 霓虹效果 */
.nav-item {
  display: block;
  padding: 10px 20px 10px 48px;
  color: rgba(255,255,255,0.6);
  text-decoration: none;
  font-size: 13px;
  font-weight: 400;
  transition: all 0.2s;
  border-left: 3px solid transparent;
  
  &:hover {
    background: rgba(255,255,255,0.05);
    color: white;
    padding-left: 52px;
    text-shadow: 0 0 10px rgba(255,255,255,0.3);
  }
  
  &.active {
    background: rgba(6, 182, 212, 0.1);
    color: #06b6d4;
    border-left-color: #06b6d4;
    font-weight: 500;
    box-shadow: inset 4px 0 15px rgba(6, 182, 212, 0.15);
  }
}

/* 菜单组之间的分隔 */
.nav-section:not(:last-child) {
  border-bottom: 1px solid rgba(255,255,255,0.05);
}

/* 底部信息 - 深色风格 */
.sidebar-footer {
  padding: 15px 20px;
  border-top: 1px solid $sidebar-border;
  background: rgba(255,255,255,0.02);
  flex-shrink: 0;
  
  small {
    display: block;
    color: rgba(255,255,255,0.4);
    font-size: 11px;
    text-align: center;
    
    &:first-child {
      margin-bottom: 4px;
    }
  }
}

/* 主内容区 */
.main-content {
  margin-left: $sidebar-width;
  min-height: 100vh;
  background: #0f172a;
  padding: 0;
}

/* 自定义滚动条 - 深色 */
.sidebar::-webkit-scrollbar {
  width: 6px;
}

.sidebar::-webkit-scrollbar-track {
  background: transparent;
}

.sidebar::-webkit-scrollbar-thumb {
  background: rgba(255,255,255,0.1);
  border-radius: 3px;
}

.sidebar::-webkit-scrollbar-thumb:hover {
  background: rgba(255,255,255,0.2);
}
</style>
