// ============================================================
// 工作台看板（Dashboard - Workplace）API 层
// 首页"工作台"页面所需的数据请求
// ============================================================

import request from '@/axios'
import type { WorkplaceTotal, Project, Dynamic, Team, RadarData } from './types'

/**
 * 获取工作台顶部统计数据（项目数、访问量、待办数）
 *
 * @returns {Promise<IResponse<WorkplaceTotal>>}
 *   注意这里 IResponse<T> 的 T 是 WorkplaceTotal 对象本身（非数组），
 *   而分析页面的 getCountApi 返回的是数组类型。
 *   说明：具体用对象还是数组完全取决于后端的 JSON 结构设计。
 */
export const getCountApi = (): Promise<IResponse<WorkplaceTotal>> => {
  return request.get({ url: '/mock/workplace/total' })
}

/**
 * 获取项目列表数据
 *
 * @returns {Promise<IResponse<Project>>}
 *   注意：尽管语义上应是项目"列表"，但此处 IResponse<T> 的 T 是 Project 对象，
 *   说明 data 字段直接包含项目对象，而非数组。
 *   这在消费时需查看实际返回结构。
 */
export const getProjectApi = (): Promise<IResponse<Project>> => {
  return request.get({ url: '/mock/workplace/project' })
}

/**
 * 获取动态消息列表
 *
 * @returns {Promise<IResponse<Dynamic[]>>}
 *   Dynamic[] 表示返回一个数组，每项包含 keys（关键词）和 time（时间）
 */
export const getDynamicApi = (): Promise<IResponse<Dynamic[]>> => {
  return request.get({ url: '/mock/workplace/dynamic' })
}

/**
 * 获取团队成员列表
 *
 * @returns {Promise<IResponse<Team[]>>}
 *   Team[] 每项包含 name（姓名）和 icon（头像）
 */
export const getTeamApi = (): Promise<IResponse<Team[]>> => {
  return request.get({ url: '/mock/workplace/team' })
}

/**
 * 获取雷达图数据（个人 vs 团队能力对比）
 *
 * @returns {Promise<IResponse<RadarData[]>>}
 *   RadarData[] 每项是一个能力维度，含个人分、团队分、最大值和维度名称
 */
export const getRadarApi = (): Promise<IResponse<RadarData[]>> => {
  return request.get({ url: '/mock/workplace/radar' })
}
