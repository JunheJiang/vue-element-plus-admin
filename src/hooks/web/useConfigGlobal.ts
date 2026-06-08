//
// useConfigGlobal — 全局配置访问 Hook
//
// 设计模式: "依赖注入 + 访问封装"模式
//
// 核心功能:
//   通过 Vue 3 的 provide/inject 机制,
//   在组件树中获取 ConfigGlobal 组件提供的全局配置
//
// 类比后端:
//   provide/inject 相当于 Spring 的 @Autowired
//     ConfigGlobal (Provider) → 在顶层组件 provide('configGlobal', { ... })
//     任何子组件通过 inject('configGlobal') 获取, 无需逐层 props 传递
//
// 相比 Vue 2:
//   父 → 子传递 props 相当于"显式参数传递"
//   provide/inject 相当于"隐式依赖注入"
//   组件不需要知道"配置从哪里来", 只需要注入使用
//
// 使用方式:
//   const { configGlobal } = useConfigGlobal()
//   configGlobal.size — 获取全局组件尺寸配置
//
// 导入说明:
//   ConfigGlobalTypes — ConfigGlobal 组件暴露的配置类型定义
//     import { ConfigGlobalTypes } from '@/components/ConfigGlobal'
//     这是一个 type-only import, 不会产生运行时代码
//   inject — Vue 3 的组合式 API, 用于注入父组件 provide 的值
//     inject('key', defaultValue) → 返回注入的值, 找不到时返回 defaultValue

import { ConfigGlobalTypes } from '@/components/ConfigGlobal'
import { inject } from 'vue'

export const useConfigGlobal = () => {
  /**
   * inject — 依赖注入
   *
   * 语法: inject<ConfigGlobalTypes>('configGlobal', {})
   *   泛型 <ConfigGlobalTypes> — 指定返回值的类型
   *   第一个参数 'configGlobal' — 注入的 key (必须与 provide 的 key 一致)
   *   第二个参数 {} — 默认值, 当 inject 找不到提供者时使用
   *
   * 类型断言 as ConfigGlobalTypes:
   *   将默认值 {} 断言为 ConfigGlobalTypes 类型
   *   因为 {} 本身不符合 ConfigGlobalTypes 的结构,
   *   使用断言告诉 TS "运行时会有真正的值注入进来"
   *
   * 使用场景:
   *   ConfigGlobalTypes 通常包含:
   *     size?: 'large' | 'default' | 'small'  — Element Plus 组件尺寸
   *     locale?: LocaleType                     — 语言设置
   *     pageLoading?: boolean                   — 页面加载状态
   *     etc.
   */
  const configGlobal = inject('configGlobal', {}) as ConfigGlobalTypes

  /**
   * 返回 configGlobal 对象
   *
   * 调用方可以解构出需要的属性:
   *   const { configGlobal } = useConfigGlobal()
   *   configGlobal.size // 如 'default'
   *
   * 注意: 返回的是直接注入的对象 (不是 ref), 所以值不是响应式的
   * 如果需要响应性, 需要 ConfigGlobal 组件 provide 一个 reactive/computed 对象
   * 或者调用方自己用 ref() / computed() 包装
   */
  return {
    configGlobal
  }
}
