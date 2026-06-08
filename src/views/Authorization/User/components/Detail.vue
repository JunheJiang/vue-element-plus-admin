<!--
  Detail.vue - 用户详情展示子组件
  功能：接收父组件传入的 detailSchema 和 currentRow，以只读描述列表形式展示用户详情
  核心模式：
    - 纯展示组件，不涉及表单交互
    - 通过 Descriptions 组件自动渲染字段标签和值
    - schema 中的 slots 可自定义字段渲染方式（如状态标签、操作按钮等）
-->
<script setup lang="ts">
// PropType: 用于定义更精确的 prop 类型
import { PropType } from 'vue'
// 类型定义：DepartmentUserItem 部门用户数据类型
import { DepartmentUserItem } from '@/api/department/types'
// Descriptions 描述列表组件：类似 el-descriptions，根据 schema 配置自动渲染只读字段
// DescriptionsSchema: 描述字段的配置类型，包含 field(字段名), label(标签), span(跨列数), slots(自定义渲染) 等
import { Descriptions, DescriptionsSchema } from '@/components/Descriptions'

// defineProps 声明组件接收的属性
// TypeScript 使用 PropType 为复杂类型提供正确的类型推断
defineProps({
  currentRow: {
    type: Object as PropType<DepartmentUserItem>, // 当前要展示的用户数据
    default: () => undefined
  },
  detailSchema: {
    type: Array as PropType<DescriptionsSchema[]>, // 详情字段配置数组，由父组件的 useCrudSchemas 生成
    default: () => []
  }
})
</script>

<template>
  <!--
    Descriptions 描述列表组件：
    :schema="detailSchema" 字段配置数组
    :data="currentRow || {}" 展示的数据源，当 currentRow 为 undefined 时使用空对象避免报错
    每个字段根据 schema 中的配置自动渲染标签和值
    如果 schema 中定义了 slots，则使用自定义渲染替代默认文本
  -->
  <Descriptions :schema="detailSchema" :data="currentRow || {}" />
</template>
