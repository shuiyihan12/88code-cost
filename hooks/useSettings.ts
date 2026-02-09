/**
 * Settings Hook - 管理应用设置
 */

import { useState, useEffect } from "react"
import { Storage } from "@plasmohq/storage"
import type { AppSettings } from "~/types"
import { DEFAULT_SETTINGS } from "~/types"

const storage = new Storage({
  area: "local"
})
const SETTINGS_KEY = "app_settings"

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(true)

  // 从存储加载设置
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const stored = await storage.get(SETTINGS_KEY)
        console.log("[useSettings] 加载设置，原始数据:", stored)
        console.log("[useSettings] 数据类型:", typeof stored)

        if (stored) {
          // Plasmo Storage 可能已经自动反序列化
          const parsedSettings = typeof stored === "string"
            ? JSON.parse(stored) as AppSettings
            : stored as AppSettings

          console.log("[useSettings] 解析后的设置:", parsedSettings)
          // 合并默认设置以确保新增字段有默认值
          setSettings({ ...DEFAULT_SETTINGS, ...parsedSettings })
        }
      } catch (error) {
        console.error("[useSettings] 加载设置失败:", error)
        console.error("[useSettings] 错误详情:", JSON.stringify(error, Object.getOwnPropertyNames(error)))
      } finally {
        setLoading(false)
      }
    }

    loadSettings()
  }, [])

  // 保存设置
  const saveSettings = async (newSettings: Partial<AppSettings>) => {
    try {
      const updatedSettings = { ...settings, ...newSettings }
      console.log("[useSettings] 准备保存设置:", updatedSettings)
      console.log("[useSettings] 使用 storage key:", SETTINGS_KEY)

      // 尝试直接存储对象（Plasmo Storage 会自动序列化）
      await storage.set(SETTINGS_KEY, updatedSettings)

      console.log("[useSettings] storage.set 调用成功")
      setSettings(updatedSettings)
      console.log("[useSettings] 设置已保存:", updatedSettings)
      return true
    } catch (error) {
      console.error("[useSettings] 保存设置失败:", error)
      console.error("[useSettings] 错误类型:", typeof error)
      console.error("[useSettings] 错误详情:", JSON.stringify(error, Object.getOwnPropertyNames(error)))

      // 尝试使用 JSON.stringify 作为备选方案
      try {
        console.log("[useSettings] 尝试使用 JSON.stringify 保存")
        const updatedSettings = { ...settings, ...newSettings }
        await storage.set(SETTINGS_KEY, JSON.stringify(updatedSettings))
        setSettings(updatedSettings)
        console.log("[useSettings] 使用 JSON.stringify 保存成功")
        return true
      } catch (fallbackError) {
        console.error("[useSettings] JSON.stringify 保存也失败:", fallbackError)
        return false
      }
    }
  }

  // 重置设置
  const resetSettings = async () => {
    try {
      await storage.set(SETTINGS_KEY, DEFAULT_SETTINGS)
      setSettings(DEFAULT_SETTINGS)
      console.log("[useSettings] 设置已重置")
      return true
    } catch (error) {
      console.error("[useSettings] 重置设置失败:", error)
      return false
    }
  }

  return {
    settings,
    loading,
    saveSettings,
    resetSettings
  }
}
