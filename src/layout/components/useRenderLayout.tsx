// ============================================================
// useRenderLayout.tsx — 四种布局的 JSX 渲染实现
// ============================================================
// 核心职责:
//   为 Layout.vue 提供四种布局的 HTML 结构渲染函数
//
// 四种布局模式:
//   classic  — 经典: 左侧菜单 + 右侧顶部栏+TagsView+内容
//   topLeft  — 顶部+左侧: 顶部 Logo+工具栏, 下方左侧菜单+内容
//   top      — 顶部导航: 顶部 Logo+菜单+工具栏, 下方内容
//   cutMenu  — 截断菜单: 顶部 Logo+工具栏, 下方左侧Tab菜单+内容
//
// 类比:
//   每个布局函数 = 一个"页面架子"的模板方法
//   定义了组件摆放位置, 但不关心内部逻辑
//   类似 Java Swing 的 BorderLayout / GridBagLayout
//
// 技术要点:
//   TSX 语法: <div class={[...]}>{condition ? <A/> : undefined}</div>
//   UnoCSS 原子类: w-[100%] left-[var(--left-menu-min-width)]
//   CSS 变量: var(--left-menu-max-width), var(--top-tool-height)
//   v-loading: Element Plus 的加载指令 (显示加载动画)
// ============================================================

import { computed } from 'vue'
import { useAppStore } from '@/store/modules/app'
import { Menu } from '@/components/Menu'
import { TabMenu } from '@/components/TabMenu'
import { TagsView } from '@/components/TagsView'
import { Logo } from '@/components/Logo'
import AppView from './AppView.vue'
import ToolHeader from './ToolHeader.vue'
import { ElScrollbar } from 'element-plus'
import { useDesign } from '@/hooks/web/useDesign'

// ------------------------------------------------------------------
// 响应式状态 (模块级, 所有渲染函数共享)
// computed 在模块作用域创建, 可在多个渲染函数中复用
// 类似 Java 的 @Component 级别的成员变量
// ------------------------------------------------------------------

const { getPrefixCls } = useDesign()

const prefixCls = getPrefixCls('layout')

const appStore = useAppStore()

// 页面加载中 (显示全屏 loading 遮罩)
const pageLoading = computed(() => appStore.getPageLoading)

// 是否显示标签页 (TagsView)
const tagsView = computed(() => appStore.getTagsView)

// 菜单折叠 (侧边栏展开/收起)
const collapse = computed(() => appStore.getCollapse)

// 是否显示 Logo
const logo = computed(() => appStore.logo)

// 是否固定头部 (滚动时头部始终可见)
const fixedHeader = computed(() => appStore.getFixedHeader)

// 是否是移动端
const mobile = computed(() => appStore.getMobile)

// cutMenu 模式下菜单是否固定
const fixedMenu = computed(() => appStore.getFixedMenu)

export const useRenderLayout = () => {
  // ----------------------------------------------------------------
  // renderClassic — 经典布局
  //
  // 布局结构:
  //   ┌────────────┬──────────────────────────────────┐
  //   │            │  ToolHeader (顶栏: 面包屑+功能键)  │
  //   │   Menu     ├──────────────────────────────────┤
  //   │  (侧边栏)  │  TagsView (标签页)                │
  //   │            ├──────────────────────────────────┤
  //   │            │  AppView (内容区, 可滚动)         │
  //   └────────────┴──────────────────────────────────┘
  //
  // CSS 定位:
  //   侧边栏: absolute, left:0, 固定宽度
  //   内容区: absolute, left基于菜单宽度动态计算
  //   ToolHeader: 固定在内容区顶部 (fixedHeader=true 时)
  //   TagsView: 在 ToolHeader 下方
  //   AppView: 滚动区域 (ElScrollbar 包裹)
  //
  // 样式过渡:
  //   style="transition: all var(--transition-time-02);"
  //   菜单折叠/展开时, 宽度和位置动画变化 (0.2s 过渡)
  // ================================================================
  const renderClassic = () => {
    return (
      <>
        {/* ---- 左侧菜单区域 ---- */}
        <div
          class={[
            'absolute top-0 left-0 h-full layout-border__right',
            { '!fixed z-3000': mobile.value } // 移动端时固定定位+高z-index
          ]}
        >
          {/* Logo: 可选显示, 根据菜单宽度动态调整宽度 */}
          {logo.value ? (
            <Logo
              class={[
                'bg-[var(--left-menu-bg-color)] relative',
                {
                  '!pl-0': mobile.value && collapse.value,
                  'w-[var(--left-menu-min-width)]': appStore.getCollapse, // 折叠: 窄宽度 (通常 64px)
                  'w-[var(--left-menu-max-width)]': !appStore.getCollapse // 展开: 宽宽度 (通常 220px)
                }
              ]}
              style="transition: all var(--transition-time-02);"
            ></Logo>
          ) : undefined}

          {/* 侧边栏菜单 */}
          {/* 如果显示 Logo, 菜单高度减去 Logo 高度 */}
          <Menu class={[{ '!h-[calc(100%-var(--logo-height))]': logo.value }]}></Menu>
        </div>

        {/* ---- 右侧内容区域 ---- */}
        <div
          class={[
            `${prefixCls}-content`,
            'absolute top-0 h-[100%]',
            {
              // 菜单折叠时: 内容区从 left-menu-min-width 开始
              'w-[calc(100%-var(--left-menu-min-width))] left-[var(--left-menu-min-width)]':
                collapse.value && !mobile.value && !mobile.value,
              // 菜单展开时: 内容区从 left-menu-max-width 开始
              'w-[calc(100%-var(--left-menu-max-width))] left-[var(--left-menu-max-width)]':
                !collapse.value && !mobile.value && !mobile.value,
              // 移动端: 全屏宽度
              'fixed !w-full !left-0': mobile.value
            }
          ]}
          style="transition: all var(--transition-time-02);"
        >
          {/* ElScrollbar — Element Plus 的自定义滚动条 */}
          {/* v-loading — 页面加载时显示 loading 遮罩 */}
          <ElScrollbar
            v-loading={pageLoading.value}
            class={[
              `${prefixCls}-content-scrollbar`,
              {
                // fixedHeader=true: 滚动区域高度 = 总高 - 顶栏 - 标签栏
                // margin-top 给固定头部留出空间
                '!h-[calc(100%-var(--top-tool-height)-var(--tags-view-height))] mt-[calc(var(--top-tool-height)+var(--tags-view-height))]':
                  fixedHeader.value
              }
            ]}
          >
            {/* ---- 固定头部区域 (ToolHeader + TagsView) ---- */}
            <div
              class={[
                {
                  'fixed top-0 left-0 z-10': fixedHeader.value, // 固定定位
                  // 宽度和位置随菜单折叠状态变化
                  'w-[calc(100%-var(--left-menu-min-width))] !left-[var(--left-menu-min-width)]':
                    collapse.value && fixedHeader.value && !mobile.value,
                  'w-[calc(100%-var(--left-menu-max-width))] !left-[var(--left-menu-max-width)]':
                    !collapse.value && fixedHeader.value && !mobile.value,
                  '!w-full !left-0': mobile.value
                }
              ]}
              style="transition: all var(--transition-time-02);"
            >
              {/* 顶栏: 面包屑、折叠按钮、全屏、多语言等 */}
              <ToolHeader
                class={[
                  'bg-[var(--top-header-bg-color)]',
                  {
                    'layout-border__bottom': !tagsView.value
                    // 没有 TagsView 时, 顶栏底部加边框分割
                  }
                ]}
              ></ToolHeader>

              {/* 标签页: 可选显示 */}
              {tagsView.value ? (
                <TagsView class="layout-border__bottom layout-border__top"></TagsView>
              ) : undefined}
            </div>

            {/* ---- 页面内容 (路由出口) ---- */}
            <AppView></AppView>
          </ElScrollbar>
        </div>
      </>
    )
  }

  // ----------------------------------------------------------------
  // renderTopLeft — 顶部+左侧混合布局
  //
  // 布局结构:
  //   ┌──────────────────────────────────────────────────┐
  //   │  Logo  │  ToolHeader (功能键在右侧)              │
  //   ├────────┼─────────────────────────────────────────┤
  //   │  Menu  │  TagsView (可选, 固定头部时在上方)       │
  //   │ (侧边) ├─────────────────────────────────────────┤
  //   │        │  AppView (内容区)                       │
  //   └────────┴─────────────────────────────────────────┘
  //
  // 与 classic 的区别:
  //   classic: 菜单 + Logo 在同列 (垂直排列)
  //   topLeft: Logo 在顶部行, 菜单在第二行左侧
  //
  // 典型场景: 很多后台系统顶部放 Logo+用户信息, 左侧放菜单
  // ================================================================
  const renderTopLeft = () => {
    return (
      <>
        {/* ---- 顶部栏: Logo + ToolHeader 水平排列 ---- */}
        <div class="flex items-center bg-[var(--top-header-bg-color)] relative layout-border__bottom dark:bg-[var(--el-bg-color)]">
          {logo.value ? <Logo class="custom-hover"></Logo> : undefined}

          <ToolHeader class="flex-1"></ToolHeader>
        </div>

        {/* ---- 下方: 左侧菜单 + 右侧内容 ---- */}
        {/* top: logo高度+1px边框, 留出顶部栏空间 */}
        <div class="absolute top-[var(--logo-height)+1px] left-0 w-full h-[calc(100%-1px-var(--logo-height))] flex">
          {/* 左侧菜单 */}
          <Menu class="!h-full relative layout-border__right"></Menu>

          {/* 右侧内容 */}
          <div
            class={[
              `${prefixCls}-content`,
              'h-[100%]',
              {
                // 菜单折叠: 内容区宽度 = 总宽 - 窄菜单宽
                'w-[calc(100%-var(--left-menu-min-width))] left-[var(--left-menu-min-width)]':
                  collapse.value,
                // 菜单展开: 内容区宽度 = 总宽 - 宽菜单宽
                'w-[calc(100%-var(--left-menu-max-width))] left-[var(--left-menu-max-width)]':
                  !collapse.value
              }
            ]}
            style="transition: all var(--transition-time-02);"
          >
            <ElScrollbar
              v-loading={pageLoading.value}
              class={[
                `${prefixCls}-content-scrollbar`,
                {
                  // fixedHeader + tagsView 时:
                  // 滚动区域高度 = 总高 - 标签栏高度
                  '!h-[calc(100%-var(--tags-view-height))] mt-[calc(var(--tags-view-height))]':
                    fixedHeader.value && tagsView.value
                }
              ]}
            >
              {/* TagsView (标签页): 可选, 固定头部时定位在顶部 */}
              {tagsView.value ? (
                <TagsView
                  class={[
                    'layout-border__bottom absolute',
                    {
                      '!fixed top-0 left-0 z-10': fixedHeader.value,
                      // 宽和位置随菜单折叠变化
                      'w-[calc(100%-var(--left-menu-min-width))] !left-[var(--left-menu-min-width)] mt-[calc(var(--logo-height)+1px)]':
                        collapse.value && fixedHeader.value,
                      'w-[calc(100%-var(--left-menu-max-width))] !left-[var(--left-menu-max-width)] mt-[calc(var(--logo-height)+1px)]':
                        !collapse.value && fixedHeader.value
                    }
                  ]}
                  style="transition: width var(--transition-time-02), left var(--transition-time-02);"
                ></TagsView>
              ) : undefined}

              {/* 路由内容出口 */}
              <AppView></AppView>
            </ElScrollbar>
          </div>
        </div>
      </>
    )
  }

  // ----------------------------------------------------------------
  // renderTop — 顶部导航布局
  //
  // 布局结构:
  //   ┌──────────────────────────────────────────────────┐
  //   │  Logo  │  Menu (水平菜单) │ ToolHeader (右侧)    │
  //   ├──────────────────────────────────────────────────┤
  //   │  TagsView (可选, 固定时)                         │
  //   ├──────────────────────────────────────────────────┤
  //   │  AppView (内容区)                                │
  //   └──────────────────────────────────────────────────┘
  //
  // 特点:
  //   - 菜单水平放在顶部 (非侧边)
  //   - 没有侧边栏, 内容区占满全宽
  //   - 适合菜单项较少的系统
  //   - 类似: Ant Design Pro 的顶部导航布局
  // ================================================================
  const renderTop = () => {
    return (
      <>
        {/* ---- 顶部栏: Logo + 水平菜单 + 工具栏 ---- */}
        <div
          class={[
            'flex items-center justify-between bg-[var(--top-header-bg-color)] relative',
            {
              'layout-border__bottom': !tagsView.value
            }
          ]}
        >
          {logo.value ? <Logo class="custom-hover"></Logo> : undefined}

          {/* Menu 组件在 top 布局中会渲染为水平菜单 */}
          {/* flex-1: 占满剩余空间  px-10px: 水平内边距 */}
          <Menu class="flex-1 px-10px h-[var(--top-tool-height)]"></Menu>

          <ToolHeader></ToolHeader>
        </div>

        {/* ---- 内容区域 ---- */}
        <div
          class={[
            `${prefixCls}-content`,
            'w-full',
            {
              // 非固定头部: 内容高度 = 总高 - 顶栏高
              'h-[calc(100%-var(--top-tool-height))]': !fixedHeader.value,
              // 固定头部 + TagsView: 内容高度还需减去标签栏
              'h-[calc(100%-var(--tags-view-height)-var(--top-tool-height))]': fixedHeader.value
            }
          ]}
        >
          <ElScrollbar
            v-loading={pageLoading.value}
            class={[
              `${prefixCls}-content-scrollbar`,
              {
                // 固定头部时: 上边距给 TagsView 留空间, 下边距给 Footer
                'mt-[var(--tags-view-height)] !pb-[calc(var(--tags-view-height)+var(--app-footer-height))]':
                  fixedHeader.value,
                // 非固定: 只保留下边距给 Footer
                'pb-[var(--app-footer-height)]': !fixedHeader.value
              }
            ]}
          >
            {/* TagsView: 固定时定位在顶部栏下方 */}
            {tagsView.value ? (
              <TagsView
                class={[
                  'layout-border__bottom layout-border__top relative',
                  {
                    '!fixed w-full top-[calc(var(--top-tool-height)+1px)] left-0': fixedHeader.value
                  }
                ]}
                style="transition: width var(--transition-time-02), left var(--transition-time-02);"
              ></TagsView>
            ) : undefined}

            <AppView></AppView>
          </ElScrollbar>
        </div>
      </>
    )
  }

  // ----------------------------------------------------------------
  // renderCutMenu — 截断菜单布局
  //
  // 布局结构:
  //   ┌──────────────────────────────────────────────────┐
  //   │  Logo  │  ToolHeader                            │
  //   ├────┬───┴────────────────────────────────────────┤
  //   │Tab │  左侧菜单 (fixedMenu=true 时才显示)        │
  //   │Menu├────────────────────────────────────────────┤
  //   │(窄)│  内容区 (TagsView + AppView)               │
  //   └────┴────────────────────────────────────────────┘
  //
  // 特点:
  //   - 最左侧是 TabMenu (竖排标签, 显示一级菜单图标)
  //   - 点击 TabMenu 展开左侧第二级菜单
  //   - fixedMenu=true: 左侧菜单固定展开
  //   - 空间利用率高, 适合大型后台系统
  //
  // 位置计算较复杂, 涉及三种宽度:
  //   tab-menu-min-width: TabMenu 窄宽度 (展开)
  //   tab-menu-max-width: TabMenu 宽宽度 (折叠)
  //   left-menu-max-width: 左侧子菜单宽度 (固定时)
  // ================================================================
  const renderCutMenu = () => {
    return (
      <>
        {/* ---- 顶部: Logo + ToolHeader ---- */}
        <div class="flex items-center bg-[var(--top-header-bg-color)] relative layout-border__bottom">
          {logo.value ? <Logo class="custom-hover !pr-15px"></Logo> : undefined}

          <ToolHeader class="flex-1"></ToolHeader>
        </div>

        {/* ---- 下方: TabMenu + 内容 ---- */}
        <div class="absolute top-[var(--logo-height)] left-0 w-[calc(100%-2px)] h-[calc(100%-var(--logo-height))] flex">
          {/* TabMenu: 竖排标签菜单, 始终显示在左侧 */}
          <TabMenu></TabMenu>

          {/* 内容区 (包含 TagsView + AppView) */}
          {/* 宽度和位置根据菜单状态动态计算 */}
          <div
            class={[
              `${prefixCls}-content`,
              'h-[100%]',
              {
                // 只有 TabMenu (没有固定左侧菜单)
                'w-[calc(100%-var(--tab-menu-min-width))] left-[var(--tab-menu-min-width)]':
                  collapse.value && !fixedMenu.value,
                'w-[calc(100%-var(--tab-menu-max-width))] left-[var(--tab-menu-max-width)]':
                  !collapse.value && !fixedMenu.value,
                // TabMenu + 固定左侧菜单 (宽度叠加)
                'w-[calc(100%-var(--tab-menu-min-width)-var(--left-menu-max-width))] ml-[var(--left-menu-max-width)]':
                  collapse.value && fixedMenu.value,
                'w-[calc(100%-var(--tab-menu-max-width)-var(--left-menu-max-width))] ml-[var(--left-menu-max-width)]':
                  !collapse.value && fixedMenu.value
              }
            ]}
            style="transition: all var(--transition-time-02);"
          >
            <ElScrollbar
              v-loading={pageLoading.value}
              class={[
                `${prefixCls}-content-scrollbar`,
                {
                  '!h-[calc(100%-var(--tags-view-height))] mt-[calc(var(--tags-view-height))]':
                    fixedHeader.value && tagsView.value
                }
              ]}
            >
              {/* TagsView: 位置计算最复杂的情况 */}
              {/* 需要考虑: fixedHeader + collapse + fixedMenu 的组合 */}
              {tagsView.value ? (
                <TagsView
                  class={[
                    'relative layout-border__bottom layout-border__top',
                    {
                      // 固定头部, 只有 TabMenu
                      '!fixed top-0 left-0 z-10': fixedHeader.value,
                      'w-[calc(100%-var(--tab-menu-min-width))] !left-[var(--tab-menu-min-width)] mt-[var(--logo-height)]':
                        collapse.value && fixedHeader.value,
                      'w-[calc(100%-var(--tab-menu-max-width))] !left-[var(--tab-menu-max-width)] mt-[var(--logo-height)]':
                        !collapse.value && fixedHeader.value,
                      // 固定头部 + 固定左侧菜单
                      '!fixed top-0 !left-[var(--tab-menu-min-width)+var(--left-menu-max-width)] z-10':
                        fixedHeader.value && fixedMenu.value,
                      'w-[calc(100%-var(--tab-menu-min-width)-var(--left-menu-max-width))] !left-[var(--tab-menu-min-width)+var(--left-menu-max-width)] mt-[var(--logo-height)]':
                        collapse.value && fixedHeader.value && fixedMenu.value,
                      'w-[calc(100%-var(--tab-menu-max-width)-var(--left-menu-max-width))] !left-[var(--tab-menu-max-width)+var(--left-menu-max-width)] mt-[var(--logo-height)]':
                        !collapse.value && fixedHeader.value && fixedMenu.value
                    }
                  ]}
                  style="transition: width var(--transition-time-02), left var(--transition-time-02);"
                ></TagsView>
              ) : undefined}

              <AppView></AppView>
            </ElScrollbar>
          </div>
        </div>
      </>
    )
  }

  return {
    renderClassic,
    renderTopLeft,
    renderTop,
    renderCutMenu
  }
}
