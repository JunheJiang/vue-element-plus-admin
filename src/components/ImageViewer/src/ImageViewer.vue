<!--
  图片查看器组件 ImageViewer.vue
  功能：基于 Element Plus 的 ElImageViewer 封装，用于预览图片列表
  支持：切换图片、缩放、旋转、无限循环、点击遮罩关闭等
-->
<script setup lang="ts">
// Element Plus 图片查看器组件（支持图片列表预览）
import { ElImageViewer } from 'element-plus'
// computed 计算属性、ref 响应式引用、PropType 类型推导
import { computed, ref, PropType } from 'vue'
// propTypes：类型安全的 props 定义工具
import { propTypes } from '@/utils/propTypes'

const props = defineProps({
  urlList: {
    type: Array as PropType<string[]>, // 图片 URL 列表
    default: (): string[] => []
  },
  zIndex: propTypes.number.def(200), // z-index 层级
  initialIndex: propTypes.number.def(0), // 初始显示第几张图片（从 0 开始）
  infinite: propTypes.bool.def(true), // 是否无限循环
  hideOnClickModal: propTypes.bool.def(false), // 点击遮罩是否关闭
  teleported: propTypes.bool.def(false), // 是否使用 teleport 挂载
  show: propTypes.bool.def(false) // 是否显示查看器
})

// getBindValue：从 props 中排除 show 属性（ElImageViewer 不接收 show），剩余属性透传给 ElImageViewer
const getBindValue = computed(() => {
  const propsData: Recordable = { ...props }
  delete propsData.show
  return propsData
})

const show = ref(props.show)

// close：关闭查看器
const close = () => {
  show.value = false
}
</script>

<template>
  <!-- v-if="show" 控制显示/隐藏，v-bind 透传属性，@close 监听关闭事件 -->
  <ElImageViewer v-if="show" v-bind="getBindValue" @close="close" />
</template>
