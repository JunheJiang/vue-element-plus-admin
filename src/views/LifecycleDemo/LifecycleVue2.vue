<template>
  <div
    class="lifecycle-vue2"
    style="padding: 16px; margin-bottom: 16px; border: 1px solid #409eff; border-radius: 8px"
  >
    <h3>Vue2 选项式 API 生命周期</h3>
    <p>count: {{ count }}</p>
    <el-button @click="count++">+1</el-button>
    <el-button @click="handleDestroy">销毁自己</el-button>
    <h4>执行日志：</h4>
    <div v-for="(log, i) in logs" :key="i" style="font-size: 12px; color: #666">{{ log }}</div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'LifecycleVue2',
  data() {
    return {
      count: 0,
      logs: [] as string[]
    }
  },
  // ─── 创建阶段 ───
  beforeCreate() {
    this.logs.push('[beforeCreate] 实例初始化，不能访问 data: count=' + (this as any).count)
  },
  created() {
    this.logs.push('[created] data/methods 已挂载，无 DOM，count=' + this.count)
    // 适合发请求、初始化数据
  },
  // ─── 挂载阶段 ───
  beforeMount() {
    this.logs.push('[beforeMount] 模板编译完成，DOM 未生成')
  },
  mounted() {
    this.logs.push('[mounted] DOM 渲染完毕，可操作 DOM')
    // 适合操作 DOM、启动定时器
  },
  // ─── 更新阶段 ───
  beforeUpdate() {
    this.logs.push('[beforeUpdate] 数据变了，视图还没重新渲染')
  },
  updated() {
    this.logs.push('[updated] 视图已重新渲染')
  },
  // ─── 销毁阶段 ───
  beforeUnmount() {
    this.logs.push('[beforeUnmount] 销毁前，清除定时器/事件监听')
    // ⚠️ 必写：清除定时器、解绑事件，防止内存泄漏
  },
  unmounted() {
    this.logs.push('[unmounted] 组件已销毁')
  },
  methods: {
    handleDestroy() {
      this.$emit('destroyMe')
    }
  }
})
</script>
