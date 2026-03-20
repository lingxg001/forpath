import { usePermissionStore } from '@/stores/permission';
import { useUserStore } from '@/stores/user';
import type { Directive } from 'vue';

/**
 * 功能权限指令
 * 用法: v-permission="'FEATURE_CODE'"
 * 或: v-permission="['FEATURE_CODE1', 'FEATURE_CODE2']"
 */
export const permission: Directive = {
  mounted(el, binding) {
    const permissionStore = usePermissionStore();
    const { value } = binding;
    
    if (!value) return;
    
    let hasPermission = false;
    
    if (typeof value === 'string') {
      // 单个功能权限
      hasPermission = permissionStore.hasFeature(value);
    } else if (Array.isArray(value)) {
      // 多个功能权限，满足其一即可
      hasPermission = permissionStore.hasAnyFeature(value);
    }
    
    if (!hasPermission) {
      // 无权限时移除元素
      el.parentNode?.removeChild(el);
    }
  }
};

/**
 * 授权检查指令
 * 用法: v-license
 * 或: v-license.notrial （禁止试用版使用）
 * 或: v-license="'ENTERPRISE'" （仅企业版可见）
 * 或: v-license="['PROFESSIONAL', 'ENTERPRISE']" （专业版及以上可见）
 */
export const license: Directive = {
  mounted(el, binding) {
    const permissionStore = usePermissionStore();
    const userStore = useUserStore();
    const { value, modifiers } = binding;
    
    // 如果传入了具体的授权类型要求
    if (value) {
      const currentType = userStore.licenseType;
      const typeLevel: Record<string, number> = {
        'TRIAL': 1,
        'STANDARD': 2,
        'PROFESSIONAL': 3,
        'ENTERPRISE': 4
      };

      let hasPermission = false;

      if (Array.isArray(value)) {
        // 如果是数组，检查当前类型是否在允许列表中
        hasPermission = value.includes(currentType);
      } else if (typeof value === 'string') {
        // 如果是字符串，检查当前类型等级是否 >= 要求等级
        const requiredLevel = typeLevel[value] || 0;
        const currentLevel = typeLevel[currentType] || 0;
        hasPermission = currentLevel >= requiredLevel;
      }

      if (!hasPermission) {
        el.parentNode?.removeChild(el);
      }
      return;
    }
    
    // 使用修饰符的方式
    let hasLicense = permissionStore.isLicenseValid;
    
    // 如果带有 notrial 修饰符，则试用版不能使用
    if (modifiers.notrial && permissionStore.isTrial) {
      hasLicense = false;
    }
    
    // 如果带有 advanced 修饰符，则需要专业版及以上
    if (modifiers.advanced && !permissionStore.supportsAdvanced) {
      hasLicense = false;
    }
    
    if (!hasLicense) {
      el.parentNode?.removeChild(el);
    }
  }
};

/**
 * v-feature 指令
 * 根据功能权限控制元素显示/隐藏（从userStore读取）
 * 用法：v-feature="'AI_ASSIST'"
 */
export const vFeature: Directive = {
  mounted(el, binding) {
    const userStore = useUserStore();
    const featureCode = binding.value;

    if (!featureCode || !userStore.hasFeature(featureCode)) {
      el.parentNode?.removeChild(el);
    }
  }
};

/**
 * v-upgrade 指令
 * 显示升级提示按钮
 * 用法：v-upgrade="'AI_ASSIST'" - 如果当前授权不支持此功能，显示升级按钮
 */
export const vUpgrade: Directive = {
  mounted(el, binding) {
    const userStore = useUserStore();
    const featureCode = binding.value;

    // 如果有权限，移除升级提示
    if (userStore.hasFeature(featureCode)) {
      el.parentNode?.removeChild(el);
    }
  }
};

export default {
  permission,
  license,
  feature: vFeature,
  upgrade: vUpgrade
};
