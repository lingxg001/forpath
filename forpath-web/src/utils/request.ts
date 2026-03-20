import axios, { AxiosError, AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { ElMessage } from 'element-plus';
import { shouldUseMock, mockRequest } from './mockInterceptor';

// 创建axios实例
const request: AxiosInstance = axios.create({
  baseURL: (import.meta as any).env?.VITE_API_BASE_URL || '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求拦截器
request.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    // 检查是否是 trial 或 license 相关接口，这些接口不走 Mock
    const url = config.url || '';
    const isTrialOrLicenseApi = url.includes('/trial') || url.includes('/license') || url.includes('/license-config');
    
    // MOCK 模式拦截 - 开发环境使用（但 trial/license 接口除外）
    if (shouldUseMock() && !isTrialOrLicenseApi) {
      try {
        const mockResponse = await mockRequest(config);
        // 使用 adapter 来返回 mock 响应，避免实际发送请求
        config.adapter = () => {
          return Promise.resolve({
            data: mockResponse,
            status: 200,
            statusText: 'OK',
            headers: {},
            config: config,
            request: {}
          } as AxiosResponse);
        };
      } catch (e) {
        console.warn('[MOCK] 失败，使用真实请求:', e);
      }
    }
    
    // 从localStorage获取token
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
request.interceptors.response.use(
  (response: AxiosResponse) => {
    const { code, message, data } = response.data;
    
    // 请求成功
    if (code === 200 || code === undefined) {
      return data;
    }
    
    // 业务错误
    ElMessage.error(message || '操作失败');
    return Promise.reject(new Error(message));
  },
  (error: AxiosError) => {
    const { response } = error;
    
    if (response) {
      const { status, data } = response as any;
      
      switch (status) {
        case 401:
          ElMessage.error('登录已过期，请重新登录');
          localStorage.removeItem('token');
          window.location.href = '/login';
          break;
        case 403:
          ElMessage.error('没有权限访问该资源');
          console.warn('[403] 可能需要配置 MOCK 数据:', error.config?.url);
          break;
        case 404:
          ElMessage.error('请求的资源不存在');
          break;
        case 500:
          ElMessage.error(data?.message || '服务器内部错误');
          break;
        default:
          ElMessage.error(data?.message || '网络错误');
      }
    } else {
      ElMessage.error('网络连接失败');
    }
    
    return Promise.reject(error);
  }
);

export default request;
