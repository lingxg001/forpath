import axios, { AxiosError, AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { ElMessage } from 'element-plus';
import { storage } from './storage';
import { shouldUseMock, mockRequest } from './mockInterceptor';
import { REQUEST_TIMEOUT, REQUEST_CACHE_TTL } from '@/constants/app';

// 智能检测 API Base URL
// 优先级: 1. 环境变量 2. 当前域名相对路径 3. 默认本地开发地址
function getBaseURL(): string {
  // 如果环境变量设置了绝对路径，使用它
  const envURL = import.meta.env.VITE_API_BASE_URL;
  if (envURL && !envURL.startsWith('http://localhost')) {
    return envURL;
  }
  
  // 生产环境：使用相对路径（让浏览器自动拼接当前域名）
  // 这样无论部署在什么域名下都能正常工作
  if (import.meta.env.PROD) {
    return '/api';
  }
  
  // 开发环境：使用 Vite 代理
  return envURL || '/api';
}

// 创建axios实例
const request: AxiosInstance = axios.create({
  baseURL: getBaseURL(),
  timeout: REQUEST_TIMEOUT,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求去重缓存（GET 请求 5 秒内相同 URL 返回缓存结果）
const pendingRequests = new Map<string, Promise<AxiosResponse>>();
const requestCache = new Map<string, { data: unknown; timestamp: number }>();
const CACHE_TTL = REQUEST_CACHE_TTL;

function getCacheKey(config: InternalAxiosRequestConfig): string {
  return `${config.method?.toUpperCase() || 'GET'}:${config.url}`;
}

// 请求拦截器
request.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const url = config.url || '';
    const cacheKey = getCacheKey(config);
    
    // GET 请求缓存
    if (config.method?.toUpperCase() === 'GET') {
      const cached = requestCache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < REQUEST_CACHE_TTL) {
        config.adapter = () => Promise.resolve({
          data: cached.data,
          status: 200,
          statusText: 'OK',
          headers: {},
          config: config,
          request: {}
        } as AxiosResponse);
        return config;
      }
      
      // 去重：如果同一 GET 请求正在进行中，返回 pending promise
      const pending = pendingRequests.get(cacheKey);
      if (pending) {
        config.adapter = () => pending.then(r => ({
          data: r.data,
          status: r.status,
          statusText: r.statusText,
          headers: r.headers,
          config: config,
          request: {}
        } as AxiosResponse));
        return config;
      }
    }
    
    // 检查是否是不走 Mock 的接口
    const isTrialOrLicenseApi = url.includes('/trial') || url.includes('/license') || url.includes('/license-config');
    // 新的后端 API 不走 Mock
    const isNewApi = url.includes('/internal/');
    // 认证接口不走 Mock（需要真实的 JWT）
    const isAuthApi = url.includes('/auth/');
    
    // MOCK 模式拦截 - 开发环境使用（但特定接口除外）
    if (shouldUseMock() && !isTrialOrLicenseApi && !isNewApi && !isAuthApi) {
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
    const token = storage.getString('token');
    if (token && config.headers) {
      // 自动清除非JWT格式的无效token（如旧mock token）
      const isValidJwtFormat = token.split('.').length === 3;
      if (!isValidJwtFormat) {
        console.warn('[Request] 清除无效的token，JWT格式不正确');
        storage.remove('token');
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
        return Promise.reject(new Error('Invalid token format'));
      }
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
    const config = response.config;
    const cacheKey = getCacheKey(config);
    
    // 清理 pending 请求
    pendingRequests.delete(cacheKey);
    
    // GET 请求缓存结果
    if (config.method?.toUpperCase() === 'GET') {
      requestCache.set(cacheKey, { data: response.data, timestamp: Date.now() });
    }
    
    const res = response.data;
    const { code, message } = res;
    
    // 后端返回的标准格式 { code, message, data }
    if (code !== undefined) {
      // 请求成功
      if (code === 200) {
        return res;  // 返回完整响应，包含 code, message, data
      }
      
      // 业务错误
      ElMessage.error(message || '操作失败');
      return Promise.reject(new Error(message));
    }
    
    // 兼容旧格式（直接返回数据）
    return res;
  },
  (error: AxiosError) => {
    // 清理 pending 请求
    if (error.config) {
      pendingRequests.delete(getCacheKey(error.config));
    }
    
    const { response } = error;
    
    if (response) {
      const { status, data } = response as { status: number; data: { message?: string } };
      
      switch (status) {
        case 401:
          // 只有在有token的情况下才提示过期，避免初次访问就跳转
          const currentToken = storage.getString('token');
          if (currentToken && window.location.pathname !== '/login') {
            ElMessage.error('登录已过期，请重新登录');
            storage.remove('token');
            window.location.href = '/login';
          }
          // 未登录且无token：返回空数据，避免页面catch块打印错误
          if (!currentToken) {
            return Promise.resolve({
              data: { code: 401, message: '未登录', data: null },
              status: 200,
              statusText: 'OK',
              headers: {},
              config: error.config!,
              request: {}
            } as AxiosResponse);
          }
          break;
        case 403:
          ElMessage.error('没有权限访问该资源');
          console.warn('[403] 可能需要配置 MOCK 数据:', error.config?.url);
          // 如果携带了token仍被403，可能是token已失效，清除后跳转登录
          const tokenOn403 = storage.getString('token');
          if (tokenOn403 && window.location.pathname !== '/login') {
            storage.remove('token');
            window.location.href = '/login';
          }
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

/**
 * 解包后端响应（兼容 {code, message, data} 和直接数据两种格式）
 */
export function unwrapResponse<T>(res: unknown): T {
  if (res && typeof res === 'object' && 'data' in res) {
    return (res as { data: T }).data;
  }
  return res as T;
}

export default request;
