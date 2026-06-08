<!--
  信息提示组件 Infotip.vue
  功能：用于展示带标题的提示信息列表
  - 每项文本中的关键词可高亮并可点击
  - 支持自动编号
  - 使用 Highlight 组件实现关键词高亮
-->
<script setup lang="ts">
// PropType：TypeScript 类型推导
import { PropType } from 'vue'
// Highlight：高亮组件，用于在文本中标记可点击的关键词
import { Highlight } from '@/components/Highlight'
// 设计工具 hook：获取 CSS 类名前缀
import { useDesign } from '@/hooks/web/useDesign'
// propTypes：类型安全的 props 定义
import { propTypes } from '@/utils/propTypes'
// InfoTipSchema：每项提示信息的类型定义
import { InfoTipSchema } from './types'

const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('infotip')

// 定义 props
defineProps({
  title: propTypes.string.def(''), // 标题
  schema: {
    type: Array as PropType<Array<string | InfoTipSchema>>, // 内容数组，每项可以是字符串或 InfoTipSchema 对象
    required: true,
    default: () => []
  },
  showIndex: propTypes.bool.def(true), // 是否显示序号（1、2、3...）
  highlightColor: propTypes.string.def('var(--el-color-primary)') // 高亮颜色
})

const emit = defineEmits(['click']) // 点击高亮关键词时触发

const keyClick = (key: string) => {
  emit('click', key)
}
</script>

<template>
  <div
    :class="[
      prefixCls,
      'p-20px mb-20px border-1px border-solid border-[var(--el-color-primary)] bg-[var(--el-color-primary-light-9)]'
    ]"
  >
    <div v-if="title" :class="[`${prefixCls}__header`, 'flex items-center']">
      <Icon icon="vi-bi:exclamation-circle-fill" :size="22" color="var(--el-color-primary)" />
      <span :class="[`${prefixCls}__title`, 'pl-5px text-16px font-bold']">{{ title }}</span>
    </div>
    <div :class="`${prefixCls}__content`">
      <p v-for="(item, $index) in schema" :key="$index" class="text-14px mt-15px">
        <Highlight
          :keys="typeof item === 'string' ? [] : item.keys"
          :color="highlightColor"
          @click="keyClick"
        >
          {{ showIndex ? `${$index + 1}、` : '' }}{{ typeof item === 'string' ? item : item.label }}
        </Highlight>
      </p>
    </div>
  </div>
</template>
