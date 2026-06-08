// router.d.ts — 路由相关类型扩展
//
// 核心模式: 声明合并(Declaration Merging)
// TS 允许同名 interface 的内容自动合并
// 这里给 vue-router 的 RouteMeta 类型添加了自定义字段
//

import type { RouteRecordRaw } from 'vue-router'
import { defineComponent } from 'vue'

/**
* redirect: noredirect        当设置 noredirect 的时候该路由在面包屑导航中不可被点击
* name:'router-name'          设定路由的名字，一定要填写不然使用<keep-alive>时会出现各种问题
* meta : {
    hidden: true              当设置 true 的时候该路由不会再侧边栏出现 如404，login等页面(默认 false)

    alwaysShow: true          当你一个路由下面的 children 声明的路由大于1个时，自动会变成嵌套的模式，
                              只有一个时，会将那个子路由当做根路由显示在侧边栏，
                              若你想不管路由下面的 children 声明的个数都显示你的根路由，
                              你可以设置 alwaysShow: true，这样它就会忽略之前定义的规则，
                              一直显示根路由(默认 false)

    title: 'title'            设置该路由在侧边栏和面包屑中展示的名字

    icon: 'svg-name'          设置该路由的图标

    noCache: true             如果设置为true，则不会被 <keep-alive> 缓存(默认 false)

    breadcrumb: false         如果设置为false，则不会在breadcrumb面包屑中显示(默认 true)

    affix: true               如果设置为true，则会一直固定在tag项中(默认 false)

    noTagsView: true          如果设置为true，则不会出现在tag中(默认 false)

    activeMenu: '/dashboard'  显示高亮的路由路径

    canTo: true               设置为true即使hidden为true，也依然可以进行路由跳转(默认 false)

    permission: ['edit','add', 'delete']    设置该路由的权限
  }
**/

// RouteMetaCustom: 自定义路由元数据类型
// extends Record<string | number | symbol, unknown> 使其兼容索引访问
interface RouteMetaCustom extends Record<string | number | symbol, unknown> {
  hidden?: boolean
  alwaysShow?: boolean
  title?: string
  icon?: string
  noCache?: boolean
  breadcrumb?: boolean
  affix?: boolean
  activeMenu?: string
  noTagsView?: boolean
  canTo?: boolean
  permission?: string[]
}

// ★★★ 声明合并: 给 vue-router 的 RouteMeta 接口"打补丁"
// 原本 RouteMeta 只有 vue-router 自带的属性，
// declare module 'vue-router' { interface RouteMeta extends RouteMetaCustom {} }
// 这个写法相当于: RouteMeta 获得了 RouteMetaCustom 的所有字段
// 类似 C# 的 partial class / Java 的 继承扩展
declare module 'vue-router' {
  interface RouteMeta extends RouteMetaCustom {}
}

// Component 类型: 组件可以是 defineComponent 的返回值, 也可以是"懒加载函数"
// 懒加载: () => import('xxx.vue') 是 Vue 的路由懒加载语法
// 类比后端: 按需加载的类，用到时才从 JAR 加载
type Component<T = any> =
  | ReturnType<typeof defineComponent>
  | (() => Promise<typeof import('*.vue')>)
  | (() => Promise<T>)

declare global {
  // ★★★ 项目自定义路由配置 AppRouteRecordRaw
  // Omit<RouteRecordRaw, 'meta' | 'children'> 从 vue-router 原类型中排除 meta 和 children
  // 然后重新定义, 覆盖为自定义类型
  // 类比: extends RouteRecordRaw 但重写了 meta 和 children 的类型
  declare interface AppRouteRecordRaw extends Omit<RouteRecordRaw, 'meta' | 'children'> {
    name: string // 路由名称, 必填
    meta: RouteMetaCustom // 使用自定义元数据
    component?: Component | string // 支持按需加载, string 用于后端动态路由
    children?: AppRouteRecordRaw[] // 子路由
    props?: Recordable
    fullPath?: string
  }

  // 后端动态路由: component 是字符串路径(从后端返回)
  // 项目通过 import.meta.glob 扫描 views/ 目录, 匹配字符串路径到具体文件
  // 类似后端的: url -> controller 映射, 服务端下发路径, 客户端找到对应文件
  declare interface AppCustomRouteRecordRaw
    extends Omit<RouteRecordRaw, 'meta' | 'component' | 'children'> {
    name: string
    meta: RouteMetaCustom
    component: string // 字符串路径, 如 'views/Example/Page/ExamplePage'
    path: string
    redirect: string
    children?: AppCustomRouteRecordRaw[]
  }
}
