<!--
  页脚组件 Footer.vue
  功能：显示底部版权信息，包含应用标题和版权年份
  从 appStore 获取应用标题，支持暗黑模式背景切换
-->
<script setup lang="ts">
// 应用配置 store，获取应用标题等全局配置
import { useAppStore } from '@/store/modules/app'
// computed 计算属性
import { computed } from 'vue'
// 设计工具 hook：获取 CSS 类名前缀
import { useDesign } from '@/hooks/web/useDesign'

const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('footer')

const appStore = useAppStore()

// title：计算属性，从 appStore 读取应用标题（如 "Element Plus Admin"）
const title = computed(() => appStore.getTitle)
</script>

<template>
  <!--
    页脚容器：居中显示、使用 CSS 变量控制高度和行高、支持暗黑模式（dark: 前缀）
    - text-[var(--el-text-color-placeholder)]：占位符色文字
    - bg-[var(--app-content-bg-color)]：内容背景色
    - h-[var(--app-footer-height)]：页脚高度 CSS 变量
  -->
  <div
    :class="prefixCls"
    class="text-center text-[var(--el-text-color-placeholder)] bg-[var(--app-content-bg-color)] h-[var(--app-footer-height)] leading-[var(--app-footer-height)] dark:bg-[var(--el-bg-color)] overflow-hidden"
  >
    Copyright ©2021-present {{ title }}
  </div>
</template>
