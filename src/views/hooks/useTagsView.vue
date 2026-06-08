<!--
  useTagsView Hook 演示页面
  功能：演示 useTagsView hook 的各种操作方法
  展示如何关闭标签页（全部/左侧/右侧/其他/当前）、刷新当前页、修改标题
-->
<script setup lang="ts">
import { ContentWrap } from '@/components/ContentWrap'
// useTagsView：标签页管理 hook，提供关闭、刷新、改标题等方法
import { useTagsView } from '@/hooks/web/useTagsView'
import { useRouter } from 'vue-router'

const { push } = useRouter()

const { closeAll, closeLeft, closeRight, closeOther, closeCurrent, refreshPage, setTitle } =
  useTagsView()

// closeAllTabs：关闭所有标签页，然后跳转到分析页
const closeAllTabs = () => {
  closeAll(() => {
    push('/dashboard/analysis')
  })
}

// closeLeftTabs：关闭当前标签左侧的标签页
const closeLeftTabs = () => {
  closeLeft()
}

// closeRightTabs：关闭当前标签右侧的标签页
const closeRightTabs = () => {
  closeRight()
}

// closeOtherTabs：关闭除当前标签外的所有标签页
const closeOtherTabs = () => {
  closeOther()
}

// refresh：刷新当前标签页
const refresh = () => {
  refreshPage()
}

// closeCurrentTab：关闭当前标签页，然后跳转到分析页
const closeCurrentTab = () => {
  closeCurrent(undefined, () => {
    push('/dashboard/analysis')
  })
}

// setTabTitle：修改当前标签页的标题为当前时间戳
const setTabTitle = () => {
  setTitle(new Date().getTime().toString())
}

// setAnalysisTitle：修改指定路径（分析页）的标题
const setAnalysisTitle = () => {
  setTitle(`分析页-${new Date().getTime().toString()}`, '/dashboard/analysis')
}
</script>

<template>
  <ContentWrap title="useTagsView">
    <!-- 各种标签页操作按钮 -->
    <BaseButton type="primary" @click="closeAllTabs"> 关闭所有标签页 </BaseButton>
    <BaseButton type="primary" @click="closeLeftTabs"> 关闭左侧标签页 </BaseButton>
    <BaseButton type="primary" @click="closeRightTabs"> 关闭右侧标签页 </BaseButton>
    <BaseButton type="primary" @click="closeOtherTabs"> 关闭其他标签页 </BaseButton>
    <BaseButton type="primary" @click="closeCurrentTab"> 关闭当前标签页 </BaseButton>
    <BaseButton type="primary" @click="refresh"> 刷新当前标签页 </BaseButton>
    <BaseButton type="primary" @click="setTabTitle"> 修改当前标题 </BaseButton>
    <BaseButton type="primary" @click="setAnalysisTitle"> 修改分析页标题 </BaseButton>
  </ContentWrap>
</template>
