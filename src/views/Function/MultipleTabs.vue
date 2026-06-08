<!--
  MultipleTabs.vue - 多标签页功能演示页面
  该组件演示了 vue-element-plus-admin 的多标签页（TabsView）功能：
  点击不同按钮会打开新的标签页，每个标签页独立显示不同的路由内容。
-->

<script setup lang="ts">
import { ContentWrap } from '@/components/ContentWrap'
import { useRouter } from 'vue-router'

// useRouter：路由导航工具
const { push } = useRouter()

// openTab：通过路由跳转打开新的标签页
// 路由路径为 /function/multiple-tabs-demo/{item}，每个数字代表不同的标签页
const openTab = (item: number) => {
  push(`/function/multiple-tabs-demo/${item}`)
}
</script>

<template>
  <ContentWrap>
    <!--
      v-for="item in 5"：生成 5 个按钮，分别对应 /function/multiple-tabs-demo/1 到 5 五个路由
      每次点击 push 到新的路由，顶部标签栏会新增对应的标签页
    -->
    <BaseButton v-for="item in 5" :key="item" type="primary" @click="openTab(item)">
      打开详情页{{ item }}
    </BaseButton>
  </ContentWrap>
</template>
