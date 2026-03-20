import request from '@/utils/request';

/**
 * 检查是否可以试用
 */
export function checkTrial() {
  return request<{
    canTrial: boolean;
    message: string;
    hasLicense: boolean;
  }>({
    url: '/trial/check',
    method: 'get'
  });
}

/**
 * 一键开始试用
 * @param days 试用天数（3/7/30）
 */
export function startTrial(days: number = 30) {
  return request<{
    success: boolean;
    message: string;
    remainingDays: number;
    licenseKey?: string;
    endDate?: string;
    trialDays?: number;
  }>({
    url: '/trial/start',
    method: 'post',
    params: { days }
  });
}

/**
 * 获取试用状态
 */
export function getTrialStatus() {
  return request<{
    status: string;
    message: string;
    licenseType?: string;
    licenseTypeDesc?: string;
    remainingDays?: number;
    totalDays?: number;
    endDate?: string;
    isTrial?: boolean;
  }>({
    url: '/trial/status',
    method: 'get'
  });
}

/**
 * 检查试用状态（简化版，用于登录页）
 */
export function checkTrialStatus() {
  return request<{
    status: 'NO_LICENSE' | 'ACTIVE' | 'EXPIRED';
    message: string;
    licenseType?: string;
    licenseTypeDesc?: string;
    remainingDays?: number;
    totalDays?: number;
    endDate?: string;
  }>({
    url: '/trial/status',
    method: 'get'
  });
}
