/**
 * Version Update Check Hook
 * 检测 GitHub 上是否有新版本可用
 * 使用 5 分钟缓存避免频繁请求 GitHub API
 */

import { useState, useEffect } from "react"
import packageJson from "../package.json"

interface VersionCheckResult {
  hasUpdate: boolean
  latestVersion: string | null
  releaseUrl: string | null
  loading: boolean
  error: string | null
}

interface GitHubRelease {
  tag_name: string
  html_url: string
  name: string
}

interface VersionCache {
  latestVersion: string
  releaseUrl: string
  checkedAt: number
}

const CACHE_KEY = "version_check_cache"
const CACHE_DURATION = 5 * 60 * 1000 // 5 分钟
const GITHUB_API = "https://api.github.com/repos/byebye-code/88code-cost/releases/latest"

/**
 * 比较版本号
 * @param current 当前版本 (e.g., "1.0.2")
 * @param latest 最新版本 (e.g., "v1.0.3" or "1.0.3")
 * @returns true 如果 latest > current
 */
function compareVersions(current: string, latest: string): boolean {
  // 移除 'v' 前缀
  const cleanCurrent = current.replace(/^v/, "")
  const cleanLatest = latest.replace(/^v/, "")

  // 分割版本号
  const currentParts = cleanCurrent.split(".").map(Number)
  const latestParts = cleanLatest.split(".").map(Number)

  // 逐段比较
  for (let i = 0; i < Math.max(currentParts.length, latestParts.length); i++) {
    const currentPart = currentParts[i] || 0
    const latestPart = latestParts[i] || 0

    if (latestPart > currentPart) {
      return true
    } else if (latestPart < currentPart) {
      return false
    }
  }

  return false // 版本相同
}

/**
 * 从 localStorage 读取缓存
 */
function getCachedVersion(): VersionCache | null {
  try {
    const cached = localStorage.getItem(CACHE_KEY)
    if (!cached) return null

    const data: VersionCache = JSON.parse(cached)
    const now = Date.now()

    // 检查缓存是否过期
    if (now - data.checkedAt > CACHE_DURATION) {
      localStorage.removeItem(CACHE_KEY)
      return null
    }

    return data
  } catch (error) {
    console.error("[useVersionCheck] 读取缓存失败:", error)
    return null
  }
}

/**
 * 保存版本信息到缓存
 */
function setCachedVersion(latestVersion: string, releaseUrl: string): void {
  try {
    const data: VersionCache = {
      latestVersion,
      releaseUrl,
      checkedAt: Date.now()
    }
    localStorage.setItem(CACHE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error("[useVersionCheck] 保存缓存失败:", error)
  }
}

/**
 * 从 GitHub API 获取最新版本
 */
async function fetchLatestVersion(): Promise<{
  version: string
  url: string
} | null> {
  try {
    const response = await fetch(GITHUB_API, {
      headers: {
        Accept: "application/vnd.github.v3+json"
      }
    })

    if (!response.ok) {
      console.error("[useVersionCheck] GitHub API 请求失败:", response.status)
      return null
    }

    const data: GitHubRelease = await response.json()

    return {
      version: data.tag_name,
      url: data.html_url
    }
  } catch (error) {
    console.error("[useVersionCheck] 获取最新版本失败:", error)
    return null
  }
}

/**
 * 版本更新检测 Hook
 * @returns 版本检测结果
 */
export function useVersionCheck(): VersionCheckResult {
  const [hasUpdate, setHasUpdate] = useState(false)
  const [latestVersion, setLatestVersion] = useState<string | null>(null)
  const [releaseUrl, setReleaseUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true

    async function checkVersion() {
      try {
        setLoading(true)
        setError(null)

        // 1. 尝试从缓存读取
        const cached = getCachedVersion()
        if (cached) {
          console.log("[useVersionCheck] 使用缓存数据")
          if (mounted) {
            setLatestVersion(cached.latestVersion)
            setReleaseUrl(cached.releaseUrl)
            setHasUpdate(compareVersions(packageJson.version, cached.latestVersion))
            setLoading(false)
          }
          return
        }

        // 2. 缓存不存在或已过期，从 GitHub 获取
        console.log("[useVersionCheck] 从 GitHub API 获取最新版本")
        const latest = await fetchLatestVersion()

        if (!latest) {
          if (mounted) {
            setError("无法获取版本信息")
            setLoading(false)
          }
          return
        }

        // 3. 保存到缓存
        setCachedVersion(latest.version, latest.url)

        // 4. 更新状态
        if (mounted) {
          setLatestVersion(latest.version)
          setReleaseUrl(latest.url)
          setHasUpdate(compareVersions(packageJson.version, latest.version))
          setLoading(false)

          console.log(
            `[useVersionCheck] 当前版本: ${packageJson.version}, 最新版本: ${latest.version}, 有更新: ${compareVersions(packageJson.version, latest.version)}`
          )
        }
      } catch (err) {
        console.error("[useVersionCheck] 检查版本时出错:", err)
        if (mounted) {
          setError(err instanceof Error ? err.message : "未知错误")
          setLoading(false)
        }
      }
    }

    checkVersion()

    return () => {
      mounted = false
    }
  }, [])

  return {
    hasUpdate,
    latestVersion,
    releaseUrl,
    loading,
    error
  }
}
