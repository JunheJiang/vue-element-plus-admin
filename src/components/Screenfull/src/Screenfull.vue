<!--
  全屏切换组件 Screenfull.vue
  功能：点击图标切换页面全屏/退出全屏模式
  使用 @vueuse/core 的 useFullscreen hook 实现全屏 API 调用
-->
<script setup lang="ts">
// 图标组件
import { Icon } from '@/components/Icon'
// useFullscreen：@vueuse/core 提供的全屏操作 hook，返回 toggle 切换函数 和 isFullscreen 当前状态
import { useFullscreen } from '@vueuse/core'
// propTypes：类型安全的 props 定义
import { propTypes } from '@/utils/propTypes'
// 设计工具 hook：获取 CSS 类名前缀
import { useDesign } from '@/hooks/web/useDesign'

const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('screenfull')

defineProps({
  color: propTypes.string.def('') // 图标颜色
})

// toggle：切换全屏；isFullscreen：当前是否处于全屏状态
const { toggle, isFullscreen } = useFullscreen()

const toggleFullscreen = () => {
  toggle()
}
</script>

<template>
  <div :class="prefixCls" @click="toggleFullscreen">
    <!-- 根据全屏状态切换图标：全屏时显示"退出全屏"图标，否则显示"进入全屏"图标 -->
    <Icon
      :size="18"
      :icon="isFullscreen ? 'vi-zmdi:fullscreen-exit' : 'vi-zmdi:fullscreen'"
      :color="color"
    />
  </div>
</template>
