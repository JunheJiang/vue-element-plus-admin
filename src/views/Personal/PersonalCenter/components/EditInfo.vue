<script lang="ts" setup>
// ─── 子组件：编辑基本信息 ───
// defineProps 接收父组件传递的数据
// defineEmits 向父组件发送事件（本组件未使用，但常见模式如下）
//   const emit = defineEmits<{ (e: 'save-success'): void }>()
//   emit('save-success')  → 父组件 @save-success="handler"

// FormSchema：项目中封装好的表单配置 schema（字段名/标签/组件类型）
// Form：自动根据 schema 渲染的表单组件
import { FormSchema, Form } from '@/components/Form'
import { useForm } from '@/hooks/web/useForm'
import { useValidator } from '@/hooks/web/useValidator'
import { reactive, ref, watch } from 'vue'
import { ElDivider, ElMessage, ElMessageBox } from 'element-plus'

// ─── defineProps：声明 Props ───
// 运行时声明：defineProps({ key: { type, default, required } })
// 纯类型声明：defineProps<{ userInfo: Record<string, any> }>()
// 两者不可混用
const props = defineProps({
  userInfo: {
    type: Object,
    default: () => ({})
    // ⚠️ default 用函数返回 {} 而非直接写 {}
    // 因为 default 是引用类型，函数确保每个实例独享一份
  }
})
// props.userInfo 在模板中直接用，JS 中通过 props.userInfo 读取

// useValidator 返回校验函数
// 解构赋值：从 hook 返回值中提取 4 个函数
const { required, phone, maxlength, email } = useValidator()

// ─── reactive：深层响应式对象 ───
// 和 ref 的区别：
//   ref       → 包装基本类型或对象，.value 读写
//   reactive → 包装对象，直接 .key 读写
// 这里用 reactive<FormSchema[]>([]) 泛型标注数组元素类型
const formSchema = reactive<FormSchema[]>([
  {
    field: 'realName', // 绑定字段名 → v-model 绑定到 form 数据的 realName 属性
    label: '昵称', // 表单标签文本
    component: 'Input', // 使用的组件类型（字符串映射）
    colProps: { span: 24 } // Element Plus 布局：占 24 列（一整行）
  },
  {
    field: 'phoneNumber',
    label: '手机号码',
    component: 'Input',
    colProps: { span: 24 }
  },
  {
    field: 'email',
    label: '邮箱',
    component: 'Input',
    colProps: { span: 24 }
  }
])

// 校验规则配置
const rules = reactive({
  realName: [required(), maxlength(50)],
  // required() 返回一个校验规则对象 { required: true, message: '...' }
  // maxlength(50) 返回 { maxlength: 50, message: '...' }
  phoneNumber: [phone()],
  email: [email()]
})

// ─── useForm hook ───
// formRegister → 传给模板 <Form @register="formRegister">，用于内部注册
// formMethods  → 返回 setValues, getElFormExpose, getFormData 等操作函数
const { formRegister, formMethods } = useForm()
const { setValues, getElFormExpose } = formMethods

// ─── watch：侦听 Props 变化 ───
// watch(数据源, 回调, 选项)
watch(
  () => props.userInfo, // 数据源：getter 函数，侦听 props.userInfo 的变化
  (value) => {
    // 回调：value 是最新值
    setValues(value) // 把父组件传入的数据填充到表单中
  },
  {
    immediate: true, // 立即执行一次（组件初始化时就填充数据）
    deep: true // 深度侦听：对象内部属性变化也触发
  }
)

const saveLoading = ref(false)
const save = async () => {
  // getElFormExpose() → 获取 Element Plus 表单实例暴露的方法
  // await：因为 hook 内部可能异步注册
  const elForm = await getElFormExpose()

  // elForm?.validate() 可选链调用
  // Element Plus 表单校验，返回 Promise
  // .catch() 捕获校验失败，否则 try/catch 会抛出异常
  const valid = await elForm?.validate().catch((err) => {
    console.log(err)
  })
  if (valid) {
    // ElMessageBox.confirm → 确认弹窗（Promise 风格）
    // .then() 确认时执行，.catch() 取消时执行
    ElMessageBox.confirm('是否确认修改?', '提示', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(async () => {
        try {
          saveLoading.value = true
          // 这里可以调用修改用户信息接口
          ElMessage.success('修改成功')
        } catch (error) {
          console.log(error)
        } finally {
          // finally：无论 try/catch 是否异常都会执行
          saveLoading.value = false
        }
      })
      .catch(() => {}) // 用户点"取消"时静默处理
  }
}
</script>

<template>
  <!--
  ══════════════════════════════════════════════════════════════════
  ⭐ @register — 组件通讯的典型模式
  ══════════════════════════════════════════════════════════════════

  <Form :rules="rules" @register="formRegister" :schema="formSchema" />

  这里的 @register 是项目的 Form 组件自定义的事件，并非原生 DOM 事件。
  它的工作流程是：

  ┌──────────────────────────────────────────────────────────────┐
  │ 1. 子组件 Form 内部 onMounted 时 emit('register', instance) │
  │ 2. 父组件 @register="formRegister" 捕获该事件                │
  │ 3. formRegister(instance) 内部保存 instance 到 formMethods   │
  │ 4. 后续父组件用 formMethods.setValues() 等操作子组件        │
  └──────────────────────────────────────────────────────────────┘

  这种模式比 ref 更灵活：
  - 避免了 ref 的时序问题（子组件 onMounted 后才暴露）
  - 分离了"注册"和"使用"两个阶段

  事件命名规则：
  - emit 时用 camelCase：  emit('register', instance)
  - 模板中用 kebab-case： @register="formRegister"
  ══════════════════════════════════════════════════════════════════
  -->

  <Form :rules="rules" @register="formRegister" :schema="formSchema" />
  <!--
  :rules="rules"        → 把本组件定义的校验规则传给 Form 组件
  :schema="formSchema"  → 把表单字段配置传给 Form，驱动自动渲染
  @register="..."       → 见上方 ⭐ 说明
  -->

  <ElDivider />

  <BaseButton type="primary" @click="save">保存</BaseButton>
  <!--
  @click="save"
  点击 → 调用脚本中的 save 方法
  方法名后不加括号，Vue 自动传入原生 event 对象作为第一个参数

  如果 save 需要额外参数：
    @click="save(id)"         → 会立即执行！不对
    @click="() => save(id)"   → 正确：包装成箭头函数
  -->
</template>
