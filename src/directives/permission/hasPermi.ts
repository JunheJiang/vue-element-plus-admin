// directives/permission/hasPermi.ts — 权限指令 v-hasPermi
//
// 功能: 根据当前用户的权限列表, 控制按钮/元素的显示隐藏
// 用法: <el-button v-hasPermi="'sys:user:add'">新增</el-button>
// 效果: 如果当前用户没有 'sys:user:add' 权限, 该按钮会被从 DOM 中移除
//
// 类比后端: Spring Security 的 @PreAuthorize("hasPermission('sys:user:add')")
// 不同点: 前端是"移除元素", 后端是"拒绝请求"——两层校验, 安全性更高
//
// 核心逻辑:
//   1. 从当前路由的 meta.permission 数组中获取当前用户权限列表
//   2. 检查传入的权限字符串是否在列表中
//   3. 不在列表中则从 DOM 树中移除该元素

// App: Vue 应用实例类型
// Directive: Vue 指令类型 { mounted, updated, beforeUnmount }
// DirectiveBinding: 指令绑定对象, 包含 value/oldValue/arg/modifiers 等
import type { App, Directive, DirectiveBinding } from 'vue'
// useI18n: 国际化 hook, t() 用于翻译错误消息
import { useI18n } from '@/hooks/web/useI18n'
// router: 路由实例, 用于获取当前路由的 meta 信息
// 注意: 此文件在模块顶层调用 useI18n() 和 router,
// 必须在 Vue 应用安装后才被导入, 否则可能获取不到
import router from '@/router'

// t(): 国际化翻译函数
// 参数: 'permission.hasPermission' 对应 locales/ 下定义的 key
// 类似后端的: MessageSource.getMessage("permission.hasPermission")
// 注意: useI18n() 在模块顶层调用 (不是在函数内部),
// 这是 script setup 外的获取翻译函数的通用做法
const { t } = useI18n()

// hasPermission: 核心权限检查函数
// @param value: 指令传入的权限字符串, 如 'sys:user:add'
// @returns boolean: true=有权限, false=无权限
// 注意: 即使当前组件在路由守卫之前挂载,
// router.currentRoute 也是响应式的, 会跟随路由变化更新
const hasPermission = (value: string): boolean => {
  // router.currentRoute: 当前路由的响应式引用 (类似 Ref 对象)
  // .value: 通过 .value 解包 Ref, 获得当前路由对象
  // .meta.permission: 路由 meta 中定义的权限数组
  // || []: 空值合并, 如果 permission 为 undefined/null 则返回空数组
  // as string[]: TypeScript 类型断言, 告诉编译器这是字符串数组
  const permission = (router.currentRoute.value.meta.permission || []) as string[]

  // 如果传入的值为空字符串/undefined/null, 抛出错误
  // throw new Error: 抛出运行时错误, 会打印到控制台
  // 类似后端的: throw new IllegalArgumentException("...")
  if (!value) {
    throw new Error(t('permission.hasPermission'))
  }

  // permission.includes(value): 检查权限数组是否包含传入值
  // Array.includes(): ES6 方法, 判断数组是否包含某元素
  // 时间复杂度 O(n), 对小程序数组可接受
  if (permission.includes(value)) {
    return true
  }
  return false
}

// hasPermi: 指令的核心执行函数
// @param el: 绑定了指令的 DOM 元素 (原生 DOM 节点)
// @param binding: 指令的绑定信息对象
//   - binding.value: 指令传入的值, 如 v-hasPermi="'xxx'" → 'xxx'
//   - binding.arg: 指令参数, 如 v-hasPermi:arg → 'arg'
//   - binding.modifiers: 修饰符, 如 v-hasPermi.mod → { mod: true }
function hasPermi(el: Element, binding: DirectiveBinding) {
  // 解构获取指令绑定的值
  const value = binding.value

  // 执行权限检查
  const flag = hasPermission(value)

  // 如果没有权限, 从 DOM 树中移除该元素
  // el.parentNode: 父节点 (可能是 div/span/button 等)
  // .removeChild(el): 从父节点中移除当前元素
  // ?.: 可选链操作符 (Optional Chaining), 防止 parentNode 为 null
  // 类似后端的: if (parent != null) parent.removeChild(el);
  if (!flag) {
    el.parentNode?.removeChild(el)
  }
}

// mounted: Vue 3 指令的生命周期钩子
// 在指令所在元素挂载到 DOM 后执行
// 为什么用 mounted: 确保 el.parentNode 已存在, 才能 removeChild
// 参数: (el, binding) — 和 hasPermi 相同, 直接委托
const mounted = (el: Element, binding: DirectiveBinding<any>) => {
  hasPermi(el, binding)
}

// permiDirective: 定义完整的指令对象
// Directive 类型约束: 确保对象结构符合 Vue 指令规范
// Vue 3 指令对象可选钩子:
//   created(el, binding, vnode)   — 元素创建时
//   mounted(el, binding, vnode)   — 元素挂载时 ← 本指令使用
//   updated(el, binding, vnode)   — 所在组件更新时
//   beforeUnmount(el, binding)    — 卸载前
//
// 本指令只使用 mounted, 因为权限在页面加载时固定,
// 无需在 updated 中再次检查 (除非动态切换角色)
const permiDirective: Directive = {
  mounted
}

// setupPermissionDirective: 注册指令到 Vue 应用
// 在 main.ts 中被调用, 或通过 directives/index.ts 批量注册
// @param app: Vue 应用实例
export const setupPermissionDirective = (app: App<Element>) => {
  // app.directive(name, definition): 全局注册自定义指令
  // 第一个参数 'hasPermi': 指令名, 模板中用 v-hasPermi
  // 第二个参数 permiDirective: 指令配置对象
  // 注册后, 所有组件模板中均可使用 v-hasPermi
  app.directive('hasPermi', permiDirective)
}

export default permiDirective
