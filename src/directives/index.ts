// directives/index.ts — 自定义指令注册入口
//
// Vue 自定义指令: 封装 DOM 操作逻辑, 通过 v-xxx 在模板中复用
// 类比后端的: AOP 切面 / Spring 拦截器 — 拦截 DOM 元素并附加行为
// 常见用途: 权限控制、拖拽、点击外部、防抖、懒加载
// 与组件不同: 指令直接操作原生 DOM, 不产生虚拟节点
//
// Vue 3 指令生命周期 (与组件类似):
//   created / mounted / updated / beforeUnmount
// 最常用: mounted (元素挂载时) 和 updated (数据更新时)

import type { App } from 'vue'
// 导入权限指令的注册函数 (v-hasPermi)
// hasPermi 是最常用的按钮级权限指令
import { setupPermissionDirective } from './permission/hasPermi'

/**
 * 导出指令：v-xxx
 * @methods hasPermi 按钮权限，用法: v-hasPermi
 *
 * setupPermission: 在 main.ts 中调用的初始化函数
 * 注册所有自定义指令到 Vue 应用实例
 * 此模式将指令注册集中管理, 便于扩展和配置
 */
export const setupPermission = (app: App<Element>) => {
  // app.directive('hasPermi', directiveObj) 在 hasPermi.ts 内部调用
  setupPermissionDirective(app)
}
