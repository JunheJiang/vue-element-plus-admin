<!--
  useValidator Hook 演示页面
  功能：演示 useValidator 的各种表单校验规则用法
  展示：必填校验、长度范围校验、空格校验、特殊字符校验、交叉字段相等校验
-->
<script setup lang="ts">
import { ContentWrap } from '@/components/ContentWrap'
import { Form, FormSchema } from '@/components/Form'
// useValidator：表单校验 hook，提供 required、lengthRange、notSpace、notSpecialCharacters 等方法
import { useValidator } from '@/hooks/web/useValidator'
// useForm：表单管理 hook，提供表单注册和数据获取
import { useForm } from '@/hooks/web/useForm'
import { reactive } from 'vue'
// FormItemRule：Element Plus 的表单项校验规则类型
import { FormItemRule } from 'element-plus'

const { formRegister, formMethods } = useForm()
const { getFormData } = formMethods

// 从 useValidator 解构出各个校验方法
const { required, lengthRange, notSpace, notSpecialCharacters } = useValidator()

// formSchema：定义表单字段列表
const formSchema = reactive<FormSchema[]>([
  { field: 'field1', label: '必填', component: 'Input' },
  { field: 'field2', label: '长度范围', component: 'Input' },
  { field: 'field3', label: '不能有空格', component: 'Input' },
  { field: 'field4', label: '不能有特殊字符', component: 'Input' },
  { field: 'field5', label: '是否相等-值1', component: 'Input' },
  { field: 'field6', label: '是否相等-值2', component: 'Input' }
])

// rules：定义各个字段的校验规则
const rules = reactive<{ [key: string]: FormItemRule[] }>({
  field1: [required()], // 必填校验
  field2: [lengthRange({ min: 2, max: 5 })], // 长度在 2~5 之间
  field3: [notSpace()], // 不能有空格
  field4: [notSpecialCharacters()], // 不能有特殊字符
  field5: [
    {
      // 自定义异步校验：field5 的值必须等于 field6
      asyncValidator: async (_, val, callback) => {
        const formData = await getFormData()
        const { field6 } = formData
        if (val !== field6) {
          callback(new Error('两个值不相等'))
        } else {
          callback()
        }
      }
    }
  ]
})
</script>

<template>
  <ContentWrap title="useValidator">
    <!-- 渲染表单，注册 form，传入 schema 和 rules -->
    <Form :schema="formSchema" :rules="rules" @register="formRegister" />
  </ContentWrap>
</template>
