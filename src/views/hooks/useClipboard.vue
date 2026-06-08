<!--
  useClipboard Hook 演示页面
  功能：演示 @vueuse/core 的 useClipboard hook 的用法
  展示：复制文本到剪贴板、检测复制是否成功、浏览器是否支持 Clipboard API
-->
<script setup lang="ts">
// ContentWrap 内容包裹组件
import { ContentWrap } from '@/components/ContentWrap'
// useClipboard：剪贴板操作 hook，返回 copy 函数、copied 状态（是否已复制）、text（已复制文本）、isSupported（是否支持）
import { useClipboard } from '@/hooks/web/useClipboard'
import { ElInput } from 'element-plus'
import { ref } from 'vue'

const { copy, copied, text, isSupported } = useClipboard()

const source = ref('') // 要复制的内容
</script>

<template>
  <ContentWrap title="useClipboard">
    <!-- 输入要复制的内容 -->
    <ElInput v-model="source" placeholder="请输入要复制的内容" />

    <div v-if="isSupported">
      <BaseButton @click="copy(source)" type="primary" class="mt-20px">
        <!-- copied 为 true 时显示"已复制" -->
        <span v-if="!copied">复制</span>
        <span v-else>已复制</span>
      </BaseButton>
      <p>
        当前已复制: <code>{{ text || 'none' }}</code>
      </p>
    </div>
    <!-- 浏览器不支持时的提示 -->
    <p v-else> 你的浏览器不支持 Clipboard API </p>
  </ContentWrap>
</template>
