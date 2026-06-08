// ============================================================
// permission.ts — 路由导航守卫 (Navigation Guard)
// ============================================================
// 核心职责:
//   在每次路由切换前执行鉴权逻辑, 判断用户能否访问目标页面
//
// 类比后端:
//   Spring Security 的 OncePerRequestFilter / 拦截器链
//   → 检查 JWT Token → Token 有效则放行, 无效则重定向到登录页
//
// 执行流程:
//   beforeEach(前置守卫)           → 路由切换前执行
//     ↓
//   ① 用户信息是否存在? (是否已登录)
//     ↓是                      ↓否
//   ② 是登录页?              ④ 目标在白名单? ('/login')
//     ↓是        ↓否            ↓是     ↓否
//   跳首页     ③ 路由已加载?  放行    跳转 /login?redirect=xxx
//               ↓是    ↓否
//             放行   动态加载路由
//
//   afterEach(后置守卫) — 路由切换后执行
//     → 更新页面标题 / 结束进度条
//
// 语法入门:
//   async function — 异步函数, await 等待 Promise 执行
//   to: 目标路由  from: 来源路由  next: 放行/重定向函数
//   store — Pinia 状态管理, 类似后端的 Service 层
// ============================================================

import router from './router'
import { useAppStoreWithOut } from '@/store/modules/app'
import type { RouteRecordRaw } from 'vue-router'
import { useTitle } from '@/hooks/web/useTitle'
import { useNProgress } from '@/hooks/web/useNProgress'
import { usePermissionStoreWithOut } from '@/store/modules/permission'
import { usePageLoading } from '@/hooks/web/usePageLoading'
import { NO_REDIRECT_WHITE_LIST } from '@/constants'
import { useUserStoreWithOut } from '@/store/modules/user'

// ------------------------------------------------------------------
// useNProgress — 顶部进度条控制
// start(): 开始进度条 (路由切换时显示)
// done():  结束进度条 (路由切换完成时隐藏)
//
// NProgress 是轻量级进度条库
// 类似: YouTube 顶部红色进度条, GitHub 页面加载时的蓝色条
// 效果: 让用户感知页面正在加载
// ------------------------------------------------------------------
const { start, done } = useNProgress()

// usePageLoading — 页面加载状态
// loadStart(): 设置 loading=true (显示加载动画)
// loadDone():  设置 loading=false (隐藏加载动画)
const { loadStart, loadDone } = usePageLoading()

// ------------------------------------------------------------------
// router.beforeEach — 前置导航守卫
//
// 参数:
//   to: RouteLocationNormalized — 目标路由 (即将跳转到的页面)
//   from: RouteLocationNormalized — 来源路由 (当前所在页面)
//   next: Function — 决定路由行为:
//     next()               — 放行, 继续跳转到目标
//     next('/login')       — 重定向到登录页
//     next({ path: '/' })  — 重定向到首页
//     next({ ...to, replace: true }) — 重新进入目标, 替换历史记录
//
// 类比:
//   Spring 拦截器: boolean preHandle(request, response, handler)
//   → 返回 true 放行, 返回 false 阻断并重定向
//
// 执行顺序: beforeEach → 组件内守卫 → beforeResolve → afterEach
// ------------------------------------------------------------------
router.beforeEach(async (to, from, next) => {
  // ① 开启进度条和加载动画
  start()
  loadStart()

  // 获取各 Store 实例
  // Store 是 Pinia 状态管理容器 (类似后端的 @Service 单例)
  const permissionStore = usePermissionStoreWithOut()
  const appStore = useAppStoreWithOut()
  const userStore = useUserStoreWithOut()

  // ② 判断用户是否已登录
  // userStore.getUserInfo — 用户信息 (含 token 等)
  // 存在 = 已登录, 不存在 = 未登录
  if (userStore.getUserInfo) {
    // ---- 已登录的情况 ----

    // 如果已登录用户访问登录页, 自动跳转到首页
    if (to.path === '/login') {
      next({ path: '/' })
    } else {
      // ③ 判断异步路由是否已加载
      // permissionStore.getIsAddRouters — 是否已添加过动态路由
      // 如果已加载, 直接放行 (避免重复添加)
      if (permissionStore.getIsAddRouters) {
        next()
        return
      }

      // ---- 动态加载路由 ----

      // 开发者可根据实际情况进行修改
      // 从用户信息中获取该用户有权限的路由配置
      // roleRouters 可以是:
      //   角色标识列表 (前端控制) → string[]
      //   后端返回的完整路由配置 (服务端控制) → AppCustomRouteRecordRaw[]
      const roleRouters = userStore.getRoleRouters || []

      // 是否使用动态路由? (由 app store 配置决定)
      if (appStore.getDynamicRouter) {
        // appStore.serverDynamicRouter:
        //   true  = 后端动态路由 (服务端下发路由配置)
        //   false = 前端控制路由 (根据角色过滤前端定义的路由表)
        appStore.serverDynamicRouter
          ? await permissionStore.generateRoutes('server', roleRouters as AppCustomRouteRecordRaw[])
          : await permissionStore.generateRoutes('frontEnd', roleRouters as string[])
      } else {
        // 静态路由模式: 不做路由过滤, 全部添加
        await permissionStore.generateRoutes('static')
      }

      // ④ 将生成的可访问路由逐个添加到 Vue Router
      // router.addRoute(route) — 动态添加单条路由
      // getAddRouters — 经过权限过滤后, 当前用户可访问的路由列表
      permissionStore.getAddRouters.forEach((route) => {
        router.addRoute(route as unknown as RouteRecordRaw) // 动态添加可访问路由表
      })

      // ⑤ 重定向处理
      // 如果 URL 上有 redirect 参数, 跳转到 redirect 指定的路径
      // 否则跳回当前正在尝试访问的路径
      const redirectPath = from.query.redirect || to.path
      const redirect = decodeURIComponent(redirectPath as string)
      // to.path === redirect → 使用 replace 模式避免死循环
      const nextData = to.path === redirect ? { ...to, replace: true } : { path: redirect }

      // 标记路由已加载, 避免下次 beforeEach 重复添加
      permissionStore.setIsAddRouters(true)

      // 重新触发导航 (此时路由已添加, 再次进入 beforeEach 会命中放行条件)
      next(nextData)
    }
  } else {
    // ---- 未登录的情况 ----

    // NO_REDIRECT_WHITE_LIST — 无需重定向的白名单
    //   目前包含: ['/login']
    //   访问登录页不需要鉴权
    if (NO_REDIRECT_WHITE_LIST.indexOf(to.path) !== -1) {
      next()
    } else {
      // 否则全部重定向到登录页
      // 带 redirect 参数: 登录成功后自动跳回原来想去的页面
      //   类似 Java: response.sendRedirect("/login?redirect=" + request.getRequestURI())
      next(`/login?redirect=${to.path}`) // 否则全部重定向到登录页
    }
  }
})

// ------------------------------------------------------------------
// router.afterEach — 后置导航守卫
// 在路由导航完成后执行 (类似于 Java 拦截器的 afterCompletion)
// 参数: to — 最终跳转到的目标路由
//
// 执行时机:
//   组件渲染完成后触发, 此时页面内容已展示
// ==================================================================
router.afterEach((to) => {
  // ⑥ 更新浏览器标签页标题
  // useTitle('xxx') — 设置 document.title = 'xxx'
  // to.meta.title 是国际化 key, 如 'router.dashboard'
  // useTitle 内部会通过 vue-i18n 翻译为 "仪表盘"
  useTitle(to?.meta?.title as string)

  done() // 结束Progress (隐藏顶部进度条)
  loadDone() // 关闭页面加载动画
})
