// axios/index.ts — HTTP 请求封装层
//
// 作用: 对外暴露统一的 get / post / put / delete 方法
// 自动注入: Content-Type + Token
// 使用泛型 <T> 确保返回数据类型安全
//
// 类比后端: RestTemplate / WebClient / FeignClient 的封装
//   后端: @FeignClient → 自动注入 Header + Token
//   前端: axios/index.ts → 自动注入 Content-Type + Token

// service: 从 service.ts 导入的核心请求对象
// 它包装了 axios 实例, 包含拦截器和取消请求功能
import service from './service'

// CONTENT_TYPE: 请求体的 Content-Type, 通常为 'application/json;charset=UTF-8'
// 从全局常量中读取, 确保项目统一
import { CONTENT_TYPE } from '@/constants'

// useUserStoreWithOut: 获取 Pinia 用户状态仓库的函数
// 用于读取当前用户的 token
import { useUserStoreWithOut } from '@/store/modules/user'

// request: 内部请求函数, 组装 headers 并调用 service.request()
//
// 参数 option: AxiosConfig — 请求配置对象
// AxiosConfig 是全局类型(定义在 types/global.d.ts 中), 包含:
//   url, method, params, data, headers, responseType 等
//
// 返回: Promise<any> — 实际业务中通过外层泛型确定具体类型
const request = (option: AxiosConfig) => {
  // 解构赋值: 从 option 对象中提取多个属性到独立变量
  // const { a, b } = obj 等价于 const a = obj.a; const b = obj.b;
  // 类似 Java 的 Map → 多个变量赋值, 但更简洁
  const { url, method, params, data, headers, responseType } = option

  // 获取用户 store 实例, 用于读取 token
  const userStore = useUserStoreWithOut()

  // 调用 service.request(), 传入完整的请求配置
  return service.request({
    url: url, // 请求路径, 如 '/api/user/list'
    method, // HTTP 方法: 'get'/'post'/'put'/'delete'
    params, // URL 查询参数, 适用于 GET 请求
    data: data, // 请求体数据, 适用于 POST/PUT 请求
    responseType, // 响应类型: 'json'(默认) / 'blob'(文件流) / 'text' 等
    headers: {
      // Content-Type: 请求体格式, 默认 JSON
      'Content-Type': CONTENT_TYPE,

      // [userStore.getTokenKey]: 计算属性名(Computed Property Names)
      // ES6 语法: 方括号内的表达式计算结果作为属性名
      // 举个例子: 如果 getTokenKey 返回 'Authorization'
      //   则实际生成: { 'Authorization': 'Bearer xxx' }
      // 类似 Java: Map.put(dynamicKey, value)
      //
      // ?? 空值合并运算符(Nullish Coalescing Operator)
      //   左侧值不是 null/undefined 时取左侧, 否则取右侧
      //   区别于 ||: ?? 只检查 null/undefined, || 还检查空串/0/false
      // 这里: 如果 getTokenKey 返回 null/undefined, 则默认用 'Authorization'
      [userStore.getTokenKey ?? 'Authorization']: userStore.getToken ?? '',

      // 展开运算符(Spread Operator): ...headers
      // 将外部传入的 headers 对象中的属性"展开"合并到这里
      // 如果外部传入了 'Content-Type' 或 token, 会覆盖上面的默认值
      // 这样既保证了默认值, 又允许调用方自定义覆盖
      // 类比 Java: map.putAll(customHeaders) 且 customHeaders 优先级更高
      ...headers
    }
  })
}

// 导出工具对象: 包含 get/post/put/delete 方法 + 取消请求方法
export default {
  // <T = any>: TypeScript 泛型参数, 默认值为 any
  // T 表示响应数据中 data 字段的类型
  // 调用时指定: request.get<UserType>({ url: '/api/user/1' })
  // 返回 Promise<IResponse<T>>:
  //   IResponse — 全局 API 响应结构, 包含 code/data/message
  //   IResponse<T> — data 字段的类型由 T 决定
  //
  // as 类型断言(Type Assertion): 告诉 TypeScript 编译器
  //   "我知道这个值的类型是什么, 请按我说的来"
  //   运行时不会改变任何东西, 只是让编译通过
  //   这里声明返回类型为 Promise<IResponse<T>> 以便调用方能拿到正确类型提示
  get: <T = any>(option: AxiosConfig) => {
    // 将 method: 'get' 合并到 option 中传给 request
    // { method: 'get', ...option } 中, option 的属性会覆盖 method
    // 但这里 option 不包含 method, 所以 method 固定为 'get'
    return request({ method: 'get', ...option }) as Promise<IResponse<T>>
  },

  post: <T = any>(option: AxiosConfig) => {
    return request({ method: 'post', ...option }) as Promise<IResponse<T>>
  },

  delete: <T = any>(option: AxiosConfig) => {
    return request({ method: 'delete', ...option }) as Promise<IResponse<T>>
  },

  put: <T = any>(option: AxiosConfig) => {
    return request({ method: 'put', ...option }) as Promise<IResponse<T>>
  },

  // 取消请求: 通过 URL 取消单个或多个请求
  // 委托给 service.cancelRequest()
  // string | string[]: 联合类型, 表示可以是字符串或字符串数组
  cancelRequest: (url: string | string[]) => {
    return service.cancelRequest(url)
  },

  // 取消所有请求: 页面切换或组件卸载时调用
  cancelAllRequest: () => {
    return service.cancelAllRequest()
  }
}
