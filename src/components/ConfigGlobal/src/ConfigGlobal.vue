<script setup lang="ts">
// ============================================================
// ConfigGlobal 组件 — 应用全局配置
// 作为应用根组件，提供以下全局能力：
// 1. 注入 Element Plus 的 ElConfigProvider（尺寸、命名空间、国际化）
// 2. 初始化主题样式变量（CSS 变量）
// 3. 响应式窗口检测：小屏幕自动切换为移动端布局
// 4. 全局 provide 注入（供子组件使用）
// ============================================================
import { provide, computed, watch, onMounted } from 'vue'
import { propTypes } from '@/utils/propTypes'
import { ComponentSize, ElConfigProvider } from 'element-plus'
import { useLocaleStore } from '@/store/modules/locale'
import { useWindowSize } from '@vueuse/core'
import { useAppStore } from '@/store/modules/app'
import { setCssVar } from '@/utils'
import { useDesign } from '@/hooks/web/useDesign'

const { variables } = useDesign()

const appStore = useAppStore()

const props = defineProps({
  size: propTypes.oneOf<ComponentSize>(['default', 'small', 'large']).def('default')
})

// 向所有后代组件注入全局配置
provide('configGlobal', props)

// 挂载时初始化所有主题色 CSS 变量
onMounted(() => {
  appStore.setCssVarTheme()
})

// 使用 @vueuse/core 的 useWindowSize 监听窗口大小
const { width } = useWindowSize()

/**
 * 监听窗口宽度变化，自动切换移动端/桌面端布局
 * < 768px:
 *   - 标记为移动端
 *   - 左侧菜单最小宽度设为 0（自动隐藏）
 *   - 折叠左侧菜单
 *   - 布局强制切换为 classic
 * >= 768px:
 *   - 取消移动端标记
 *   - 恢复左侧菜单最小宽度
 */
watch(
  () => width.value,
  (width: number) => {
    if (width < 768) {
      !appStore.getMobile ? appStore.setMobile(true) : undefined
      setCssVar('--left-menu-min-width', '0')
      appStore.setCollapse(true)
      appStore.getLayout !== 'classic' ? appStore.setLayout('classic') : undefined
    } else {
      appStore.getMobile ? appStore.setMobile(false) : undefined
      setCssVar('--left-menu-min-width', '64px')
    }
  },
  {
    immediate: true // 组件创建时立即执行一次
  }
)

// 多语言相关
const localeStore = useLocaleStore()

// 当前语言环境（Element Plus 的 locale 对象）
const currentLocale = computed(() => localeStore.currentLocale)
</script>

<template>
  <!--
    ElConfigProvider 是 Element Plus 的全局配置组件：
    - namespace: 自定义命名空间
    - locale: 国际化语言包
    - message.max: 同时最多显示 1 条消息
    - size: 全局组件尺寸
  -->
  <ElConfigProvider
    :namespace="variables.elNamespace"
    :locale="currentLocale.elLocale"
    :message="{ max: 1 }"
    :size="size"
  >
    <slot></slot>
  </ElConfigProvider>
</template>
