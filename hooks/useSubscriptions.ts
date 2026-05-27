/**
 * useSubscriptions Hook
 * 管理订阅数据。
 */

import { useEffect, useState, useCallback } from "react"

import { fetchSubscriptions } from "~/lib/api/client"
import { getCacheData, setCacheData } from "~/lib/storage"
import type { Subscription } from "~/types"

const CACHE_KEY = "subscriptions_cache"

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
  console.log(`[${getTimestamp()}] [Subscriptions] ${message}`, ...args)
}

function warn(message: string, ...args: any[]): void {
  console.warn(`[${getTimestamp()}] [Subscriptions] ${message}`, ...args)
}

function logError(message: string, ...args: any[]): void {
  console.error(`[${getTimestamp()}] [Subscriptions] ${message}`, ...args)
}

export function useSubscriptions(shouldFetch: boolean) {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 从缓存加载数据，如果缓存为空则主动发起 API 请求
  const loadFromCache = async () => {
    if (!shouldFetch) return

    const startTime = Date.now()
    try {
      const cachedData = await getCacheData<Subscription[]>(CACHE_KEY)
      const cacheDuration = Date.now() - startTime

      if (cachedData) {
        log(`从缓存加载数据（秒开），耗时 ${cacheDuration}ms`)
        setSubscriptions(cachedData)
      } else {
        log(`缓存为空，主动发起 API 请求，耗时 ${cacheDuration}ms`)

        // 缓存为空，主动发起 API 请求
        setLoading(true)
        const apiStartTime = Date.now()
        const apiResponse = await fetchSubscriptions()
        const apiDuration = Date.now() - apiStartTime

        if (apiResponse.success && apiResponse.data) {
          log(`API 请求成功，耗时 ${apiDuration}ms`)
          setSubscriptions(apiResponse.data)
          await setCacheData(CACHE_KEY, apiResponse.data)
        } else {
          warn(`API 请求失败: ${apiResponse.message}`)
          setError(apiResponse.message || "获取订阅信息失败")
        }
        setLoading(false)
      }
    } catch (err) {
      logError("加载数据失败:", err)
      setError(err instanceof Error ? err.message : "未知错误")
      setLoading(false)
    }
  }

  // 手动刷新：直接调用 API 获取最新数据
  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    const refreshStartTime = Date.now()

    try {
      log("开始手动刷新...")

      const apiResponse = await fetchSubscriptions()
      const duration = Date.now() - refreshStartTime

      if (apiResponse.success && apiResponse.data) {
        log(`✅ 刷新成功，耗时 ${duration}ms`)
        setSubscriptions(apiResponse.data)
        await setCacheData(CACHE_KEY, apiResponse.data)
      } else {
        warn(`⚠️ 刷新失败: ${apiResponse.message}`)
        setError(apiResponse.message || "获取订阅信息失败")
      }
    } catch (err) {
      const duration = Date.now() - refreshStartTime
      logError(`❌ 刷新异常，耗时 ${duration}ms:`, err)
      setError(err instanceof Error ? err.message : "未知错误")
    } finally {
      setLoading(false)
    }
  }, [])

  // 初始化：从缓存加载
  useEffect(() => {
    loadFromCache()
  }, [shouldFetch])

  return {
    subscriptions,
    loading,
    error,
    refresh
  }
}
