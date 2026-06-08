//
// 全局类型声明文件
// declare global {} 中的类型**无需导入**即可在任意 .ts/.vue 文件中直接使用
// 类比后端: 放在顶级 pom.xml / build.gradle 中的公共依赖，所有模块共享
//
// 语法关键词:
//   declare type     = 定义类型别名 (类似 C 的 typedef)
//   declare interface = 定义对象结构 (类似 Java 的 POJO/接口)
//   <T>              = 泛型参数 (类似 Java 的 <T>)
//   extends          = 约束泛型范围 (类似 Java 的 <T extends Number>)
//   |                = 联合类型 (类似 "只能是这些值之一")
//   ?                = 可选属性 (类似 Java 的 @Nullable / Optional)
//   keyof T          = 获取 T 的所有键的联合类型 (反射)
//   T[P]             = 索引访问类型 (类似反射取字段类型)
//

import type { CSSProperties } from 'vue'
import { RawAxiosRequestHeaders } from 'axios'
declare global {
  // Fn<T> 定义泛型函数签名: 接受 T[] 参数, 返回 T
  // 类似 Java: @FunctionalInterface interface Fn<T> { T apply(T... args); }
  declare interface Fn<T = any> {
    (...arg: T[]): T
  }

  // Nullable<T> = T | null，类似 Java 的 @Nullable
  declare type Nullable<T> = T | null

  // ElRef: DOM 元素的引用类型，用于 ref 属性
  declare type ElRef<T extends HTMLElement = HTMLDivElement> = Nullable<T>

  // Recordable: 键值对字典，Record<K, T> 是 TS 内置类型
  // 类似 Java 的 Map<String, Object>
  declare type Recordable<T = any, K = string> = Record<K extends null | undefined ? string : K, T>

  // RemoveReadonly: 映射类型(Mapped Type)，移除所有 readonly 修饰
  // -readonly = 去掉只读; [P in keyof T] = 遍历所有属性
  // 类似 Java 的反射 + 递归复制对象
  declare type RemoveReadonly<T> = {
    -readonly [P in keyof T]: T[P]
  }

  // ComponentRef: 获取组件实例的实际类型
  // InstanceType<T> 提取构造函数的实例类型
  declare type ComponentRef<T> = InstanceType<T>

  // 字面量联合类型: LocaleType 只能是 'zh-CN' 或 'en'
  // 类似 Java 枚举
  declare type LocaleType = 'zh-CN' | 'en'

  // ReturnType<typeof setTimeout>: 提取 setTimeout 的返回值类型作为 TimeoutHandle
  // TS 内置类型推导，无需手动定义
  declare type TimeoutHandle = ReturnType<typeof setTimeout>
  declare type IntervalHandle = ReturnType<typeof setInterval>

  declare type ElementPlusInfoType = 'success' | 'info' | 'warning' | 'danger'

  // LayoutType = 四种布局模式的字面量联合
  declare type LayoutType = 'classic' | 'topLeft' | 'top' | 'cutMenu'

  declare type AxiosContentType =
    | 'application/json'
    | 'application/x-www-form-urlencoded'
    | 'multipart/form-data'
    | 'text/plain'

  declare type AxiosMethod = 'get' | 'post' | 'delete' | 'put'

  declare type AxiosResponseType = 'arraybuffer' | 'blob' | 'document' | 'json' | 'text' | 'stream'

  // AxiosConfig: 自定义请求配置类型
  declare interface AxiosConfig {
    params?: any
    data?: any
    url?: string
    method?: AxiosMethod
    headers?: RawAxiosRequestHeaders
    responseType?: AxiosResponseType
  }

  // IResponse<T>: API 通用响应包装类型
  // 类似 Java 的 Result<T> { Integer code; T data; }
  // data 的类型由泛型 T 决定
  declare interface IResponse<T = any> {
    code: number
    data: T extends any ? T : T & any
  }

  // ThemeTypes: 主题配置的全部可选项
  // 所有属性均为 ? 可选，更新时只传需要修改的部分
  declare interface ThemeTypes {
    elColorPrimary?: string
    leftMenuBorderColor?: string
    leftMenuBgColor?: string
    leftMenuBgLightColor?: string
    leftMenuBgActiveColor?: string
    leftMenuCollapseBgActiveColor?: string
    leftMenuTextColor?: string
    leftMenuTextActiveColor?: string
    logoTitleTextColor?: string
    logoBorderColor?: string
    topHeaderBgColor?: string
    topHeaderTextColor?: string
    topHeaderHoverColor?: string
    topToolBorderColor?: string
  }

  // ImportMetaEnv: Vite 环境变量的类型声明
  // import.meta.env.VITE_XXX 的自动补全来源
  // 对应 .env.base / .env.dev 等文件中的变量名
  declare interface ImportMetaEnv {
    readonly VITE_NODE_ENV: string
    readonly VITE_APP_TITLE: string
    readonly VITE_API_BASE_PATH: string
    readonly VITE_BASE_PATH: string
    readonly VITE_DROP_DEBUGGER: string
    readonly VITE_DROP_CONSOLE: string
    readonly VITE_SOURCEMAP: string
    readonly VITE_OUT_DIR: string
    readonly VITE_USE_BUNDLE_ANALYZER: string
    readonly VITE_USE_ALL_ELEMENT_PLUS_STYLE: string
    readonly VITE_USE_MOCK: string
    readonly VITE_USE_CSS_SPLIT: string
    readonly VITE_USE_ONLINE_ICON: string
    readonly VITE_ICON_PREFIX: string
    readonly VITE_HIDE_GLOBAL_SETTING: string
  }
}
