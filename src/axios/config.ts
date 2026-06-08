// axios/config.ts — 默认的请求/响应拦截器逻辑
//
// 作用: 预处理请求(自动序列化参数) + 统一处理响应(业务码判断)
// 这些函数被 service.ts 注册到 axios 实例的 interceptors 中
//
// 导入自定义类型: InternalAxiosRequestConfig 是 axios 内部请求配置类型
// AxiosResponse 是 axios 原生响应类型
// 这两个类型来自本地的 ./types 文件(重新导出了 axios 的类型)
import { AxiosResponse, InternalAxiosRequestConfig } from './types'

// Element Plus 的消息提示组件, 用于在页面上弹出错误信息
import { ElMessage } from 'element-plus'

// qs: 一个轻量级 URL 查询字符串序列化库
// 用于将 JS 对象转为 'key1=val1&key2=val2' 格式
import qs from 'qs'

// SUCCESS_CODE: 业务成功状态码(如 200)
// TRANSFORM_REQUEST_DATA: 是否自动将对象转为 FormData 的开关(布尔值)
// 这两个常量定义在 @/constants 中
import { SUCCESS_CODE, TRANSFORM_REQUEST_DATA } from '@/constants'

// useUserStoreWithOut: 获取用户状态仓库( Pinia store )的函数
// 用于在 401 时调用 logout() 清除用户登录状态
import { useUserStoreWithOut } from '@/store/modules/user'

// objToFormData: 将普通 JS 对象转为 FormData 实例的工具函数
// 用于处理 multipart/form-data 格式的 POST 请求
import { objToFormData } from '@/utils'

// defaultRequestInterceptors: 默认的请求拦截器
// 在请求发出前执行, 根据 Content-Type 自动处理请求体格式
//
// 参数 config: InternalAxiosRequestConfig — axios 内部请求配置对象
// 包含 url, method, headers, data, params 等属性
// 返回类型: InternalAxiosRequestConfig — 必须返回修改后的 config
const defaultRequestInterceptors = (config: InternalAxiosRequestConfig) => {
  // 判断是否为 POST 请求且 Content-Type 为 application/x-www-form-urlencoded
  // config.method 是 HTTP 方法(小写: get/post/put/delete)
  // config.headers 是请求头对象
  if (
    config.method === 'post' &&
    config.headers['Content-Type'] === 'application/x-www-form-urlencoded'
  ) {
    // 使用 qs.stringify() 将 JS 对象转为 URL 编码的查询字符串
    // 举例: { name: '张三', age: 18 } → 'name=%E5%BC%A0%E4%B8%89&age=18'
    config.data = qs.stringify(config.data)
  } else if (
    // 第二个条件: multipart/form-data 格式的文件上传
    // TRANSFORM_REQUEST_DATA 是全局开关, 如果为 false 则跳过
    TRANSFORM_REQUEST_DATA &&
    config.method === 'post' &&
    config.headers['Content-Type'] === 'multipart/form-data' &&
    // !(config.data instanceof FormData): 如果 data 已经是 FormData 实例则不做处理
    // instanceof 是 JS 运算符, 检查对象是否为某个类的实例
    !(config.data instanceof FormData)
  ) {
    // objToFormData: 将普通对象转为 FormData
    // 例如 { file: File对象, name: '图片' } → FormData 实例
    // 这样浏览器会自动设置 multipart/form-data 的 boundary
    config.data = objToFormData(config.data)
  }

  // 处理 GET 请求的参数: 将 params 对象拼接到 URL 上
  // 因为某些后端(如 Java 老版本)无法接收 axios 的 params 方式
  if (config.method === 'get' && config.params) {
    let url = config.url as string
    url += '?'
    // Object.keys(): 获取对象所有可枚举属性的键名数组
    const keys = Object.keys(config.params)
    for (const key of keys) {
      // void 0 等同于 undefined, 这里检查参数值不为 undefined 且不为 null
      if (config.params[key] !== void 0 && config.params[key] !== null) {
        // encodeURIComponent(): 对参数值进行 URL 编码
        // 防止中文或特殊字符导致 URL 解析错误
        url += `${key}=${encodeURIComponent(config.params[key])}&`
      }
    }
    // substring(0, length - 1): 去掉最后一个多余的 '&' 字符
    url = url.substring(0, url.length - 1)
    // 清空 params, 因为参数已经拼接到 URL 上了
    // 如果不清空, axios 可能会在 URL 后面再追加一遍 params
    config.params = {}
    // 将拼接后的完整 URL 赋给 config.url
    config.url = url
  }

  // 必须返回 config, 否则后续拦截器拿不到配置
  return config
}

// defaultResponseInterceptors: 默认的响应拦截器
// 在收到响应后执行, 根据业务状态码决定处理流程
//
// 参数 response: AxiosResponse — axios 原生的响应对象
// 包含 data(响应体), status(HTTP 状态码), headers, config 等
// 返回类型: 可以是响应数据本身(走成功流程)或 undefined(走错误流程)
const defaultResponseInterceptors = (response: AxiosResponse) => {
  // 可选链操作符 ?.: 如果 response.config 为 null/undefined 则短路返回 undefined
  // 检查响应类型是否为 blob(二进制文件流, 如导出 Excel/下载文件)
  if (response?.config?.responseType === 'blob') {
    // 如果是文件流, 直接返回完整 response 对象
    // 因为文件下载需要拿到完整响应(含 headers)来处理文件名和 blob
    return response
  } else if (response.data.code === SUCCESS_CODE) {
    // 业务成功: 直接返回 response.data (剥离外层封装)
    // 这样调用方拿到的就是 { code, data, message } 中的 data
    // 类比 Java: ResponseEntity.getBody() 只拿 body 部分
    return response.data
  } else {
    // 业务失败: 弹出后端返回的错误消息
    ElMessage.error(response?.data?.message)

    // 401 未授权: token 过期或无效
    if (response?.data?.code === 401) {
      // useUserStoreWithOut(): 在非 setup 环境中使用 Pinia store
      // 这是一个工厂函数, 返回 store 实例
      const userStore = useUserStoreWithOut()
      // logout(): 清除用户登录态, 跳转到登录页
      userStore.logout()
    }
  }
}

// 导出两个拦截器函数, 供 service.ts 使用
// export { A, B } 是具名导出, 引入方需要用 { A, B } 导入
export { defaultResponseInterceptors, defaultRequestInterceptors }
