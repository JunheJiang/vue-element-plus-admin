<!--
  Menu2.vue - 多级菜单演示页面（第一级）
  对应路由层级：Menu2（顶级菜单项）
  用于演示 vue-element-plus-admin 的多级菜单嵌套功能。
  这是一个顶级的菜单页面，展示一个简单的输入框。
-->

<script setup lang="ts">
import { ElInput } from 'element-plus'
import { ContentWrap } from '@/components/ContentWrap'
import { useI18n } from '@/hooks/web/useI18n'
import { ref } from 'vue'

// defineOptions：设置组件名称 'Menu2'，用于 keep-alive 缓存
defineOptions({
  name: 'Menu2'
})

// useI18n：国际化
const { t } = useI18n()

// text：响应式字符串，通过 v-model 与输入框双向绑定
const text = ref('')
</script>

<template>
  <ContentWrap :title="t('levelDemo.menu')">
    <div class="flex items-center"> Menu2: <ElInput v-model="text" class="pl-20px" /> </div>
  </ContentWrap>
</template>
