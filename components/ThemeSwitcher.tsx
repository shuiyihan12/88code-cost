/**
 * 主题切换器组件
 * 支持明亮、深色两种模式
 */

import React from "react"
import { Moon, Sun } from "lucide-react"

import { ThemeType } from "~/types"

interface ThemeSwitcherProps {
  currentTheme: ThemeType
  onThemeChange: (theme: ThemeType) => void
}

export function ThemeSwitcher({
  currentTheme,
  onThemeChange
}: ThemeSwitcherProps) {
  const handleToggle = () => {
    console.log("[ThemeSwitcher] 按钮被点击")
    console.log("[ThemeSwitcher] 当前主题:", currentTheme)

    // 切换：明亮 ↔ 深色
    if (currentTheme === ThemeType.LIGHT) {
      console.log("[ThemeSwitcher] 切换到深色模式")
      onThemeChange(ThemeType.DARK)
    } else {
      console.log("[ThemeSwitcher] 切换到浅色模式")
      onThemeChange(ThemeType.LIGHT)
    }
  }

  const getIcon = () => {
    return currentTheme === ThemeType.LIGHT ? (
      <Sun className="h-5 w-5" />
    ) : (
      <Moon className="h-5 w-5" />
    )
  }

  const getTooltipText = () => {
    return currentTheme === ThemeType.LIGHT ? "明亮模式" : "深色模式"
  }

  return (
    <button
      onClick={handleToggle}
      className="flex items-center justify-center rounded-md p-1.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-300"
      aria-label={getTooltipText()}
      title={getTooltipText()}
    >
      {getIcon()}
    </button>
  )
}
