<script setup lang="ts">
// ============================================================
// ContentDetailWrap 组件 — 详情内容包装器
// 专用于详情/表单页面，提供：
// 1. 外层容器（带相对定位）
// 2. ElCard 内容主体（带底部间距）
// 3. 分隔线 + Header 插槽
// 4. 主体内容插槽
//
// 与 ContentWrap 的区别：
// ContentWrap 用于列表/表格页面
// ContentDetailWrap 用于详情/编辑页面，自带分隔线样式
// ============================================================
import { ElCard } from 'element-plus'
import { propTypes } from '@/utils/propTypes'
import { useDesign } from '@/hooks/web/useDesign'

const { getPrefixCls } = useDesign()

// 生成组件前缀类名
const prefixCls = getPrefixCls('content-detail-wrap')

defineProps({
  title: propTypes.string.def(''), // 标题（当前组件未直接使用，通过 header 插槽自定义）
  message: propTypes.string.def('') // 提示信息（预留，可扩展）
})
</script>

<template>
  <div :class="[`${prefixCls}-container`, 'relative']">
    <ElCard :class="[`${prefixCls}-body`, 'mb-20px']" shadow="never">
      <!-- 头部区域：带底部边框分隔线 -->
      <div class="mb-20px pb-20px" style="border-bottom: 1px solid var(--el-border-color)">
        <slot name="header"></slot>
      </div>
      <!-- 主体内容区域 -->
      <slot></slot>
    </ElCard>
  </div>
</template>
