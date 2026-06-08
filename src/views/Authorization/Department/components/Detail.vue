<!--
  Detail.vue - 部门详情展示子组件
  功能：接收父组件传入的 detailSchema 和 currentRow，以只读描述列表形式展示部门详情
  核心模式：
    - 纯展示组件，不涉及表单交互
    - 通过 Descriptions 组件自动渲染字段标签和值
    - schema 中的 slots 可自定义字段渲染方式（如状态标签）
-->
<script setup lang="ts">
// PropType 类型推断
import { PropType } from 'vue'
// 部门类型定义
import { DepartmentItem } from '@/api/department/types'
// Descriptions 描述列表组件和类型
import { Descriptions, DescriptionsSchema } from '@/components/Descriptions'

// ===== Props =====
defineProps({
  currentRow: {
    type: Object as PropType<Nullable<DepartmentItem>>,
    default: () => null
  },
  detailSchema: {
    type: Array as PropType<DescriptionsSchema[]>,
    default: () => []
  }
})
</script>

<template>
  <!--
    Descriptions 描述列表组件：
    :schema 字段配置数组（由父组件的 useCrudSchemas 生成）
    :data 数据源（当前部门行数据）
    当 currentRow 为 null 时使用空对象避免访问属性报错
  -->
  <Descriptions :schema="detailSchema" :data="currentRow || {}" />
</template>
