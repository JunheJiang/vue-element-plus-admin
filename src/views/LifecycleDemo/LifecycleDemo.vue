<template>
  <div style="max-width: 900px; padding: 24px; margin: 0 auto">
    <h1 style="margin-bottom: 24px; text-align: center">Vue3 核心功能实验</h1>

    <el-tabs v-model="activeTab">
      <!-- ═══════ 生命周期 ═══════ -->
      <el-tab-pane label="生命周期" name="lifecycle">
        <el-alert
          title="打开控制台查看 console 日志"
          type="info"
          show-icon
          :closable="false"
          style="margin-bottom: 16px"
        />

        <LifecycleVue2 v-if="showVue2" @destroy-me="showVue2 = false" />
        <LifecycleVue3 v-if="showVue3" @destroy-me="showVue3 = false" />

        <el-divider />
        <el-space>
          <el-button type="primary" @click="showVue2 = true" :disabled="showVue2"
            >重新挂载 Vue2</el-button
          >
          <el-button type="success" @click="showVue3 = true" :disabled="showVue3"
            >重新挂载 Vue3</el-button
          >
          <el-button @click="resetLifecycle">重置全部</el-button>
        </el-space>

        <el-divider />
        <h3>速记对照表</h3>
        <el-table :data="lifecycleMap" border size="small">
          <el-table-column prop="phase" label="阶段" width="100" />
          <el-table-column prop="vue2" label="Vue2 选项式 API" />
          <el-table-column prop="vue3" label="Vue3 组合式 API" />
        </el-table>
      </el-tab-pane>

      <!-- ═══════ 监听与计算 ═══════ -->
      <el-tab-pane label="watch / computed" name="watch">
        <WatchAndComputed />
      </el-tab-pane>

      <!-- ═══════ Hook 使用 ═══════ -->
      <el-tab-pane label="Hook 使用" name="hook">
        <HookDemo />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import LifecycleVue2 from './LifecycleVue2.vue'
import LifecycleVue3 from './LifecycleVue3.vue'
import WatchAndComputed from './WatchAndComputed.vue'
import HookDemo from './HookDemo.vue'

const activeTab = ref('lifecycle')

const showVue2 = ref(true)
const showVue3 = ref(true)

const resetLifecycle = () => {
  showVue2.value = false
  showVue3.value = false
  setTimeout(() => {
    showVue2.value = true
    showVue3.value = true
  }, 100)
}

const lifecycleMap = [
  { phase: '创建', vue2: 'beforeCreate → created', vue3: 'setup（≈ beforeCreate + created）' },
  { phase: '挂载', vue2: 'beforeMount → mounted', vue3: 'onBeforeMount → onMounted' },
  { phase: '更新', vue2: 'beforeUpdate → updated', vue3: 'onBeforeUpdate → onUpdated' },
  { phase: '销毁', vue2: 'beforeDestroy → destroyed', vue3: 'onBeforeUnmount → onUnmounted' },
  { phase: '缓存', vue2: 'activated / deactivated', vue3: 'onActivated / onDeactivated' },
  { phase: '错误', vue2: 'errorCaptured', vue3: 'onErrorCaptured' }
]
</script>
