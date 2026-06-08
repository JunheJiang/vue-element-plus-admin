// ============================================================
// 数据分析看板（Dashboard - Analysis）类型定义
// ============================================================

/**
 * 统计总览卡片数据
 * @property {number} users     - 用户总数
 * @property {number} messages  - 消息总数
 * @property {number} moneys    - 金额总数（单位通常为元）
 * @property {number} shoppings - 购物订单总数
 *
 * 对应后端返回：/mock/analysis/total
 */
export type AnalysisTotalTypes = {
  users: number
  messages: number
  moneys: number
  shoppings: number
}

/**
 * 用户访问来源分布（饼图 / 环形图数据）
 * @property {number} value - 来源对应的数值
 * @property {string} name  - 来源名称（如 "直接访问"、"搜索引擎"）
 *
 * 对应后端返回：/mock/analysis/userAccessSource
 */
export type UserAccessSource = {
  value: number
  name: string
}

/**
 * 每周用户活跃度（柱状图数据）
 * @property {number} value - 活跃度数值
 * @property {string} name  - 星期名称（如 "周一"、"周二"）
 *
 * 对应后端返回：/mock/analysis/weeklyUserActivity
 */
export type WeeklyUserActivity = {
  value: number
  name: string
}

/**
 * 月度销售额（柱状图对比数据）
 * @property {number} estimate - 预计销售额
 * @property {number} actual   - 实际销售额
 * @property {string} name     - 月份名称（如 "一月"、"二月"）
 *
 * 对应后端返回：/mock/analysis/monthlySales
 */
export type MonthlySales = {
  name: string
  estimate: number
  actual: number
}
