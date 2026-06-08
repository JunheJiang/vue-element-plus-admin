<!--
  Menu12.vue - 多级菜单演示页面（第二级）
  对应路由层级：Menu1 > Menu12
  用于演示 vue-element-plus-admin 的多级菜单嵌套功能。
  展示一个简单的输入框，作为多级菜单的叶子节点页面。
-->

<script setup lang="ts">
import { ElInput } from 'element-plus'
import { ContentWrap } from '@/components/ContentWrap'
import { useI18n } from '@/hooks/web/useI18n'
import { ref } from 'vue'

// defineOptions：设置组件名称 'Menu12'，用于 keep-alive 缓存
defineOptions({
  name: 'Menu12'
})

// useI18n：国际化
const { t } = useI18n()

// text：响应式字符串，通过 v-model 与输入框双向绑定
const text = ref('')
</script>

<template>
  <!--
    ContentWrap 容器
    :title 标题从 internationalization 配置中读取
  -->
  <ContentWrap :title="t('levelDemo.menu')">
    <div class="flex items-center"> Menu12: <ElInput v-model="text" class="pl-20px" /> </div>
  </ContentWrap>
</template>
