<!--
  useWatermark Hook 演示页面
  功能：演示 useWatermark hook 的用法
  展示：创建水印、清除水印、重置为自定义文本水印
-->
<script setup lang="ts">
import { ContentWrap } from '@/components/ContentWrap'
import { useI18n } from '@/hooks/web/useI18n'
// useWatermark：水印操作 hook，提供 setWatermark（设置水印）和 clear（清除水印）方法
import { useWatermark } from '@/hooks/web/useWatermark'
import { computed, onBeforeUnmount } from 'vue'
import { useAppStore } from '@/store/modules/app'

const appStore = useAppStore()
const title = computed(() => appStore.getTitle) // 获取应用标题作为默认水印内容

const { setWatermark, clear } = useWatermark()
const { t } = useI18n()

// 组件销毁时清除水印
onBeforeUnmount(() => {
  clear()
})
</script>

<template>
  <ContentWrap title="useWatermark">
    <!-- 三个演示按钮 -->
    <BaseButton type="primary" @click="setWatermark(title)">
      {{ t('watermarkDemo.createdWatermark') }}
    </BaseButton>
    <BaseButton type="danger" @click="clear">
      {{ t('watermarkDemo.clearWatermark') }}
    </BaseButton>
    <BaseButton type="warning" @click="setWatermark(`New${title}`)">
      {{ t('watermarkDemo.resetWatermark') }}
    </BaseButton>
  </ContentWrap>
</template>
