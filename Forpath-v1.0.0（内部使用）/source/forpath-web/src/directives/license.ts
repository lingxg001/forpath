import { useUserStore } from '@/stores/user';
import type { Directive } from 'vue';

/**
 * v-license 指令
 * 根据授权类型控制元素显示/隐藏
 * 用法：
 *   v-license="'ENTERPRISE'" - 仅企业版可见
 *   v-license="['PROFESSIONAL', 'ENTERPRISE']" - 专业版及以上可见
 */
export const vLicense: Directive = {
  mounted(el, binding) {
    const userStore = useUserStore();
    const requiredType = binding.value;
    const currentType = userStore.licenseType;

    const typeLevel: Record<string, number> = {
      'TRIAL': 1,
      'STANDARD': 2,
      'PROFESSIONAL': 3,
      'ENTERPRISE': 4
    };

    let hasPermission = false;

    if (Array.isArray(requiredType)) {
      // 如果是数组，检查当前类型是否在允许列表中
      hasPermission = requiredType.includes(currentType);
    } else if (typeof requiredType === 'string') {
      // 如果是字符串，检查当前类型等级是否 >= 要求等级
      const requiredLevel = typeLevel[requiredType] || 0;
      const currentLevel = typeLevel[currentType] || 0;
      hasPermission = currentLevel >= requiredLevel;
    }

    if (!hasPermission) {
      el.style.display = 'none';
    }
  }
};

/**
 * v-feature 指令
 * 根据功能权限控制元素显示/隐藏
 * 用法：
 *   v-feature="'AI_ASSIST'" - 有AI辅助功能权限时可见
 */
export const vFeature: Directive = {
  mounted(el, binding) {
    const userStore = useUserStore();
    const featureCode = binding.value;

    if (!userStore.hasFeature(featureCode)) {
      el.style.display = 'none';
    }
  }
};

/**
 * v-license-or-remove 指令
 * 无权限时直接从DOM移除元素（而不是隐藏）
 */
export const vLicenseOrRemove: Directive = {
  mounted(el, binding) {
    const userStore = useUserStore();
    const requiredType = binding.value;
    const currentType = userStore.licenseType;

    const typeLevel: Record<string, number> = {
      'TRIAL': 1,
      'STANDARD': 2,
      'PROFESSIONAL': 3,
      'ENTERPRISE': 4
    };

    let hasPermission = false;

    if (Array.isArray(requiredType)) {
      hasPermission = requiredType.includes(currentType);
    } else if (typeof requiredType === 'string') {
      const requiredLevel = typeLevel[requiredType] || 0;
      const currentLevel = typeLevel[currentType] || 0;
      hasPermission = currentLevel >= requiredLevel;
    }

    if (!hasPermission && el.parentNode) {
      el.parentNode.removeChild(el);
    }
  }
};

/**
 * v-feature-or-remove 指令
 * 无功能权限时直接从DOM移除元素
 */
export const vFeatureOrRemove: Directive = {
  mounted(el, binding) {
    const userStore = useUserStore();
    const featureCode = binding.value;

    if (!userStore.hasFeature(featureCode) && el.parentNode) {
      el.parentNode.removeChild(el);
    }
  }
};
