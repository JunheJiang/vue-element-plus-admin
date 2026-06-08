// ============================================================
// 部门管理 API 层
// 提供部门树、部门用户 CRUD 等请求
// ============================================================

import request from '@/axios'
import { DepartmentListResponse, DepartmentUserParams, DepartmentUserResponse } from './types'

/**
 * 获取部门列表（树形结构）
 *
 * @returns {Promise}
 *   request.get<DepartmentListResponse> 指定了返回 data 的类型为 DepartmentListResponse
 *   DepartmentListResponse 包含 list: DepartmentItem[]，支持递归嵌套 children
 *
 * 类型泛型说明：
 *   request.get<T> 是 AxiosRequest 的泛型写法，
 *   此处 T = DepartmentListResponse，故 res.data 的类型被推导为 DepartmentListResponse。
 */
export const getDepartmentApi = () => {
  return request.get<DepartmentListResponse>({ url: '/mock/department/list' })
}

/**
 * 根据部门 ID 获取该部门下的用户列表（分页）
 *
 * @param {DepartmentUserParams} params - 查询参数（包含 pageSize、pageIndex、id 及可选的筛选条件）
 * @returns {Promise}
 *   request.get<DepartmentUserResponse> 返回分页用户数据，
 *   DepartmentUserResponse 包含 list 和 total 字段。
 *
 * 参数传递方式：
 *   通过 { url, params } 对象传入，Axios 会将 params 转为 URL 查询字符串，
 *   即 /mock/department/users?pageSize=10&pageIndex=1&id=xxx
 */
export const getUserByIdApi = (params: DepartmentUserParams) => {
  return request.get<DepartmentUserResponse>({ url: '/mock/department/users', params })
}

/**
 * 删除部门用户（支持批量）
 *
 * @param {string[] | number[]} ids - 要删除的用户 ID 数组
 * @returns {Promise}
 *
 * POST 请求说明：
 *   虽然语义是"删除"，但此处使用 POST 方法而非 DELETE，
 *   这是因为 data: { ids } 放在请求体中，
 *   有些场景下 DELETE 请求体处理不便，故改用 POST 传参。
 *   data: { ids } 最终发送的 JSON body 为 { "ids": ["id1", "id2"] }
 */
export const deleteUserByIdApi = (ids: string[] | number[]) => {
  return request.post({ url: '/mock/department/user/delete', data: { ids } })
}

/**
 * 保存用户信息（新增或编辑）
 *
 * @param {any} data - 用户表单数据
 *   data 类型为 any，实际应包含 username、account、email、role、department 等字段
 * @returns {Promise}
 *
 * any 类型说明：此处用 any 表示灵活接受任意结构，
 * 但在大型项目中建议用 Partial<DepartmentUserItem> 替换以利用类型检查。
 */
export const saveUserApi = (data: any) => {
  return request.post({ url: '/mock/department/user/save', data })
}

/**
 * 保存部门信息（新增或编辑）
 *
 * @param {any} data - 部门表单数据（至少包含 departmentName，编辑时包含 id）
 * @returns {Promise}
 */
export const saveDepartmentApi = (data: any) => {
  return request.post({ url: '/mock/department/save', data })
}

/**
 * 删除部门（支持批量）
 *
 * @param {string[] | number[]} ids - 要删除的部门 ID 数组
 * @returns {Promise}
 *
 * 注意：删除部门时，通常会级联删除其子部门，
 * 具体行为取决于后端接口的实现。
 */
export const deleteDepartmentApi = (ids: string[] | number[]) => {
  return request.post({ url: '/mock/department/delete', data: { ids } })
}

/**
 * 获取部门表格列表（用于部门管理页面的列表视图）
 *
 * @param {any} params - 查询参数（如分页、关键字搜索等）
 * @returns {Promise}
 *
 * 与 getDepartmentApi 的区别：
 *   - getDepartmentApi 返回树形结构，用于组织架构树
 *   - getDepartmentTableApi 返回平铺列表，用于表格展示
 */
export const getDepartmentTableApi = (params: any) => {
  return request.get({ url: '/mock/department/table/list', params })
}
