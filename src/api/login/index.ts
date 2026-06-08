// ============================================================
// 登录模块 API 层
// 提供登录、登出、用户列表、角色权限等请求
// ============================================================
//
// 本文件是"接口请求层"的典型代表，定义了每个后端 API 对应的前端请求函数。
// 类比后端概念：类似于 Java 后端的 Controller 层 或 FeignClient 接口。
//
// 通用命名模式:
//   函数名 = 业务动作 + Api 后缀
//   例如: loginApi, getUserListApi, getAdminRoleApi
//
// 通用参数模式:
//   data    -> POST/PUT 请求体（放在 HTTP body 中）
//   params  -> GET/DELETE 查询参数（拼接在 URL ? 后面）
//
// 通用返回值模式:
//   返回类型统一为 Promise<IResponse<T>>，其中泛型 T 指定 data 字段的类型。
//   例如 Promise<IResponse<UserType>> 表示返回的 response.data 类型为 UserType。
//
// 调用链:
//   View 页面组件 -> api/xxx 请求函数 -> @/axios 二次封装实例 -> HTTP 请求 -> 后端 API
// ============================================================

import request from '@/axios'
import type { UserType } from './types'

/**
 * 角色查询参数（内部接口，不导出）
 * @property {string} roleName - 角色名称，用于查询指定角色的权限配置
 */
interface RoleParams {
  roleName: string
}

/**
 * 用户登录
 *
 * @param {UserType} data - 登录请求体，包含 username, password, role, roleId
 * @returns {Promise<IResponse<UserType>>}
 *   返回的 response.data 类型为 UserType（用户信息）
 *
 * HTTP 请求方式：POST
 *   - request.post({ url, data }) 是封装的 POST 方法
 *   - data 参数会被 Axios 自动序列化为 JSON 放入请求体
 *
 * 泛型说明：
 *   Promise<IResponse<UserType>> 表示：
 *   1. 函数返回一个 Promise 对象
 *   2. Promise resolve 后的值类型为 IResponse<UserType>
 *   3. IResponse<UserType> 的 data 字段类型为 UserType
 */
export const loginApi = (data: UserType): Promise<IResponse<UserType>> => {
  return request.post({ url: '/mock/user/login', data })
}

/**
 * 用户登出
 *
 * @returns {Promise<IResponse>}
 *   IResponse 不带泛型参数，data 类型默认为 any
 *
 * HTTP 请求方式：GET
 *   登出操作通常不需要请求体，故使用 GET 方法。
 *   在实际项目中，登出可能需要携带 Token 以在服务端清除 Session。
 */
export const loginOutApi = (): Promise<IResponse> => {
  return request.get({ url: '/mock/user/loginOut' })
}

/**
 * 获取用户列表（分页）
 *
 * @param {AxiosConfig} 参数解构 { params }
 *   { params }: AxiosConfig 使用了 ES6 参数解构语法：
 *   - 外层参数是一个 AxiosConfig 类型的对象
 *   - 从中解构出 params 属性作为请求参数
 *
 * 内联泛型说明（示例）：
 *   request.get<{ code: string; data: { list: UserType[]; total: number } }>
 *   直接在内联中写了完整的响应结构类型，而不是引用外部 interface。
 *   这种方式的优点是类型定义与请求函数在同一定义中，可读性更强；
 *   缺点是如果多处使用该类型，会造成重复定义。
 *
 * @returns {Promise} 返回包含 list（用户数组）和 total（总数）的分页数据
 */
export const getUserListApi = ({ params }: AxiosConfig) => {
  return request.get<{
    code: string
    data: {
      list: UserType[]
      total: number
    }
  }>({ url: '/mock/user/list', params })
}

/**
 * 获取管理员角色权限（用于动态路由生成）
 *
 * @param {RoleParams} params - 包含 roleName 的查询参数
 * @returns {Promise<IResponse<AppCustomRouteRecordRaw[]>>}
 *   AppCustomRouteRecordRaw[] 是全局声明的类型（定义在 types/router.d.ts），
 *   表示"应用自定义路由记录"数组，即后端的动态路由表结构。
 *
 * 应用场景：
 *   用户登录后，前端根据返回的角色权限动态添加可访问的路由，
 *   这就是"动态路由权限控制"的实现基础。
 *   getAdminRoleApi 获取管理员角色对应的路由表，
 *   getTestRoleApi 获取测试角色对应的路由表。
 */
export const getAdminRoleApi = (
  params: RoleParams
): Promise<IResponse<AppCustomRouteRecordRaw[]>> => {
  return request.get({ url: '/mock/role/list', params })
}

/**
 * 获取测试角色权限（用于动态路由生成）
 *
 * @param {RoleParams} params - 包含 roleName 的查询参数
 * @returns {Promise<IResponse<string[]>>}
 *   string[] 表示返回的角色名列表数组，结构比管理员角色简单。
 *
 * 与 getAdminRoleApi 的对比：
 *   - 管理员角色：返回完整路由配置 AppCustomRouteRecordRaw[]
 *   - 测试角色：仅返回角色名字符串数组
 *   - 两个接口指向不同的 URL（/mock/role/list 和 /mock/role/list2）
 */
export const getTestRoleApi = (params: RoleParams): Promise<IResponse<string[]>> => {
  return request.get({ url: '/mock/role/list2', params })
}
