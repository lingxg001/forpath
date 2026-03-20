/**
 * MOCK 拦截器 - 开发环境使用
 * 拦截 API 请求并返回模拟数据
 */

import { ElMessage } from 'element-plus';

const USE_MOCK = true; // MOCK 开关

// 模拟数据存储
const mockDataStore: Record<string, any> = {
  // 仪表盘统计数据
  '/api/dashboard/statistics': {
    code: 200,
    message: 'success',
    data: {
      specimens: 128,
      pending: 15,
      critical: 3,
      equipment: 45,
      personnel: 28,
      documents: 156
    }
  },
  // 待办事项
  '/api/dashboard/todos': {
    code: 200,
    message: 'success',
    data: [
      {
        id: 1,
        title: '质控失控处理',
        desc: 'WBC质控2SD警告，需要处理',
        icon: 'WarningFilled',
        iconClass: 'warning',
        priority: 'high',
        dueDate: '10分钟内'
      },
      {
        id: 2,
        title: '设备校准到期',
        desc: '生化分析仪校准即将到期',
        icon: 'Timer',
        iconClass: 'danger',
        priority: 'medium',
        dueDate: '今日 17:00'
      },
      {
        id: 3,
        title: '报告审核',
        desc: '5份病理报告待审核',
        icon: 'DocumentChecked',
        iconClass: 'primary',
        priority: 'normal',
        dueDate: '今日 18:00'
      }
    ]
  },
  // 图表数据
  '/api/dashboard/chart-data': {
    code: 200,
    message: 'success',
    data: {
      months: ['2025-10', '2025-11', '2025-12', '2026-01', '2026-02', '2026-03'],
      qcPassRates: [98.5, 97.8, 99.2, 98.9, 98.5, 99.1],
      eqaPassRates: [100, 100, 98.5, 100, 100, 100],
      tats: [24, 22, 25, 23, 21, 20],
      errorRates: [0.5, 0.8, 0.3, 0.4, 0.6, 0.2]
    }
  },
  // 人员列表
  '/api/personnel': {
    code: 200,
    message: 'success',
    data: {
      list: [
        { id: 1, name: '张三', code: 'P001', dept: '病理科', post: '主治医师', position: '副主任', education: '博士', status: 'active' },
        { id: 2, name: '李四', code: 'P002', dept: '检验科', post: '技师', position: '主管技师', education: '硕士', status: 'active' }
      ],
      total: 28
    }
  },
  // 设备列表
  '/api/equipment': {
    code: 200,
    message: 'success',
    data: {
      list: [],
      total: 0
    }
  },
  // 培训统计
  '/api/trainings/statistics': {
    code: 200,
    message: 'success',
    data: {
      monthPlanCount: 5,
      completedCount: 12,
      pendingAssessmentCount: 3,
      expiringCertCount: 2
    }
  },
  // 培训计划列表
  '/api/trainings': {
    code: 200,
    message: 'success',
    data: {
      list: [
        { id: 1, code: 'TR-2024-001', name: '新员工入职培训 - 病理科基础', type: 'INDUCTION', target: '新入职员工', startDate: '2024-03-01', endDate: '2024-03-05', trainer: '张主任', status: 'COMPLETED', method: 'INTERNAL', durationHours: 40, location: '会议室A', budget: 5000, content: '科室规章制度、安全培训', remarks: '', createTime: '2024-02-25 10:00:00' },
        { id: 2, code: 'TR-2024-002', name: '免疫组化技术操作培训', type: 'TECHNICAL_SKILL', target: '检验科技术人员', startDate: '2024-03-15', endDate: '2024-03-17', trainer: '李教授', status: 'IN_PROGRESS', method: 'INTERNAL', durationHours: 24, location: '实验室B', budget: 8000, content: '免疫组化原理、操作规范、结果判读', remarks: '', createTime: '2024-03-10 14:30:00' },
        { id: 3, code: 'TR-2024-003', name: 'CNAS-CL02:2023 标准解读', type: 'QUALITY_MANAGEMENT', target: '质量管理人员', startDate: '2024-04-01', endDate: '2024-04-03', trainer: '王老师', status: 'PLANNED', method: 'EXTERNAL', durationHours: 16, location: '外部培训机构', budget: 12000, content: '新版标准变化点、实施要点', remarks: '', createTime: '2024-03-20 09:00:00' },
        { id: 4, code: 'TR-2024-004', name: '生物安全培训', type: 'SAFETY', target: '全体人员', startDate: '2024-03-20', endDate: '2024-03-20', trainer: '安全员', status: 'PLANNED', method: 'INTERNAL', durationHours: 4, location: '培训室', budget: 1000, content: '生物安全法规、实验室安全操作', remarks: '', createTime: '2024-03-15 11:00:00' }
      ],
      total: 4
    }
  },
  // 培训记录列表
  '/api/training-records': {
    code: 200,
    message: 'success',
    data: {
      list: [
        { id: 1, trainingId: 1, trainingCode: 'TR-2024-001', trainingName: '新员工入职培训 - 病理科基础', trainee: '陈小明', completionStatus: 'PASSED', score: 95, certificateNo: 'CERT-2024-001', trainingDate: '2024-03-05', remarks: '表现优秀', createTime: '2024-03-05 16:00:00' },
        { id: 2, trainingId: 1, trainingCode: 'TR-2024-001', trainingName: '新员工入职培训 - 病理科基础', trainee: '刘小红', completionStatus: 'PASSED', score: 88, certificateNo: 'CERT-2024-002', trainingDate: '2024-03-05', remarks: '', createTime: '2024-03-05 16:00:00' },
        { id: 3, trainingId: 2, trainingCode: 'TR-2024-002', trainingName: '免疫组化技术操作培训', trainee: '王大华', completionStatus: 'PASSED', score: 92, certificateNo: '', trainingDate: '2024-03-16', remarks: '', createTime: '2024-03-16 17:00:00' }
      ],
      total: 3
    }
  },
  // 证书列表
  '/api/certificates': {
    code: 200,
    message: 'success',
    data: {
      list: [
        { id: 1, certificateNo: 'CERT-2024-001', holderName: '陈小明', certType: 'TRAINING', issuer: '病理科', issueDate: '2024-03-05', expiryDate: '2027-03-05', status: 'VALID' },
        { id: 2, certificateNo: 'CERT-2024-002', holderName: '刘小红', certType: 'TRAINING', issuer: '病理科', issueDate: '2024-03-05', expiryDate: '2027-03-05', status: 'VALID' },
        { id: 3, certificateNo: 'QUAL-2023-001', holderName: '张主任', certType: 'QUALIFICATION', issuer: '国家卫健委', issueDate: '2023-01-10', expiryDate: '2024-06-10', status: 'EXPIRING' }
      ],
      total: 3
    }
  }
};

// 获取 localStorage 中的数据
function getMockData(key: string): any {
  const localData = localStorage.getItem(`mock_${key}`);
  if (localData) {
    return JSON.parse(localData);
  }
  return mockDataStore[key] || null;
}

// 登录 mock 数据
const loginMockData = {
  code: 200,
  message: '登录成功',
  data: {
    token: 'mock-jwt-token-123456789',
    tokenType: 'Bearer',
    userId: 1,
    username: 'admin',
    realName: '管理员',
    role: '系统管理员',
    avatar: null,
    userInfo: {
      id: 1,
      username: 'admin',
      realName: '管理员',
      avatar: null,
      email: 'admin@forpath.com',
      phone: '13800138000',
      department: '病理科',
      position: '系统管理员'
    }
  }
};

// 用户信息 mock 数据
const userInfoMockData = {
  code: 200,
  message: 'success',
  data: {
    userId: 1,
    username: 'admin',
    realName: '管理员',
    roleName: '系统管理员',
    roleCode: 'admin',
    deptName: '病理科',
    avatar: null,
    email: 'admin@forpath.com',
    phone: '13800138000'
  }
};

// MOCK 请求处理
export async function mockRequest(config: any): Promise<any> {
  const { url, method, data } = config;
  
  console.log(`[MOCK] ${method?.toUpperCase()} ${url}`, data);
  
  // 模拟网络延迟
  await new Promise(resolve => setTimeout(resolve, 300));
  
  // 处理登录 - POST /api/auth/login
  if (url?.includes('/auth/login') && method?.toLowerCase() === 'post') {
    const bodyData = typeof data === 'string' ? JSON.parse(data) : data;
    // 验证用户名密码
    if (bodyData?.username === 'admin' && bodyData?.password === 'admin123') {
      // 保存 token 到 localStorage
      localStorage.setItem('token', loginMockData.data.token);
      localStorage.setItem('userInfo', JSON.stringify(loginMockData.data));
      return loginMockData;
    }
    return { code: 401, message: '用户名或密码错误', data: null };
  }
  
  // 处理获取用户信息 - GET /api/auth/info
  if (url?.includes('/auth/info') && method?.toLowerCase() === 'get') {
    return userInfoMockData;
  }
  
  // 处理登出 - POST /api/auth/logout
  if (url?.includes('/auth/logout') && method?.toLowerCase() === 'post') {
    localStorage.removeItem('token');
    return { code: 200, message: '退出成功', data: null };
  }
  
  // 处理 dashboard 统计
  if (url?.includes('/dashboard/statistics')) {
    return getMockData('/api/dashboard/statistics');
  }
  
  // 处理待办事项
  if (url?.includes('/dashboard/todos') && !url?.includes('/complete')) {
    return getMockData('/api/dashboard/todos');
  }
  
  // 处理图表数据
  if (url?.includes('/dashboard/chart-data')) {
    return getMockData('/api/dashboard/chart-data');
  }
  
  // 处理人员列表
  if (url?.includes('/personnel') && method?.toLowerCase() === 'get') {
    return getMockData('/api/personnel');
  }
  
  // 处理设备列表
  if (url?.includes('/equipment') && method?.toLowerCase() === 'get') {
    return getMockData('/api/equipment');
  }
  
  // 处理培训统计
  if (url?.includes('/trainings/statistics') && method?.toLowerCase() === 'get') {
    return getMockData('/api/trainings/statistics');
  }
  
  // 处理培训计划列表
  if (url?.includes('/trainings') && method?.toLowerCase() === 'get' && !url?.includes('statistics') && !url?.includes('records')) {
    return getMockData('/api/trainings');
  }
  
  // 处理培训记录列表
  if (url?.includes('/training-records') && method?.toLowerCase() === 'get') {
    return getMockData('/api/training-records');
  }
  
  // 处理证书列表
  if (url?.includes('/certificates') && method?.toLowerCase() === 'get') {
    return getMockData('/api/certificates');
  }
  
  // 处理培训计划保存 (POST/PUT)
  if (url?.includes('/trainings') && ['post', 'put'].includes(method?.toLowerCase())) {
    ElMessage.success(method?.toLowerCase() === 'put' ? '培训计划更新成功' : '培训计划创建成功');
    return { code: 200, message: 'success', data: null };
  }
  
  // 处理培训记录保存 (POST)
  if (url?.includes('/training-records') && method?.toLowerCase() === 'post') {
    ElMessage.success('培训记录录入成功');
    return { code: 200, message: 'success', data: null };
  }
  
  // 处理完成待办
  if (url?.includes('/dashboard/todos/') && url?.includes('/complete')) {
    ElMessage.success('待办已完成');
    return { code: 200, message: 'success', data: null };
  }
  
  // 处理文档列表 - GET /api/documents
  if (url?.includes('/documents') && method?.toLowerCase() === 'get') {
    console.log('[MOCK] 返回文档列表数据');
    return { 
      code: 200, 
      message: 'success', 
      data: {
        documents: [
          { id: '1', documentNumber: 'QM-2024-001', documentName: '质量手册', category: 'QUALITY_MANUAL', status: 'PUBLISHED', version: 'V1.0', createTime: '2024-01-15' },
          { id: '2', documentNumber: 'PF-2024-001', documentName: '文件控制程序', category: 'PROCEDURE', status: 'APPROVED', version: 'V1.0', createTime: '2024-01-16' }
        ],
        totalElements: 2
      }
    };
  }
  
  // 处理权限列表 - GET /api/permissions
  if (url?.includes('/permissions') && method?.toLowerCase() === 'get' && !url?.includes('all')) {
    console.log('[MOCK] 返回权限列表数据');
    return { 
      code: 200, 
      message: 'success', 
      data: {
        content: [
          { id: '1', permissionCode: 'USER:CREATE', permissionName: '创建用户', permissionType: 'USER', description: '允许创建新用户', createTime: '2024-01-15' },
          { id: '2', permissionCode: 'USER:EDIT', permissionName: '编辑用户', permissionType: 'USER', description: '允许编辑用户', createTime: '2024-01-15' }
        ],
        totalElements: 2
      }
    };
  }
  
  // 处理角色列表 - GET /api/roles
  if (url?.includes('/roles') && method?.toLowerCase() === 'get' && !url?.includes('all')) {
    console.log('[MOCK] 返回角色列表数据');
    return { 
      code: 200, 
      message: 'success', 
      data: {
        content: [
          { id: '1', roleCode: 'ADMIN', roleName: '系统管理员', roleType: 'SYSTEM', description: '系统管理员', createTime: '2024-01-15' },
          { id: '2', roleCode: 'USER', roleName: '普通用户', roleType: 'USER', description: '普通用户', createTime: '2024-01-15' }
        ],
        totalElements: 2
      }
    };
  }
  
  // 处理用户列表 - GET /api/users
  if (url?.includes('/users') && method?.toLowerCase() === 'get') {
    console.log('[MOCK] 返回用户列表数据');
    return { 
      code: 200, 
      message: 'success', 
      data: {
        content: [
          { id: '1', username: 'admin', realName: '管理员', department: '信息科', position: '系统管理员', status: 'ACTIVE', createTime: '2024-01-15' },
          { id: '2', username: 'doctor1', realName: '张医生', department: '病理科', position: '主治医师', status: 'ACTIVE', createTime: '2024-01-15' }
        ],
        totalElements: 2
      }
    };
  }
  
  // 处理 GET 请求 - 返回空列表或空对象
  if (method?.toLowerCase() === 'get') {
    console.log(`[MOCK] GET 请求模拟成功:`, url);
    return { code: 200, message: 'success', data: null };
  }
  
  // 处理 POST/PUT/DELETE 请求 - 返回成功
  if (['post', 'put', 'delete', 'patch'].includes(method?.toLowerCase())) {
    console.log(`[MOCK] ${method?.toUpperCase()} 请求模拟成功:`, url);
    return { code: 200, message: 'success', data: null };
  }
  
  // 默认返回 403 模拟
  console.warn(`[MOCK] 未配置的接口: ${url}`);
  return {
    code: 403,
    message: 'MOCK: 接口未配置',
    data: null
  };
}

// 检查是否应该使用 MOCK
export function shouldUseMock(): boolean {
  return USE_MOCK && (import.meta as any).env?.DEV;
}
