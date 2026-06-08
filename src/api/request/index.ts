// ============================================================
// 请求示例模块 API 层
// 用于演示各种请求场景（正常请求、过期 Token 请求等）
// 在教程或测试页面中使用，帮助理解 Axios 拦截器的工作流程
// ============================================================

import request from '@/axios'
import { RequestResponse } from './types'

/**
 * 请求示例 1 —— 正常请求
 *
 * @returns {Promise}
 *   使用嵌套泛型 IResponse<RequestResponse> 定义完整响应结构：
 *   - 外层 IResponse 是 Axios 拦截器统一封装后的响应格式
 *   - 内层 RequestResponse 是实际业务数据的类型
 *
 * 泛型嵌套说明（面试常见考点）：
 *   request.get<IResponse<RequestResponse>> 表示：
 *   调用 request.get 时传入的泛型参数是 IResponse<RequestResponse>，
 *   即最终返回的 data 字段的类型为 RequestResponse。
 */
export const request1 = () => {
  return request.get<IResponse<RequestResponse>>({
    url: '/mock/request/1'
  })
}

/**
 * 请求示例 2 —— 正常请求
 */
export const request2 = () => {
  return request.get<IResponse<RequestResponse>>({
    url: '/mock/request/2'
  })
}

/**
 * 请求示例 3 —— 正常请求
 */
export const request3 = () => {
  return request.get<IResponse<RequestResponse>>({
    url: '/mock/request/3'
  })
}

/**
 * 请求示例 4 —— 正常请求
 */
export const request4 = () => {
  return request.get<IResponse<RequestResponse>>({
    url: '/mock/request/4'
  })
}

/**
 * 请求示例 5 —— 正常请求
 */
export const request5 = () => {
  return request.get<IResponse<RequestResponse>>({
    url: '/mock/request/5'
  })
}

/**
 * 模拟 Token 过期的请求
 *
 * @returns {Promise}
 *   该接口在 Mock 层被配置为返回 401 状态码，
 *   用于测试 Axios 拦截器中 Token 刷新机制的流程：
 *   1. request 拦截器检测到 401 响应
 *   2. 自动调用刷新 Token 的接口
 *   3. 刷新成功后重放原始请求
 *   4. 若刷新失败则跳转到登录页
 *
 * 此接口不传任何参数，仅通过 URL 触发过期场景，
 * 是"异常流程测试"的典型用例。
 */
export const expired = () => {
  return request.get<IResponse<RequestResponse>>({
    url: '/mock/request/expired'
  })
}
