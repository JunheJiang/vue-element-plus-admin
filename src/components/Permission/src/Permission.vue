<!--
  权限控制组件 Permission.vue
  功能：根据当前路由的 meta.permission 配置，控制子内容的显示/隐藏
  用法：<Permission permission="xxx"> <需要权限的内容> </Permission>
  当 permission 为空字符串时，默认显示内容（无权限限制）
-->
<script setup lang="ts">
// propTypes：类型安全的 props 定义
import { propTypes } from '@/utils/propTypes'
// computed 计算属性、unref 解包
import { computed, unref } from 'vue'
// useRouter 获取当前路由信息
import { useRouter } from 'vue-router'

const { currentRoute } = useRouter()

const props = defineProps({
  permission: propTypes.string.def() // 需要的权限标识
})

// currentPermission：从当前路由 meta 中获取该页面所拥有的权限数组
const currentPermission = computed(() => {
  return unref(currentRoute)?.meta?.permission || []
})

// hasPermission：判断当前组件是否拥有 prop 指定的权限
const hasPermission = computed(() => {
  const permission = unref(props.permission)
  if (!permission) {
    return true // 未设置 permission 时默认有权限
  }
  return unref(currentPermission).includes(permission) // 检查是否在权限数组中
})
</script>

<template>
  <!-- 有权限时才渲染插槽内容 -->
  <template v-if="hasPermission">
    <slot></slot>
  </template>
</template>
