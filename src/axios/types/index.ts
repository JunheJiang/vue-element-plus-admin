// axios/types/index.ts — Axios 请求相关类型定义
//
// 作用: 为 HTTP 请求定义拦截器类型和请求配置类型
// 在 Axios 原生类型基础上扩展了自定义拦截器支持
//
// 类比后端:
//   这里的接口定义 ➔ Java 中 Interceptor 接口 + 请求配置类
//   requestInterceptors ➔ HandlerInterceptor.preHandle()
//   responseInterceptors ➔ ResponseBodyAdvice
//
// import type: 只导入类型, 不导入值
// 这种语法在编译后完全被移除, 不会产生 JS 代码
// 利于 tree-shaking 减少打包体积
import type {
  // InternalAxiosRequestConfig: axios 内部使用的请求配置类型
  // 与 AxiosRequestConfig 的区别: 多了拦截器内部使用的字段
  InternalAxiosRequestConfig,

  // AxiosResponse: axios 的响应对象类型
  // 包含 data(响应体), status(HTTP 状态码), statusText, headers, config
  AxiosResponse,

  // AxiosRequestConfig: axios 的请求配置类型(对外使用)
  // 包含 url, method, baseURL, headers, params, data, timeout 等
  AxiosRequestConfig,

  // AxiosInstance: axios 实例的类型
  // 包含 request(), get(), post(), interceptors 等属性
  AxiosInstance,

  // AxiosRequestHeaders: 请求头的类型定义
  // 是 Record<string, string> 的别名
  AxiosRequestHeaders,

  // AxiosError: axios 错误对象类型
  // 包含 config(请求配置), code(错误码), response(响应对象)等
  AxiosError
} from 'axios'

// RequestInterceptors<T>: 自定义拦截器接口
//
// 泛型参数 T: 响应数据的类型, 默认为 any
// 这样每个请求可以指定自己的响应数据类型, 拦截器能拿到正确的类型提示
//
// 类比 Java:
//   public interface RequestInterceptor<T> {
//     default InternalAxiosRequestConfig request(InternalAxiosRequestConfig config) { ... }
//     default void requestError(Throwable err) { ... }
//     default T response(T config) { ... }
//     default void responseError(Throwable err) { ... }
//   }
interface RequestInterceptors<T> {
  // 请求拦截器: 在请求发出前执行, 可修改请求配置
  // 接收 InternalAxiosRequestConfig 参数, 返回修改后的 InternalAxiosRequestConfig
  //
  // 作用场景:
  //   1. 给特定请求添加额外的请求头
  //   2. 对请求参数做二次加密/编码
  //   3. 根据条件动态修改请求 URL
  //
  // requestInterceptors?: — 问号表示该属性是可选的
  // 类似 Java @Nullable 注解
  requestInterceptors?: (config: InternalAxiosRequestConfig) => InternalAxiosRequestConfig

  // 请求拦截器的错误处理: 请求拦截器执行出错时调用
  // 接收 any 类型的错误, 返回 any
  requestInterceptorsCatch?: (err: any) => any

  // 响应拦截器: 收到响应后执行, 可在 then/catch 之前统一处理响应数据
  // 接收类型 T, 返回类型 T
  //
  // 作用场景:
  //   1. 对特定接口的响应数据做解包/转换
  //   2. 对特定接口做额外的业务状态码判断
  //
  // 类比 Java: HandlerInterceptor.postHandle() 或 ResponseBodyAdvice.beforeBodyWrite()
  responseInterceptors?: (config: T) => T

  // 响应拦截器的错误处理: 响应拦截器执行出错时调用
  responseInterceptorsCatch?: (err: any) => any
}

// RequestConfig<T>: 自定义请求配置类型
//
// 继承(extends) AxiosRequestConfig — 拥有 Axios 原生的所有配置属性
// 泛型参数 T 传递给 RequestInterceptors<T>, 默认为 AxiosResponse
//
// 为什么需要这个类型?
//   AxiosRequestConfig 没有 interceptors 字段
//   这个类型在原始配置上扩展了自定义拦截器支持
//
// 类比 Java:
//   public class RequestConfig<T> extends AxiosRequestConfig {
//     private RequestInterceptors<T> interceptors;
//   }
interface RequestConfig<T = AxiosResponse> extends AxiosRequestConfig {
  // interceptors?: 可选的自定义拦截器配置
  // 每个请求可以携带自己的拦截器, 实现"每个请求不同的拦截逻辑"
  // 这在某些场景下很有用, 比如:
  //   登录接口不需要 token 校验
  //   上传文件接口需要额外的进度处理
  interceptors?: RequestInterceptors<T>
}

// 重导出这些类型, 方便外部统一引入
//
// 为什么需要重导出(re-export)?
//   这样外部只需要 import '@/axios/types' 就能拿到所有需要的类型
//   不需要 import axios from 'axios' 再导入一遍
//
// 使用方式:
//   import { AxiosInstance, RequestConfig } from '@/axios/types'
export {
  AxiosResponse, // 原始 Axios 响应类型
  RequestInterceptors, // 自定义拦截器接口
  RequestConfig, // 扩展后的请求配置类型
  AxiosInstance, // Axios 实例类型
  InternalAxiosRequestConfig, // Axios 内部请求配置类型
  AxiosRequestHeaders, // 请求头类型
  AxiosError // Axios 错误类型
}
