/**
 * 服务状态监控视图
 * 独立页面展示服务状态
 */

import React from "react"
import { ArrowLeft, RefreshCw } from "lucide-react"
import { Button } from "~/components/ui/button"
import { ServiceStatusPanel, ServiceStatusPanelSkeleton } from "./ServiceStatusPanel"
import type { ServiceStatusResponse, GroupRatioConfig } from "~/types"

interface ServiceStatusViewProps {
  serviceStatus: ServiceStatusResponse | null
  groupRatioConfig: GroupRatioConfig | null
  loading: boolean
  error: string | null
  onBack: () => void
  onRefresh: () => void
}

export function ServiceStatusView({
  serviceStatus,
  groupRatioConfig,
  loading,
  error,
  onBack,
  onRefresh
}: ServiceStatusViewProps) {
  return (
    <div className="flex h-full flex-col">
      {/* 头部 */}
      <div className="flex items-center justify-between border-b p-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="h-8 w-8 text-gray-900 dark:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">服务状态</h1>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onRefresh}
          disabled={loading}
          className="h-8 w-8 text-gray-900 dark:text-white"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
        </Button>
      </div>

      {/* 内容区域 */}
      <div className="flex-1 overflow-y-auto p-4">
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-900/20">
            <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
          </div>
        )}

        {loading && !serviceStatus ? (
          <ServiceStatusPanelSkeleton />
        ) : serviceStatus && serviceStatus.providers && serviceStatus.providers.length > 0 ? (
          <ServiceStatusPanel
            providers={serviceStatus.providers}
            groupRatioConfig={groupRatioConfig}
            loading={loading}
          />
        ) : (
          <div className="flex h-64 items-center justify-center">
            <p className="text-sm text-muted-foreground">暂无服务状态数据</p>
          </div>
        )}
      </div>
    </div>
  )
}
