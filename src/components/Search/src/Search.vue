<script setup lang="tsx">
// ============================================================
// Search 组件 — 基于 Form 组件的搜索表单封装
// 专用于列表页面的搜索功能区，提供：
// 1. 基于 schema 配置的表单项自动渲染
// 2. 搜索/重置按钮（支持 inline 和 bottom 两种布局）
// 3. 表单展开/折叠（showExpand）
// 4. 自动过滤空值项
// 5. 远程加载选项数据
// 6. 表单验证（搜索前校验）
// ============================================================
import { Form, FormSchema, FormSetProps } from '@/components/Form'
import { PropType, computed, unref, ref, watch, onMounted } from 'vue'
import { propTypes } from '@/utils/propTypes'
import { useForm } from '@/hooks/web/useForm'
import { findIndex } from '@/utils'
import { cloneDeep, set } from 'lodash-es'
import { initModel } from '@/components/Form/src/helper'
import ActionButton from './components/ActionButton.vue'
import { SearchProps } from './types'
import { FormItemProp } from 'element-plus'
import { isObject, isEmptyVal } from '@/utils/is'

const props = defineProps({
  schema: {
    // 配置驱动的表单结构数组
    type: Array as PropType<FormSchema[]>,
    default: () => []
  },
  isCol: propTypes.bool.def(false), // 是否使用栅格布局
  labelWidth: propTypes.oneOfType([String, Number]).def('auto'), // 标签宽度
  layout: propTypes.string // 按钮位置：inline(行内) / bottom(底部)
    .validate((v: string) => ['inline', 'bottom'].includes(v))
    .def('inline'),
  buttonPosition: propTypes.string // 底部按钮对齐方式
    .validate((v: string) => ['left', 'center', 'right'].includes(v))
    .def('center'),
  showSearch: propTypes.bool.def(true), // 是否显示搜索按钮
  showReset: propTypes.bool.def(true), // 是否显示重置按钮
  showExpand: propTypes.bool.def(false), // 是否显示展开/折叠
  expandField: propTypes.string.def(''), // 展开/折叠的界限字段名
  inline: propTypes.bool.def(true), // 是否行内模式
  removeNoValueItem: propTypes.bool.def(true), // 搜索时是否去除空值项
  model: {
    // 表单数据
    type: Object as PropType<Recordable>,
    default: () => ({})
  },
  searchLoading: propTypes.bool.def(false), // 搜索按钮的 loading
  resetLoading: propTypes.bool.def(false) // 重置按钮的 loading
})

const emit = defineEmits(['search', 'reset', 'register', 'validate'])

// 搜索区域是否展开（折叠时只显示到 expandField 之前的字段）
const visible = ref(true)

// 表单数据
const formModel = ref<Recordable>(props.model)

/**
 * 计算属性：生成最终的 schema
 * 1. 如果启用 showExpand 且未展开，将 expandField 之后的字段标记 hidden
 * 2. 如果 layout=inline，在 schema 末尾追加一个按钮项
 *    按钮项使用 formItemProps.slots.default 嵌入 ActionButton
 */
const newSchema = computed(() => {
  const propsComputed = unref(getProps)
  let schema: FormSchema[] = cloneDeep(propsComputed.schema)

  // 展开/折叠逻辑
  if (propsComputed.showExpand && propsComputed.expandField && !unref(visible)) {
    const index = findIndex(schema, (v: FormSchema) => v.field === propsComputed.expandField)
    schema.map((v, i) => {
      v.hidden = i >= index
      return v
    })
  }

  // inline 布局：在 schema 末尾追加按钮项
  if (propsComputed.layout === 'inline') {
    schema = schema.concat([
      {
        field: 'action', // 虚拟字段（没有实际数据绑定）
        formItemProps: {
          labelWidth: '0px',
          slots: {
            default: () => {
              return (
                <div>
                  <ActionButton
                    showSearch={propsComputed.showSearch}
                    showReset={propsComputed.showReset}
                    showExpand={propsComputed.showExpand}
                    searchLoading={propsComputed.searchLoading}
                    resetLoading={propsComputed.resetLoading}
                    visible={visible.value}
                    onExpand={setVisible}
                    onReset={reset}
                    onSearch={search}
                  />
                </div>
              )
            },
            // label 插槽：返回空 span 占位，保持对齐
            label: () => {
              return <span>&nbsp;</span>
            }
          }
        }
      }
    ])
  }
  return schema
})

// 使用 useForm Hook 获取表单操作方法
const { formRegister, formMethods } = useForm()
const { getElFormExpose, getFormData, getFormExpose } = formMethods

// useSearch 传入的外部 props
const outsideProps = ref<SearchProps>({})
const mergeProps = ref<SearchProps>({})

// 合并 props 计算属性
const getProps = computed(() => {
  const propsObj = { ...props }
  Object.assign(propsObj, unref(mergeProps))
  return propsObj
})

// 动态设置 props
const setProps = (props: SearchProps = {}) => {
  mergeProps.value = Object.assign(unref(mergeProps), props)
  outsideProps.value = props as any
}

const schemaRef = ref<FormSchema[]>([])

// 监听 schema 变化，重新初始化 formModel
watch(
  () => unref(newSchema),
  async (schema = []) => {
    formModel.value = initModel(schema, unref(formModel))
    schemaRef.value = schema
  },
  {
    immediate: true,
    deep: true
  }
)

/**
 * 过滤空值项
 * 搜索时只传递有值的参数，避免后端接收大量空参
 * 递归处理：对象类型需判断内部是否有值
 */
const filterModel = async () => {
  const model = await getFormData()
  if (unref(getProps).removeNoValueItem) {
    return Object.keys(model).reduce((prev, next) => {
      const value = model[next]
      if (!isEmptyVal(value)) {
        if (isObject(value)) {
          if (Object.keys(value).length > 0) {
            prev[next] = value
          }
        } else {
          prev[next] = value
        }
      }
      return prev
    }, {})
  }
  return model
}

// 搜索：先验证表单，验证通过后发射 search 事件
const search = async () => {
  const elFormExpose = await getElFormExpose()
  await elFormExpose?.validate(async (isValid) => {
    if (isValid) {
      const model = await filterModel()
      emit('search', model)
    }
  })
}

// 重置：重置表单字段并发射 reset 事件
const reset = async () => {
  const elFormExpose = await getElFormExpose()
  elFormExpose?.resetFields()
  const model = await filterModel()
  emit('reset', model)
}

// 底部按钮样式
const bottomButtonStyle = computed(() => {
  return {
    textAlign: unref(getProps).buttonPosition as unknown as 'left' | 'center' | 'right'
  }
})

// 切换展开/折叠状态
const setVisible = async () => {
  visible.value = !unref(visible)
}

// 修改 schema 属性
const setSchema = (schemaProps: FormSetProps[]) => {
  const { schema } = unref(getProps)
  for (const v of schema) {
    for (const item of schemaProps) {
      if (v.field === item.field) {
        set(v, item.path, item.value)
      }
    }
  }
}

// 表单赋值
const setValues = async (data: Recordable = {}) => {
  formModel.value = Object.assign(props.model, unref(formModel), data)
  const formExpose = await getFormExpose()
  formExpose?.setValues(data)
}

// 删除表单项
const delSchema = (field: string) => {
  const { schema } = unref(getProps)
  const index = findIndex(schema, (v: FormSchema) => v.field === field)
  if (index > -1) {
    schema.splice(index, 1)
  }
}

// 添加表单项
const addSchema = (formSchema: FormSchema, index?: number) => {
  const { schema } = unref(getProps)
  if (index !== void 0) {
    schema.splice(index, 0, formSchema)
    return
  }
  schema.push(formSchema)
}

// 默认暴露的方法
const defaultExpose = {
  getElFormExpose,
  setProps,
  setSchema,
  setValues,
  delSchema,
  addSchema,
  getFormData
}

onMounted(() => {
  emit('register', defaultExpose)
})

defineExpose(defaultExpose)

// 表单验证事件转发
const onFormValidate = (prop: FormItemProp, isValid: boolean, message: string) => {
  emit('validate', prop, isValid, message)
}
</script>

<template>
  <!--
    使用 Form 组件渲染搜索表单
    hide-required-asterisk: 搜索表单通常没有必填标记
  -->
  <Form
    :model="formModel"
    :is-custom="false"
    :label-width="getProps.labelWidth"
    hide-required-asterisk
    :inline="getProps.inline"
    :is-col="getProps.isCol"
    :schema="schemaRef"
    @register="formRegister"
    @validate="onFormValidate"
  />

  <!-- bottom 布局：按钮放在表单下方独立一行 -->
  <template v-if="layout === 'bottom'">
    <div :style="bottomButtonStyle">
      <ActionButton
        :show-reset="getProps.showReset"
        :show-search="getProps.showSearch"
        :show-expand="getProps.showExpand"
        :search-loading="getProps.searchLoading"
        :reset-loading="getProps.resetLoading"
        :visible="visible"
        @expand="setVisible"
        @reset="reset"
        @search="search"
      />
    </div>
  </template>
</template>
