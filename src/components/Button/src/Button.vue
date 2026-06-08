<script setup lang="ts">
// ============================================================
// BaseButton 组件 — 基于 Element Plus ElButton 的二次封装
// 核心功能：自动应用主题色（primary 按钮使用全局主题色）
// 当 type=primary 时，按钮颜色跟随全局主题配置变化
// ============================================================
import { useDesign } from '@/hooks/web/useDesign'
import { ElButton, ComponentSize, ButtonType } from 'element-plus'
import { PropType, Component, computed, unref } from 'vue'
import { useAppStore } from '@/store/modules/app'

// 获取应用状态，用于读取主题配置
const appStore = useAppStore()

// 计算属性：获取当前主题色
const getTheme = computed(() => appStore.getTheme)

const { getPrefixCls } = useDesign()

const prefixCls = getPrefixCls('button')

const props = defineProps({
  size: {
    // 按钮尺寸 ComponentSize 为字符串类型数据
    type: String as PropType<ComponentSize>,
    default: undefined
  },
  type: {
    // 按钮类型
    type: String as PropType<ButtonType>,
    default: 'default'
  },
  disabled: { type: Boolean, default: false }, // 是否禁用
  plain: { type: Boolean, default: false }, // 是否朴素按钮
  text: { type: Boolean, default: false }, // 是否文字按钮
  bg: { type: Boolean, default: false }, // 文字按钮是否带背景
  link: { type: Boolean, default: false }, // 是否链接按钮
  round: { type: Boolean, default: false }, // 是否圆角
  circle: { type: Boolean, default: false }, // 是否圆形
  loading: { type: Boolean, default: false }, // 是否加载中
  loadingIcon: {
    // 加载图标
    type: [String, Object] as PropType<string | Component>,
    default: undefined
  },
  icon: {
    // 图标
    //数组里大写：JS 原生构造函数（Vue 运行时校验，浏览器 / 运行阶段生效）
    //String / Number / Boolean / Object / Array / Function
    //PropType<> 里小写：TS 原生基础类型（编译阶段做类型检查）
    //string / number / boolean / object / Array / Function
    type: [String, Object] as PropType<string | Component>,
    default: undefined
  },
  autofocus: { type: Boolean, default: false }, // 是否自动聚焦
  nativeType: {
    // 原生按钮类型
    type: String as PropType<'button' | 'submit' | 'reset'>,
    default: 'button'
  },
  autoInsertSpace: { type: Boolean, default: false }, // 是否自动插入空格
  color: { type: String, default: '' }, // 自定义颜色
  darker: { type: Boolean, default: false }, // 是否深色模式
  tag: {
    // 自定义标签名
    type: [String, Object] as PropType<string | Component>,
    default: 'button'
  }
})

const emits = defineEmits(['click'])

/**
 * 计算按钮颜色
 * 当 type=primary 且非 link 模式时，使用全局主题色 elColorPrimary
 */
const color = computed(() => {
  const { type, link } = props
  if (type === 'primary' && !link) {
    return unref(getTheme).elColorPrimary
  }
  return ''
})

/**
 * 计算按钮样式
 * primary 类型按钮需要设置文字颜色为白色
 */
const style = computed(() => {
  const { type, link } = props
  if (type === 'primary' && !link) {
    return '--el-button-text-color: #fff; --el-button-hover-text-color: #fff'
  }
  return ''
})
</script>

<template>
  <ElButton
    :class="`${prefixCls} color-#fff`"
    v-bind="{ ...props }"
    :color="color"
    :style="style"
    @click="() => emits('click')"
  >
    <!-- 默认插槽：按钮文本 -->
    <slot></slot>
    <!-- icon 插槽 -->
    <slot name="icon"></slot>
    <!-- loading 插槽 -->
    <slot name="loading"></slot>
  </ElButton>
</template>
