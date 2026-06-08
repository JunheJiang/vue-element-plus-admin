// plugins/elementPlus/index.ts — Element Plus UI 组件库注册
//
// Element Plus: Vue 3 版本的 Element UI, 最流行的 Vue 组件库
// 类比后端: Bootstrap / LayUI 的前端 UI 框架, 提供表格/表单/弹窗等组件
//
// 注册方式说明:
//   Element Plus 支持"按需引入"和"全量引入"
//   本文件采用"按需引入"策略, 只注册项目实际使用的组件
//   优点: 减小打包体积 (Tree-shaking 优化)
//   缺点: 每次新组件需要手动添加
//
// 替代方案: 全量引入 — app.use(ElementPlus) 一次性注册所有组件
//   优点: 无需手动管理
//   缺点: 打包体积增大 (约 200KB+)

import type { App } from 'vue'

// 需要全局引入一些组件，如ElScrollbar，不然一些下拉项样式有问题
// ElLoading: 加载动画指令 v-loading, 作为插件注册 (app.use)
//   使用: <div v-loading="isLoading">...</div>
// ElScrollbar: 自定义滚动条组件, 部分下拉组件依赖其样式
//   必须全局注册, 否则某些 element-plus 内部组件样式异常
import { ElLoading, ElScrollbar } from 'element-plus'

// plugins: 需要通过 app.use() 注册的插件列表
// app.use(plugin) 会调用 plugin.install(app, options) 方法
// ElLoading 是 Element Plus 的指令插件, 需要 app.use 注册
// 类比后端: 通过 @Configuration 注册的全局拦截器
const plugins = [ElLoading]

// components: 需要通过 app.component() 全局注册的组件列表
// 全局注册后, 在任意组件模板中可直接使用 <el-scrollbar>
// 无需在每个组件中再次 import
// component.name!: 非空断言 (!), 告诉 TS 组件名称一定存在
const components = [ElScrollbar]

// setupElementPlus: 在 main.ts 中被调用的初始化函数
// 集中注册所有 Element Plus 的插件和组件
// @param app: Vue 应用实例
export const setupElementPlus = (app: App<Element>) => {
  // 遍历注册插件: 每个 plugin 通过 app.use() 安装
  // forEach: 数组遍历方法, 对每个元素执行回调
  // 类比后端的: pluginList.forEach(plugin -> registry.register(plugin))
  plugins.forEach((plugin) => {
    app.use(plugin)
  })

  // 为了开发环境启动更快，一次性引入所有样式
  // import.meta.env: Vite 环境变量 (编译时注入)
  // VITE_USE_ALL_ELEMENT_PLUS_STYLE: 在 .env 文件中配置
  //   'true': 开发环境, 一次性引入全部 CSS, 省去按需加载时间
  //   'false'/其他: 生产环境, 使用按需加载 (配合 unplugin-element-plus)
  //
  // 为什么开发环境这样处理:
  //   按需加载在开发时需要每次重新编译 CSS, 启动慢
  //   全量加载减少编译次数, 提升开发体验 (HMR 更快)
  if (import.meta.env.VITE_USE_ALL_ELEMENT_PLUS_STYLE === 'true') {
    // import(): 动态导入, Webpack/Vite 的代码分割语法
    // 这里只是引入 CSS 文件, 不是 JS 模块
    // return: 跳出函数, 不再执行下面的组件注册
    import('element-plus/dist/index.css')
    return
  }

  // 遍历注册组件: 每个 component 通过 app.component() 全局注册
  // app.component(name, component): 全局注册组件
  // 参数1 component.name!: 组件自带的 name 属性, 如 'ElScrollbar'
  //   注意: name! 的 ! 是 TypeScript 的非空断言 (告诉编译器 name 不是 null/undefined)
  // 参数2 component: 组件对象本身
  // 注册后, 模板中直接使用 <el-scrollbar> 即可
  //
  // 与 app.use() 的区别:
  //   app.use(plugin): 注册插件 (可包含多个组件/指令/混入)
  //   app.component(name, comp): 仅注册单个组件
  components.forEach((component) => {
    app.component(component.name!, component)
  })
}
