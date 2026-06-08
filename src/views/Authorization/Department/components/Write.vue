<!--
  Write.vue - 部门新增/编辑表单子组件
  功能：接收父组件传入的 formSchema 和 currentRow，渲染表单并支持表单验证
  核心模式：
    - 与 User/Write.vue 模式一致：useForm + defineProps + watch 回填 + defineExpose
    - 验证规则：id(部门ID) 和 status(状态) 必填
-->
<script setup lang="ts">
// Form 表单组件和类型
import { Form, FormSchema } from '@/components/Form'
// useForm Hook
import { useForm } from '@/hooks/web/useForm'
// Vue API
import { PropType, reactive, watch } from 'vue'
// 表单验证 Hook
import { useValidator } from '@/hooks/web/useValidator'
// 部门类型定义（Nullable 表示可能为 null）
import { DepartmentItem } from '@/api/department/types'

// required() 返回必填验证规则数组
const { required } = useValidator()

// ===== Props =====
const props = defineProps({
  currentRow: {
    type: Object as PropType<Nullable<DepartmentItem>>,
    default: () => null
  },
  formSchema: {
    type: Array as PropType<FormSchema[]>,
    default: () => []
  }
})

// ===== 验证规则 =====
const rules = reactive({
  id: [required()], // 部门名称（此处的 id 是"所属部门"字段，对应 crudSchemas 中的 id 字段的 form 配置中的 component: 'TreeSelect'）
  status: [required()] // 状态必填
})

// ===== useForm Hook =====
const { formRegister, formMethods } = useForm()
const { setValues, getFormData, getElFormExpose } = formMethods

// ===== submit 方法 =====
// 暴露给父组件调用
const submit = async () => {
  const elForm = await getElFormExpose()
  // validate 验证所有表单项，通过返回 true，失败则 catch
  const valid = await elForm?.validate().catch((err) => {
    console.log(err)
  })
  if (valid) {
    const formData = await getFormData()
    return formData
  }
}

// ===== 监听 currentRow 变化实现编辑回填 =====
watch(
  () => props.currentRow,
  (currentRow) => {
    if (!currentRow) return
    setValues(currentRow) // 将行数据回填到表单
  },
  {
    deep: true, // 深度监听对象内部变化
    immediate: true // 组件挂载时立即执行（编辑模式初始回填）
  }
)

// ===== 暴露方法给父组件 =====
defineExpose({
  submit
})
</script>

<template>
  <!--
    Form 表单组件：
    :rules 验证规则
    @register 注册到 useForm Hook
    :schema 父组件传入的 formSchema（由 useCrudSchemas 根据 crudSchemas 配置生成）
  -->
  <Form :rules="rules" @register="formRegister" :schema="formSchema" />
</template>
