<!--
  Monaco 代码编辑器组件 CodeEditor.vue
  功能：基于 Monaco Editor（VS Code 核心）的代码编辑器封装
  支持：语法高亮、主题切换、语言选择、v-model 数据绑定、失去焦点事件
  通过 useMonacoEditor hook 管理编辑器的创建和操作
-->
<script setup lang="tsx">
// useMonacoEditor：封装了 Monaco Editor 的创建、更新、语言切换等操作
import { useMonacoEditor } from '@/hooks/web/useMonacoEditor'
import { onMounted, computed, watch, ref } from 'vue'
// Element Plus 表单组件：Select 下拉选择器、FormItem 表单项、Form 表单
import { ElSelect, ElOption, ElFormItem, ElForm } from 'element-plus'
// 语言选项和主题选项的配置数据
import { languageOptions, themeOptions } from './config/config'

// 使用 withDefaults + defineProps 语法（TypeScript 泛型方式）定义 props 及其默认值
const props = withDefaults(
  defineProps<{
    width?: string | number // 编辑器宽度
    height?: string | number // 编辑器高度
    languageSelector?: boolean // 是否显示语言选择器
    language?: string // 编辑器语言
    themeSelector?: boolean // 是否显示主题选择器
    theme?: string // 编辑器主题
    editorOption?: object // 编辑器额外配置项
    modelValue: string // v-model 绑定的代码内容
  }>(),
  {
    width: '100%',
    height: '100%',
    languageSelector: true,
    language: 'javascript',
    themeSelector: true,
    theme: 'vs-dark',
    editorOption: () => ({}),
    modelValue: ''
  }
)

const emits = defineEmits<{
  (e: 'blur'): void // 编辑器失去焦点事件
  (e: 'update:modelValue', val: string): void // v-model 更新事件
}>()

// monacoEditorStyle：计算编辑器的尺寸样式
const monacoEditorStyle = computed(() => ({
  width: typeof props.width === 'string' ? props.width : props.width + 'px',
  height: typeof props.height === 'string' ? props.height : props.height + 'px'
}))

// 从 useMonacoEditor hook 获取编辑器操作方法
const {
  monacoEditorRef, // 编辑器挂载的 DOM 引用
  createEditor, // 创建编辑器实例
  updateVal, // 更新编辑器内容
  updateOptions, // 更新编辑器配置
  getEditor, // 获取编辑器实例
  changeLanguage, // 切换语言
  changeTheme // 切换主题
} = useMonacoEditor(props.language)

// 组件挂载后创建编辑器，绑定事件
onMounted(() => {
  const monacoEditor = createEditor(props.editorOption)
  updateMonacoVal(props.modelValue)
  // 监听编辑器内容变化 -> 更新 v-model
  monacoEditor?.onDidChangeModelContent(() => {
    emits('update:modelValue', monacoEditor!.getValue())
  })
  // 监听编辑器失去焦点 -> 发射 blur 事件
  monacoEditor?.onDidBlurEditorText(() => {
    emits('blur')
  })
})

// 监听外部 modelValue 变化 -> 更新编辑器内容（避免循环更新）
watch(
  () => props.modelValue,
  () => {
    updateMonacoVal(props.modelValue)
  }
)

const localLanguage = ref(props.language) // 本地语言选择
watch(localLanguage, (newLanguage) => {
  changeLanguage(newLanguage)
})

const localTheme = ref(props.theme) // 本地主题选择
watch(localTheme, (newTheme) => {
  changeTheme(newTheme)
})

// updateMonacoVal：安全地更新编辑器内容（避免与编辑器自身的变化互相覆盖）
function updateMonacoVal(val: string) {
  if (val !== getEditor()?.getValue()) {
    updateVal(val)
  }
}

defineExpose({ updateOptions })
</script>

<template>
  <ElForm :inline="true">
    <ElFormItem v-if="languageSelector" label="language" class="w-30% mb-5px!">
      <ElSelect
        v-model="localLanguage"
        placeholder="Please select language"
        size="small"
        filterable
      >
        <ElOption
          v-for="item in languageOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </ElSelect>
    </ElFormItem>
    <ElFormItem v-if="themeSelector" label="theme" class="w-30% mb-5px!">
      <ElSelect v-model="localTheme" placeholder="Please select language" size="small" filterable>
        <ElOption
          v-for="item in themeOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </ElSelect>
    </ElFormItem>
  </ElForm>
  <div ref="monacoEditorRef" :style="monacoEditorStyle"></div>
</template>
