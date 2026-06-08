<template>
  <div style="padding: 16px; border: 1px solid #409eff; border-radius: 8px">
    <h3>watch / watchEffect / computed</h3>

    <el-form label-width="120px">
      <el-form-item label="基础数据 (ref)">
        <el-input v-model="keyword" placeholder="watch 监听变化" style="width: 200px" />
        <span style="margin-left: 8px; font-size: 12px; color: #999">watch: {{ watchResult }}</span>
      </el-form-item>

      <el-form-item label="对象数据 (reactive)">
        <el-input v-model="form.name" placeholder="name" style="width: 150px; margin-right: 8px" />
        <el-input v-model="form.age" type="number" placeholder="age" style="width: 150px" />
        <span style="margin-left: 8px; font-size: 12px; color: #999"
          >watch deep: {{ watchDeepResult }}</span
        >
      </el-form-item>

      <el-form-item label="computed 计算">
        <span>{{ fullName }}</span>
        <el-button size="small" style="margin-left: 8px" @click="setFullName('李四')"
          >computed setter</el-button
        >
      </el-form-item>

      <el-form-item label="watchEffect">
        <span style="color: #999">{{ effectLog }}</span>
      </el-form-item>

      <el-form-item label="watch 多个源">
        <span style="color: #999">{{ watchMultiResult }}</span>
      </el-form-item>

      <el-form-item label="watchPost 回调">
        <el-button @click="domTrigger">触发 DOM 更新</el-button>
        <span style="margin-left: 8px; color: #999">{{ watchPostLog }}</span>
      </el-form-item>
    </el-form>

    <el-divider />

    <h4>代码要点</h4>
    <pre
      style="
        padding: 12px;
        overflow-x: auto;
        font-size: 12px;
        background: #f5f7fa;
        border-radius: 6px;
      "
      >{{ codeExample }}</pre
    >
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, watchEffect, nextTick } from 'vue'

// ═══════════ ref（基础响应式） ═══════════
const keyword = ref('')
const watchResult = ref('')
const watchDeepResult = ref('')
const watchMultiResult = ref('')
const watchPostLog = ref('')
const effectLog = ref('')

// ═══════════ reactive（对象响应式） ═══════════
const form = reactive({ name: '', age: 18 })

// ─── watch 监听单个 ref ───
// 场景：搜索框输入 → 防抖请求
watch(keyword, (newVal, oldVal) => {
  watchResult.value = `${oldVal} → ${newVal}`
})

// ─── watch 监听 reactive 需要深监听 ───
watch(
  () => ({ ...form }), // 浅拷贝，只监听 name/age 变化
  (newVal, oldVal) => {
    watchDeepResult.value = `${oldVal.name} > ${newVal.name}`
  },
  { deep: true } // 深度监听
)

// ─── watch 多个源 ───
watch([() => form.name, () => form.age], ([newName, newAge], [oldName, oldAge]) => {
  watchMultiResult.value = `name:${oldName}→${newName} age:${oldAge}→${newAge}`
})

// ─── computed 只读 ───
const firstName = ref('张')
const lastName = ref('三')
const fullName = computed(() => `${firstName.value}${lastName.value}`)

// ─── computed 可写（getter + setter） ───
const setFullName = (val: string) => {
  // 不走 fullName.value = '李四' 因为 computed 默认只读
  // 需要定义可写的 computed:
  // const fullName = computed({ get: () => ..., set: (v) => { firstName.value = v[0]; lastName.value = v.slice(1) } })
  // 这里仅展示通过原始 ref 修改
  firstName.value = val[0]
  lastName.value = val.slice(1)
}

// ─── watchEffect：自动收集依赖，立即执行 ───
// ⚠️ 与 watch 区别：watchEffect 不指定监听源，内部用到的响应式数据变化时自动重新执行
watchEffect(() => {
  effectLog.value = `watchEffect 自动追踪：keyword=${keyword.value}, name=${form.name}`
})

// ─── watchPostEffect：DOM 更新后执行（等价于 watch 带 flush: 'post'） ───
const domTrigger = async () => {
  keyword.value = `更新于 ${Date.now()}`
  watchPostLog.value = 'DOM 更新前'
  await nextTick() // 等 DOM 渲染完
  watchPostLog.value = 'DOM 已更新 ✔'
}

// ─── 清理 watch（组件销毁自动清理，也可以手动 stop） ───
// const stopWatch = watch(keyword, () => {})
// stopWatch() // 手动停止监听

const codeExample = `// ─── ref（基础响应式） ───
const keyword = ref('')

// ─── reactive（对象响应式） ───
const form = reactive({ name: '', age: 18 })

// ─── watch 监听单个 ref ───
watch(keyword, (newVal, oldVal) => {
  console.log(\`\${oldVal} → \${newVal}\`)
})

// ─── watch 监听 reactive 需要深监听 ───
watch(() => ({ ...form }), (newVal) => {}, { deep: true })

// ─── watch 多个源 ───
watch([() => form.name, () => form.age], ([newName, newAge], [oldName, oldAge]) => {})

// ─── computed 可写 ───
const fullName = computed({
  get: () => firstName.value + lastName.value,
  set: (v) => { firstName.value = v[0]; lastName.value = v.slice(1) }
})

// ─── watchEffect（自动收集依赖） ───
watchEffect(() => {
  console.log(keyword.value) // keyword 变化时自动触发
})

// ─── nextTick（DOM 更新后） ───
await nextTick()

// ─── 手动停止 watch ───
const stop = watch(keyword, () => {})
stop()`
</script>
