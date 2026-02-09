/**
 * 统一配置管理
 *
 * 所有域名、URL 和 API 端点的集中配置
 * 修改域名时只需要修改 BASE_URL
 */

// ===== 基础配置 =====

/** 基础 URL - 修改此处即可更新所有 URL */
export const BASE_URL = "https://www.88code.ai"

/** 登录页面 URL */
export const LOGIN_URL = `${BASE_URL}/login`

// 向后兼容的别名
export const API_BASE_URL = BASE_URL
export const WEBSITE_URL = BASE_URL

// ===== API 端点配置 =====

/**
 * API 端点配置
 * 按功能分类管理
 */
export const API_ENDPOINTS = {
  // ===== 认证相关 =====
  /** 获取登录信息 */
  LOGIN_INFO: "/admin-api/login/getLoginInfo",

  // ===== 订阅管理 =====
  /** 获取我的订阅列表 */
  SUBSCRIPTIONS: "/admin-api/cc-admin/system/subscription/my",
  /** 手动重置额度（需要 subscriptionId） */
  RESET_CREDITS: (subscriptionId: number) =>
    `/admin-api/cc-admin/system/subscription/my/reset-credits/${subscriptionId}`,

  // ===== 数据统计 =====
  /** 获取仪表盘数据 */
  DASHBOARD: "/admin-api/cc-admin/user/dashboard",
  /** 获取使用趋势 */
  USAGE_TREND: "/admin-api/cc-admin/user/usage-trend",

  // ===== 服务状态 =====
  /** 获取服务状态 */
  SERVICE_STATUS: "/status-api/api/v1/status",
  /** 获取分组倍率配置 */
  GROUP_RATIO_CONFIG: "/admin-api/support/config/queryByKey?configKey=group_ratio_config"
} as const

// ===== 工具函数 =====

/**
 * 获取完整的 API URL
 * @param endpoint 端点路径或函数
 */
export function getApiUrl(endpoint: string): string {
  return `${API_BASE_URL}${endpoint}`
}
