<!--
  Guide.vue - 引导页（新手教学）功能演示
  使用 Driver.js 库实现页面引导遮罩层，高亮显示页面关键区域并给出文字提示。
  通常用于用户在首次访问或开启新功能时提供操作指引。
-->

<script setup lang="ts">
import { ContentWrap } from '@/components/ContentWrap'
import { useI18n } from '@/hooks/web/useI18n'
import { useGuide } from '@/hooks/web/useGuide'

// useI18n：国际化
const { t } = useI18n()

// useGuide：引导功能 Hook
// drive() 方法启动引导流程，会依次高亮预先配置的页面元素并显示说明文字
const { drive } = useGuide()

// guideStart：点击按钮后启动引导
const guideStart = () => {
  drive()
}
</script>

<template>
  <!--
    ContentWrap 内容容器
    :title 页面标题（从国际化配置中读取）
    :message 页面描述信息，会显示在标题下方
  -->
  <ContentWrap :title="t('guideDemo.guide')" :message="t('guideDemo.message')">
    <!-- 点击此按钮后触发全页面引导遮罩 -->
    <BaseButton type="primary" @click="guideStart">{{ t('guideDemo.start') }}</BaseButton>
  </ContentWrap>
</template>
