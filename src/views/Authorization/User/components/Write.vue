<!--
  Write.vue - 用户新增/编辑表单子组件
  功能：接收父组件传入的 formSchema 和 currentRow，渲染表单并支持表单验证
  核心模式：
    - 通过 useForm Hook 注册 Form 组件，获取 setValues（回填数据）、getFormData（获取数据）、getElFormExpose（获取表单实例）
    - 通过 defineProps 接收父组件传入的 schema 和当前行数据
    - watch 监听 currentRow 变化，使用 setValues 回填数据实现编辑回显
    - defineExpose 暴露 submit 方法给父组件调用（父组件通过 ref 获取子组件实例）
    - 表单验证规则通过 useValidator 提供的 required 函数生成
-->
<script setup lang="ts">
// Form 组件：根据 schema 配置自动渲染表单字段，支持各种输入组件
import { Form, FormSchema } from '@/components/Form'
// useForm Hook：封装表单注册、值设置、数据获取、验证等操作
// formRegister: 将 Form 组件注册到 Hook
// formMethods: 包含 setValues(回填), getFormData(获取数据), getElFormExpose(获取 el-form 实例), setSchema(动态修改 schema)
import { useForm } from '@/hooks/web/useForm'
// Vue 类型和 API：PropType 定义复杂 prop 类型，reactive 声明响应式对象，watch 监听变化
import { PropType, reactive, watch } from 'vue'
// 类型定义：DepartmentUserItem 用户数据类型
import { DepartmentUserItem } from '@/api/department/types'
// 表单验证 Hook：提供 required(必填)、email(邮箱格式) 等验证规则生成器
import { useValidator } from '@/hooks/web/useValidator'

// required() 返回一个验证规则数组，例如 [{ required: true, message: '必填', trigger: 'blur' }]
const { required } = useValidator()

// ===== 组件 Props 定义 =====
// 父组件通过属性传递数据给子组件
const props = defineProps({
  currentRow: {
    type: Object as PropType<DepartmentUserItem>, // 当前行数据（编辑时回填用）
    default: () => undefined
  },
  formSchema: {
    type: Array as PropType<FormSchema[]>, // 表单字段配置数组，由父组件的 useCrudSchemas 生成
    default: () => []
  }
})

// ===== 表单验证规则 =====
// rules 对象映射字段名到验证规则数组
// required() 返回 [{ required: true, message: '请输入xxx', trigger: 'blur' }]
const rules = reactive({
  username: [required()], // 用户名必填
  account: [required()], // 账号必填
  'department.id': [required()] // 部门必填（点号路径表示嵌套字段）
})

// ===== useForm Hook =====
// formRegister: 传给 Form 组件的 @register 事件，用于注册表单实例
// formMethods: 包含表单操作方法
const { formRegister, formMethods } = useForm()
const { setValues, getFormData, getElFormExpose } = formMethods

// ===== submit 方法 =====
// 暴露给父组件调用，父组件通过 writeRef.submit() 触发
// async/await 异步处理表单验证和获取数据
const submit = async () => {
  // 获取 el-form 的 DOM 实例（Element Plus 原生表单实例）
  const elForm = await getElFormExpose()
  // 调用 el-form 的 validate 方法验证所有表单项
  // .catch 捕获验证失败的错误但不抛出，这样验证失败时返回 undefined
  const valid = await elForm?.validate().catch((err) => {
    console.log(err)
  })
  if (valid) {
    // 验证通过后获取表单数据
    const formData = await getFormData()
    return formData // 返回数据给父组件（即 save 方法中的 write?.submit() 的返回值）
  }
  // 验证不通过返回 undefined，父组件的 save 方法会因 if(!formData) 而跳过
}

// ===== 监听 currentRow 变化实现编辑回填 =====
// watch 第一个参数是函数，返回要监听的响应式数据
// 第二个参数是回调，当 currentRow 变化时触发
// config: { deep: true, immediate: true }
//   deep: true 深度监听对象内部变化
//   immediate: true 组件挂载时立即执行一次（用于编辑时初始回填）
watch(
  () => props.currentRow,
  (currentRow) => {
    if (!currentRow) return // 新增模式下 currentRow 为 undefined，跳过
    // setValues: 将数据回填到表单中，表单字段名需与数据 key 对应
    setValues(currentRow)
  },
  {
    deep: true,
    immediate: true
  }
)

// ===== expose 暴露方法给父组件 =====
// defineExpose 让父组件通过 ref 可以调用子组件的方法
// 父组件中：const writeRef = ref<ComponentRef<typeof Write>>() -> writeRef.value?.submit()
defineExpose({
  submit
})
</script>

<template>
  <!--
    Form 表单组件：根据 schema 自动渲染表单项
    :rules="rules" 验证规则
    @register="formRegister" 注册到 useForm Hook
    :schema="formSchema" 字段配置数组（来自父组件的 allSchemas.formSchema）
  -->
  <Form :rules="rules" @register="formRegister" :schema="formSchema" />
</template>
