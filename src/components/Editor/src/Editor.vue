<!--
  富文本编辑器组件 Editor.vue
  功能：基于 wangeditor 5 的富文本编辑器封装
  支持：v-model 双向绑定、自定义配置、国际化、工具栏、图片 base64 上传
  wangeditor 的编辑器实例必须使用 shallowRef（不追踪深层响应）以提高性能
-->
<script setup lang="ts">
// Vue 生命周期和响应式 API
import { onBeforeUnmount, computed, PropType, unref, nextTick, ref, watch, shallowRef } from 'vue'
// wangeditor for Vue：Editor 编辑器内容区、Toolbar 工具栏
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
// wangeditor 核心类型和函数
import { IDomEditor, IEditorConfig, i18nChangeLanguage } from '@wangeditor/editor'
// propTypes
import { propTypes } from '@/utils/propTypes'
// isNumber 判断
import { isNumber } from '@/utils/is'
// Element Plus 消息提示
import { ElMessage } from 'element-plus'
// 国际化 store，用于切换编辑器语言
import { useLocaleStore } from '@/store/modules/locale'

const localeStore = useLocaleStore()
const currentLocale = computed(() => localeStore.getCurrentLocale)

// 初始化 wangeditor 语言
i18nChangeLanguage(unref(currentLocale).lang)

const props = defineProps({
  editorId: propTypes.string.def('wangeEditor-1'), // 编辑器唯一 ID（支持多个编辑器共存）
  height: propTypes.oneOfType([Number, String]).def('500px'), // 编辑器高度
  editorConfig: {
    type: Object as PropType<IEditorConfig>, // 自定义编辑器配置（会与默认配置合并）
    default: () => undefined
  },
  modelValue: propTypes.string.def('') // v-model 绑定的 HTML 内容
})

const emit = defineEmits(['change', 'update:modelValue'])

// editorRef：编辑器实例，必须用 shallowRef（浅层响应式）避免 wangeditor 内部深层对象触发不必要的重渲染
const editorRef = shallowRef<IDomEditor>()

const valueHtml = ref('') // 编辑器内部 HTML 内容（用于 v-model 双向绑定）

// 监听外部 modelValue 变化 -> 同步到 valueHtml
watch(
  () => props.modelValue,
  (val: string) => {
    if (val === unref(valueHtml)) return
    valueHtml.value = val
  }
)

// 监听 valueHtml 变化 -> 发射 update 事件
watch(
  () => valueHtml.value,
  (val: string) => {
    emit('update:modelValue', val)
  }
)

// handleCreated：编辑器创建完成回调，保存实例并初始化内容
const handleCreated = (editor: IDomEditor) => {
  editorRef.value = editor
  valueHtml.value = props.modelValue
}

// editorConfig：合并默认配置和自定义配置
const editorConfig = computed((): IEditorConfig => {
  return Object.assign(
    {
      readOnly: false, // 非只读
      customAlert: (s: string, t: string) => {
        // 自定义警告提示方式，使用 ElMessage
        switch (t) {
          case 'success':
            ElMessage.success(s)
            break
          case 'info':
            ElMessage.info(s)
            break
          case 'warning':
            ElMessage.warning(s)
            break
          case 'error':
            ElMessage.error(s)
            break
          default:
            ElMessage.info(s)
            break
        }
      },
      autoFocus: false, // 不自动聚焦
      scroll: true, // 开启滚动
      uploadImgShowBase64: true // 图片上传转为 base64（无需后端）
    },
    props.editorConfig || {}
  )
})

// editorStyle：计算编辑器容器样式
const editorStyle = computed(() => ({
  height: isNumber(props.height) ? `${props.height}px` : props.height
}))

const handleChange = (editor: IDomEditor) => {
  emit('change', editor)
}

// 组件销毁前销毁编辑器实例，防止内存泄漏
onBeforeUnmount(() => {
  const editor = unref(editorRef.value)
  editor?.destroy()
})

// getEditorRef：异步获取编辑器实例（供父组件调用）
const getEditorRef = async (): Promise<IDomEditor> => {
  await nextTick()
  return unref(editorRef.value) as IDomEditor
}

defineExpose({ getEditorRef })
</script>

<template>
  <div class="border-1 border-solid border-[var(--el-border-color)] z-10">
    <!-- 工具栏 -->
    <Toolbar
      :editor="editorRef"
      :editorId="editorId"
      class="border-0 b-b-1 border-solid border-[var(--el-border-color)]"
    />
    <!-- 编辑器 -->
    <Editor
      v-model="valueHtml"
      :editorId="editorId"
      :defaultConfig="editorConfig"
      :style="editorStyle"
      @on-change="handleChange"
      @on-created="handleCreated"
    />
  </div>
</template>

<style src="@wangeditor/editor/dist/css/style.css"></style>
