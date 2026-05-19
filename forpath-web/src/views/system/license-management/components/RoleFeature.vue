<template>
  <div class="role-feature-section">
    <div class="section-header">
      <div class="header-title">
        <h4>角色功能权限配置</h4>
        <p class="subtitle">为不同角色分配功能模块访问权限</p>
      </div>
      <el-button type="primary" @click="$emit('go-role')"><el-icon><Lock /></el-icon> 进入角色权限管理</el-button>
    </div>
    <el-alert title="权限层级说明" type="info" :closable="false" class="permission-hint">
      <p>1. <strong>授权版本</strong>：控制机构可用的功能模块（试用/标准/专业/企业）</p>
      <p>2. <strong>角色权限</strong>：控制用户可操作的功能（查看/新增/编辑/删除）</p>
      <p>3. 用户最终权限 = 授权版本功能范围 ∩ 角色权限范围</p>
    </el-alert>
    <el-row :gutter="16" class="role-list">
      <el-col :span="6" v-for="role in roles" :key="role.id">
        <el-card shadow="hover" class="role-card" @click="$emit('config-role', role)">
          <div class="role-header">
            <el-avatar :size="40" :icon="UserFilled" />
            <div class="role-info">
              <div class="role-name">{{ role.name }}</div>
              <div class="role-code">{{ role.code }}</div>
            </div>
          </div>
          <div class="role-stats">
            <div class="stat-item"><span class="stat-value">{{ role.featureCount || 0 }}</span><span class="stat-label">功能模块</span></div>
            <div class="stat-item"><span class="stat-value">{{ role.userCount || 0 }}</span><span class="stat-label">用户数</span></div>
          </div>
          <el-tag :type="role.status === '启用' ? 'success' : 'info'" size="small">{{ role.status }}</el-tag>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { Lock, UserFilled } from '@element-plus/icons-vue';

defineProps<{ roles: any[] }>();
defineEmits(['go-role', 'config-role']);
</script>

<style scoped lang="scss">
.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;
  .header-title { h4 { margin: 0 0 4px 0; } .subtitle { margin: 0; color: #666; font-size: 14px; } }
}
.permission-hint { margin-bottom: 20px; p { margin: 4px 0; font-size: 13px; } }
.role-list {
  .role-card { cursor: pointer; transition: all 0.3s;
    &:hover { transform: translateY(-4px); box-shadow: 0 8px 24px rgba(var(--medical-blue-rgb), 0.15); }
    .role-header { display: flex; align-items: center; gap: 12px; margin-bottom: 16px;
      .role-info { .role-name { font-weight: 600; font-size: 16px; } .role-code { font-size: 12px; color: #666; } }
    }
    .role-stats { display: flex; gap: 24px; margin-bottom: 12px;
      .stat-item { display: flex; flex-direction: column;
        .stat-value { font-size: 20px; font-weight: 700; color: var(--medical-blue); }
        .stat-label { font-size: 12px; color: #666; }
      }
    }
  }
}
</style>
