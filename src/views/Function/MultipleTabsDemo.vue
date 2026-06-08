<!--
  MultipleTabsDemo.vue - 多标签页功能演示的"详情页"子页面
  当从 MultipleTabs.vue 点击按钮跳转后，会打开此页面。
  每个标签页都带有不同的路由参数 id，并动态修改标签标题。
-->

<script setup lang="ts">
import { ContentWrap } from '@/components/ContentWrap'
import { ElInput } from 'element-plus'
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { useTagsView } from '@/hooks/web/useTagsView'

// useTagsView：标签页操作 Hook
// setTitle() 可以动态修改当前标签页的标题（显示在浏览器标签栏和顶部标签导航中）
const { setTitle } = useTagsView()

// useRoute：获取当前路由信息
// params 包含路由路径中的动态参数，即 :id 部分
const { params } = useRoute()

// val：将路由参数 id 转为响应式字符串，用于在模板中展示和编辑
const val = ref(params.id as string)

// 动态设置标签页标题为"详情页-{id}"，覆盖路由配置中的默认标题
setTitle(`详情页-${val.value}`)
</script>

<template>
  <ContentWrap>
    <!-- 展示路由参数，ElInput 允许用户编辑查看 v-model 双向绑定效果 -->
    获取参数： <ElInput v-model="val" />
  </ContentWrap>
</template>
