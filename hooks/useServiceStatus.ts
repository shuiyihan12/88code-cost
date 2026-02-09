/**
 * useServiceStatus Hook
 * 管理服务状态数据和分组倍率配置
 */

import { useEffect, useState, useCallback } from "react"
import { fetchServiceStatus, fetchGroupRatioConfig } from "~/lib/api/client"
import type { ServiceStatusResponse, GroupRatioConfig } from "~/types"

/**
 * 获取格式化的时间戳字符串
 */
function getTimestamp(): string {
  const now = new Date()
  return now.toISOString().replace('T', ' ').substring(0, 23)
}

/**
 * 带时间戳的日志函数
 */
function log(message: string, ...args: any[]): void {
  console.log(`[${getTimestamp()}] [ServiceStatus] ${message}`, ...args)
}

function warn(message: string, ...args: any[]): void {
  console.warn(`[${getTimestamp()}] [ServiceStatus] ${message}`, ...args)
}

function logError(message: string, ...args: any[]): void {
  console.error(`[${getTimestamp()}] [ServiceStatus] ${message}`, ...args)
}

export function useServiceStatus() {
  const [serviceStatus, setServiceStatus] = useState<ServiceStatusResponse | null>(null)
  const [groupRatioConfig, setGroupRatioConfig] = useState<GroupRatioConfig | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 加载服务状态数据和分组倍率配置
  const loadServiceStatus = useCallback(async () => {
    setLoading(true)
    setError(null)
    const startTime = Date.now()

    try {
      log("开始加载服务状态和分组倍率配置...")

      // 并行请求两个接口
      const [statusResponse, ratioResponse] = await Promise.all([
        fetchServiceStatus(),
        fetchGroupRatioConfig()
      ])

      const duration = Date.now() - startTime

      if (statusResponse.success && statusResponse.data) {
        log(`✅ 服务状态加载成功，耗时 ${duration}ms`)
        setServiceStatus(statusResponse.data)
      } else {
        warn(`⚠️ 服务状态加载失败: ${statusResponse.message}`)
        setError(statusResponse.message || "获取服务状态失败")
      }

      if (ratioResponse.success && ratioResponse.data) {
        log(`✅ 分组倍率配置加载成功`)
        setGroupRatioConfig(ratioResponse.data)
      } else {
        warn(`⚠️ 分组倍率配置加载失败: ${ratioResponse.message}`)
        // 倍率配置失败不影响主流程
      }
    } catch (err) {
      const duration = Date.now() - startTime
      logError(`❌ 加载异常，耗时 ${duration}ms:`, err)
      setError(err instanceof Error ? err.message : "未知错误")
    } finally {
      setLoading(false)
    }
  }, [])

  // 初始化加载
  useEffect(() => {
    loadServiceStatus()
  }, [loadServiceStatus])

  return {
    serviceStatus,
    groupRatioConfig,
    loading,
    error,
    refresh: loadServiceStatus
  }
}
