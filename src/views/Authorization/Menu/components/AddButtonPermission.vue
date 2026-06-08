<!--
  AddButtonPermission.vue - 新增按钮权限抽屉组件
  功能：点击"添加权限"时弹出 ElDrawer 抽屉，表单填写 label(显示名) 和 value(权限标识)
  核心模式：
    - 使用 defineModel 实现 v-model 双向绑定控制抽屉显隐（Vue 3.4+）
    - 表单验证：label 和 value 均为必填
    - 确认时：生成唯一 id（使用 Date.now()）并通过 emit('confirm') 将数据传回父组件
-->
<script setup lang="ts">
// Form 表单组件和类型
import { FormSchema, Form } from '@/components/Form'
// ElDrawer 抽屉组件（从 Element Plus 导入）
import { ElDrawer } from 'element-plus'
// reactive 声明响应式对象
import { reactive } from 'vue'
// useForm Hook
import { useForm } from '@/hooks/web/useForm'
// 表单验证 Hook
import { useValidator } from '@/hooks/web/useValidator'

// ===== v-model 双向绑定 =====
// defineModel: Vue 3.4+ 语法糖，等价于 modelValue + update:modelValue
// 父组件使用 v-model="showDrawer" 控制显隐
const modelValue = defineModel<boolean>()

// ===== 验证规则 =====
const { required } = useValidator()

// ===== 表单 Schema =====
// 只有两个字段：label（权限显示名）和 value（权限标识值）
const formSchema = reactive<FormSchema[]>([
  {
    field: 'label',
    label: 'label',
    component: 'Input',
    colProps: { span: 24 }
  },
  {
    field: 'value',
    label: 'value',
    component: 'Input',
    colProps: { span: 24 }
  }
])

// ===== useForm Hook =====
const { formRegister, formMethods } = useForm()
const { getFormData, getElFormExpose } = formMethods

// ===== 事件 =====
const emit = defineEmits(['confirm'])

// ===== 验证规则 =====
const rules = reactive({
  label: [required()],
  value: [required()]
})

// ===== confirm 确认方法 =====
const confirm = async () => {
  const elFormExpose = await getElFormExpose()
  if (!elFormExpose) return
  // 执行表单验证
  const valid = await elFormExpose?.validate().catch((err) => {
    console.log(err)
  })
  if (valid) {
    // 获取表单数据
    const formData = await getFormData()
    // 使用时间戳作为临时唯一 ID
    formData.id = Date.now()
    // 向父组件发送 confirm 事件，传递新权限数据
    emit('confirm', formData)
    // 关闭抽屉
    modelValue.value = false
  }
}
</script>

<template>
  <!--
    ElDrawer 抽屉组件：
    v-model="modelValue" 控制显隐（通过 defineModel 实现双向绑定）
    title="新增按钮权限" 标题
  -->
  <ElDrawer v-model="modelValue" title="新增按钮权限">
    <!-- 默认插槽：表单内容 -->
    <template #default>
      <Form :rules="rules" @register="formRegister" :schema="formSchema" />
    </template>
    <!-- 底部插槽：取消和确认按钮 -->
    <template #footer>
      <div>
        <BaseButton @click="() => (modelValue = false)">取消</BaseButton>
        <BaseButton type="primary" @click="confirm">确认</BaseButton>
      </div>
    </template>
  </ElDrawer>
</template>
