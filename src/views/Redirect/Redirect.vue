<!--
  Redirect.vue - 路由重定向组件
  这是一个"中间页"组件，不渲染任何 UI 内容。
  当路由需要重定向到外部页面时，此组件解析路由参数并执行编程式跳转。
  支持两种重定向方式：
    1. _redirect_type='name' ：通过路由名称（name）跳转
    2. _redirect_type='path' （默认）：通过路由路径（path）跳转
-->

<template>
  <!-- 空 div，不在页面上渲染任何视觉内容 -->
  <div></div>
</template>

<script setup lang="ts">
import { unref } from 'vue'
import { useRouter } from 'vue-router'

// useRouter：获取当前路由和路由方法
const { currentRoute, replace } = useRouter()

// 从当前路由的 params 中解构出目标路径 path 和重定向类型 _redirect_type
// _redirect_type 默认为 'path'，表示使用路径跳转
const { params, query } = unref(currentRoute)
const { path, _redirect_type = 'path' } = params

// 删除 params 中已使用的参数，避免多余的参数影响目标路由
Reflect.deleteProperty(params, '_redirect_type')
Reflect.deleteProperty(params, 'path')

// 处理 path 参数：可能是字符串或数组（路由参数中可能被拆分），统一转为字符串
const _path = Array.isArray(path) ? path.join('/') : path

// 根据重定向类型执行跳转
if (_redirect_type === 'name') {
  // 按路由名称（name）跳转，保留 query 和 params
  replace({
    name: _path, // 目标路由的 name（如 'ExamplePage'）
    query,
    params
  })
} else {
  // 按路由路径（path）跳转，确保路径以 '/' 开头
  replace({
    path: _path.startsWith('/') ? _path : '/' + _path,
    query
  })
}
</script>
