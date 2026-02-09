/**
 * Theme Sync Content Script
 * 从 88code.ai 网站同步 theme 设置到扩展
 */

import type { PlasmoCSConfig } from "plasmo"

import { browserAPI } from "~lib/browser-api"

export const config: PlasmoCSConfig = {
  matches: ["https://www.88code.ai/*", "https://88code.ai/*"],
  run_at: "document_start"
}

const THEME_STORAGE_KEY = "88code_theme"

/**
 * 从 88code 网站读取 theme 值
 */
function get88CodeTheme(): string | null {
  try {
    // 从 vueuse-color-scheme 读取（网站实际使用的 key）
    const vueTheme = localStorage.getItem("vueuse-color-scheme")
    console.log("[ThemeSync] vueuse-color-scheme 值:", vueTheme)

    if (vueTheme === "light") {
      console.log("[ThemeSync] 网站主题: light")
      return "light"
    }

    if (vueTheme === "auto") {
      // auto 模式：根据系统偏好或 HTML class 判断
      console.log("[ThemeSync] 网站主题: auto，检查实际应用的主题")

      // 检查 HTML 的 class 来判断实际应用的主题
      if (document.documentElement.classList.contains("dark")) {
        console.log("[ThemeSync] auto 模式实际应用: dark")
        return "dark"
      } else {
        console.log("[ThemeSync] auto 模式实际应用: light")
        return "light"
      }
    }

    // 备选：检查 HTML 的 class
    if (document.documentElement.classList.contains("dark")) {
      console.log("[ThemeSync] 从 HTML class 读取主题: dark")
      return "dark"
    }

    console.log("[ThemeSync] 未找到主题设置，使用默认: light")
    return "light"
  } catch (error) {
    console.error("[ThemeSync] 读取主题失败:", error)
    return null
  }
}

/**
 * 同步主题到扩展 storage
 */
async function syncThemeToExtension(theme: string) {
  try {
    await browserAPI.storage.local.set({ [THEME_STORAGE_KEY]: theme })
    console.log(`[ThemeSync] 主题已同步: ${theme}`)
  } catch (error) {
    console.error("[ThemeSync] 同步主题失败:", error)
  }
}

/**
 * 初始化主题同步
 */
async function initThemeSync() {
  // 立即读取并同步当前主题
  const theme = get88CodeTheme()
  if (theme) {
    await syncThemeToExtension(theme)
  }

  // 监听 localStorage 变化
  window.addEventListener("storage", (event) => {
    // 监听 vueuse-color-scheme key
    if (event.key === "vueuse-color-scheme" && event.newValue) {
      console.log(`[ThemeSync] 检测到 vueuse-color-scheme 变化:`, event.newValue)
      const theme = get88CodeTheme()
      if (theme) {
        syncThemeToExtension(theme)
      }
    }
  })

  // 使用 MutationObserver 监听 HTML class 变化
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === "attributes" && mutation.attributeName === "class") {
        const theme = get88CodeTheme()
        if (theme) {
          syncThemeToExtension(theme)
        }
      }
    }
  })

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"]
  })

  console.log("[ThemeSync] 主题同步已启动")
}

// 启动同步
initThemeSync()
