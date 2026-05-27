/**
 * 套餐卡片组件
 * 显示单个套餐的信息
 */

import React, { useState, useEffect, useRef } from "react"

import type { Subscription } from "~/types"
import { Card, CardContent, CardHeader } from "~/components/ui/card"
import { Badge } from "~/components/ui/badge"
import { Progress } from "~/components/ui/progress"
import type { PaygoUsageStats } from "~/hooks/usePaygoUsageStats"

interface SubscriptionCardProps {
  subscription: Subscription
  paygoUsageStats?: PaygoUsageStats
  paygoUsageLoading?: boolean
  paygoUsageError?: string | null
}

export function SubscriptionCard({
  subscription,
  paygoUsageStats,
  paygoUsageLoading,
  paygoUsageError
}: SubscriptionCardProps) {
  // 计算套餐到期倒计时的辅助函数（必须在 useState 之前定义以避免 TDZ 错误）
  const getCountdown = (endDate: string) => {
    const now = new Date()
    const end = new Date(endDate)
    const diff = end.getTime() - now.getTime()

    if (diff <= 0) return "已过期"

    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((diff % (1000 * 60)) / 1000)

    // 如果剩余时间 >= 1天，显示天数
    if (days > 0) {
      return `剩余 ${days}天`
    }

    // 如果剩余时间 < 1天，显示倒计时（时:分:秒）
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  }

  const { subscriptionPlan } = subscription
  const creditLimit = subscriptionPlan.creditLimit
  const currentCredits = subscription.currentCredits
  // 剩余额度百分比（递减）
  const remainingPercentage =
    creditLimit > 0 ? ((currentCredits / creditLimit) * 100).toFixed(1) : 0

  // 套餐最后期限倒计时状态
  const [expiryCountdown, setExpiryCountdown] = useState(
    getCountdown(subscription.endDate)
  )

  // 每秒更新倒计时
  useEffect(() => {
    const timer = setInterval(() => {
      setExpiryCountdown(getCountdown(subscription.endDate))
    }, 1000)

    return () => clearInterval(timer)
  }, [subscription.endDate])

  const getStatusVariant = (status: string): "success" | "destructive" | "secondary" | "info" => {
    switch (status) {
      case "活跃中":
        return "success"
      case "已过期":
        return "destructive"
      case "已禁用":
        return "secondary"
      default:
        return "info"
    }
  }

  // 根据剩余额度百分比返回渐变色（递减：剩余越少越红）
  const getProgressGradient = (remaining: number) => {
    if (remaining < 10) {
      // 剩余 < 10%: 红色渐变（危险）
      return "bg-gradient-to-r from-red-500 to-red-600 dark:from-red-600 dark:to-red-700"
    } else if (remaining < 20) {
      // 剩余 10-20%: 橙红渐变（警告）
      return "bg-gradient-to-r from-orange-500 to-red-500 dark:from-orange-600 dark:to-red-600"
    } else if (remaining < 40) {
      // 剩余 20-40%: 黄橙渐变（注意）
      return "bg-gradient-to-r from-yellow-500 to-orange-500 dark:from-yellow-600 dark:to-orange-600"
    } else {
      // 剩余 >= 40%: 绿色渐变（安全）
      return "bg-gradient-to-r from-green-500 to-green-600 dark:from-green-600 dark:to-green-700"
    }
  }

  // 根据剩余额度返回文字颜色
  const getTextColor = (remaining: number) => {
    if (remaining < 10) {
      return "text-red-600 dark:text-red-400"
    } else if (remaining < 20) {
      return "text-orange-600 dark:text-orange-400"
    } else if (remaining < 40) {
      return "text-yellow-600 dark:text-yellow-400"
    } else {
      return "text-green-600 dark:text-green-400"
    }
  }

  const isPaygo = subscription.subscriptionPlanName.includes("PAYGO")
  const PAYGO_BASE_DAYS = 30
  const paygoReference = (() => {
    if (!paygoUsageStats?.hasData) return null
    const available = paygoUsageStats.availableDays
    if (available >= 30) return { days: 30, avg: paygoUsageStats.avg30 }
    if (available >= 15) return { days: 15, avg: paygoUsageStats.avg15 }
    if (available >= 7) return { days: 7, avg: paygoUsageStats.avg7 }
    if (available >= 3) return { days: 3, avg: paygoUsageStats.avg3 }
    return null
  })()

  const paygoAvgDailyCost = paygoReference?.avg ?? 0
  const paygoReferenceDays = paygoReference?.days ?? 0

  const paygoDaysRemaining =
    isPaygo && paygoAvgDailyCost > 0 ? subscription.currentCredits / paygoAvgDailyCost : null

  const paygoProgressRatio = paygoDaysRemaining
    ? Math.min(paygoDaysRemaining, PAYGO_BASE_DAYS) / PAYGO_BASE_DAYS
    : 0

  const barRef = useRef<HTMLDivElement>(null)
  const [paygoHover, setPaygoHover] = useState({
    visible: false,
    day: 0,
    cost: 0,
    left: 0
  })

  const handlePaygoMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!barRef.current) return
    const rect = barRef.current.getBoundingClientRect()
    const ratio = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1)
    const day = ratio * PAYGO_BASE_DAYS
    const cost = paygoAvgDailyCost * day
    setPaygoHover({
      visible: true,
      day,
      cost,
      left: ratio * 100
    })
  }

  const handlePaygoMouseLeave = () => {
    setPaygoHover((prev) => ({ ...prev, visible: false }))
  }

  const PAYGO_MARKERS = [
    { day: 3, key: "avg3", label: "3d" },
    { day: 7, key: "avg7", label: "7d" },
    { day: 15, key: "avg15", label: "15d" },
    { day: 30, key: "avg30", label: "30d" }
  ] as const

  return (
    <Card className="group transition-all duration-300 hover:shadow-md">
      <CardHeader className="p-4 pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            {isPaygo ? (
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold">
                  {subscription.subscriptionPlanName}
                </h3>
                <Badge variant={getStatusVariant(subscription.subscriptionStatus)}>
                  {subscription.subscriptionStatus}
                </Badge>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {expiryCountdown}
                </span>
              </div>
            ) : (
              <>
                <h3 className="text-base font-semibold">
                  {subscription.subscriptionPlanName}
                </h3>
                <div className="mt-1.5 flex items-center gap-2">
                  <Badge variant={getStatusVariant(subscription.subscriptionStatus)}>
                    {subscription.subscriptionStatus}
                  </Badge>
                </div>
              </>
            )}
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="text-xs text-muted-foreground tabular-nums">
              {isPaygo ? (
                <span className="font-semibold text-foreground">
                  ${currentCredits.toFixed(2)}
                </span>
              ) : (
                expiryCountdown
              )}
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="px-4 pb-4 pt-0 space-y-3">
        {/* PAYGO 套餐：余额展示与用量预测 */}
        {isPaygo ? (
          <div className="space-y-3">
            {/* 预测区展示预计可用天数，余额回到卡片右上角 */}
            <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50/70 px-3 py-3 dark:border-gray-700 dark:bg-gray-900/40">
              {paygoUsageLoading ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">正在计算最近用量...</p>
              ) : paygoUsageError ? (
                <p className="text-sm text-red-500 dark:text-red-300">{paygoUsageError}</p>
              ) : paygoReference ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600 dark:text-gray-400">
                    <span>预计可用
                      <strong className="ml-1 text-green-600 dark:text-green-400">
                        {paygoDaysRemaining.toFixed(1)} 天
                      </strong>
                    </span>
                    {paygoAvgDailyCost > 0 && (
                      <span>日均 ${paygoAvgDailyCost.toFixed(2)}</span>
                    )}
                  </div>

                  <div
                    className="relative h-3.5 rounded-full bg-gray-200 dark:bg-gray-800"
                    ref={barRef}
                    onMouseMove={handlePaygoMouseMove}
                    onMouseLeave={handlePaygoMouseLeave}
                  >
                    <div
                      className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-green-500 via-amber-400 to-rose-500"
                      style={{ width: `${paygoProgressRatio * 100}%` }}
                    />
                    {PAYGO_MARKERS.map((marker) => (
                      <div
                        key={marker.day}
                        className="group absolute top-0 h-full w-px bg-gray-400 dark:bg-gray-600"
                        style={{ left: `${(marker.day / PAYGO_BASE_DAYS) * 100}%` }}
                      >
                        <span className={`absolute -top-4 -translate-x-1/2 text-[11px] ${
                          paygoReferenceDays >= marker.day
                            ? "text-gray-700 dark:text-gray-200"
                            : "text-gray-400 dark:text-gray-600"
                        }`}>
                          {marker.label}
                        </span>
                      </div>
                    ))}
                    {paygoHover.visible && (
                      <div
                        className="pointer-events-none absolute -top-10 w-32 -translate-x-1/2 rounded-md bg-gray-900/90 px-2 py-1 text-center text-[11px] text-white shadow dark:bg-black/80"
                        style={{ left: `${paygoHover.left}%` }}
                      >
                        ≈ {paygoHover.day.toFixed(1)}d · ${paygoHover.cost.toFixed(2)}
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between text-[11px] text-gray-500 dark:text-gray-400">
                    <span>0d</span>
                    <span>30d</span>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {!paygoUsageStats?.hasData
                    ? "暂无消费数据"
                    : paygoUsageStats.availableDays < 3
                    ? `数据不足（当前 ${paygoUsageStats.availableDays} 天，需至少 3 天）`
                    : "近 3 天内几乎没有消耗，暂无法计算趋势"}
                </p>
              )}
            </div>
          </div>
        ) : (
          /* 普通余额展示 */
          <>
            <div className="flex items-baseline justify-between">
              <span className="ml-auto text-sm font-semibold">
                <span className="text-primary">${currentCredits.toFixed(2)}</span>
                <span className="mx-1 text-muted-foreground">/</span>
                <span className="text-foreground">${creditLimit.toFixed(2)}</span>
              </span>
            </div>

            {/* 剩余额度和进度条 */}
            <div>
              <div className="mb-2 flex justify-between text-xs">
                <span className="text-muted-foreground">剩余额度</span>
                <span className={`font-semibold ${getTextColor(Number(remainingPercentage))}`}>
                  {remainingPercentage}%
                </span>
              </div>
              <Progress
                value={Number(remainingPercentage)}
                max={100}
                indicatorClassName={getProgressGradient(Number(remainingPercentage))}
                className="h-2"
              />
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
