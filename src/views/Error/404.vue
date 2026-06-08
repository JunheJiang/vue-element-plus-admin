<!--
  404.vue — 404 页面未找到错误页面
  功能：当用户访问不存在的路由时，显示 404 错误提示和返回首页的按钮。
-->
<script setup lang="ts">
// Error 组件：通用的错误页面组件，默认 type 为 404
import { Error } from '@/components/Error'
// permissionStore：用于获取可访问的第一个路由路径
import { usePermissionStore } from '@/store/modules/permission'
import { useRouter } from 'vue-router'

const { push } = useRouter()

const permissionStore = usePermissionStore()

// 点击按钮跳转到第一个可访问路由
const errorClick = () => {
  push(permissionStore.addRouters[0]?.path as string)
}
</script>

<template>
  <!--
    Error 通用错误页面组件
    - 不传 type 时默认显示 404
    - @error-click: 点击按钮时触发的回调
  -->
  <Error @error-click="errorClick" />
</template>
