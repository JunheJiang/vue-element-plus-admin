// ============================================================
// router/index.ts — Vue Router 路由配置
// ============================================================
// 核心职责:
//   1. 定义"常量路由"(constantRouterMap) 和 "异步路由"(asyncRouterMap)
//   2. 创建路由实例, 配置 history 模式
//   3. 提供 resetRouter / setupRouter 工具函数
//
// 类比后端:
//   常量路由 = 无需登录即可访问的公开接口 (白名单)
//   异步路由 = 需要登录+鉴权后动态注册的接口 (需 JWT 校验)
//   createRouter =  Spring DispatcherServlet 注册所有 URL 映射
//
// 语法入门:
//   import { X } from 'vue-router'   — 命名导入, 类似 Java import
//   import type { Y }                — 只导入类型, 运行时不存在 (编译期擦除)
//   () => import('@/views/...')       — 懒加载函数, 路由匹配时才加载组件
//   as unknown as RouteRecordRaw      — 类型断言, 绕过 TS 类型检查
// ============================================================

import { createRouter, createWebHashHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import type { App } from 'vue'
import { Layout, getParentLayout } from '@/utils/routerHelper'
import { NO_RESET_WHITE_LIST } from '@/constants'

// ------------------------------------------------------------------
// constantRouterMap — 常量路由表
// 特点: 应用启动时就注册, 无需登录即可访问
// 类型: AppRouteRecordRaw[] (自定义扩展类型, 见 types/router.d.ts)
// 对比 Java: 注册在 web.xml 中的公开 Servlet 路径
// ------------------------------------------------------------------
export const constantRouterMap: AppRouteRecordRaw[] = [
  // --------------------------------------------------------
  // 根路径 "/" → 重定向到仪表盘
  // component: Layout — 使用 Layout.vue 作为父容器组件
  //                    (类似 Spring 的 <decorator> 装饰器)
  // redirect: 访问 "/" 时自动跳转到 "/dashboard/analysis"
  // meta.hidden: true — 在侧边栏菜单中隐藏此路由
  // 类比: Nginx location / { rewrite ^ /dashboard/analysis; }
  // --------------------------------------------------------
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard/analysis',
    name: 'Root',
    meta: {
      hidden: true
    }
  },
  // --------------------------------------------------------
  // 重定向路由 "/redirect/:path*"
  // 功能: 在页面内跳转时保持路由栈干净 (replace 模式)
  // :path(.*) — 动态路径参数, (.*) 是正则, 匹配任意字符
  //   类似 Spring @PathVariable 但支持正则匹配
  // component: () => import(...) — 懒加载
  //   webpack 会把这行拆成独立 chunk, 访问时才加载
  // meta.noTagsView: true — 不在标签栏(TagsView)显示
  // meta.hidden: true — 不在侧边栏菜单显示
  // --------------------------------------------------------
  {
    path: '/redirect',
    component: Layout,
    name: 'RedirectWrap',
    children: [
      {
        path: '/redirect/:path(.*)',
        name: 'Redirect',
        component: () => import('@/views/Redirect/Redirect.vue'),
        meta: {}
      }
    ],
    meta: {
      hidden: true,
      noTagsView: true
    }
  },
  // --------------------------------------------------------
  // 登录页 "/login"
  // 无 Layout 包裹, 独立页面 (不需要侧边栏/顶栏)
  // meta.title: 'router.login' — 国际化 key, 会被 vue-i18n 翻译
  //   类似 Java 的 messages.properties: router.login=登录
  // meta.hidden: true — 不显示在侧边栏
  // --------------------------------------------------------
  {
    path: '/login',
    component: () => import('@/views/Login/Login.vue'),
    name: 'Login',
    meta: {
      hidden: true,
      title: 'router.login',
      noTagsView: true
    }
  },
  // --------------------------------------------------------
  // 个人中心 "/personal"
  // meta.canTo: true — 即使 hidden=true 也允许路由跳转
  //   区别: hidden 控制菜单显示, canTo 控制是否允许访问
  //   类似后端: @RequestMapping hidden=true 但 permitAll()
  // children 中的 path 是相对路径 'personal-center'
  //   最终完整路径 = /personal/personal-center
  //   (类似 Spring MVC 的 @RequestMapping 路径拼接)
  // --------------------------------------------------------
  {
    path: '/personal',
    component: Layout,
    redirect: '/personal/personal-center',
    name: 'Personal',
    meta: {
      title: 'router.personal',
      hidden: true,
      canTo: true
    },
    children: [
      {
        path: 'personal-center',
        component: () => import('@/views/Personal/PersonalCenter/PersonalCenter.vue'),
        name: 'PersonalCenter',
        meta: {
          title: 'router.personalCenter',
          hidden: true,
          canTo: true
        }
      }
    ]
  },
  // --------------------------------------------------------
  // 404 页面 (兜底路由)
  // 当访问的路径不匹配任何路由时, 由通配符路由捕获
  //   (通配符路由定义在 asyncRouterMap 中或由后端动态添加)
  // meta.noTagsView: true — 不在标签栏显示标签
  // --------------------------------------------------------
  {
    path: '/404',
    component: () => import('@/views/Error/404.vue'),
    name: 'NoFind',
    meta: {
      hidden: true,
      title: '404',
      noTagsView: true
    }
  }
]

// ------------------------------------------------------------------
// asyncRouterMap — 异步路由表
// 特点: 需要登录鉴权后才能访问
// 注册时机: 在 permission.ts 的路由守卫中, 登录成功后动态添加
//   router.addRoute(route) 逐个注册
// 类比后端的: @PreAuthorize("hasRole('ADMIN')") 受保护的接口
//
// Layout 组件: 父级路由使用 Layout 包装, 提供统一的页面框架
//   (侧边栏 + 顶栏 + TagsView + 内容区)
// getParentLayout(): 虚拟布局层, 用于多级菜单嵌套但不需要真实布局
//   (路由层级>2 时, 中间层用 getParentLayout 占位)
// ------------------------------------------------------------------
export const asyncRouterMap: AppRouteRecordRaw[] = [
  // --------------------------------------------------------
  // 仪表盘 "/dashboard"
  // meta.icon — 侧边栏显示的图标, 'vi-' 是项目自定义图标前缀
  //   vi-ant-design:dashboard-filled = 使用 ant-design 图标库的 dashboard-filled
  // meta.alwaysShow: true — 强制显示父级菜单
  //   默认行为: 子路由只有一个时, 侧边栏直接显示子路由
  //   alwaysShow=true 覆盖此行为, 始终显示父级菜单项
  // meta.affix: true — 固定在 TagsView 标签栏, 不可关闭 (类似浏览器固定标签页)
  // meta.noCache — true 表示不缓存该页面 (每次进入重新创建组件实例)
  //   相当于 <keep-alive exclude="Analysis">
  // --------------------------------------------------------
  {
    path: '/dashboard',
    component: Layout,
    redirect: '/dashboard/analysis',
    name: 'Dashboard',
    meta: {
      title: 'router.dashboard',
      icon: 'vi-ant-design:dashboard-filled',
      alwaysShow: true
    },
    children: [
      {
        path: 'analysis',
        component: () => import('@/views/Dashboard/Analysis.vue'),
        name: 'Analysis',
        meta: {
          title: 'router.analysis',
          noCache: true,
          affix: true
        }
      },
      {
        path: 'workplace',
        component: () => import('@/views/Dashboard/Workplace.vue'),
        name: 'Workplace',
        meta: {
          title: 'router.workplace',
          noCache: true
        }
      }
    ]
  },
  // --------------------------------------------------------
  // 外部链接 "/external-link"
  // 子路由 path 是完整 URL (https://...)
  //   项目 Menu 组件会识别并打开新标签页
  //   相当于 <a href="https://..." target="_blank">
  // children 只有一个子路由, 侧边栏会直接显示 "文档"
  // --------------------------------------------------------
  {
    path: '/external-link',
    component: Layout,
    meta: {},
    name: 'ExternalLink',
    children: [
      {
        path: 'https://element-plus-admin-doc.cn/',
        name: 'DocumentLink',
        meta: {
          title: 'router.document',
          icon: 'vi-clarity:document-solid'
        }
      }
    ]
  },
  // --------------------------------------------------------
  // 引导页 "/guide"
  // 就是一个普通的单子路由页面, meta 为空对象 {} 表示无特殊配置
  // --------------------------------------------------------
  {
    path: '/guide',
    component: Layout,
    name: 'Guide',
    meta: {},
    children: [
      {
        path: 'index',
        component: () => import('@/views/Guide/Guide.vue'),
        name: 'GuideDemo',
        meta: {
          title: 'router.guide',
          icon: 'vi-cib:telegram-plane'
        }
      }
    ]
  },
  // --------------------------------------------------------
  // 生命周期实验 "/lifecycle-demo"
  // 演示 Vue2 / Vue3 生命周期钩子执行顺序
  // --------------------------------------------------------
  {
    path: '/lifecycle-demo',
    component: Layout,
    name: 'LifecycleDemo',
    meta: {
      title: 'router.lifecycleDemo',
      icon: 'vi-cib:telegram-plane',
      alwaysShow: true
    },
    children: [
      {
        path: 'index',
        component: () => import('@/views/LifecycleDemo/LifecycleDemo.vue'),
        name: 'LifecycleDemoIndex',
        meta: {
          title: 'router.vueLifecycle',
          icon: 'vi-ic:baseline-cycle'
        }
      },
      {
        path: 'react',
        component: () => import('@/views/LifecycleDemo/ReactLifecycle.vue'),
        name: 'ReactLifecycle',
        meta: {
          title: 'router.reactLifecycle',
          icon: 'vi-ri:reactjs-fill'
        }
      }
    ]
  },
  // --------------------------------------------------------
  // 组件展示 "/components"
  // 子路由非常多, 全部作为组件示例演示
  // meta.alwaysShow: true — 子路由数量>1, 但仍然显示父菜单
  //
  // getParentLayout() 在中间层的作用:
  //   当路由层级超过 2 级时 (如 /components/form/default-form),
  //   Vue Router 要求中间层有 component 定义
  //   getParentLayout() 提供一个无渲染的虚拟容器
  //   类似于 React Router 的 <Outlet /> 或 Java 的抽象类
  // --------------------------------------------------------
  {
    path: '/components',
    component: Layout,
    name: 'ComponentsDemo',
    meta: {
      title: 'router.component',
      icon: 'vi-bx:bxs-component'
    },
    children: [
      // ---- 表单 (子路由有二级嵌套) ----
      {
        path: 'form',
        component: getParentLayout(),
        redirect: '/components/form/default-form',
        name: 'Form',
        meta: {
          title: 'router.form',
          alwaysShow: true
        },
        children: [
          {
            path: 'default-form',
            component: () => import('@/views/Components/Form/DefaultForm.vue'),
            name: 'DefaultForm',
            meta: {
              title: 'router.defaultForm'
            }
          },
          {
            path: 'use-form',
            component: () => import('@/views/Components/Form/UseFormDemo.vue'),
            name: 'UseForm',
            meta: {
              title: 'UseForm'
            }
          }
        ]
      },
      // ---- 表格 (表格组件相关演示) ----
      {
        path: 'table',
        component: getParentLayout(),
        redirect: '/components/table/default-table',
        name: 'TableDemo',
        meta: {
          title: 'router.table',
          alwaysShow: true
        },
        children: [
          {
            path: 'default-table',
            component: () => import('@/views/Components/Table/DefaultTable.vue'),
            name: 'DefaultTable',
            meta: {
              title: 'router.defaultTable'
            }
          },
          {
            path: 'use-table',
            component: () => import('@/views/Components/Table/UseTableDemo.vue'),
            name: 'UseTable',
            meta: {
              title: 'UseTable'
            }
          },
          {
            path: 'tree-table',
            component: () => import('@/views/Components/Table/TreeTable.vue'),
            name: 'TreeTable',
            meta: {
              title: 'router.treeTable'
            }
          },
          {
            path: 'table-image-preview',
            component: () => import('@/views/Components/Table/TableImagePreview.vue'),
            name: 'TableImagePreview',
            meta: {
              title: 'router.PicturePreview'
            }
          },
          {
            path: 'table-video-preview',
            component: () => import('@/views/Components/Table/TableVideoPreview.vue'),
            name: 'TableVideoPreview',
            meta: {
              title: 'router.tableVideoPreview'
            }
          },
          {
            path: 'card-table',
            component: () => import('@/views/Components/Table/CardTable.vue'),
            name: 'CardTable',
            meta: {
              title: 'router.cardTable'
            }
          }
        ]
      },
      // ---- 编辑器 (富文本 + JSON 编辑器) ----
      {
        path: 'editor-demo',
        component: getParentLayout(),
        redirect: '/components/editor-demo/editor',
        name: 'EditorDemo',
        meta: {
          title: 'router.editor',
          alwaysShow: true
        },
        children: [
          {
            path: 'editor',
            component: () => import('@/views/Components/Editor/Editor.vue'),
            name: 'Editor',
            meta: {
              title: 'router.richText'
            }
          },
          {
            path: 'json-editor',
            component: () => import('@/views/Components/Editor/JsonEditor.vue'),
            name: 'JsonEditor',
            meta: {
              title: 'router.jsonEditor'
            }
          }
        ]
      },
      // ---- 以下均为一级子路由, 无嵌套 ----
      // 每个路由对应一个组件演示页面
      {
        path: 'search',
        component: () => import('@/views/Components/Search.vue'),
        name: 'Search',
        meta: {
          title: 'router.search'
        }
      },
      {
        path: 'descriptions',
        component: () => import('@/views/Components/Descriptions.vue'),
        name: 'Descriptions',
        meta: {
          title: 'router.descriptions'
        }
      },
      {
        path: 'image-viewer',
        component: () => import('@/views/Components/ImageViewer.vue'),
        name: 'ImageViewer',
        meta: {
          title: 'router.imageViewer'
        }
      },
      {
        path: 'dialog',
        component: () => import('@/views/Components/Dialog.vue'),
        name: 'Dialog',
        meta: {
          title: 'router.dialog'
        }
      },
      {
        path: 'icon',
        component: () => import('@/views/Components/Icon.vue'),
        name: 'Icon',
        meta: {
          title: 'router.icon'
        }
      },
      {
        path: 'icon-picker',
        component: () => import('@/views/Components/IconPicker.vue'),
        name: 'IconPicker',
        meta: {
          title: 'router.iconPicker'
        }
      },
      {
        path: 'echart',
        component: () => import('@/views/Components/Echart.vue'),
        name: 'Echart',
        meta: {
          title: 'router.echart'
        }
      },
      {
        path: 'count-to',
        component: () => import('@/views/Components/CountTo.vue'),
        name: 'CountTo',
        meta: {
          title: 'router.countTo'
        }
      },
      {
        path: 'qrcode',
        component: () => import('@/views/Components/Qrcode.vue'),
        name: 'Qrcode',
        meta: {
          title: 'router.qrcode'
        }
      },
      {
        path: 'highlight',
        component: () => import('@/views/Components/Highlight.vue'),
        name: 'Highlight',
        meta: {
          title: 'router.highlight'
        }
      },
      {
        path: 'infotip',
        component: () => import('@/views/Components/Infotip.vue'),
        name: 'Infotip',
        meta: {
          title: 'router.infotip'
        }
      },
      {
        path: 'input-password',
        component: () => import('@/views/Components/InputPassword.vue'),
        name: 'InputPassword',
        meta: {
          title: 'router.inputPassword'
        }
      },
      {
        path: 'waterfall',
        component: () => import('@/views/Components/Waterfall.vue'),
        name: 'waterfall',
        meta: {
          title: 'router.waterfall'
        }
      },
      {
        path: 'image-cropping',
        component: () => import('@/views/Components/ImageCropping.vue'),
        name: 'ImageCropping',
        meta: {
          title: 'router.imageCropping'
        }
      },
      {
        path: 'video-player',
        component: () => import('@/views/Components/VideoPlayer.vue'),
        name: 'VideoPlayer',
        meta: {
          title: 'router.videoPlayer'
        }
      },
      {
        path: 'avatars',
        component: () => import('@/views/Components/Avatars.vue'),
        name: 'Avatars',
        meta: {
          title: 'router.avatars'
        }
      },
      {
        path: 'i-agree',
        component: () => import('@/views/Components/IAgree.vue'),
        name: 'IAgree',
        meta: {
          title: 'router.iAgree'
        }
      }
    ] // ---- Components children end ----
  },
  // --------------------------------------------------------
  // 功能示例 "/function"
  // 包含多标签页、请求测试、权限测试等
  // --------------------------------------------------------
  {
    path: '/function',
    component: Layout,
    redirect: '/function/multipleTabs',
    name: 'Function',
    meta: {
      title: 'router.function',
      icon: 'vi-ri:function-fill',
      alwaysShow: true
    },
    children: [
      // 多标签页示例
      {
        path: 'multiple-tabs',
        component: () => import('@/views/Function/MultipleTabs.vue'),
        name: 'MultipleTabs',
        meta: {
          title: 'router.multipleTabs'
        }
      },
      // 多标签页详情页 (带参数 :id)
      // activeMenu: '/function/multiple-tabs' — 高亮菜单项
      //   即使当前路由是 /function/multiple-tabs-demo/xxx,
      //   侧边栏也会高亮 /function/multiple-tabs
      //   类似后端的: 面包屑导航指定上级菜单高亮
      {
        path: 'multiple-tabs-demo/:id',
        component: () => import('@/views/Function/MultipleTabsDemo.vue'),
        name: 'MultipleTabsDemo',
        meta: {
          hidden: true, // 菜单隐藏
          title: 'router.details',
          canTo: true, // 但仍然允许路由跳转
          activeMenu: '/function/multiple-tabs'
        }
      },
      // 请求测试
      {
        path: 'request',
        component: () => import('@/views/Function/Request.vue'),
        name: 'Request',
        meta: {
          title: 'router.request'
        }
      },
      // 权限测试
      // meta.permission: ['add', 'edit', 'delete'] — 权限标识
      //   需要用户拥有这些权限才能看到/访问
      //   类似后端 Spring Security 的 hasPermission
      {
        path: 'test',
        component: () => import('@/views/Function/Test.vue'),
        name: 'Test',
        meta: {
          title: 'router.permission',
          permission: ['add', 'edit', 'delete']
        }
      }
    ]
  },
  // --------------------------------------------------------
  // Hooks 示例 "/hooks"
  // 展示项目的自定义 Composition API hooks 用法
  // --------------------------------------------------------
  {
    path: '/hooks',
    component: Layout,
    redirect: '/hooks/useWatermark',
    name: 'Hooks',
    meta: {
      title: 'hooks',
      icon: 'vi-ic:outline-webhook',
      alwaysShow: true
    },
    children: [
      // 水印 Hook 演示
      {
        path: 'useWatermark',
        component: () => import('@/views/hooks/useWatermark.vue'),
        name: 'UseWatermark',
        meta: {
          title: 'useWatermark'
        }
      },
      // TagsView Hook 演示
      {
        path: 'useTagsView',
        component: () => import('@/views/hooks/useTagsView.vue'),
        name: 'UseTagsView',
        meta: {
          title: 'useTagsView'
        }
      },
      // 表单校验 Hook 演示
      {
        path: 'useValidator',
        component: () => import('@/views/hooks/useValidator.vue'),
        name: 'UseValidator',
        meta: {
          title: 'useValidator'
        }
      },
      // CRUD 表格 Schema Hook 演示
      {
        path: 'useCrudSchemas',
        component: () => import('@/views/hooks/useCrudSchemas.vue'),
        name: 'UseCrudSchemas',
        meta: {
          title: 'useCrudSchemas'
        }
      },
      // 剪贴板 Hook 演示
      {
        path: 'useClipboard',
        component: () => import('@/views/hooks/useClipboard.vue'),
        name: 'UseClipboard',
        meta: {
          title: 'useClipboard'
        }
      },
      // 网络状态 Hook 演示
      {
        path: 'useNetwork',
        component: () => import('@/views/hooks/useNetwork.vue'),
        name: 'UseNetwork',
        meta: {
          title: 'useNetwork'
        }
      }
    ]
  },
  // --------------------------------------------------------
  // 多级菜单示例 "/level" — 三级嵌套菜单
  // /level/menu1/menu1-1/menu1-1-1 (3层)
  // getParentLayout() 用于中间层级, 只起路由占位作用
  //
  // 注意: Vue Router 不支持超过 2 层的嵌套通过 Layout 渲染
  //   项目在 routerHelper.ts 中的 flatMultiLevelRoutes() 做"路由降级"
  //   将多级路由拍平为二级, 但菜单显示仍保留层级
  // --------------------------------------------------------
  {
    path: '/level',
    component: Layout,
    redirect: '/level/menu1/menu1-1/menu1-1-1',
    name: 'Level',
    meta: {
      title: 'router.level',
      icon: 'vi-carbon:skill-level-advanced'
    },
    children: [
      // 三级菜单: menu1 → menu1-1 → menu1-1-1
      {
        path: 'menu1',
        name: 'Menu1',
        component: getParentLayout(),
        redirect: '/level/menu1/menu1-1/menu1-1-1',
        meta: {
          title: 'router.menu1'
        },
        children: [
          {
            path: 'menu1-1',
            name: 'Menu11',
            component: getParentLayout(),
            redirect: '/level/menu1/menu1-1/menu1-1-1',
            meta: {
              title: 'router.menu11',
              alwaysShow: true
            },
            children: [
              {
                path: 'menu1-1-1',
                name: 'Menu111',
                component: () => import('@/views/Level/Menu111.vue'),
                meta: {
                  title: 'router.menu111'
                }
              }
            ]
          },
          // 二级菜单: menu1 → menu1-2
          {
            path: 'menu1-2',
            name: 'Menu12',
            component: () => import('@/views/Level/Menu12.vue'),
            meta: {
              title: 'router.menu12'
            }
          }
        ]
      },
      // 二级菜单: menu2 (单一页面)
      {
        path: 'menu2',
        name: 'Menu2',
        component: () => import('@/views/Level/Menu2.vue'),
        meta: {
          title: 'router.menu2'
        }
      }
    ]
  },
  // --------------------------------------------------------
  // 业务示例 "/example" — 完整的 CRUD 页面演示
  // 包含: 列表页 / 新增页 / 编辑页 / 详情页
  // 新增/编辑/详情使用相同的使用模式:
  //   hidden: true  + canTo: true → 菜单隐藏但允许跳转
  //   activeMenu: 指定高亮的父级菜单 "example-page"
  //   noTagsView: true → 不产生独立标签 (复用父标签)
  //   noCache: true → 每次都重新创建 (防止数据残留)
  // --------------------------------------------------------
  {
    path: '/example',
    component: Layout,
    redirect: '/example/example-dialog',
    name: 'Example',
    meta: {
      title: 'router.example',
      icon: 'vi-ep:management',
      alwaysShow: true
    },
    children: [
      // 弹窗示例
      {
        path: 'example-dialog',
        component: () => import('@/views/Example/Dialog/ExampleDialog.vue'),
        name: 'ExampleDialog',
        meta: {
          title: 'router.exampleDialog'
        }
      },
      // 列表页
      {
        path: 'example-page',
        component: () => import('@/views/Example/Page/ExamplePage.vue'),
        name: 'ExamplePage',
        meta: {
          title: 'router.examplePage'
        }
      },
      // 新增页 (隐藏路由, 通过按钮跳转进入)
      {
        path: 'example-add',
        component: () => import('@/views/Example/Page/ExampleAdd.vue'),
        name: 'ExampleAdd',
        meta: {
          title: 'router.exampleAdd',
          noTagsView: true,
          noCache: true,
          hidden: true,
          canTo: true,
          activeMenu: '/example/example-page'
        }
      },
      // 编辑页 (隐藏路由)
      {
        path: 'example-edit',
        component: () => import('@/views/Example/Page/ExampleEdit.vue'),
        name: 'ExampleEdit',
        meta: {
          title: 'router.exampleEdit',
          noTagsView: true,
          noCache: true,
          hidden: true,
          canTo: true,
          activeMenu: '/example/example-page'
        }
      },
      // 详情页 (隐藏路由)
      {
        path: 'example-detail',
        component: () => import('@/views/Example/Page/ExampleDetail.vue'),
        name: 'ExampleDetail',
        meta: {
          title: 'router.exampleDetail',
          noTagsView: true,
          noCache: true,
          hidden: true,
          canTo: true,
          activeMenu: '/example/example-page'
        }
      }
    ]
  },
  // --------------------------------------------------------
  // 错误页演示 "/error"
  // 展示 404 / 403 / 500 三个错误页面
  // 注意与 constantRouterMap 中的 /404 区分:
  //   /404 — 兜底路由, 路径不匹配时跳转
  //   /error/404-demo — 菜单中的演示入口
  // --------------------------------------------------------
  {
    path: '/error',
    component: Layout,
    redirect: '/error/404',
    name: 'Error',
    meta: {
      title: 'router.errorPage',
      icon: 'vi-ci:error',
      alwaysShow: true
    },
    children: [
      {
        path: '404-demo',
        component: () => import('@/views/Error/404.vue'),
        name: '404Demo',
        meta: {
          title: '404'
        }
      },
      {
        path: '403-demo',
        component: () => import('@/views/Error/403.vue'),
        name: '403Demo',
        meta: {
          title: '403'
        }
      },
      {
        path: '500-demo',
        component: () => import('@/views/Error/500.vue'),
        name: '500Demo',
        meta: {
          title: '500'
        }
      }
    ]
  },
  // --------------------------------------------------------
  // 权限管理 "/authorization"
  // 包含: 部门管理 / 用户管理 / 菜单管理 / 角色管理
  // 这是后台管理系统最核心的 RBAC (基于角色的访问控制) 模块
  // 类比后端的: 系统管理模块的 CRUD 接口集合
  // --------------------------------------------------------
  {
    path: '/authorization',
    component: Layout,
    redirect: '/authorization/user',
    name: 'Authorization',
    meta: {
      title: 'router.authorization',
      icon: 'vi-eos-icons:role-binding',
      alwaysShow: true
    },
    children: [
      // 部门管理
      {
        path: 'department',
        component: () => import('@/views/Authorization/Department/Department.vue'),
        name: 'Department',
        meta: {
          title: 'router.department'
        }
      },
      // 用户管理
      {
        path: 'user',
        component: () => import('@/views/Authorization/User/User.vue'),
        name: 'User',
        meta: {
          title: 'router.user'
        }
      },
      // 菜单管理
      {
        path: 'menu',
        component: () => import('@/views/Authorization/Menu/Menu.vue'),
        name: 'Menu',
        meta: {
          title: 'router.menuManagement'
        }
      },
      // 角色管理
      {
        path: 'role',
        component: () => import('@/views/Authorization/Role/Role.vue'),
        name: 'Role',
        meta: {
          title: 'router.role'
        }
      }
    ]
  }
]

// ------------------------------------------------------------------
// createRouter — 创建 Vue Router 实例
//
// history: createWebHashHistory()
//   Hash 模式: URL 中带 #, 如 http://xxx/#/dashboard
//   优点: 部署简单, 无需后端配置 fallback
//   缺点: URL 不美观, SEO 不友好
//   对比: createWebHistory() = HTML5 History 模式 (需服务端配置)
//
// strict: true — 路由匹配严格模式
//   /dashboard 和 /dashboard/ 被视为不同路径
//
// routes: 只传入 constantRouterMap
//   asyncRouterMap 由 permission.ts 在登录后动态添加
//   类似后端的: 基础路由注册在 web.xml, 业务路由通过 @RequestMapping 扫描
//
// scrollBehavior: 路由切换后滚动位置
//   () => ({ left: 0, top: 0 }) — 每次切换回到页面顶部
//   类比: window.scrollTo(0, 0)
// ------------------------------------------------------------------
const router = createRouter({
  history: createWebHashHistory(),
  strict: true,
  routes: constantRouterMap as RouteRecordRaw[],
  scrollBehavior: () => ({ left: 0, top: 0 })
})

// ------------------------------------------------------------------
// resetRouter — 重置路由表
// 调用时机: 用户退出登录时
// 作用: 移除所有异步添加的路由, 只保留常量路由
//
// 逻辑:
//   router.getRoutes() — 获取当前所有注册路由
//   NO_RESET_WHITE_LIST — 常量路由白名单 (不删除)
//     ['Redirect', 'RedirectWrap', 'Login', 'NoFind', 'Root']
//   router.hasRoute(name) && router.removeRoute(name) — 条件删除
//     && 短路写法: 存在才删除, 避免报错
//
// 类比: 用户登出后, 清空该用户的 Session 权限缓存
// ------------------------------------------------------------------
export const resetRouter = (): void => {
  router.getRoutes().forEach((route) => {
    const { name } = route
    if (name && !NO_RESET_WHITE_LIST.includes(name as string)) {
      router.hasRoute(name) && router.removeRoute(name)
    }
  })
}

// ------------------------------------------------------------------
// setupRouter — 将路由实例安装到 Vue 应用
// 参数: app — Vue 应用实例 (类似 Spring 的 ApplicationContext)
// app.use(router) — 注册 Vue Router 插件
//   类似: app.use(pinia).use(elementPlus).use(router) 链式调用
// 调用在 main.ts: setupRouter(app)
// ------------------------------------------------------------------
export const setupRouter = (app: App<Element>) => {
  app.use(router)
}

// 导出默认路由实例, 供 permission.ts 中的路由守卫使用
export default router
