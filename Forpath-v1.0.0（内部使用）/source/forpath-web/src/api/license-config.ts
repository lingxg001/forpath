import request from '@/utils/request'

export interface LicenseFeatureConfig {
  licenseType: string
  features: {
    featureId: number
    featureCode: string
    featureName: string
    enabled: boolean
  }[]
}

export interface LicenseTypeInfo {
  code: string
  name: string
  defaultDays: string
  defaultMaxUsers: string
}

/**
 * 获取授权版本功能配置
 */
export function getLicenseFeatureConfig(licenseType: string) {
  return request.get<LicenseFeatureConfig>(`/license-config/features/${licenseType}`)
}

/**
 * 保存授权版本功能配置
 */
export function saveLicenseFeatureConfig(config: LicenseFeatureConfig) {
  return request.post('/license-config/features', config)
}

/**
 * 初始化默认配置
 */
export function initDefaultLicenseConfig() {
  return request.post('/license-config/init-default')
}

/**
 * 获取所有授权类型
 */
export function getLicenseTypes() {
  return request.get<LicenseTypeInfo[]>('/license-config/license-types')
}
