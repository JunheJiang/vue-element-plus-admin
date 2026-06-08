//
// useDesign — CSS 命名空间 Hook
//
// 用途: 为组件 DOM 生成带项目前缀的 CSS 类名, 避免样式污染
//   在多组件库共存或微前端场景下, 不同项目的 CSS 类名可能冲突
//   统一前缀可以隔离样式 (如 namespace-button 而非 button)
//
// Hook 模式:
//   useXxx 是 Vue 3 中"组合式函数"的命名约定
//   它是一个普通函数, 内部可以调用其他 Vue API 或 hook
//   返回一个对象, 组件中解构使用
//   类比后端: 一个返回"服务对象"的工厂方法
//
// 实现原理:
//   导入 LESS 变量 (其中包含 namespace 配置值)
//   getPrefixCls 函数拼接 namespace 和类名
//   组件中调用 getPrefixCls('button') → 'vab-button'
//
// 使用场景 (常见用法):
//   <div :class="getPrefixCls('container')">
//     → 生成 <div class="vab-container">

import variables from '@/styles/variables.module.less'

export const useDesign = () => {
  /**
   * variables: 从 LESS 模块导入的变量对象
   *
   * LESS 模块导入 (CSS Modules):
   *   import variables from '@/styles/variables.module.less'
   *   Vite 会将 LESS 文件视为 CSS Modules, 导出其中的变量
   *   在 variables.module.less 中定义了 @namespace: vab
   *   variables.namespace 在运行时就是 'vab'
   *
   * 如果直接导入 CSS/LESS 文件, 值会被编译为 hash 字符串
   * 通过 :export {} 或 CSS Modules 语法才能获取原始值
   * 这里使用的是 LESS 变量的 CSS Modules 导出方式
   */
  const lessVariables = variables

  /**
   * getPrefixCls — 生成带命名空间前缀的类名
   *
   * @param scope 组件类名 (如 'button', 'form', 'table')
   * @returns 带前缀的完整类名 (如 'vab-button')
   *
   * 模板字符串语法 (Template Literal):
   *   `${lessVariables.namespace}-${scope}`
   *   反引号 ` 包裹, ${} 嵌入表达式
   *   等价于: lessVariables.namespace + '-' + scope
   */
  const getPrefixCls = (scope: string) => {
    return `${lessVariables.namespace}-${scope}`
  }

  return {
    variables: lessVariables,
    getPrefixCls
  }
}
