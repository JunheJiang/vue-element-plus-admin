// main.ts — 应用入口
// 所有 import 'xxx' 不导出的引入是"副作用引入"，执行模块中的全局代码
// 类比后端: main() 函数里按顺序初始化各种服务

// 启用 Vue JSX 语法支持 (在 .vue 文件中使用 tsx/jsx)
import 'vue/jsx'

// UnoCSS: 原子化CSS框架，类似 Tailwind，用 class="flex-1 p-30px" 直接写样式
import '@/plugins/unocss'

// SVG 图标注册 (将 SVG 文件注册为全局可用组件)
import '@/plugins/svgIcon'

// 国际化插件 (vue-i18n) —— 类似后端的国际化资源文件
import { setupI18n } from '@/plugins/vueI18n'

// Pinia 状态管理 —— 类似后端的缓存服务/全局单例
import { setupStore } from '@/store'

// 全局组件注册 —— 类似后端的 Bean 注册到容器
import { setupGlobCom } from '@/components'

// Element Plus UI 框架 —— 类似后端的 UI 模板/组件库
import { setupElementPlus } from '@/plugins/elementPlus'

// 全局样式 (Less 预处理)
import '@/styles/index.less'

// 动画库 (animate.css)
import '@/plugins/animate.css'

// Vue Router 路由
import { setupRouter } from './router'

// 自定义权限指令 (v-permission)
import { setupPermission } from './directives'

import { createApp } from 'vue'

import App from './App.vue'

// 路由鉴权守卫 (进入页面前的鉴权拦截逻辑)
import './permission'

// ------------------------------------------------------------------
// setupAll — 应用初始化流程
// 所有"注册"操作都必须在 app.mount('#app') 之前完成
// 类似 Java Spring Boot 的启动顺序:
//   1. 加载配置 (i18n)
//   2. 初始化 IoC 容器 (Pinia = store 注册)
//   3. 注册全局 Bean (全局组件、UI 库)
//   4. 注册路由映射 (Router)
//   5. 注册 AOP 切面 (权限指令)
//   6. 启动服务 (app.mount)
// ------------------------------------------------------------------
const setupAll = async () => {
  // createApp = 创建 Vue 应用实例 (类似 Spring 的 ApplicationContext)
  const app = createApp(App)

  // ① 初始化 i18n (必须先于组件, 因为组件渲染需要翻译函数)
  // await — 需要等待异步加载语言包完成
  // 类似后端: 启动时加载 messages.properties 文件
  await setupI18n(app)

  // ② Pinia 状态管理 (类似后端的依赖注入容器 / @Service 注册)
  setupStore(app)

  // ③ 全局组件注册 (类似后端的公共工具类注册)
  setupGlobCom(app)

  // ④ Element Plus UI 库 (类似后端引入 Spring Boot Starter)
  setupElementPlus(app)

  // ⑤ Vue Router (类似后端注册 @RequestMapping 映射)
  setupRouter(app)

  // ⑥ 权限指令 v-permission (类似后端 AOP 切面)
  setupPermission(app)

  // ⑦ 挂载到 #app DOM 节点, 开始渲染
  // 执行后 Vue 接管 #app 内的所有 DOM 操作
  // 类似 Spring 的 ApplicationContext.refresh() 启动完成
  app.mount('#app')
}

setupAll()
