/**
 * 服务状态按钮组件
 */

import React from "react"
import { Activity } from "lucide-react"

interface ServiceStatusButtonProps {
  onClick: () => void
}

export function ServiceStatusButton({ onClick }: ServiceStatusButtonProps) {
  return (
    <button
      onClick={onClick}
      className="flex items-center justify-center rounded-md p-1.5 text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
      aria-label="服务状态"
      title="服务状态"
    >
      <Activity className="h-5 w-5" />
    </button>
  )
}
