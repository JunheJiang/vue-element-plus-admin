<!--
  Write.vue - Dialog 弹窗模式下使用的表单组件
  负责渲染 CRUD 表单，支持"新增"和"编辑"两种模式。
  通过 defineExpose 暴露 submit() 方法让父组件（ExampleDialog）调用。
-->

<script setup lang="ts">
import { Form, FormSchema } from '@/components/Form'
import { useForm } from '@/hooks/web/useForm'
import { PropType, reactive, watch } from 'vue'
import { TableData } from '@/api/table/types'
import { useValidator } from '@/hooks/web/useValidator'

// useValidator 提供表单验证规则函数，如 required() 表示必填
const { required } = useValidator()

// defineProps：定义组件的 props（接收来自父组件的数据）
const props = defineProps({
  // currentRow：当前要编辑的行数据，null 表示新增模式
  currentRow: {
    type: Object as PropType<Nullable<TableData>>,
    default: () => null
  },
  // formSchema：表单字段配置数组，由父组件传入 allSchemas.formSchema
  formSchema: {
    type: Array as PropType<FormSchema[]>,
    default: () => []
  }
})

// rules：表单验证规则，每个字段对应一个必填验证
// reactive() 创建响应式对象，当规则变化时视图自动更新
const rules = reactive({
  title: [required()],
  author: [required()],
  importance: [required()],
  pageviews: [required()],
  display_time: [required()],
  content: [required()]
})

// useForm：表单 Hook，提供表单注册和操作方法
const { formRegister, formMethods } = useForm()
const { setValues, getFormData, getElFormExpose } = formMethods
//   setValues(data)       -> 设置表单字段值（编辑时填充数据）
//   getFormData()         -> 获取表单所有字段的值
//   getElFormExpose()     -> 获取 el-form 实例，可调用 validate() 等原生方法

// submit：提交表单，由父组件通过模板引用调用
// 先校验，校验通过后返回表单数据
const submit = async () => {
  // 获取 el-form 实例
  const elForm = await getElFormExpose()
  // 执行表单校验，校验失败时捕获错误（不抛到外部）
  const valid = await elForm?.validate().catch((err) => {
    console.log(err)
  })
  if (valid) {
    // 校验通过，获取表单数据并返回
    const formData = await getFormData()
    return formData
  }
}

// watch：监听 currentRow 的变化
// 当 currentRow 有值时（编辑模式），自动填充表单字段值
watch(
  () => props.currentRow,
  (currentRow) => {
    if (!currentRow) return // 新增模式下 currentRow 为 null，跳过
    setValues(currentRow) // 将行数据填充到表单各字段
  },
  {
    deep: true, // 深度监听，对象内部属性变化也能触发
    immediate: true // 立即执行一次，组件挂载时就能填充数据
  }
)

// defineExpose：将 submit 方法暴露给父组件
// 父组件通过 ref="writeRef" 引用子组件，可调用 writeRef.submit()
defineExpose({
  submit
})
</script>

<template>
  <!--
    Form 表单组件：
    :rules 传入验证规则
    @register 注册表单实例（useForm 内部通过此事件完成注册）
    :schema 传入字段配置，自动渲染表单项
  -->
  <Form :rules="rules" @register="formRegister" :schema="formSchema" />
</template>
