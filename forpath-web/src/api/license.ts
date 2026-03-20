import request from '@/utils/request';

export interface LicenseInfo {
  valid: boolean;
  warning: boolean;
  remainingDays: number;
  message: string;
  licenseType?: string;
  licenseTypeDesc?: string;
  startDate?: string;
  endDate?: string;
  maxUsers?: number;
  currentUsers?: number;
  hospitalName?: string;
}

export interface LicenseCheckResult {
  valid: boolean;
  warning: boolean;
  remainingDays: number;
  message: string;
}

export interface ActivateLicenseParams {
  licenseKey: string;
  hospitalName?: string;
}

/**
 * 检查系统授权状态
 */
export function checkLicense() {
  return request<LicenseCheckResult>({
    url: '/license/check',
    method: 'get'
  });
}

/**
 * 获取授权信息
 */
export function getLicenseInfo() {
  return request<LicenseInfo>({
    url: '/license/info',
    method: 'get'
  });
}

/**
 * 激活授权
 */
export function activateLicense(params: ActivateLicenseParams) {
  return request<{
    success: boolean;
    message: string;
    licenseType?: string;
    remainingDays?: number;
    endDate?: string;
  }>({
    url: '/license/activate',
    method: 'post',
    data: params
  });
}

/**
 * 续期授权
 */
export function renewLicense(licenseId: number, days: number) {
  return request<{
    success: boolean;
    message: string;
    newEndDate?: string;
  }>({
    url: `/license/${licenseId}/renew`,
    method: 'post',
    params: { days }
  });
}

/**
 * 创建试用授权（管理员）
 */
export function createTrialLicense(hospitalName: string, contactPerson: string, contactPhone: string, days?: number) {
  return request<{
    success: boolean;
    message: string;
    licenseKey?: string;
  }>({
    url: '/license/trial',
    method: 'post',
    params: { hospitalName, contactPerson, contactPhone, days }
  });
}
