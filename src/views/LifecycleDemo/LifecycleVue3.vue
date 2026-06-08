<template>
  <div
    class="lifecycle-vue3"
    style="padding: 16px; margin-bottom: 16px; border: 1px solid #67c23a; border-radius: 8px"
  >
    <h3>Vue3 组合式 API（&lt;script setup&gt;）生命周期</h3>
    <p>count: {{ count }}</p>
    <el-button @click="count++">+1</el-button>
    <el-button @click="handleDestroy">销毁自己</el-button>
    <el-checkbox v-model="showChild">显示子组件(keep-alive)</el-checkbox>
    <div v-if="showChild">
      <KeepAliveChild v-if="showChild" />
    </div>
    <h4>执行日志：</h4>
    <div v-for="(log, i) in logs" :key="i" style="font-size: 12px; color: #666">{{ log }}</div>
  </div>
</template>

<script setup lang="ts">
import {
  ref,
  onMounted,
  onBeforeMount,
  onBeforeUpdate,
  onUpdated,
  onBeforeUnmount,
  onUnmounted,
  onActivated,
  onDeactivated,
  onErrorCaptured,
  watch
} from 'vue'
import KeepAliveChild from './KeepAliveChild.vue'

const emit = defineEmits<{ (e: 'destroyMe'): void }>()

const count = ref(0)
const showChild = ref(true)
const logs = ref<string[]>([])

// ─── setup ≈ beforeCreate + created（最早执行） ───
// Vue3 废弃了 beforeCreate / created，统一在 setup 中执行
logs.value.push('[setup] 等价于 beforeCreate + created，数据已就绪 count=' + count.value)

// ─── 挂载阶段 ───
onBeforeMount(() => {
  logs.value.push('[onBeforeMount] 模板编译完成，DOM 未生成')
})

onMounted(() => {
  logs.value.push('[onMounted] DOM 渲染完毕，count=' + count.value)
  // 适合操作 DOM、发请求
})

// ─── 更新阶段 ───
onBeforeUpdate(() => {
  logs.value.push('[onBeforeUpdate] 数据变了，视图还没重新渲染')
})

onUpdated(() => {
  logs.value.push('[onUpdated] 视图已重新渲染')
})

// ─── 销毁阶段（Vue3 改名） ───
onBeforeUnmount(() => {
  logs.value.push('[onBeforeUnmount] 销毁前清除：定时器、事件监听')
  // ⚠️ 必写：清除定时器、解绑事件，防内存泄漏
})

onUnmounted(() => {
  logs.value.push('[onUnmounted] 组件已销毁')
})

// ─── keep-alive 额外钩子 ───
onActivated(() => {
  logs.value.push('[onActivated] 被 keep-alive 缓存的组件重新激活')
})

onDeactivated(() => {
  logs.value.push('[onDeactivated] 被 keep-alive 缓存的组件失活')
})

// ─── Vue3 新增：调试钩子 ───
onErrorCaptured((err) => {
  logs.value.push('[onErrorCaptured] 捕获到错误：' + (err as Error).message)
  return false // 阻止错误继续传播
})

watch(count, (newVal, oldVal) => {
  logs.value.push(`[watch] count 变化：${oldVal} → ${newVal}`)
})

const handleDestroy = () => {
  emit('destroyMe')
}
</script>
