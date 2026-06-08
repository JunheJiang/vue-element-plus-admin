<!--
  Write.vue - 独立页面模式下使用的表单组件
  与 Dialog 模式下的 Write.vue 功能相同，但：
  1. 表单 schema 在此组件内部直接定义（而不是由父组件传入）
  2. 使用了 wangEditor 富文本编辑器，并监听了 onChange 事件同步内容
-->

<script setup lang="ts">
import { Form, FormSchema } from '@/components/Form'
import { useForm } from '@/hooks/web/useForm'
import { PropType, reactive, watch } from 'vue'
import { TableData } from '@/api/table/types'
import { useI18n } from '@/hooks/web/useI18n'
import { useValidator } from '@/hooks/web/useValidator'
// IDomEditor：wangEditor 富文本编辑器的类型定义
import { IDomEditor } from '@wangeditor/editor'

// useValidator：获取验证规则工具，required() 返回必填规则
const { required } = useValidator()

// defineProps：接收父组件传入的数据（编辑模式时传入 currentRow）
const props = defineProps({
  currentRow: {
    type: Object as PropType<Nullable<TableData>>,
    default: () => null
  }
})

// useI18n：国际化
const { t } = useI18n()

// useForm：表单 Hook，提供表单注册和操作方法
const { formRegister, formMethods } = useForm()
const { setValues, getFormData, getElFormExpose, setSchema } = formMethods
//   setSchema() 可以动态修改字段配置，此处用于更新富文本编辑器的默认内容

// schema：表单字段配置，在本组件内直接定义（区别于 Dialog 模式由父组件传入）
const schema = reactive<FormSchema[]>([
  {
    field: 'title',
    label: t('exampleDemo.title'),
    component: 'Input',
    formItemProps: {
      rules: [required()] // 表单项级别的验证规则（也可以在組件的 rules 中统一定义）
    },
    colProps: { span: 24 }
  },
  {
    field: 'author',
    label: t('exampleDemo.author'),
    component: 'Input',
    formItemProps: { rules: [required()] }
  },
  {
    field: 'display_time',
    label: t('exampleDemo.displayTime'),
    component: 'DatePicker',
    componentProps: {
      type: 'datetime',
      valueFormat: 'YYYY-MM-DD HH:mm:ss'
    },
    formItemProps: { rules: [required()] }
  },
  {
    field: 'importance',
    label: t('exampleDemo.importance'),
    component: 'Select',
    formItemProps: { rules: [required()] },
    componentProps: {
      options: [
        { label: '重要', value: 3 },
        { label: '良好', value: 2 },
        { label: '一般', value: 1 }
      ]
    }
  },
  {
    field: 'pageviews',
    label: t('exampleDemo.pageviews'),
    component: 'InputNumber',
    value: 0,
    formItemProps: { rules: [required()] }
  },
  {
    field: 'content',
    component: 'Editor',
    colProps: { span: 24 },
    componentProps: {
      defaultHtml: '', // 富文本编辑器的初始 HTML 内容
      // @ts-ignore
      onChange: (edit: IDomEditor) => {
        // 当富文本内容变化时，同步更新到表单的 content 字段
        setValues({ content: edit.getHtml() })
      }
    },
    label: t('exampleDemo.content')
  }
])

// rules：表单整体验证规则（另一种写法，也可直接在 formItemProps 中配置）
const rules = reactive({
  title: [required()],
  author: [required()],
  importance: [required()],
  pageviews: [required()],
  display_time: [required()],
  content: [required()]
})

// submit：提交表单，供父组件调用
const submit = async () => {
  const elForm = await getElFormExpose()
  const valid = await elForm?.validate().catch((err) => {
    console.log(err)
  })
  if (valid) {
    const formData = await getFormData()
    return formData
  }
}

// watch：监听 currentRow 变化，编辑模式下填充表单数据并更新富文本内容
watch(
  () => props.currentRow,
  (currentRow) => {
    if (!currentRow) return
    // 填充普通表字段
    setValues(currentRow)
    // 特别处理富文本编辑器：通过 setSchema 动态修改字段的 defaultHtml
    setSchema([
      {
        field: 'content',
        path: 'componentProps.defaultHtml', // 指定要修改的属性路径
        value: currentRow.content // 将当前行的 content 设为初始 HTML
      }
    ])
  },
  {
    deep: true,
    immediate: true
  }
)

// defineExpose：暴露 submit() 方法供父组件调用
defineExpose({
  submit
})
</script>

<template>
  <!--
    Form 组件：
    :rules 验证规则
    @register 注册表单实例
    :schema 字段配置
  -->
  <Form :rules="rules" @register="formRegister" :schema="schema" />
</template>
