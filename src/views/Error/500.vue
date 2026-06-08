<!--
  500.vue — 500 服务器错误页面
  功能：当服务器内部错误时，显示 500 错误提示和返回首页的按钮。
-->
<script setup lang="ts">
// Error 组件：通用的错误页面组件，支持传入 type 指定错误类型
import { Error } from '@/components/Error'
// permissionStore：用于获取可访问的第一个路由路径，作为"返回首页"的跳转目标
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
    - type="500": 显示 500 服务器错误的图标和文字
    - @error-click: 点击按钮时触发的回调
  -->
  <Error type="500" @error-click="errorClick" />
</template>
