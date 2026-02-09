/**
 * 88Code API 类型定义
 */

// 套餐计划信息
export interface SubscriptionPlan {
  id: number
  subscriptionName: string
  billingCycle: string
  cost: number
  features: string
  creditLimit: number
  planType: string
}

// 订阅信息
export interface Subscription {
  id: number
  employeeId: number
  employeeName: string
  employeeEmail: string
  currentCredits: number
  subscriptionPlanId: number
  subscriptionPlanName: string
  cost: number
  startDate: string
  endDate: string
  billingCycle: string
  billingCycleDesc: string
  remainingDays: number
  subscriptionStatus: string
  subscriptionPlan: SubscriptionPlan
  isActive: boolean
  autoRenew: boolean
  autoResetWhenZero: boolean
  lastCreditReset: string | null
  resetTimes: number
}

// 服务状态相关类型
export interface ServiceStatusTimeline {
  status: "operational" | "degraded" | "error"
  latency_ms: number | null
  ping_latency_ms: number
  checked_at: string
  message: string
  retry_count?: number
}

export interface ServiceStatusStatistics {
  total_checks: number
  operational_count: number
  degraded_count: number
  failed_count: number
  validation_failed_count: number
  success_rate: number
  avg_latency_ms: number | null
  min_latency_ms: number | null
  max_latency_ms: number | null
}

export interface ServiceProvider {
  id: string
  name: string
  type: string
  model: string
  group: string
  display_group: string
  endpoint: string
  latest: ServiceStatusTimeline
  statistics: ServiceStatusStatistics
  timeline: ServiceStatusTimeline[]
}

export interface ServiceStatusSummary {
  total: number
  operational: number
  degraded: number
  failed: number
  validation_failed: number
  maintenance: number
  avg_latency_ms: number
}

export interface ServiceStatusResponse {
  providers: ServiceProvider[]
  summary: ServiceStatusSummary
  metadata: {
    generated_at: string
    poll_interval_ms: number
    poll_interval_label: string
    filters: {
      group: string | null
      model: string | null
    }
  }
}

// 分组倍率配置响应
export interface GroupRatioConfigResponse {
  configId: number
  configKey: string
  configName: string
  configValue: string  // JSON 字符串，需要解析
  createTime: string
  remark: string
  updateTime: string
}

// 分组倍率配置（解析后）
export interface GroupRatioConfig {
  [key: string]: number  // 分组名称 -> 倍率
}

// 登录信息
export interface LoginInfo {
  employeeId: number
  userType: string
  loginName: string
  actualName: string
  email: string
  token: string
  referralCode: string
}

// Dashboard 概览
export interface DashboardOverview {
  totalApiKeys: number
  activeApiKeys: number
  totalRequestsUsed: number
  totalTokensUsed: number
  totalInputTokensUsed: number
  totalOutputTokensUsed: number
  totalCacheCreateTokensUsed: number
  totalCacheReadTokensUsed: number
  cost: number
}

// Dashboard 最近活动
export interface DashboardActivity {
  requestsToday: number
  tokensToday: number
  inputTokensToday: number
  outputTokensToday: number
  cacheCreateTokensToday: number
  cacheReadTokensToday: number
  cost: number
}

// Dashboard 数据
export interface DashboardData {
  overview: DashboardOverview
  recentActivity: DashboardActivity
}

export interface UsageTrendPoint {
  date: string
  label: string
  requests: number
  inputTokens: number
  outputTokens: number
  cacheCreateTokens: number
  cacheReadTokens: number
  cost: number
}

// 88Code API 响应通用结构
export interface Code88Response<T> {
  code: number
  ok: boolean
  msg: string
  data: T
  dataType: number
}

// 内部使用的 API 响应结构
export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  error?: any
}

// 认证 Token 数据
export interface TokenData {
  authToken: string | null
  isValid: boolean
}

// 视图类型
export enum ViewType {
  MAIN = "main",
  SETTINGS = "settings",
  SERVICE_STATUS = "service_status"
}

// 主题类型
export enum ThemeType {
  LIGHT = "light",
  DARK = "dark"
}

// 定时重置配置
// 固定在 18:55 和 23:55 执行，随机延迟 0-15 秒
export interface ScheduledResetConfig {
  enabled: boolean // 是否启用自动重置
}

// 应用设置
export interface AppSettings {
  // 显示设置
  showDetailedTokenStats: boolean // 是否显示详细的Token统计

  // 自动刷新设置
  autoRefreshEnabled: boolean // 是否启用自动刷新
  autoRefreshInterval: number // 自动刷新间隔（秒），默认60

  // 主题设置
  theme: ThemeType // 主题模式

  // 定时重置设置
  scheduledReset: ScheduledResetConfig
}

// 默认设置
export const DEFAULT_SETTINGS: AppSettings = {
  showDetailedTokenStats: false,
  autoRefreshEnabled: false,
  autoRefreshInterval: 60,
  theme: ThemeType.LIGHT,
  scheduledReset: {
    enabled: true // 默认启用自动重置
  }
}
