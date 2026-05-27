/**
 * 数字和时间格式化工具函数
 */

/**
 * 将大数字格式化为 K, M, B 等简化形式
 * @param num 数字
 * @param decimals 保留小数位数，默认2位
 * @param isInteger 是否为整数（如请求数），默认false
 * @returns 格式化后的字符串
 */
export function formatNumber(num: number, decimals: number = 2, isInteger: boolean = false): string {
  if (num < 1000) {
    return isInteger ? Math.floor(num).toString() : num.toFixed(decimals)
  }

  if (num < 1000000) {
    return (num / 1000).toFixed(decimals) + 'K'
  }

  if (num < 1000000000) {
    return (num / 1000000).toFixed(decimals) + 'M'
  }

  return (num / 1000000000).toFixed(decimals) + 'B'
}
