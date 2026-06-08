// store/index.ts — Pinia 状态管理入口
//
// Pinia: Vue 3 官方推荐的状态管理库, 替代 Vue 2 的 Vuex
// 类比后端的: Spring 的 ApplicationContext 或 Redis 缓存服务
// 核心概念:
//   - state: 数据 (类似数据库表)
//   - getter: 计算属性 (类似 SQL 查询 / @Transient 字段)
//   - action: 修改方法 (类似 Service 层业务方法)
//
// 本文件: 创建 Pinia 根实例并注册持久化插件
// 最终被 main.ts 中 app.use() 调用, 注入到全局

// import type: 仅导入类型, 编译后不保留, 用于 Tree-shaking 优化
// type 修饰符让 TypeScript 知道这是类型导入, 不会生成运行时代码
import type { App } from 'vue'
// createPinia: 创建 Pinia 根实例 (类似 Spring 的 ApplicationContext)
import { createPinia } from 'pinia'
// pinia-plugin-persistedstate: Pinia 持久化插件
// 作用: 自动将 store 数据同步到 localStorage/sessionStorage
// 类似后端的: @Cacheable 注解, 自动缓存/恢复数据
// 配置方式: 在每个 store 的 defineStore 第三个参数或 persist: true 开启
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'

// 创建 Pinia 实例: 全局唯一的 Store 容器
// 类比后端的: ApplicationContext context = new ApplicationContext()
const store = createPinia()

// store.use(): 注册 Pinia 中间件/插件
// 类似后端的: context.addBeanPostProcessor(persistedstateProcessor)
// piniaPluginPersistedstate 会自动拦截 store 的 set 操作,
// 将数据序列化后存入 localStorage, 刷新页面时自动恢复
store.use(piniaPluginPersistedstate)

// setupStore: 在 main.ts 中被调用, 将 Pinia 注入 Vue 应用
// app: App<Element> — Vue 应用实例, 通过 app.use() 注册插件
// 类似后端的: SpringBootApplication.run() 中注册全局配置
// Element: 泛型参数, 表示根 DOM 元素的类型
export const setupStore = (app: App<Element>) => {
  // app.use(store): 将 Pinia 实例注册为 Vue 插件
  // 之后所有组件可通过 useXxxStore() 访问 store
  // 类似后端: context.registerBean(Pinia.class)
  app.use(store)
}

// 导出 store 实例, 供组件外部使用
// 例如: 在 router 或 axios 拦截器中通过 store 获取状态
// 场景: 无法使用 useXxxStore() 钩子的地方 (非组件上下文)
export { store }
