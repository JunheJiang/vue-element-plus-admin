<!--
  协议勾选组件 IAgree.vue
  功能：复选框 + 带链接的高亮文本，通常用于"同意用户协议"场景
  支持：自定义文本内容、可点击的协议链接（支持 URL 跳转和自定义回调）
  使用 v-model 双向绑定复选框的选中状态
-->
<script lang="ts" setup>
// ElCheckbox：Element Plus 复选框
import { ElCheckbox } from 'element-plus'
// Highlight：高亮组件，用于在文本中标记可点击的链接文字
import { Highlight } from '@/components/Highlight'
import { PropType, computed } from 'vue'
// LinkItem 类型定义：text（显示文本）、url（跳转地址）、onClick（点击回调）
import { LinkItem } from './types'

const props = defineProps({
  text: {
    type: String, // 复选框旁边的提示文本（如"我已阅读并同意..."）
    default: ''
  },
  link: {
    type: Array as PropType<LinkItem[]>, // 可点击的链接配置数组
    default: undefined
  }
})

const modelValue = defineModel<boolean>() // v-model 双向绑定复选框状态

// highlightKeys：从 link 数组中提取需要高亮的文字列表
const highlightKeys = computed(() => {
  return props.link?.map((item) => item.text) || []
})

// keyClick：点击高亮文字时的处理函数
const keyClick = (key: string) => {
  const linkItem = props.link?.find((item) => item.text === key)
  if (linkItem?.url) {
    window.open(linkItem.url) // 打开 URL
    return
  }
  if (linkItem?.onClick) {
    linkItem.onClick() // 执行自定义回调
  }
}
</script>

<template>
  <div class="flex items-center">
    <ElCheckbox v-model="modelValue" class="mr-0px!" />
    <Highlight class="ml-10px" :keys="highlightKeys" @click="keyClick">{{ text }}</Highlight>
  </div>
</template>
