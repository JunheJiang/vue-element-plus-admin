// ============================================================
// 表格示例模块 API 层
// 包含标准表格、卡片表格、树形表格的 CRUD 请求
// ============================================================

import request from '@/axios'
import type { TableData } from './types'

/**
 * 获取标准表格列表（支持分页/搜索参数）
 *
 * @param {any} params - 查询参数（如 pageNo, pageSize, keyword 等）
 * @returns {Promise} 返回分页数据，包含 list 和 total
 *
 * 注意：此处 params: any 使用了 any 类型，表示不限制参数结构。
 * 最佳实践中建议定义具体的查询参数接口（如 TableQueryParams）。
 */
export const getTableListApi = (params: any) => {
  return request.get({ url: '/mock/example/list', params })
}

/**
 * 获取卡片列表数据
 *
 * @param {any} params - 查询参数
 * @returns {Promise} 返回卡片列表数据
 *
 * 与 getTableListApi 的区别仅在于 URL 不同，适用于"卡片视图"页面。
 */
export const getCardTableListApi = (params: any) => {
  return request.get({ url: '/mock/card/list', params })
}

/**
 * 获取树形表格列表数据
 *
 * @param {any} params - 查询参数
 * @returns {Promise} 返回树形结构数据
 *
 * 树形结果要求后端返回带 children 字段的嵌套结构。
 */
export const getTreeTableListApi = (params: any) => {
  return request.get({ url: '/mock/example/treeList', params })
}

/**
 * 保存表格数据（新增或编辑）
 *
 * @param {Partial<TableData>} data - 表单数据
 *   Partial<TableData> 是 TS 内置工具类型，将 TableData 所有字段变为可选。
 *   这样在新增时可以只传 title、content 等必填字段，无需传 id。
 * @returns {Promise<IResponse>} 不指定泛型，data 类型默认为 any
 *
 * 使用场景：新增时 data 不含 id，编辑时 data 包含 id。
 */
export const saveTableApi = (data: Partial<TableData>): Promise<IResponse> => {
  return request.post({ url: '/mock/example/save', data })
}

/**
 * 获取表格详情
 *
 * @param {string} id - 数据条目 ID
 * @returns {Promise<IResponse<TableData>>} data 字段为 TableData 类型
 *
 * 实现技巧：params: { id } 是 ES6 属性简写，
 * 等价于 params: { id: id }，Axios 会将其拼接为 URL 查询参数 ?id=xxx。
 */
export const getTableDetApi = (id: string): Promise<IResponse<TableData>> => {
  return request.get({ url: '/mock/example/detail', params: { id } })
}

/**
 * 批量删除表格数据
 *
 * @param {string[] | number[]} ids - 要删除的 ID 数组（字符串数组或数字数组）
 * @returns {Promise<IResponse>}
 *
 * 联合类型 string[] | number[] 表示 ids 可以是字符串数组或数字数组，
 * 具体取决于前端 ID 字段的数据类型。
 */
export const delTableListApi = (ids: string[] | number[]): Promise<IResponse> => {
  return request.post({ url: '/mock/example/delete', data: { ids } })
}
