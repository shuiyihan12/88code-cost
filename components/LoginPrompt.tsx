/**
 * LoginPrompt 组件
 * 当用户未登录或 token 失效时，引导用户前往登录
 */

import { browserAPI } from "~/lib/browser-api"
import { LOGIN_URL } from "~/lib/api/config"
import { useVersionCheck } from "~/hooks/useVersionCheck"
import packageJson from "~/package.json"

interface LoginPromptProps {
  onRetry?: () => void
}

export default function LoginPrompt({ onRetry }: LoginPromptProps) {
  const { hasUpdate, latestVersion, releaseUrl } = useVersionCheck()

  const handleOpenLoginPage = async () => {
    try {
      await browserAPI.tabs.create({
        url: LOGIN_URL
      })
    } catch (error) {
      console.error("[LoginPrompt] 打开登录页面失败:", error)
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] px-6 py-8 text-center">
      {/* Logo 或图标 */}
      <div className="mb-6">
        <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
          <svg
            className="w-12 h-12 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
        </div>
      </div>

      {/* 提示信息 */}
      <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
        需要登录
      </h2>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-6 max-w-xs">
        请先登录 88code.ai 以查看您的套餐使用情况
      </p>

      {/* 操作按钮 */}
      <div className="flex flex-col gap-3 w-full max-w-xs">
        <button
          onClick={handleOpenLoginPage}
          className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
        >
          前往登录
        </button>

        {onRetry && (
          <button
            onClick={onRetry}
            className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            重新检查
          </button>
        )}
      </div>

      {/* 提示信息 */}
      <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
        <p className="text-xs text-blue-700 dark:text-blue-300">
          💡 提示：登录后点击"重新检查"即可加载数据
        </p>
      </div>

      {/* 版本信息和 GitHub */}
      <div className="mt-6 border-t border-gray-200 pt-4 dark:border-gray-700 w-full max-w-xs">
        <div className="flex items-center justify-center gap-2">
          <div className="flex flex-col items-center">
            <p className="text-center text-xs text-gray-500 dark:text-gray-400">
              88Code Cost v{packageJson.version}
            </p>
            {hasUpdate && latestVersion && (
              <p className="text-center text-xs text-green-600 dark:text-green-400 mt-1">
                🎉 新版本 {latestVersion} 可用
              </p>
            )}
          </div>
          <a
            href={hasUpdate && releaseUrl ? releaseUrl : "https://github.com/byebye-code/88code-cost"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 transition-all"
            title={hasUpdate ? "查看新版本" : "Star on GitHub"}
          >
            <svg className="w-4 h-4 text-gray-700 dark:text-gray-300" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
            </svg>
          </a>
        </div>
      </div>
    </div>
  )
}
