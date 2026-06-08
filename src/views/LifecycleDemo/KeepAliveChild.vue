<template>
  <div style="padding: 12px; margin-top: 8px; border: 1px solid #e6a23c; border-radius: 8px">
    <p style="font-size: 13px; font-weight: bold">我是 keep-alive 子组件</p>
    <p>activated 次数：{{ activeCount }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref, onActivated, onDeactivated, onMounted, onUnmounted } from 'vue'

const activeCount = ref(0)

onMounted(() => {
  console.log('[KeepAliveChild] mounted — 只执行一次（缓存时不销毁）')
})

onUnmounted(() => {
  console.log('[KeepAliveChild] unmounted — 缓存时不触发')
})

// keep-alive 专用：每次激活/失活都触发
onActivated(() => {
  activeCount.value++
  console.log('[KeepAliveChild] activated 第' + activeCount.value + '次')
})

onDeactivated(() => {
  console.log('[KeepAliveChild] deactivated')
})
</script>
