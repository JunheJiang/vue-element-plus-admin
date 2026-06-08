<!--
  Request.vue - Axios 请求取消与 Token 过期演示页面
  演示功能：
  1. 使用 axios 的取消请求（CancelToken）功能，手动取消正在进行的请求
  2. 发送/取消单个请求、批量发送全部请求、取消全部请求
  3. 模拟 token 过期后，Axios 拦截器自动刷新 token 或跳转登录页
-->

<script lang="ts" setup>
import { ContentWrap } from '@/components/ContentWrap'
import { useI18n } from '@/hooks/web/useI18n'
import { ElDivider } from 'element-plus'
// request1 ~ request5：5 个模拟的 HTTP 请求 API
// expired：模拟 token 过期场景的 API
import { request1, request2, request3, request4, request5, expired } from '@/api/request'
import { ref } from 'vue'
// request：Axios 实例，提供了 cancelRequest() 和 cancelAllRequest() 方法
import request from '@/axios'

const { t } = useI18n()

// pending：当前正在请求中的接口路径集合
// 使用 Set<string> 类型，保证每个路径唯一，避免重复请求
const pending = ref<Set<string>>(new Set())

// ---------- 单个请求函数（getRequest1 ~ getRequest5） ----------
// 每个请求函数结构相同：
// 1. 检查 pending 集合中是否已有该路径，有则说明请求进行中，直接返回（防重复请求）
// 2. 将路径加入 pending 集合
// 3. 发起请求，打印结果或错误
// 4. finally 中从 pending 集合移除路径（无论成功还是失败都移除）
const getRequest1 = async () => {
  if (pending.value.has('/request/1')) {
    return
  }
  try {
    pending.value.add('/request/1')
    const res = await request1()
    console.log('【res】：', res)
  } catch (error) {
    console.log('【error】：', error)
  } finally {
    pending.value.delete('/request/1')
  }
}

const getRequest2 = async () => {
  if (pending.value.has('/request/2')) {
    return
  }
  try {
    pending.value.add('/request/2')
    const res = await request2()
    console.log('【res】：', res)
  } catch (error) {
    console.log('【error】：', error)
  } finally {
    pending.value.delete('/request/2')
  }
}

const getRequest3 = async () => {
  if (pending.value.has('/request/3')) {
    return
  }
  try {
    pending.value.add('/request/3')
    const res = await request3()
    console.log('【res】：', res)
  } catch (error) {
    console.log('【error】：', error)
  } finally {
    pending.value.delete('/request/3')
  }
}

const getRequest4 = async () => {
  if (pending.value.has('/request/4')) {
    return
  }
  try {
    pending.value.add('/request/4')
    const res = await request4()
    console.log('【res】：', res)
  } catch (error) {
    console.log('【error】：', error)
  } finally {
    pending.value.delete('/request/4')
  }
}

const getRequest5 = async () => {
  if (pending.value.has('/request/5')) {
    return
  }
  try {
    pending.value.add('/request/5')
    const res = await request5()
    console.log('【res】：', res)
  } catch (error) {
    console.log('【error】：', error)
  } finally {
    pending.value.delete('/request/5')
  }
}

// ---------- 批量操作 ----------
// getAll：同时发送全部 5 个请求（并行执行）
const getAll = () => {
  getRequest1()
  getRequest2()
  getRequest3()
  getRequest4()
  getRequest5()
}

// cancelAll：取消所有正在进行的请求
const cancelAll = () => {
  // request.cancelAllRequest() 是 Axios 实例上的自定义方法
  // 内部会遍历所有进行中的请求并调用 AbortController 中止
  request.cancelAllRequest()
  // 清空 pending 集合
  pending.value.clear()
}

// setToArray：将 Set 类型转为数组，便于在模板中展示
const setToArray = (set: Set<string>) => {
  const arr: string[] = []
  set.forEach((item) => {
    arr.push(item)
  })
  return arr
}

// ---------- 切换式请求/取消按钮 ----------
// 每个 clickRequestN 函数逻辑：
//   如果请求正在进行（路径在 pending 中），则取消该请求
//   如果请求未在进行，则发起请求
const clickRequest1 = () => {
  if (pending.value.has('/request/1')) {
    request.cancelRequest('/request/1') // 取消特定路径的请求
    pending.value.delete('/request/1')
    return
  }
  getRequest1()
}

const clickRequest2 = () => {
  if (pending.value.has('/request/2')) {
    request.cancelRequest('/request/2')
    pending.value.delete('/request/2')
    return
  }
  getRequest2()
}

const clickRequest3 = () => {
  if (pending.value.has('/request/3')) {
    request.cancelRequest('/request/3')
    pending.value.delete('/request/3')
    return
  }
  getRequest3()
}

const clickRequest4 = () => {
  if (pending.value.has('/request/4')) {
    request.cancelRequest('/request/4')
    pending.value.delete('/request/4')
    return
  }
  getRequest4()
}

const clickRequest5 = () => {
  if (pending.value.has('/request/5')) {
    request.cancelRequest('/request/5')
    pending.value.delete('/request/5')
    return
  }
  getRequest5()
}

// tokenExpired：模拟 token 过期场景
// 调用 expired() API 后，Axios 响应拦截器会检测到 401 状态码，
// 自动触发 token 刷新机制或跳转到登录页
const tokenExpired = () => {
  expired()
}
</script>

<template>
  <ContentWrap :title="t('router.request')">
    <!-- 显示当前正在请求中的接口路径列表 -->
    <p>正在请求的接口：{{ setToArray(pending) }}</p>

    <!-- 5 个请求/取消切换按钮 -->
    <BaseButton type="primary" @click="clickRequest1">请求/取消request1</BaseButton>
    <BaseButton type="primary" @click="clickRequest2">请求/取消request2</BaseButton>
    <BaseButton type="primary" @click="clickRequest3">请求/取消request3</BaseButton>
    <BaseButton type="primary" @click="clickRequest4">请求/取消request4</BaseButton>
    <BaseButton type="primary" @click="clickRequest5">请求/取消request5</BaseButton>

    <!-- 批量操作按钮 -->
    <BaseButton type="primary" @click="getAll">发送五个请求</BaseButton>
    <BaseButton type="primary" @click="cancelAll">关闭所有请求</BaseButton>

    <!-- 分割线 -->
    <ElDivider />

    <!-- Token 过期演示按钮 -->
    <BaseButton type="primary" @click="tokenExpired">token过期</BaseButton>
  </ContentWrap>
</template>
