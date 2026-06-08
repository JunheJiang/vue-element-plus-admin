<!--
  useNetwork Hook 演示页面
  功能：演示 @vueuse/core 的 useNetwork hook 的用法
  实时显示当前网络连接状态（在线/离线）
-->
<script setup lang="ts">
// ContentWrap 内容包裹组件
import { ContentWrap } from '@/components/ContentWrap'
// useNetwork：网络状态 hook，返回 online（布尔值，true 表示在线）
import { useNetwork } from '@/hooks/web/useNetwork'

const { online } = useNetwork()
</script>

<template>
  <ContentWrap title="useNetwork">
    <!-- 根据 online 状态显示不同的文字 -->
    当前网络状态: <code>{{ online ? '已连接' : '已断开' }}</code>
  </ContentWrap>
</template>
