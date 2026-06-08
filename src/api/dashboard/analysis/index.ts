// ============================================================
// 数据分析看板（Dashboard - Analysis）API 层
// 首页"分析"页面所需的数据请求
// ============================================================

import request from '@/axios'
import type {
  AnalysisTotalTypes,
  UserAccessSource,
  WeeklyUserActivity,
  MonthlySales
} from './types'

/**
 * 获取统计总览数据（四个数字卡片：用户、消息、金额、购物）
 *
 * @returns {Promise<IResponse<AnalysisTotalTypes[]>>}
 *   返回数组，通常只有一项，包含 users / messages / moneys / shoppings
 *
 * 语法要点：
 *   - IResponse<T> 是全局声明的通用响应包装类型，定义在 types/global.d.ts 中
 *   - IResponse<AnalysisTotalTypes[]> 表示 response.data 的类型为 AnalysisTotalTypes[]
 *   - 这里用数组是为了方便后续扩展（如按天返回多条统计）
 */
export const getCountApi = (): Promise<IResponse<AnalysisTotalTypes[]>> => {
  return request.get({ url: '/mock/analysis/total' })
}

/**
 * 获取用户访问来源分布数据（用于饼图）
 *
 * @returns {Promise<IResponse<UserAccessSource[]>>}
 *   每项包含 name（来源名称）和 value（数值）
 */
export const getUserAccessSourceApi = (): Promise<IResponse<UserAccessSource[]>> => {
  return request.get({ url: '/mock/analysis/userAccessSource' })
}

/**
 * 获取每周用户活跃度数据（用于柱状图）
 *
 * @returns {Promise<IResponse<WeeklyUserActivity[]>>}
 *   每项包含 name（星期名）和 value（活跃度数值）
 */
export const getWeeklyUserActivityApi = (): Promise<IResponse<WeeklyUserActivity[]>> => {
  return request.get({ url: '/mock/analysis/weeklyUserActivity' })
}

/**
 * 获取月度销售额数据（用于对比柱状图：预计 vs 实际）
 *
 * @returns {Promise<IResponse<MonthlySales[]>>}
 *   每项包含 name（月份）、estimate（预计）、actual（实际）
 */
export const getMonthlySalesApi = (): Promise<IResponse<MonthlySales[]>> => {
  return request.get({ url: '/mock/analysis/monthlySales' })
}
