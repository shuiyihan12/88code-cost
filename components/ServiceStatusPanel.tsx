/**
 * 服务状态监控面板
 * 展示多模型、多线路的服务状态和可用性
 */

import React, { useMemo } from "react"
import type { ServiceProvider, ServiceStatusTimeline, GroupRatioConfig } from "~/types"
import { Card, CardContent, CardHeader } from "~/components/ui/card"
import { Badge } from "~/components/ui/badge"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "~/components/ui/tooltip"

interface ServiceStatusPanelProps {
  providers: ServiceProvider[]
  groupRatioConfig: GroupRatioConfig | null
  loading: boolean
}

// Provider ID 到配置 key 的映射
const providerIdToConfigKey: Record<string, string> = {
  "88code-cc-kiro": "reverse_kiro",
  "88code-cc-antigravity": "reverse_antig",
  "88code-openai-team": "codex_team",
  "88code-cc-special": "reverse_special",
  "88code-cc-max": "claude_max"
  // 以下渠道未配置，默认 1x（显示）：
  // 88code-cc-v5, 88code-cc-v3, 88code-openai-v5, 88code-openai-v3
}

// 获取 provider 的倍率
const getProviderRatio = (providerId: string, groupRatioConfig: GroupRatioConfig | null): number => {
  const configKey = providerIdToConfigKey[providerId]
  if (configKey && groupRatioConfig && groupRatioConfig[configKey]) {
    return groupRatioConfig[configKey]
  }
  return 1 // 默认 1x
}

export function ServiceStatusPanel({
  providers,
  groupRatioConfig,
  loading
}: ServiceStatusPanelProps) {
  // 按 display_group 分组
  const groupedProviders = useMemo(() => {
    const groups = new Map<string, ServiceProvider[]>()
    providers.forEach((provider) => {
      const group = provider.display_group
      if (!groups.has(group)) {
        groups.set(group, [])
      }
      groups.get(group)!.push(provider)
    })
    return Array.from(groups.entries())
  }, [providers])

  if (loading) {
    return <ServiceStatusPanelSkeleton />
  }

  if (!providers || providers.length === 0) {
    return null
  }

  return (
    <div className="space-y-3">
      <div className="space-y-3">
        {groupedProviders.map(([groupName, groupProviders]) => (
          <Card key={groupName} className="overflow-hidden">
            <CardHeader className="p-4 pb-3 border-b bg-card">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-semibold text-card-foreground">{groupName}</h3>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <span className="inline-block w-2 h-2 rounded-full bg-green-500"></span>
                    正常
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="inline-block w-2 h-2 rounded-full bg-yellow-500"></span>
                    降级
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="inline-block w-2 h-2 rounded-full bg-red-500"></span>
                    异常
                  </span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4 space-y-3 bg-card">
              {groupProviders.map((provider) => (
                <ServiceProviderRow
                  key={provider.id}
                  provider={provider}
                  groupRatioConfig={groupRatioConfig}
                />
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

interface ServiceProviderRowProps {
  provider: ServiceProvider
  groupRatioConfig: GroupRatioConfig | null
}

function ServiceProviderRow({ provider, groupRatioConfig }: ServiceProviderRowProps) {
  const { name, latest, statistics, timeline } = provider

  // 获取该 provider 的倍率
  const ratio = getProviderRatio(provider.id, groupRatioConfig)

  // 计算可用性百分比
  const uptimePercent = statistics.success_rate

  // 获取状态颜色
  const getStatusColor = (status: string) => {
    switch (status) {
      case "operational":
        return "bg-green-500 dark:bg-green-600"
      case "degraded":
        return "bg-yellow-500 dark:bg-yellow-600"
      case "error":
        return "bg-red-500 dark:bg-red-600"
      default:
        return "bg-gray-400 dark:bg-gray-600"
    }
  }

  // 获取状态文本
  const getStatusText = (status: string) => {
    switch (status) {
      case "operational":
        return "正常"
      case "degraded":
        return "降级"
      case "error":
        return "异常"
      default:
        return "未知"
    }
  }

  // 格式化延迟
  const formatLatency = (latency: number | null) => {
    if (latency === null) return "N/A"
    return `${latency}ms`
  }

  // 格式化时间
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString("zh-CN", {
      hour: "2-digit",
      minute: "2-digit"
    })
  }

  // 只显示最近 60 个状态点（最近 1 小时）
  const recentTimeline = timeline.slice(0, 60).reverse()

  return (
    <div className="space-y-2">
      {/* 服务名称和状态 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-foreground">{name}</span>
          <Badge
            variant={
              latest.status === "operational"
                ? "success"
                : latest.status === "degraded"
                  ? "warning"
                  : "destructive"
            }
            className="text-xs"
          >
            {getStatusText(latest.status)}
          </Badge>
          {/* 显示倍率，包括默认的 1x */}
          <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 font-medium">
            {ratio}x
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>延迟: {formatLatency(latest.latency_ms)}</span>
          <span className="font-semibold text-foreground">
            {uptimePercent.toFixed(1)}% 可用
          </span>
        </div>
      </div>

      {/* 时间轴状态点 */}
      <div className="flex items-center gap-1">
        <TooltipProvider>
          {recentTimeline.map((point, index) => (
            <Tooltip key={index}>
              <TooltipTrigger asChild>
                <div
                  className={`w-1.5 h-6 rounded-sm cursor-pointer transition-opacity hover:opacity-80 ${getStatusColor(
                    point.status
                  )}`}
                />
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">
                <div className="space-y-1">
                  <p className="font-semibold">
                    {getStatusText(point.status)}
                  </p>
                  <p>时间: {formatTime(point.checked_at)}</p>
                  <p>延迟: {formatLatency(point.latency_ms)}</p>
                  {point.message && point.status !== "operational" && (
                    <p className="text-red-400 max-w-xs break-words">
                      {point.message.length > 100
                        ? point.message.substring(0, 100) + "..."
                        : point.message}
                    </p>
                  )}
                </div>
              </TooltipContent>
            </Tooltip>
          ))}
        </TooltipProvider>
      </div>

      {/* 统计信息 */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span>
          检查次数: {statistics.total_checks}
        </span>
        <span>
          成功: {statistics.operational_count}
        </span>
        {statistics.degraded_count > 0 && (
          <span className="text-yellow-600 dark:text-yellow-400">
            降级: {statistics.degraded_count}
          </span>
        )}
        {statistics.failed_count > 0 && (
          <span className="text-red-600 dark:text-red-400">
            失败: {statistics.failed_count}
          </span>
        )}
        {statistics.avg_latency_ms !== null && (
          <span>
            平均延迟: {statistics.avg_latency_ms.toFixed(0)}ms
          </span>
        )}
      </div>
    </div>
  )
}

/**
 * 骨架屏组件
 */
export function ServiceStatusPanelSkeleton() {
  return (
    <div className="space-y-3">
      <div className="h-6 w-24 bg-muted rounded animate-pulse"></div>
      <div className="space-y-3">
        {[1, 2].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="p-4 pb-3 border-b">
              <div className="flex items-center justify-between">
                <div className="h-5 w-32 bg-muted rounded"></div>
                <div className="flex items-center gap-2">
                  <div className="h-4 w-16 bg-muted rounded"></div>
                  <div className="h-4 w-16 bg-muted rounded"></div>
                  <div className="h-4 w-16 bg-muted rounded"></div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {[1, 2, 3].map((j) => (
                <div key={j} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="h-4 w-40 bg-muted rounded"></div>
                    <div className="h-4 w-32 bg-muted rounded"></div>
                  </div>
                  <div className="h-6 w-full bg-muted rounded"></div>
                  <div className="flex items-center gap-4">
                    <div className="h-3 w-20 bg-muted rounded"></div>
                    <div className="h-3 w-16 bg-muted rounded"></div>
                    <div className="h-3 w-24 bg-muted rounded"></div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
