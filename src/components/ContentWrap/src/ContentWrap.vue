<script setup lang="ts">
// ============================================================
// ContentWrap 组件 — 内容区域包装器
// 使用 ElCard 作为容器，提供标题、提示信息和内容插槽
//
// 使用场景：列表页面、表单页面等的主要内容区域外层容器
// ============================================================
import { ElCard, ElTooltip } from 'element-plus'
import { propTypes } from '@/utils/propTypes'
import { useDesign } from '@/hooks/web/useDesign'

const { getPrefixCls } = useDesign()

// 生成组件前缀类名，如 'admin-content-wrap'
const prefixCls = getPrefixCls('content-wrap')

// 组件 props
defineProps({
  title: propTypes.string.def(''), // 卡片标题（为空时不显示标题栏）
  message: propTypes.string.def('') // 标题旁的提示信息（通过 tooltip 显示）
})
</script>

<template>
  <!-- shadow="never" 表示不显示卡片阴影 -->
  <ElCard :class="[prefixCls]" shadow="never">
    <!-- 标题栏插槽：只在 title 有值时显示 -->
    <template v-if="title" #header>
      <div class="flex items-center">
        <span class="text-16px font-700">{{ title }}</span>
        <!-- 提示图标：鼠标悬停显示 message -->
        <ElTooltip v-if="message" effect="dark" placement="right">
          <template #content>
            <div class="max-w-200px">{{ message }}</div>
          </template>
          <Icon class="ml-5px" icon="vi-bi:question-circle-fill" :size="14" />
        </ElTooltip>
        <!-- 标题右侧区域（可插入操作按钮等） -->
        <div class="flex pl-20px flex-grow">
          <slot name="header"></slot>
        </div>
      </div>
    </template>
    <!-- 主体内容插槽 -->
    <div>
      <slot></slot>
    </div>
  </ElCard>
</template>
