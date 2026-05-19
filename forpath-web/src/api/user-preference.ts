/**
 * 用户偏好设置 API
 * 
 * 说明：
 * 目前使用 localStorage 模拟 API 存储用户偏好设置。
 * 如需改为真实后端 API，只需修改此文件中的方法实现，
 * 调用方代码无需更改。
 */
import request from '@/utils/request';
import { storage } from '@/utils/storage';

export interface UserPreference {
  key: string;
  value: any;
}

// localStorage 键名前缀
const STORAGE_PREFIX = 'user_pref_';

/**
 * 保存用户偏好设置
 * 模拟 API: POST /user/preference
 */
export const savePreference = async (key: string, value: any): Promise<void> => {
  // 当前实现：使用 localStorage
  // 后续可改为：await request.post('/user/preference', { key, value });
  storage.set(`${STORAGE_PREFIX}${key}`, value);
  return Promise.resolve();
};

/**
 * 获取用户偏好设置
 * 模拟 API: GET /user/preference/:key
 */
export const getPreference = async <T = any>(key: string, defaultValue?: T): Promise<T | undefined> => {
  // 当前实现：使用 localStorage
  // 后续可改为：const res = await request.get(`/user/preference/${key}`); return res.data;
  return storage.get<T>(`${STORAGE_PREFIX}${key}`, defaultValue) ?? undefined;
};

/**
 * 批量保存用户偏好设置
 * 模拟 API: POST /user/preferences
 */
export const savePreferences = async (preferences: Record<string, unknown>): Promise<void> => {
  // 当前实现：使用 localStorage
  // 后续可改为：await request.post('/user/preferences', preferences);
  Object.entries(preferences).forEach(([key, value]) => {
    storage.set(`${STORAGE_PREFIX}${key}`, value);
  });
  return Promise.resolve();
};

/**
 * 批量获取用户偏好设置
 * 模拟 API: GET /user/preferences?keys=...
 */
export const getPreferences = async <T extends Record<string, unknown>>(keys: string[]): Promise<Partial<T>> => {
  // 当前实现：使用 localStorage
  // 后续可改为：const res = await request.get('/user/preferences', { params: { keys } }); return res.data;
  const result: Partial<T> = {};
  keys.forEach(key => {
    const val = storage.get(`${STORAGE_PREFIX}${key}`);
    if (val !== null) {
      (result as any)[key] = val;
    }
  });
  return result;
};

/**
 * 删除用户偏好设置
 * 模拟 API: DELETE /user/preference/:key
 */
export const deletePreference = async (key: string): Promise<void> => {
  // 当前实现：使用 localStorage
  // 后续可改为：await request.delete(`/user/preference/${key}`);
  storage.remove(`${STORAGE_PREFIX}${key}`);
  return Promise.resolve();
};

/**
 * 清除所有用户偏好设置
 * 模拟 API: DELETE /user/preferences
 */
export const clearPreferences = async (): Promise<void> => {
  // 当前实现：使用 localStorage
  // 后续可改为：await request.delete('/user/preferences');
  Object.keys(localStorage).forEach(key => {
    if (key.startsWith(STORAGE_PREFIX)) {
      storage.remove(key);
    }
  });
  return Promise.resolve();
};

// 兼容性导出：保留旧的键名访问
export const legacyKeys = {
  ISO15189_CHECKLIST: 'iso15189_checklist'
};
