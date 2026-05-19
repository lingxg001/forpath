<template>
  <div class="login-page">
    <!-- 左侧：登录表单 -->
    <div class="login-left">
      <div class="login-box">
        <div class="login-header">
          <div class="logo">
            <el-icon size="40" color="white"><FirstAidKit /></el-icon>
          </div>
          <h1 class="title">Forpep</h1>
          <p class="subtitle">病理科质量管理系统<br>符合 CNAS-CL02:2023 标准（等同采用 ISO 15189:2022）</p>
        </div>

        <el-form ref="formRef" :model="loginForm" :rules="rules" class="login-form">
          <el-form-item prop="username">
            <el-input 
              v-model="loginForm.username" 
              placeholder="请输入用户名" 
              size="large" 
              :prefix-icon="User" 
            />
          </el-form-item>

          <el-form-item prop="password">
            <el-input 
              v-model="loginForm.password" 
              type="password" 
              placeholder="请输入密码" 
              size="large" 
              :prefix-icon="Lock" 
              show-password 
              @keyup.enter="handleLogin" 
            />
          </el-form-item>

          <el-form-item>
            <el-button 
              type="primary" 
              size="large" 
              class="login-btn" 
              :loading="loading" 
              @click="handleLogin"
            >
              {{ loading ? '登录中...' : '登录' }}
            </el-button>
          </el-form-item>
        </el-form>

        <div class="login-footer">
          <p>© 2024 Forpep 病理科质量管理系统</p>
        </div>
      </div>
    </div>

    <!-- 右侧：授权状态面板 -->
    <div class="login-right">
      <LicensePanel />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import type { FormInstance } from 'element-plus';
import { User, Lock, FirstAidKit } from '@element-plus/icons-vue';
import { authApi } from '@/api/auth';
import { useUserStore } from '@/stores/user';
import LicensePanel from './components/LicensePanel.vue';

const router = useRouter();
const userStore = useUserStore();
const formRef = ref<FormInstance>();
const loading = ref(false);

const loginForm = reactive({
  username: '',
  password: ''
});

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
};

const handleLogin = async () => {
  if (!formRef.value) return;
  
  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) return;

  loading.value = true;
  try {
    const res = await authApi.login(loginForm);
    console.log('[登录] 返回数据:', res);
    // 后端返回格式: { code, message, data: { token, user } }
    const data = res.data || res;
    if (data && data.token) {
      // 保存Token和用户信息
      userStore.setToken(data.token);
      userStore.setUserInfo(data.user || null);
      
      console.log('[登录] token已设置:', userStore.token ? '成功' : '失败');
      console.log('[登录] 登录状态:', userStore.isLoggedIn);
      ElMessage.success('登录成功');
      
      // 延迟跳转，确保状态更新
      const redirectTimer = setTimeout(() => {
        console.log('[登录] 准备跳转到首页');
        router.push('/').then(() => {
          console.log('[登录] 跳转成功');
        }).catch((err: any) => {
          console.error('[登录] 跳转失败:', err);
          ElMessage.error('页面跳转失败: ' + (err?.message || '未知错误'));
        });
      }, 300);
      onUnmounted(() => clearTimeout(redirectTimer));
    } else {
      console.error('[登录] 未获取到token:', data);
      ElMessage.error('登录失败：未获取到token');
    }
  } catch (error) {
    console.error('登录错误:', error);
    ElMessage.error(error?.message || '登录失败');
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped lang="scss">
.login-page {
  min-height: 100vh;
  display: flex;
  background: linear-gradient(135deg, #f0f5f9 0%, #e8f4f8 100%);
}

.login-left {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
}

.login-box {
  width: 100%;
  max-width: 420px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  overflow: hidden;
}

.login-header {
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 50%, var(--medical-blue-lighter) 100%);
  color: white;
  padding: 40px 30px;
  text-align: center;
}

.login-header .logo {
  width: 80px;
  height: 80px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  backdrop-filter: blur(10px);
}

.login-header .title {
  font-size: 28px;
  font-weight: 700;
  color: white;
  margin: 0 0 8px;
}

.login-header .subtitle {
  opacity: 0.9;
  font-size: 14px;
  color: white;
  margin: 0;
  line-height: 1.6;
}

.login-form {
  padding: 30px;
}

.login-form :deep(.el-input__wrapper) {
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  box-shadow: none;
  padding: 4px 12px;
}

.login-form :deep(.el-input__wrapper:hover) {
  border-color: #cbd5e1;
}

.login-form :deep(.el-input__wrapper.is-focus) {
  border-color: var(--medical-blue);
  box-shadow: 0 0 0 3px rgba(var(--medical-blue-rgb), 0.1);
}

.login-form :deep(.el-input__inner) {
  height: 44px;
  font-size: 14px;
}

.login-form :deep(.el-input__icon) {
  color: #94a3b8;
}

.login-btn {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 8px;
  margin-top: 8px;
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
  border: none;
  transition: all 0.2s;
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(var(--medical-blue-rgb), 0.4);
}

.login-footer {
  text-align: center;
  padding: 20px 30px 30px;
  border-top: 1px solid #e2e8f0;
}

.login-footer p {
  font-size: 12px;
  color: #64748b;
  margin: 0;
}

/* 右侧授权面板 */
.login-right {
  width: 480px;
  background: linear-gradient(135deg, rgba(var(--medical-blue-rgb), 0.05) 0%, rgba(var(--medical-blue-light-rgb), 0.05) 100%);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
}

/* 响应式 */
@media (max-width: 1024px) {
  .login-page {
    flex-direction: column;
  }
  
  .login-right {
    width: 100%;
    padding: 20px;
  }
}

/* Element Plus 样式覆盖 */
:deep(.el-form-item) {
  margin-bottom: 20px;
}

:deep(.el-form-item__error) {
  padding-top: 4px;
  font-size: 12px;
}
</style>
