<!--
  403.vue — 403 无权限错误页面
  功能：当用户访问无权限的页面时，显示 403 错误提示和返回首页的按钮。
-->
<script setup lang="ts">
// Error 组件：通用的错误页面组件，支持传入 type 指定错误类型
import { Error } from '@/components/Error'
// permissionStore：用于获取可访问的第一个路由路径，作为"返回首页"的跳转目标
import { usePermissionStore } from '@/store/modules/permission'
import { useRouter } from 'vue-router'

// 解构出编程式导航方法 push
const { push } = useRouter()

// 获取权限 Store 中的可访问路由列表
const permissionStore = usePermissionStore()

// 点击错误页面上的按钮时，跳转到第一个可访问路由（通常是首页）
const errorClick = () => {
  push(permissionStore.addRouters[0]?.path as string)
}
</script>

<template>
  <!--
    Error 通用错误页面组件
    - type="403": 显示 403 禁止访问的图标和文字
    - @error-click: 点击按钮时触发的回调
  -->
  <Error type="403" @error-click="errorClick" />
</template>
