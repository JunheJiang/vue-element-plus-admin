<script setup lang="ts">
// ============================================================
// Echart 组件 — ECharts 图表封装
// 基于 Apache ECharts 的 Vue 组件化封装
// 核心功能：
// 1. 通过 options prop 传入 ECharts 配置
// 2. 支持自适应大小（监听窗口 resize）
// 3. 支持暗黑/亮色主题自动切换
// 4. 支持过渡动画后重新调整尺寸
// 5. 支持 keep-alive 缓存激活时刷新
// ============================================================
import type { EChartsOption } from 'echarts'
import echarts from '@/plugins/echarts'
import { debounce } from 'lodash-es'
import 'echarts-wordcloud' // 词云插件（扩展 ECharts 功能）
import { propTypes } from '@/utils/propTypes'
import { computed, PropType, ref, unref, watch, onMounted, onBeforeUnmount, onActivated } from 'vue'
import { useAppStore } from '@/store/modules/app'
import { isString } from '@/utils/is'
import { useDesign } from '@/hooks/web/useDesign'

const { getPrefixCls, variables } = useDesign()

const prefixCls = getPrefixCls('echart')

const appStore = useAppStore()

const props = defineProps({
  options: {
    // ECharts 配置项（必传）
    type: Object as PropType<EChartsOption>,
    required: true
  },
  width: propTypes.oneOfType([Number, String]).def('100%'), // 图表宽度
  height: propTypes.oneOfType([Number, String]).def('500px') // 图表高度
})

// 当前是否为暗黑主题
const isDark = computed(() => appStore.getIsDark)

/**
 * 计算主题
 * 暗黑模式 -> true（使用 ECharts 内置暗色主题）
 * 亮色模式 -> 'auto'（根据系统偏好自适应）
 */
const theme = computed(() => {
  return unref(isDark) ? true : 'auto'
})

// 合并后的 options（添加 darkMode 配置）
const options = computed(() => {
  return Object.assign(props.options, {
    darkMode: unref(theme)
  })
})

// DOM 元素引用
const elRef = ref<ElRef>()

// ECharts 实例引用
let echartRef: Nullable<echarts.ECharts> = null

// 布局容器元素引用（用于监听侧边栏折叠动画）
const contentEl = ref<Element>()

// 容器样式
const styles = computed(() => {
  const width = isString(props.width) ? props.width : `${props.width}px`
  const height = isString(props.height) ? props.height : `${props.height}px`
  return { width, height }
})

/**
 * 初始化 ECharts 图表
 * 创建 ECharts 实例并设置配置项
 */
const initChart = () => {
  if (unref(elRef) && props.options) {
    echartRef = echarts.init(unref(elRef) as HTMLElement)
    echartRef?.setOption(unref(options))
  }
}

// 监听 options 变化，动态更新图表
watch(
  () => options.value,
  (options) => {
    if (echartRef) {
      echartRef?.setOption(options)
    }
  },
  {
    deep: true // 深度监听，配置项内部变化也能触发
  }
)

// 防抖处理窗口 resize
const resizeHandler = debounce(() => {
  if (echartRef) {
    echartRef.resize()
  }
}, 100)

/**
 * 监听布局容器的过渡动画结束事件
 * 当侧边栏折叠/展开导致内容区域宽度变化时，
 * ECharts 需要重新调整尺寸以适应新的容器大小
 */
const contentResizeHandler = async (e: TransitionEvent) => {
  if (e.propertyName === 'width') {
    resizeHandler()
  }
}

onMounted(() => {
  // 使用 setTimeout 确保 DOM 渲染完成后初始化
  setTimeout(() => {
    initChart()
  }, 0)

  // 监听窗口大小变化
  window.addEventListener('resize', resizeHandler)

  // 监听内容区域过渡动画结束事件
  contentEl.value = document.getElementsByClassName(`${variables.namespace}-layout-content`)[0]
  unref(contentEl) &&
    (unref(contentEl) as Element).addEventListener('transitionend', contentResizeHandler)
})

// 组件销毁时移除事件监听
onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeHandler)
  unref(contentEl) &&
    (unref(contentEl) as Element).removeEventListener('transitionend', contentResizeHandler)
})

// keep-alive 缓存激活时重新调整尺寸
onActivated(() => {
  if (echartRef) {
    echartRef.resize()
  }
})
</script>

<template>
  <!-- ECharts 挂载容器：一个空的 div，ECharts 会在此创建 canvas -->
  <div ref="elRef" :class="[$attrs.class, prefixCls]" :style="styles"></div>
</template>
