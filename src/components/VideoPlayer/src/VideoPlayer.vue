<!--
  视频播放器组件 VideoPlayer.vue
  功能：基于 xgplayer 库的视频播放器封装
  支持配置视频 URL、封面图，自动初始化和销毁播放器实例
-->
<script setup lang="ts">
// xgplayer：功能丰富的 HTML5 视频播放器库
import Player from 'xgplayer'
// Vue 响应式 API：ref 引用、unref 解包、onMounted 挂载、watch 监听、onBeforeUnmount 销毁前、nextTick
import { ref, unref, onMounted, watch, onBeforeUnmount, nextTick } from 'vue'
// 导入 xgplayer 的默认样式
import 'xgplayer/dist/index.min.css'

const props = defineProps({
  url: { type: String, default: '', required: true }, // 视频地址（必填）
  poster: { type: String, default: '' } // 视频封面图
})

const playerRef = ref<Player>() // xgplayer 实例引用
const videoEl = ref<HTMLDivElement>() // 播放器挂载的 DOM 容器

// intiPlayer：初始化 xgplayer 实例
const intiPlayer = () => {
  if (!unref(videoEl)) return
  playerRef.value = new Player({
    autoplay: false, // 不自动播放
    ...props, // 传入 url、poster 等配置
    el: unref(videoEl) // 挂载到指定容器
  })
}

onMounted(() => {
  intiPlayer()
})

// 监听 props 变化，更新播放器配置
watch(
  () => props,
  async (newProps) => {
    await nextTick()
    if (newProps) {
      unref(playerRef)?.setConfig(newProps)
    }
  },
  { deep: true }
)

// 组件销毁前销毁播放器，释放资源
onBeforeUnmount(() => {
  unref(playerRef)?.destroy()
})

// 暴露播放器实例给父组件
defineExpose({ playerExpose: () => unref(playerRef) })
</script>

<template>
  <!-- xgplayer 会将播放器 UI 渲染到该 div 容器中 -->
  <div ref="videoEl"></div>
</template>
