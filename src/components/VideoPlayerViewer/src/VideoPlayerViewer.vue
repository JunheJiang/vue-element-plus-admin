<!--
  视频播放器查看器组件 VideoPlayerViewer.vue
  功能：全屏遮罩层中播放视频，支持点击遮罩或关闭按钮退出
  基于 VideoPlayer 组件 + Element Plus 的 ElOverlay 遮罩层
-->
<script setup lang="ts">
// VideoPlayer 视频播放组件
import { VideoPlayer } from '@/components/VideoPlayer'
// ElOverlay：Element Plus 的遮罩层组件
import { ElOverlay } from 'element-plus'
import { ref, nextTick } from 'vue'
// 图标组件
import { Icon } from '@/components/Icon'

const props = defineProps({
  show: { type: Boolean, default: false }, // 是否显示查看器
  url: { type: String, default: '', required: true }, // 视频地址（必填）
  poster: { type: String, default: '' }, // 封面图
  id: { type: String, default: '' } // 挂载容器的 DOM id，关闭时移除
})

const visible = ref(props.show)

// close：关闭查看器，移除 DOM 容器
const close = async () => {
  visible.value = false
  await nextTick()
  const wrap = document.getElementById(props.id)
  if (!wrap) return
  document.body.removeChild(wrap) // 从 body 移除播放器挂载的容器
}
</script>
<template>
  <!-- ElOverlay 全屏遮罩层，点击遮罩关闭 -->
  <ElOverlay v-show="visible" @click="close">
    <!-- 居中内容区域 -->
    <div class="w-full h-full flex justify-center items-center relative" @click="close">
      <!-- 右上角关闭按钮（圆形，白色背景） -->
      <div
        class="w-44px h-44px color-[#fff] bg-[var(--el-text-color-regular)] rounded-full border-[#fff] flex justify-center items-center cursor-pointer absolute top-40px right-40px"
        @click="close"
      >
        <Icon icon="vi-ep:close" :size="24" />
      </div>
      <!-- 视频播放器 -->
      <VideoPlayer :url="url" :poster="poster" />
    </div>
  </ElOverlay>
</template>
