import type { RouteRecordRaw } from 'vue-router';

export interface MenuItem {
  path: string;
  name: string;
  icon?: string;
  children?: MenuItem[];
  featureCode?: string;
  licenseTypes?: string[];
}

// 所有可用菜单配置
export const allMenus: MenuItem[] = [
  {
    path: '/dashboard',
    name: '仪表盘',
    icon: 'Odometer',
    featureCode: 'DASHBOARD'
  },
  {
    path: '/personnel',
    name: '人员管理',
    icon: 'User',
    featureCode: 'PERSONNEL'
  },
  {
    path: '/equipment',
    name: '设备管理',
    icon: 'FirstAidKit',
    featureCode: 'EQUIPMENT'
  },
  {
    path: '/quality',
    name: '质量管理',
    icon: 'TrendCharts',
    children: [
      { path: '/quality/iqc', name: '室内质控', featureCode: 'IQC' },
      { path: '/quality/eqa', name: '室间质评', featureCode: 'EQA' },
      { path: '/quality/critical', name: '危急值', featureCode: 'CRITICAL_VALUE' }
    ]
  },
  {
    path: '/management',
    name: '体系管理',
    icon: 'Document',
    children: [
      { path: '/management/complaint', name: '投诉处理', featureCode: 'COMPLAINT' },
      { path: '/management/nonconformity', name: '不符合项', featureCode: 'NONCONFORMITY' },
      { path: '/management/audit', name: '内部审核', featureCode: 'INTERNAL_AUDIT' },
      { path: '/management/review', name: '管理评审', featureCode: 'MGMT_REVIEW' },
      { path: '/management/improvement', name: '持续改进', featureCode: 'IMPROVEMENT' }
    ]
  },
  {
    path: '/document',
    name: '文档管理',
    icon: 'Folder',
    featureCode: 'DOCUMENT'
  },
  {
    path: '/ai-assist',
    name: 'AI辅助',
    icon: 'MagicStick',
    featureCode: 'AI_ASSIST',
    licenseTypes: ['PROFESSIONAL', 'ENTERPRISE']
  },
  {
    path: '/analysis',
    name: '数据分析',
    icon: 'DataLine',
    featureCode: 'ANALYSIS',
    licenseTypes: ['PROFESSIONAL', 'ENTERPRISE']
  },
  {
    path: '/ai-assist',
    name: 'AI辅助',
    icon: 'MagicStick',
    featureCode: 'AI_ASSIST',
    licenseTypes: ['PROFESSIONAL', 'ENTERPRISE']
  },
  {
    path: '/system',
    name: '系统管理',
    icon: 'Setting',
    children: [
      { path: '/system/user', name: '用户管理' },
      { path: '/system/role', name: '角色管理' },
      { path: '/system/license', name: '授权管理' },
      { path: '/system/api', name: 'API管理', featureCode: 'API_ACCESS', licenseTypes: ['ENTERPRISE'] }
    ]
  }
];

/**
 * 根据授权信息生成菜单
 */
export function generateMenusByLicense(
  licenseType: string,
  enabledFeatures: string[]
): MenuItem[] {
  return filterMenus(allMenus, licenseType, enabledFeatures);
}

function filterMenus(
  menus: MenuItem[],
  licenseType: string,
  enabledFeatures: string[]
): MenuItem[] {
  const result: MenuItem[] = [];

  for (const menu of menus) {
    // 检查是否需要特定授权类型
    if (menu.licenseTypes && !menu.licenseTypes.includes(licenseType)) {
      continue;
    }

    // 检查是否需要特定功能
    if (menu.featureCode) {
      // 企业版拥有所有功能
      if (licenseType !== 'ENTERPRISE' && !enabledFeatures.includes(menu.featureCode)) {
        continue;
      }
    }

    // 处理子菜单
    const filteredMenu: MenuItem = { ...menu };
    if (menu.children) {
      filteredMenu.children = filterMenus(menu.children, licenseType, enabledFeatures);
      // 如果子菜单都被过滤掉了，且有 featureCode，则保留当前菜单
      // 否则如果子菜单为空且没有 featureCode，则跳过
      if (filteredMenu.children.length === 0 && !menu.featureCode) {
        continue;
      }
    }

    result.push(filteredMenu);
  }

  return result;
}

/**
 * 检查是否有权限访问某个功能
 */
export function hasFeatureAccess(
  featureCode: string,
  licenseType: string,
  enabledFeatures: string[]
): boolean {
  // 企业版拥有所有功能
  if (licenseType === 'ENTERPRISE') {
    return true;
  }
  return enabledFeatures.includes(featureCode);
}

/**
 * 检查是否需要显示升级提示
 */
export function needsUpgrade(featureCode: string, licenseType: string): boolean {
  const upgradeMap: Record<string, string[]> = {
    'ANALYSIS': ['PROFESSIONAL', 'ENTERPRISE'],
    'AI_ASSIST': ['PROFESSIONAL', 'ENTERPRISE'],
    'API_ACCESS': ['ENTERPRISE'],
    'MULTI_ORG': ['ENTERPRISE']
  };

  const requiredTypes = upgradeMap[featureCode];
  if (!requiredTypes) return false;

  return !requiredTypes.includes(licenseType);
}
