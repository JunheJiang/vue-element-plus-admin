<!--
  Detail.vue - Dialog 弹窗模式下使用的详情展示组件
  负责以描述列表（Descriptions）的形式展示单条数据的详情。
-->

<script setup lang="ts">
import { PropType } from 'vue'
import type { TableData } from '@/api/table/types'
import { Descriptions, DescriptionsSchema } from '@/components/Descriptions'

// defineProps：定义组件的 props
defineProps({
  // currentRow：要展示详情的行数据，可能为 null（但详情模式一定有值）
  currentRow: {
    type: Object as PropType<Nullable<TableData>>,
    default: () => null
  },
  // detailSchema：详情字段配置数组，由父组件传入 allSchemas.detailSchema
  detailSchema: {
    type: Array as PropType<DescriptionsSchema[]>,
    default: () => []
  }
})
</script>

<template>
  <!--
    Descriptions 描述列表组件：
    :schema 配置每个字段的标签和渲染方式
    :data 要展示的数据对象，如果 currentRow 为 null 则用空对象 {} 兜底
  -->
  <Descriptions :schema="detailSchema" :data="currentRow || {}" />
</template>
