// axios/service.ts — Axios 实例创建与核心请求封装
//
// 作用:
//   1. 创建 axios 实例(配置 baseURL / timeout)
//   2. 注册拦截器(请求拦截器 + 响应拦截器)
//   3. 提供 cancelRequest / cancelAllRequest 取消请求机制
//   4. 暴露 service.request() 供 index.ts 调用
//
// 导入 axios 库本身 + 它的错误类型 AxiosError
// import default 导入 axios 构造函数/实例
// import { AxiosError } 是命名导入, 只导入类型
import axios, { AxiosError } from 'axios'

// 导入上一步在 config.ts 中定义的默认拦截器函数
import { defaultRequestInterceptors, defaultResponseInterceptors } from './config'

// 导入本地自定义类型:
//   AxiosInstance — axios 实例的类型
//   InternalAxiosRequestConfig — 内部请求配置类型
//   RequestConfig — 自定义请求配置(含拦截器选项)
//   AxiosResponse — 原生响应类型
import { AxiosInstance, InternalAxiosRequestConfig, RequestConfig, AxiosResponse } from './types'

// Element Plus 消息提示
import { ElMessage } from 'element-plus'

// REQUEST_TIMEOUT: 请求超时时间(毫秒), 从全局常量中读取
import { REQUEST_TIMEOUT } from '@/constants'

// PATH_URL: API 基础路径, 从环境变量 VITE_API_BASE_PATH 中读取
// import.meta.env 是 Vite 暴露的环境变量对象
// VITE_ 前缀开头的变量才会被 Vite 暴露给客户端代码
export const PATH_URL = import.meta.env.VITE_API_BASE_PATH

// abortControllerMap: 存储所有待取消请求的 AbortController 实例的 Map
// Map<string, AbortController> — 键为请求 URL, 值为 AbortController
// 为什么用 Map? 因为 Map 的查找/删除效率高于对象, 且 key 可以是任意类型
// 类比 Java: ConcurrentHashMap<String, AbortController>
// 作用: 当需要取消某个请求时, 通过 URL 找到对应的 controller 调用 abort()
const abortControllerMap: Map<string, AbortController> = new Map()

// 创建 axios 实例
// axios.create() 返回一个新的 AxiosInstance
// 这样每个实例可以有自己独立的拦截器链和默认配置
const axiosInstance: AxiosInstance = axios.create({
  // 超时时间: 单位毫秒, 超过此时间未收到响应则自动中断请求
  timeout: REQUEST_TIMEOUT,
  // 基础 URL: 所有请求的前缀, 如 '/api'
  // 最终请求 URL = baseURL + 具体接口路径
  baseURL: PATH_URL
})

// 第一个请求拦截器: 为每个请求创建 AbortController 用于取消
// axiosInstance.interceptors.request.use(onFulfilled, onRejected)
// 第一个参数: 请求发出前的处理函数
// 第二个参数(可选): 请求错误的处理函数
axiosInstance.interceptors.request.use((res: InternalAxiosRequestConfig) => {
  // AbortController: Web API, 用于中断 fetch/axios 请求
  // 类比 Java: Future.cancel(true) 或 okhttp 的 Dispatcher.cancel()
  // 创建新的 AbortController 实例
  const controller = new AbortController()
  // 获取请求 URL (可能为空字符串)
  const url = res.url || ''
  // 将 controller.signal 传给请求配置
  // axios 检测到 signal 存在后, 当 controller.abort() 被调用时会自动中断请求
  res.signal = controller.signal

  // 将 controller 存入 Map, key 为 URL
  // 如果启用 mock, 则去掉 URL 中的 '/mock' 前缀, 用实际 URL 作为 key
  // 三元表达式: condition ? valueIfTrue : valueIfFalse
  abortControllerMap.set(
    import.meta.env.VITE_USE_MOCK === 'true' ? url.replace('/mock', '') : url,
    controller
  )
  // 必须返回修改后的 config, 否则请求无法继续
  return res
})

// 第一个响应拦截器: 请求完成/失败时清理 Map 中的 AbortController
// .response.use() 接收两个参数:
//   第一个: 请求成功的回调
//   第二个: 请求失败(网络错误 / HTTP 状态码非 2xx)的回调
axiosInstance.interceptors.response.use(
  // 成功回调: 响应回来后清理 Map
  (res: AxiosResponse) => {
    // 从响应中拿到请求 URL, 从 Map 中删除对应的 controller
    const url = res.config.url || ''
    abortControllerMap.delete(url)
    // 这里不能做任何处理，否则后面的 interceptors 拿不到完整的上下文了
    // 直接返回原始响应, 让后面的拦截器(如 defaultResponseInterceptors)继续处理
    return res
  },
  // 失败回调: 网络错误 / HTTP 状态码不在 2xx 范围
  (error: AxiosError) => {
    // AxiosError: axios 封装的错误对象
    // 包含 message(错误消息), code(错误码), config(请求配置)等
    console.log('err： ' + error) // for debug
    // 弹出错误消息给用户
    ElMessage.error(error.message)
    // Promise.reject(error): 将错误继续向下传递
    // 这样调用方的 .catch() 也能接收到这个错误
    return Promise.reject(error)
  }
)

// 第二个请求拦截器: 注册默认请求拦截器(参数处理)
// 这个拦截器在第一个拦截器之后执行
// 多个拦截器的执行顺序: 先注册的先执行(请求拦截器)
axiosInstance.interceptors.request.use(defaultRequestInterceptors)

// 第二个响应拦截器: 注册默认响应拦截器(业务码判断)
// 这个拦截器在第一个拦截器之后执行
// 多个拦截器的执行顺序: 先注册的先执行(响应拦截器)
axiosInstance.interceptors.response.use(defaultResponseInterceptors)

// service 对象: 对 axiosInstance 的一层包装
// 提供 request() + cancelRequest() + cancelAllRequest() 三个方法
// 为什么不直接导出 axiosInstance? 因为需要额外支持:
//   1. 自定义拦截器(每个请求可以有自己的拦截器)
//   2. 请求取消功能
const service = {
  // request<T>: 发送 HTTP 请求
  // 参数 config: RequestConfig — 继承自 AxiosRequestConfig + 额外拦截器字段
  // 返回 Promise<T>: 泛型 T 表示响应的数据类型
  request: (config: RequestConfig) => {
    // new Promise((resolve, reject) => { ... })
    // 创建一个 Promise 实例, resolve 和 reject 是它的两个回调
    // Promise 是 JS 异步编程的核心, 类比 Java 的 CompletableFuture
    return new Promise((resolve, reject) => {
      // 如果当前请求配置了自定义请求拦截器, 则执行它
      // config.interceptors?.requestInterceptors
      //   可选链 ?. 防止 interceptors 为 undefined 时报错
      if (config.interceptors?.requestInterceptors) {
        // 执行自定义请求拦截器, 可以修改 config
        // as any: 类型断言, 告诉 TS 这里跳过类型检查
        // 因为 RequestConfig 的内部类型和 InternalAxiosRequestConfig 不完全一致
        config = config.interceptors.requestInterceptors(config as any)
      }

      // 调用 axiosInstance.request(config) 发送真正的 HTTP 请求
      // axiosInstance.request(config) 返回一个 Promise
      // .then(res => resolve(res)): 成功时, 将结果传给 resolve
      // .catch(err => reject(err)): 失败时, 将错误传给 reject
      axiosInstance
        .request(config)
        .then((res) => {
          resolve(res)
        })
        .catch((err: any) => {
          reject(err)
        })
    })
  },

  // cancelRequest: 取消指定 URL 的请求
  // 参数 url: string | string[] — 单个 URL 或 URL 数组
  // 使用场景: 用户离开页面时取消正在进行的请求
  cancelRequest: (url: string | string[]) => {
    // Array.isArray(url): 判断参数是否为数组
    // 三元表达式: 如果 url 是数组就用它, 否则包成单元素数组 [url]
    const urlList = Array.isArray(url) ? url : [url]
    // for...of 循环: 遍历数组中的每个 URL
    for (const _url of urlList) {
      // abortControllerMap.get(_url)?.abort():
      //   从 Map 中取出 AbortController
      //   如果存在(?.)则调用 abort() 中断请求
      //   abort() 会触发 axios 的 catch 回调
      abortControllerMap.get(_url)?.abort()
      // 从 Map 中删除该记录, 避免内存泄漏
      abortControllerMap.delete(_url)
    }
  },

  // cancelAllRequest: 取消当前所有正在进行的请求
  // 使用场景: 路由切换时取消所有未完成的请求
  cancelAllRequest() {
    // 遍历 Map 中的所有 [key, value] 对
    // _ 表示忽略的变量名(ESLint 约定: 用下划线开头的变量表示不使用)
    for (const [_, controller] of abortControllerMap) {
      // 逐个调用 abort() 中断请求
      controller.abort()
    }
    // 清空整个 Map, 释放内存
    abortControllerMap.clear()
  }
}

// export default service: 默认导出 service 对象
// 默认导出可以任意命名导入: import myService from './service'
// 区别于具名导出: import { service } from './service'
export default service
