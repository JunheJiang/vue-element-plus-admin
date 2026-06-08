<script setup lang="ts">
// ============================================================
// Icon 组件 — 图标渲染器
// 支持两种图标模式：
// 1. 本地 SVG 图标：以 'svg-icon:' 开头，使用 <use> 引用 sprite
// 2. 在线 Iconify 图标：使用 @iconify/vue 组件或 CSS class 方式
//
// 用法示例：
// <Icon icon="svg-icon:user" />          -> 本地 SVG
// <Icon icon="vi-ep:edit" />             -> 在线 Iconify
// <Icon icon="vi-ep:edit" :size="20" />  -> 自定义大小
// ============================================================
import { computed, unref } from 'vue'
import { ElIcon } from 'element-plus'
import { propTypes } from '@/utils/propTypes'
import { useDesign } from '@/hooks/web/useDesign'
import { Icon } from '@iconify/vue'
import { ICON_PREFIX } from '@/constants'

const { getPrefixCls } = useDesign()

const prefixCls = getPrefixCls('icon')

const props = defineProps({
  icon: propTypes.string, // 图标名称
  color: propTypes.string, // 图标颜色
  size: propTypes.number.def(16), // 图标尺寸（px）
  hoverColor: propTypes.string // 悬停时的颜色
})

// 判断是否为本地 SVG 图标
const isLocal = computed(() => props.icon.startsWith('svg-icon:'))

// 计算 SVG 符号 ID
// 本地: 'svg-icon:user' -> '#icon-user'
// 在线: 'vi-ep:edit'    -> 'vi-ep:edit'（直接使用）
const symbolId = computed(() => {
  return unref(isLocal) ? `#icon-${props.icon.split('svg-icon:')[1]}` : props.icon
})

// 是否使用在线图标（通过环境变量控制）
const isUseOnline = computed(() => {
  return import.meta.env.VITE_USE_ONLINE_ICON === 'true'
})

// 在线图标的样式（字体大小 = 尺寸，颜色 = color）
const getIconifyStyle = computed(() => {
  const { color, size } = props
  return {
    fontSize: `${size}px`,
    color
  }
})

// 提取真实的图标名称（去除 ICON_PREFIX 前缀）
const getIconName = computed(() => {
  return props.icon.startsWith(ICON_PREFIX) ? props.icon.replace(ICON_PREFIX, '') : props.icon
})
</script>

<template>
  <!-- ElIcon 作为外层容器，提供尺寸和颜色设置 -->
  <ElIcon :class="prefixCls" :size="size" :color="color">
    <!-- 本地 SVG 图标：通过 <use> 引用 sprite 中的符号 -->
    <svg v-if="isLocal" aria-hidden="true">
      <use :xlink:href="symbolId" />
    </svg>

    <!-- 在线图标模式 -->
    <template v-else>
      <!-- VITE_USE_ONLINE_ICON=true 时使用 @iconify/vue 组件 -->
      <Icon v-if="isUseOnline" :icon="getIconName" :style="getIconifyStyle" />
      <!-- 否则使用 CSS class 方式渲染（按需加载） -->
      <div v-else :class="`${icon} iconify`" :style="getIconifyStyle"></div>
    </template>
  </ElIcon>
</template>

<style lang="less" scoped>
@prefix-cls: ~'@{adminNamespace}-icon';

.@{prefix-cls},
.iconify {
  :deep(svg) {
    &:hover {
      // stylelint-disable-next-line
      color: v-bind(hoverColor) !important; // CSS 变量绑定：悬停颜色由 hoverColor prop 控制
    }
  }
}

.iconify {
  &:hover {
    // stylelint-disable-next-line
    color: v-bind(hoverColor) !important;
  }
}
</style>
