<!--
  Menu111.vue - 多级菜单演示页面（第三级）
  对应路由层级：Menu1 > Menu11 > Menu111
  用于演示 vue-element-plus-admin 的无限级菜单嵌套功能。
  这是最内层的叶子节点页面，展示一个简单的输入框。
-->

<script setup lang="ts">
import { ElInput } from 'element-plus'
import { ContentWrap } from '@/components/ContentWrap'
import { useI18n } from '@/hooks/web/useI18n'
import { ref } from 'vue'

// defineOptions：设置组件名称 'Menu111'，方便 keep-alive 缓存和路由识别
defineOptions({
  name: 'Menu111'
})

// useI18n：国际化
const { t } = useI18n()

// text：一个简单的响应式字符串，通过 v-model 与输入框绑定
const text = ref('')
</script>

<template>
  <!--
    ContentWrap 内容容器，:title 从国际化的 levelDemo.menu 中读取
    页面内容仅为一行文本和一个输入框，作为多级菜单的功能占位演示
  -->
  <ContentWrap :title="t('levelDemo.menu')">
    <div class="flex items-center"> Menu111: <ElInput v-model="text" class="pl-20px" /> </div>
  </ContentWrap>
</template>
