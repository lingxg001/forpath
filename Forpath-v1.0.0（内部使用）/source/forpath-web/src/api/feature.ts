import request from '@/utils/request';

export interface Feature {
  id: number;
  featureCode: string;
  featureName: string;
  featureGroup: string;
  description: string;
  icon: string;
  sortOrder: number;
  enabled: boolean;
}

/**
 * 获取所有功能模块
 */
export function getAllFeatures() {
  return request<Feature[]>({
    url: '/features',
    method: 'get'
  });
}

/**
 * 获取当前授权可用的功能列表
 */
export function getCurrentFeatures() {
  return request<Feature[]>({
    url: '/features/current',
    method: 'get'
  });
}

/**
 * 获取用户的功能权限列表
 */
export function getMyFeatures() {
  return request<string[]>({
    url: '/features/my-features',
    method: 'get'
  });
}

/**
 * 检查功能是否可用
 */
export function checkFeature(featureCode: string) {
  return request<{ available: boolean }>({
    url: `/features/check/${featureCode}`,
    method: 'get'
  });
}

/**
 * 初始化默认功能（管理员）
 */
export function initFeatures() {
  return request({
    url: '/features/init',
    method: 'post'
  });
}

/**
 * 分配角色功能权限（管理员）
 */
export function assignRoleFeatures(roleId: number, featureIds: number[]) {
  return request({
    url: `/features/role/${roleId}/assign`,
    method: 'post',
    data: featureIds
  });
}
