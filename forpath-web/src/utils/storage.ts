/**
 * 本地存储封装
 * 统一处理序列化/反序列化，提供类型安全和错误兜底
 */

export const storage = {
  /**
   * 读取存储项
   * @param key 存储键
   * @param defaultValue 默认值（解析失败或不存在时返回）
   */
  get<T>(key: string, defaultValue?: T): T | null {
    try {
      const item = localStorage.getItem(key)
      if (item === null) return defaultValue ?? null
      return JSON.parse(item) as T
    } catch {
      return defaultValue ?? null
    }
  },

  /**
   * 读取原始字符串（不解析 JSON）
   */
  getString(key: string, defaultValue?: string): string | null {
    try {
      return localStorage.getItem(key) ?? defaultValue ?? null
    } catch {
      return defaultValue ?? null
    }
  },

  /**
   * 写入存储项（自动 JSON 序列化）
   */
  set(key: string, value: unknown): void {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (e) {
      console.error('[storage] set error:', e)
    }
  },

  /**
   * 写入原始字符串（不序列化）
   */
  setString(key: string, value: string): void {
    try {
      localStorage.setItem(key, value)
    } catch (e) {
      console.error('[storage] setString error:', e)
    }
  },

  /**
   * 删除存储项
   */
  remove(key: string): void {
    try {
      localStorage.removeItem(key)
    } catch (e) {
      console.error('[storage] remove error:', e)
    }
  },

  /**
   * 清空所有存储
   */
  clear(): void {
    try {
      localStorage.clear()
    } catch (e) {
      console.error('[storage] clear error:', e)
    }
  },
}
