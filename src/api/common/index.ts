// ============================================================
// 通用字典 API 层
// 提供全局字典数据的请求方法（如分类、状态等下拉选项数据）
// ============================================================

import request from '@/axios'

/**
 * 获取字典列表（全量字典数据）
 *
 * @returns {Promise} 返回 IResponse 包裹的字典数据
 *          （data 类型未指定，默认为 any）
 *
 * 路由前缀说明：
 *   - @/axios 是经过二次封装的 Axios 实例，已注入 baseURL、拦截器等
 *   - url: '/mock/dict/list' 中的 /mock 前缀通常由开发代理(proxy)或
 *     Mock 服务拦截，不会真正发往生产后端
 *
 * 调用方式：const res = await getDictApi()
 */
export const getDictApi = () => {
  return request.get({ url: '/mock/dict/list' })
}

/**
 * 获取某个字典（模拟接口）
 *
 * 与 getDictApi 的区别：
 *   - 本函数使用 async 关键字声明，返回类型自动包为 Promise
 *   - 实际行为与 getDictApi 完全一致（均为 return request.get(...)）
 *   - async 的写法是一个演示，在实际项目中可根据需要统一风格
 *
 * @returns {Promise} 返回 IResponse 包裹的字典数据
 */
export const getDictOneApi = async () => {
  return request.get({ url: '/mock/dict/one' })
}
