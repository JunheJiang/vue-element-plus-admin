<!--
  错误页面组件 Error.vue
  功能：展示 404（页面不存在）、500（服务器错误）、403（无权限）三种错误状态
  根据 type 属性切换对应的错误图片、提示文字和按钮文本
-->
<script setup lang="ts">
// 导入三种错误类型的 SVG 图片
import pageError from '@/assets/svgs/404.svg'
import networkError from '@/assets/svgs/500.svg'
import noPermission from '@/assets/svgs/403.svg'
// propTypes：类型安全的 props 定义工具
import { propTypes } from '@/utils/propTypes'
// 国际化 hook，用于多语言文本翻译
import { useI18n } from '@/hooks/web/useI18n'

// 定义 ErrorMap 接口：每种错误类型包含 url（图片路径）、message（提示信息）、buttonText（按钮文字）
interface ErrorMap {
  url: string
  message: string
  buttonText: string
}

const { t } = useI18n()

// errorMap：错误类型配置映射表，key 为错误类型字符串
const errorMap: {
  [key: string]: ErrorMap
} = {
  '404': {
    url: pageError,
    message: t('error.pageError'), // "页面不存在"
    buttonText: t('error.returnToHome') // "返回首页"
  },
  '500': {
    url: networkError,
    message: t('error.networkError'), // "网络错误"
    buttonText: t('error.returnToHome')
  },
  '403': {
    url: noPermission,
    message: t('error.noPermission'), // "无权限"
    buttonText: t('error.returnToHome')
  }
}

// props：type 指定错误类型，必须是 '404'/'500'/'403' 之一，默认 404
const props = defineProps({
  type: propTypes.string.validate((v: string) => ['404', '500', '403'].includes(v)).def('404')
})

// 事件：errorClick，点击按钮时触发，传递当前错误类型
const emit = defineEmits(['errorClick'])

const btnClick = () => {
  emit('errorClick', props.type)
}
</script>

<template>
  <!-- flex 居中布局 -->
  <div class="flex justify-center">
    <div class="text-center">
      <!-- 根据 type 显示对应的错误图片 -->
      <img width="350" :src="errorMap[type].url" alt="" />
      <!-- 错误描述文本 -->
      <div class="text-14px text-[var(--el-color-info)]">{{ errorMap[type].message }}</div>
      <!-- 操作按钮 -->
      <div class="mt-20px">
        <BaseButton type="primary" @click="btnClick">{{ errorMap[type].buttonText }}</BaseButton>
      </div>
    </div>
  </div>
</template>
