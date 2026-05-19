/**
 * 应用级常量配置
 * 集中管理所有魔法数字和固定配置值
 */

// ========== HTTP / API 常量 ==========
/** 请求超时时间（毫秒） */
export const REQUEST_TIMEOUT = 30000;

/** GET 请求缓存有效期（毫秒） */
export const REQUEST_CACHE_TTL = 5000;

// ========== 分页常量 ==========
/** 不分页时获取全部数据的页大小 */
export const PAGE_SIZE_ALL = 9999;

/** 大列表默认分页大小 */
export const PAGE_SIZE_LARGE = 1000;

/** 标准分页大小 */
export const PAGE_SIZE_DEFAULT = 10;

// ========== 定时器常量 ==========
/** 1分钟（毫秒） */
export const ONE_MINUTE_MS = 60000;

/** 3秒（毫秒） */
export const THREE_SECONDS_MS = 3000;

/** 1.5秒（毫秒） */
export const ONE_AND_HALF_SECONDS_MS = 1500;

/** 300毫秒（毫秒） */
export const THREE_HUNDRED_MS = 300;

// ========== 布局常量 ==========
/** 标准容器最大宽度 */
export const CONTAINER_MAX_WIDTH = 1600;

/** 大屏容器最大宽度 */
export const CONTAINER_MAX_WIDTH_LARGE = 1920;

/** 侧边栏宽度 */
export const SIDEBAR_WIDTH = 260;

// ========== 文件上传常量 ==========
/** 最大上传文件大小（MB） */
export const UPLOAD_MAX_SIZE_MB = 50;

// ========== 时间常量 ==========
/** 30天（毫秒） */
export const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

/** 1天（毫秒） */
export const ONE_DAY_MS = 24 * 60 * 60 * 1000;
