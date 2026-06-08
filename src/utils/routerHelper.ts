//
// routerHelper — 路由工具函数集
//
// 功能覆盖:
//   1. 路由组件懒加载 (Layout / getParentLayout)
//   2. 路由信息净化 (getRawRoute — 去除 matched 数组中的冗余信息)
//   3. 前端控制路由生成 (generateRoutesByFrontEnd — 根据权限 keys 过滤路由)
//   4. 后端控制路由生成 (generateRoutesByServer — 将后端返回的路由配置转为前端可用)
//   5. 路由路径拼接 (pathResolve)
//   6. 多级路由降级 (flatMultiLevelRoutes — 将超过 2 级的嵌套路由摊平)
//
// 设计模式:
//   这些函数都遵循"纯函数"设计 —— 输入路由配置, 输出处理后的路由配置
//   不持有状态, 不依赖 Vue 实例, 可在路由初始化阶段调用
//
// 类型说明:
//   AppRouteRecordRaw       — 前端项目中使用的路由配置类型 (全局声明)
//   AppCustomRouteRecordRaw — 后端返回的原始路由配置类型 (component 为字符串路径)
//
// 类比后端:
//   generateRoutesByFrontEnd = 基于"权限标识列表"的白名单过滤器
//   generateRoutesByServer   = 将服务端下发的 JSON 配置反序列化为可执行的路由对象
//   flatMultiLevelRoutes      = 路由扁平化, 解决嵌套过深时 keep-alive 失效的问题

import { createRouter, createWebHashHistory } from 'vue-router'
import type {
  Router,
  RouteLocationNormalized,
  RouteRecordNormalized,
  RouteRecordRaw
} from 'vue-router'
import { isUrl } from '@/utils/is'
import { omit, cloneDeep } from 'lodash-es'

/**
 * import.meta.glob — Vite 的"批量文件导入" API
 * 语法: import.meta.glob('../views/**\/*.{vue,tsx}')
 *   匹配 views/ 目录下所有 .vue 和 .tsx 文件 (递归)
 *   返回一个 Record<path, () => Promise<Module>>
 *   键是相对路径 (如 '../views/system/user/User.vue')
 *   值是"懒加载函数", 调用时才会加载对应模块
 *
 * 用途: 后端动态路由的核心 —— 后端返回 'views/xxx/yyy', 前端直接匹配到对应组件
 * 类比后端: Spring Boot 的 @RequestMapping 扫描, 只不过映射表由 glob 自动生成
 */
const modules = import.meta.glob('../views/**/*.{vue,tsx}')

/* Layout 布局组件 — 使用箭头函数实现懒加载 */
export const Layout = () => import('@/layout/Layout.vue')

/**
 * getParentLayout — 创建一个"空父路由", 用于多级路由的层级占位
 *
 * 返回一个返回 { name: 'ParentLayout' } 对象的函数
 * 该对象 match vue-router 的路由记录格式, 但只有 name 没有 component
 * 作用是充当"虚拟父节点", 让子路由在面包屑/菜单中正确显示层级关系
 *
 * 语法要点:
 *   返回 () => new Promise(resolve => { resolve({ name: 'ParentLayout' }) })
 *   这是一个"返回函数的函数"——高阶函数
 *   vue-router 的 component 可以是返回 Promise 的函数 (路由懒加载)
 *
 * 类比: 后端的"空 Controller", 只用于 URL 路径映射, 没有具体的处理逻辑
 */
export const getParentLayout = () => {
  return () =>
    new Promise((resolve) => {
      resolve({
        name: 'ParentLayout'
      })
    })
}

/**
 * getRawRoute — 净化路由信息, 只保留关键字段
 *
 * @param route 当前路由对象 (RouteLocationNormalized)
 * @returns 净化后的路由对象, matched 数组中只保留 meta/name/path
 *
 * 为什么需要这个函数:
 *   RouteLocationNormalized.matched 数组包含完整的路由记录链,
 *   每个记录携带大量 Vue 内部属性 (实例引用, 父级引用等)
 *   这些属性不能序列化也不能持久化, 在缓存/tab 标签恢复时会出问题
 *   因此只保留 meta / name / path 三个安全字段
 *
 * 语法要点:
 *   { matched, ...opt } = route — 解构赋值, 将 matched 单独取出, 其余放入 opt
 *   matched?.map(item => ({ meta, name, path })) — 每个路由记录提取三个字段
 *   as RouteRecordNormalized[] — 类型断言, 告诉 TS 这符合 RouteRecordNormalized 结构
 */
export const getRawRoute = (route: RouteLocationNormalized): RouteLocationNormalized => {
  if (!route) return route
  const { matched, ...opt } = route
  return {
    ...opt,
    matched: (matched
      ? matched.map((item) => ({
          meta: item.meta,
          name: item.name,
          path: item.path
        }))
      : undefined) as RouteRecordNormalized[]
  }
}

// 前端控制路由生成
//
// 使用场景:
//   后端只返回"权限标识列表" (如 ['/dashboard', '/system/user']),
//   前端已有完整的路由表, 根据标识列表过滤出可访问的路由
//
// 对比:
//   前端控制: 路由配置在前端, 后端只控制"谁能访问什么" → 本函数
//   后端控制: 路由配置在后端, 前端动态加载 → generateRoutesByServer
//
export const generateRoutesByFrontEnd = (
  routes: AppRouteRecordRaw[],
  keys: string[],
  basePath = '/'
): AppRouteRecordRaw[] => {
  const res: AppRouteRecordRaw[] = []

  for (const route of routes) {
    const meta = route.meta ?? {}
    // skip some route: meta.hidden && !meta.canTo 时跳过
    // hidden 表示菜单中隐藏, canTo 表示仍可路由跳转
    // 两者同时满足 → 该路由完全不可访问, 跳过
    if (meta.hidden && !meta.canTo) {
      continue
    }

    let data: Nullable<AppRouteRecordRaw> = null

    /**
     * onlyOneChild 优化:
     *   当一个路由只有一个子路由, 且 meta.alwaysShow 为 false,
     *   将子路由的路径作为"唯一路径", 在菜单中合并显示
     *   这是 Vue 后台管理中的"路由合并"模式
     *   例: /user 只有 /user/list 一个子路由 → 菜单显示为 /user/list
     *
     * isUrl(route.children[0].path) — 如果子路径是完整 URL, 直接使用
     * pathResolve(...) — 否则拼接父路径和子路径
     */
    let onlyOneChild: Nullable<string> = null
    if (route.children && route.children.length === 1 && !meta.alwaysShow) {
      onlyOneChild = (
        isUrl(route.children[0].path)
          ? route.children[0].path
          : pathResolve(pathResolve(basePath, route.path), route.children[0].path)
      ) as string
    }

    // 开发者可以根据实际情况进行扩展
    for (const item of keys) {
      // 通过路径去匹配
      if (isUrl(item) && (onlyOneChild === item || route.path === item)) {
        data = Object.assign({}, route)
      } else {
        const routePath = (onlyOneChild ?? pathResolve(basePath, route.path)).trim()
        if (routePath === item || meta.followRoute === item) {
          data = Object.assign({}, route)
        }
      }
    }

    // recursive child routes: 递归处理子路由
    if (route.children && data) {
      data.children = generateRoutesByFrontEnd(
        route.children,
        keys,
        pathResolve(basePath, data.path)
      )
    }
    if (data) {
      res.push(data as AppRouteRecordRaw)
    }
  }
  return res
}

// 后端控制路由生成
//
// 使用场景:
//   后端返回完整的路由配置 JSON (path, name, component 等),
//   前端将其转换为 AppRouteRecordRaw 类型
//
// component 字段处理:
//   后端返回字符串, 如 'views/Example/Page/ExamplePage'
//   通过 modules[`../${route.component}.vue`] 匹配到 Vite 导入的组件
//   特殊标记:
//     '#'       → 使用 Layout 布局
//     '##'      → 使用 ParentLayout (虚拟父路由)
//     其他       → 使用 modules 中匹配到的具体组件
//
export const generateRoutesByServer = (routes: AppCustomRouteRecordRaw[]): AppRouteRecordRaw[] => {
  const res: AppRouteRecordRaw[] = []

  for (const route of routes) {
    const data: AppRouteRecordRaw = {
      path: route.path,
      name: route.name,
      redirect: route.redirect,
      meta: route.meta
    }
    if (route.component) {
      const comModule = modules[`../${route.component}.vue`] || modules[`../${route.component}.tsx`]
      const component = route.component as string
      if (!comModule && !component.includes('#')) {
        console.error(`未找到${route.component}.vue文件或${route.component}.tsx文件，请创建`)
      } else {
        // 动态加载路由文件，可根据实际情况进行自定义逻辑
        data.component =
          component === '#' ? Layout : component.includes('##') ? getParentLayout() : comModule
      }
    }
    // recursive child routes
    if (route.children) {
      data.children = generateRoutesByServer(route.children)
    }
    res.push(data as AppRouteRecordRaw)
  }
  return res
}

/**
 * pathResolve — 拼接父路径和子路径
 *
 * @param parentPath 父路径, 如 '/dashboard'
 * @param path       子路径, 如 'user' 或 '/user'
 * @returns 拼接后的路径, 如 '/dashboard/user'
 *
 * 处理逻辑:
 *   1. isUrl(path)  → 子路径是完整 URL, 直接返回 (如 'https://xxx')
 *   2. path.startsWith('/') → 子路径是绝对路径, 不加 /
 *   3. !path → path 为空, 返回空
 *   4. 其他 → 子路径前加 / (相对路径)
 *   5. replace(/\/\//g, '/'): 将 '//' 替换为 '/', 防止路径中的重复斜杠
 *
 * 例: pathResolve('/system', 'user') → '/system/user'
 * 例: pathResolve('/system', '/user') → '/system/user' (带/也不重复)
 */
export const pathResolve = (parentPath: string, path: string) => {
  if (isUrl(path)) return path
  const childPath = path.startsWith('/') || !path ? path : `/${path}`
  return `${parentPath}${childPath}`.replace(/\/\//g, '/').trim()
}

// 路由降级 (多级路由摊平为二级)
//
// 问题背景:
//   Vue Router 在处理超过 2 级的嵌套路由时,
//   keep-alive 可能无法正确缓存中间层级的路由视图
//   多级嵌套也会导致面包屑/菜单显示异常
//
// 解决方案:
//   将 3 级及以上的深层次路由"降级"为 2 级
//   通过 createRouter 解析路由树, 然后 flatten
//
// 类比后端:
//   数据库中的"树形数据转扁平列表", 用 parentId 关联层级关系
//
export const flatMultiLevelRoutes = (routes: AppRouteRecordRaw[]) => {
  const modules: AppRouteRecordRaw[] = cloneDeep(routes)
  for (let index = 0; index < modules.length; index++) {
    const route = modules[index]
    if (!isMultipleRoute(route)) {
      continue
    }
    promoteRouteLevel(route)
  }
  return modules
}

// 层级是否大于 2
//
// 判断条件:
//   当前路由有 children, 且至少有一个 children 的 children 不为空
//   即: route → children → grandchildren 三级
//
// Reflect.has(route, 'children'): 安全判断对象是否有 children 属性
//   Reflect.has 优于 'children' in route 的地方在于: 它是函数式 API, 语义清晰
//
const isMultipleRoute = (route: AppRouteRecordRaw) => {
  if (!route || !Reflect.has(route, 'children') || !route?.children?.length) {
    return false
  }

  const children = route.children

  let flag = false
  for (let index = 0; index < children.length; index++) {
    const child = children[index]
    if (child.children?.length) {
      flag = true
      break
    }
  }
  return flag
}

// 生成二级路由 (降级核心逻辑)
//
// 实现步骤:
//   1. createRouter({ routes: [route], history: createWebHashHistory() })
//      创建一个临时路由实例, 利用 Vue Router 的内部解析能力展开所有路由
//   2. router.getRoutes() — 获取所有解析后的扁平路由记录
//   3. addToChildren(routes, route.children || [], route)
//      将所有子路由 (包括嵌套子路由) 添加到 route.children 中
//   4. omit(item, 'children') — 去掉原始子路由的 children 属性
//      降级后所有子路由都变成叶子节点
//
// 类比后端:
//   JPA 的 entity graph: 将深层关联 flatten 为浅层关联
//
const promoteRouteLevel = (route: AppRouteRecordRaw) => {
  let router: Router | null = createRouter({
    routes: [route as RouteRecordRaw],
    history: createWebHashHistory()
  })

  const routes = router.getRoutes()
  addToChildren(routes, route.children || [], route)
  router = null

  route.children = route.children?.map((item) => omit(item, 'children'))
}

// 添加所有子菜单 (递归)
//
// 逻辑:
//   遍历解析后的路由列表 routes, 将匹配的子路由从深层结构中提取出来
//   添加到 routeModule.children 中
//
// 过滤条件: routes.find(item => item.name === child.name)
//   根据 name (路由名称) 匹配, 因为 name 是唯一标识
//
// 递归: child.children?.length → addToChildren(routes, child.children, routeModule)
//   嵌套子路由也添加到顶级 routeModule.children 中
//
const addToChildren = (
  routes: RouteRecordNormalized[],
  children: AppRouteRecordRaw[],
  routeModule: AppRouteRecordRaw
) => {
  for (let index = 0; index < children.length; index++) {
    const child = children[index]
    const route = routes.find((item) => item.name === child.name)
    if (!route) {
      continue
    }
    routeModule.children = routeModule.children || []
    if (!routeModule.children.find((item) => item.name === route.name)) {
      routeModule.children?.push(route as unknown as AppRouteRecordRaw)
    }
    if (child.children?.length) {
      addToChildren(routes, child.children, routeModule)
    }
  }
}
