<!-- ============================================================
AppView.vue — 页面内容渲染组件 (路由出口)
============================================================
核心职责:
  作为 Vue Router 的 <router-view> 容器,
  渲染当前路由匹配的页面组件

关键功能:
  1. <keep-alive> 缓存 — 切换页面时不销毁组件实例
     就像后端的 Session 缓存, 保留用户操作状态
  2. <component :is="Component"> — 动态组件
     根据路由匹配到的组件动态渲染
  3. Footer — 可选页脚

执行流程:
  URL 变化 → Vue Router 匹配到组件
  → AppView 中的 <router-view> 收到新的 Component
  → <keep-alive> 判断是否缓存
  → 渲染或激活对应的组件实例
============================================================ -->

<script setup lang="ts">
// ------------------------------------------------------------------
// 导入
// ------------------------------------------------------------------

// useTagsViewStore — 标签页状态管理
// getCachedViews: 需要缓存的组件 name 列表
import { useTagsViewStore } from '@/store/modules/tagsView'

// useAppStore — 应用配置 (页脚显示开关)
import { useAppStore } from '@/store/modules/app'

// Footer — 页脚组件
import { Footer } from '@/components/Footer'

// computed — Vue 计算属性 (类似 Java 的 @Transactional 懒加载代理)
import { computed } from 'vue'

const appStore = useAppStore()

// ----------------------------------------------------------------
// 响应式状态
// ----------------------------------------------------------------

// 是否显示页脚
// 由 app store 中的 getFooter 控制
// 类比: 配置中心开关, 动态控制页脚显示
const footer = computed(() => appStore.getFooter)

const tagsViewStore = useTagsViewStore()

// 需要缓存的组件 name 列表
// getCachedViews 返回 string[] (需要缓存的组件名)
// 注: 组件缓存基于组件定义时的 name 属性
// 如: defineComponent({ name: 'Analysis' })
// 在路由 meta 中 noCache=true 的组件不会被加入此列表
const getCaches = computed((): string[] => {
  return tagsViewStore.getCachedViews
})
</script>

<template>
  <!--
    section — 页面内容容器

    :class 绑定 (动态 class):
      box-border: box-sizing: border-box (内边距和边框算在宽度内)
      p-[var(--app-content-padding)]: 内边距由 CSS 变量控制

    CSS 变量 (var(...)):
      --app-content-padding: 内容区内边距
      --app-content-bg-color: 背景色 (暗黑模式使用 --el-bg-color)
      --top-tool-height: 顶部工具栏高度
      --tags-view-height: 标签栏高度
      --app-footer-height: 页脚高度

    条件 class:
      footer=true: min-height 减去头部/标签/页脚的高度
  -->
  <section
    :class="[
      'box-border p-[var(--app-content-padding)] w-full bg-[var(--app-content-bg-color)] dark:bg-[var(--el-bg-color)]',
      {
        '!min-h-[calc(100vh-var(--top-tool-height)-var(--tags-view-height)-var(--app-footer-height))] pb-0':
          footer
      }
    ]"
  >
    <!--
      router-view: Vue Router 的路由出口
      当前路由匹配到的组件会渲染在这里

      v-slot (插槽): 获取路由内部信息
        { Component, route }:
          Component — 当前路由对应的组件 (动态组件)
          route     — 当前路由对象 (含 path, meta, params 等)

      类比:
        Component = Spring 的 ModelAndView.getView()
        route     = HttpServletRequest (请求信息)

      <keep-alive :include="getCaches">
        组件缓存: 切换路由时不销毁已访问过的组件实例
        include — 白名单, 只缓存列表中的组件
        数组中的值是组件的 name 属性
        等同于 <keep-alive exclude="NoCacheComponent">

      <component :is="Component" :key="route.fullPath">
        动态组件: :is 指定要渲染的组件
        :key="route.fullPath" — 强制重新创建
          当同一组件但参数不同时 (如 /detail/1 vs /detail/2)
          key 变化会强制 Vue 销毁旧实例并创建新实例
    -->
    <router-view>
      <template #default="{ Component, route }">
        <keep-alive :include="getCaches">
          <component :is="Component" :key="route.fullPath" />
        </keep-alive>
      </template>
    </router-view>
  </section>
  <!-- 页脚: 根据配置显示 -->
  <Footer v-if="footer" />
</template>
