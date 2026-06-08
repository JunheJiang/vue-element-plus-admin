<template>
  <div style="padding: 16px; border: 1px solid #e6a23c; border-radius: 8px">
    <h3>自定义 Hook 用法演示</h3>
    <p style="margin-bottom: 12px; font-size: 13px; color: #999"
      >Hook = 带状态的函数，复用逻辑，不复用模板</p
    >

    <el-tabs v-model="activeHook">
      <!-- ─── useValidator ─── -->
      <el-tab-pane label="useValidator" name="validator">
        <el-form
          :model="validatorForm"
          :rules="validatorRules"
          ref="validatorRef"
          label-width="160px"
        >
          <el-form-item label="必填校验（required）" prop="name">
            <el-input v-model="validatorForm.name" />
          </el-form-item>
          <el-form-item label="手机号校验（phone）" prop="phone">
            <el-input v-model="validatorForm.phone" />
          </el-form-item>
          <el-form-item label="邮箱校验（email）" prop="email">
            <el-input v-model="validatorForm.email" />
          </el-form-item>
          <el-form-item label="最大长度（maxlength）" prop="desc">
            <el-input v-model="validatorForm.desc" maxlength="20" />
          </el-form-item>
          <el-form-item label="不能包含空格（notSpace）" prop="username">
            <el-input v-model="validatorForm.username" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="validateAll">校验全部</el-button>
            <el-button @click="resetForm">重置</el-button>
          </el-form-item>
        </el-form>
        <el-alert
          v-if="validMsg"
          :title="validMsg"
          :type="validType"
          show-icon
          style="margin-top: 8px"
        />
      </el-tab-pane>

      <!-- ─── useDesign ─── -->
      <el-tab-pane label="useDesign" name="design">
        <p>useDesign 是项目全局 CSS 命名空间工具，防止多个项目样式冲突</p>
        <pre style="padding: 12px; margin-top: 8px; background: #f5f7fa; border-radius: 6px">
// hook 使用
const { getPrefixCls, variables, prefixCls } = useDesign()
const cls = getPrefixCls('my-block')
// → "be-my-block" （be = 项目前缀）

// 配合 scoped less：
// &__title { color: red }
// → .be-my-block__title { color: red }</pre
        >
        <p style="margin-top: 8px"
          >当前命名空间：<el-tag>{{ designPrefix }}</el-tag></p
        >
      </el-tab-pane>

      <!-- ─── useI18n ─── -->
      <el-tab-pane label="useI18n" name="i18n">
        <p>useI18n 是项目封装的国际化（i18n）hook，支持命名空间</p>
        <pre style="padding: 12px; margin-top: 8px; background: #f5f7fa; border-radius: 6px">
import { useI18n } from '@/hooks/web/useI18n'
const { t } = useI18n('login')

// 在模板中使用：
// {{ t('username') }} → 对应 locales/zh-CN/login.ts 中的 username 字段
// 相当于读取 login.username 的翻译文本</pre
        >
        <p style="margin-top: 8px"
          >当前语言：<el-tag>{{ currentLang }}</el-tag></p
        >
        <el-button @click="toggleLang" style="margin-top: 8px">切换语言</el-button>
      </el-tab-pane>

      <!-- ─── useStorage ─── -->
      <el-tab-pane label="useStorage" name="storage">
        <p>useStorage 是 @vueuse/core 的 localStorage/sessionStorage 封装，响应式读写</p>
        <pre style="padding: 12px; margin-top: 8px; background: #f5f7fa; border-radius: 6px">
import { useStorage } from '@vueuse/core'

// 数据自动同步到 localStorage，刷新页面还在
const token = useStorage('token', '')
const config = useStorage('config', { theme: 'light' })

// 直接修改就是响应式的
token.value = 'new-token'
config.value.theme = 'dark' // 自动 JSON.stringify</pre
        >
        <el-input
          v-model="storageValue"
          placeholder="输入内容，刷新页面还在"
          style="width: 300px"
        />
        <p style="margin-top: 8px; font-size: 12px; color: #999"
          >当前值：{{ storageValue }}（刷新页面数据保留）</p
        >
      </el-tab-pane>

      <!-- ─── 自定义 Hook ─── -->
      <el-tab-pane label="手写 Hook" name="custom">
        <p>手写一个 useCounter hook 演示复用逻辑</p>
        <div style="margin: 12px 0">
          <p
            >计数器：<b>{{ count }}</b></p
          >
          <el-space>
            <el-button size="small" @click="decrement">-</el-button>
            <el-button size="small" @click="increment">+</el-button>
            <el-button size="small" @click="resetCount">重置</el-button>
          </el-space>
        </div>
        <pre style="padding: 12px; margin-top: 8px; background: #f5f7fa; border-radius: 6px">
// ─── hooks/useCounter.ts ───
import { ref, type Ref } from 'vue'

export function useCounter(initial = 0) {
  const count = ref(initial)

  const increment = () => count.value++
  const decrement = () => count.value--
  const reset = () => count.value = initial

  return { count, increment, decrement, reset }
}

// ─── 组件中使用 ───
const { count, increment, decrement, reset: resetCount } = useCounter(10)</pre
        >
        <p style="margin-top: 12px; font-size: 12px; color: #999"
          >Hook 本质：把响应式数据 + 方法打包成一个函数返回，每个调用方独享一份状态</p
        >
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useValidator } from '@/hooks/web/useValidator'
import { useDesign } from '@/hooks/web/useDesign'
import { useStorage } from '@vueuse/core'
import { useI18n } from '@/hooks/web/useI18n'

// ─── useValidator ───
const { required, phone, email, maxlength, notSpace } = useValidator()
const validatorForm = reactive({ name: '', phone: '', email: '', desc: '', username: '' })
const validatorRules = reactive({
  name: [required()],
  phone: [phone()],
  email: [email()],
  desc: [maxlength(20)],
  username: [notSpace()]
})
const validMsg = ref('')
const validType = ref<'success' | 'error'>('success')
const validatorRef = ref()

const validateAll = async () => {
  try {
    await validatorRef.value?.validate()
    validMsg.value = '全部校验通过 ✅'
    validType.value = 'success'
  } catch {
    validMsg.value = '校验失败，请检查红色提示'
    validType.value = 'error'
  }
}
const resetForm = () => validatorRef.value?.resetFields()

// ─── useDesign ───
const { getPrefixCls } = useDesign()
const designPrefix = getPrefixCls('demo')

// ─── useI18n ───
const { t } = useI18n('login')
const currentLang = ref('zh-CN')
const toggleLang = () => {
  currentLang.value = currentLang.value === 'zh-CN' ? 'en' : 'zh-CN'
}

// ─── useStorage ───
const storageValue = useStorage('lifecycle-demo-storage', '')

// ─── 手写 Hook ───
function useCounter(initial = 0) {
  const count = ref(initial)
  const increment = () => count.value++
  const decrement = () => count.value--
  const reset = () => (count.value = initial)
  return { count, increment, decrement, reset }
}
const { count, increment, decrement, reset: resetCount } = useCounter(10)

const activeHook = ref('validator')
</script>
