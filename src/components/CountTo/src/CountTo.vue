<!--
  数字滚动动画组件 CountTo.vue
  功能：从起始值 (startVal) 平滑动画过渡到结束值 (endVal)
  支持：缓动函数、千分位分隔符、小数位数、前缀/后缀、倒计时模式
  使用 requestAnimationFrame 驱动动画循环，性能优秀
-->
<script setup lang="ts">
// reactive 响应式状态、computed 计算属性、watch 监听、onMounted 生命周期、unref 解包、toRef 转为 ref、PropType 类型推导
import { reactive, computed, watch, onMounted, unref, toRef, PropType } from 'vue'
// isNumber：判断值是否为数字
import { isNumber } from '@/utils/is'
// propTypes：类型安全的 props 定义工具
import { propTypes } from '@/utils/propTypes'
// 设计工具 hook：获取 CSS 类名前缀
import { useDesign } from '@/hooks/web/useDesign'

const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('count-to')

// 定义组件 props
const props = defineProps({
  startVal: propTypes.number.def(0), // 起始值
  endVal: propTypes.number.def(2021), // 结束值
  duration: propTypes.number.def(3000), // 动画持续时间（毫秒），默认 3 秒
  autoplay: propTypes.bool.def(true), // 是否自动播放动画
  decimals: propTypes.number.validate((value: number) => value >= 0).def(0), // 小数位数（必须 >= 0）
  decimal: propTypes.string.def('.'), // 小数点符号
  separator: propTypes.string.def(','), // 千分位分隔符
  prefix: propTypes.string.def(''), // 数字前缀（如 "$"）
  suffix: propTypes.string.def(''), // 数字后缀（如 "元"）
  useEasing: propTypes.bool.def(true), // 是否使用缓动效果
  easingFn: {
    // 缓动函数：(t) 当前时间, (b) 起始值, (c) 变化量, (d) 总时长
    // 默认使用"指数衰减"缓动算法
    type: Function as PropType<(t: number, b: number, c: number, d: number) => number>,
    default(t: number, b: number, c: number, d: number) {
      return (c * (-Math.pow(2, (-10 * t) / d) + 1) * 1024) / 1023 + b
    }
  }
})

// 定义事件：mounted 挂载完成、callback 动画结束回调
const emit = defineEmits(['mounted', 'callback'])

/**
 * formatNumber：格式化数字显示
 * - 保留指定位数小数
 * - 添加千分位分隔符
 * - 拼装前缀和后缀
 */
const formatNumber = (num: number | string) => {
  const { decimals, decimal, separator, suffix, prefix } = props
  num = Number(num).toFixed(decimals) // 保留小数位数
  num += ''
  const x = num.split('.')
  let x1 = x[0]
  const x2 = x.length > 1 ? decimal + x[1] : ''
  const rgx = /(\d+)(\d{3})/ // 正则：匹配千分位
  // 循环插入千分位分隔符
  if (separator && !isNumber(separator)) {
    while (rgx.test(x1)) {
      x1 = x1.replace(rgx, '$1' + separator + '$2')
    }
  }
  return prefix + x1 + x2 + suffix
}

// state：组件内部响应式状态，存储动画过程中的各种变量
const state = reactive<{
  localStartVal: number // 局部起始值（可能被暂停/恢复影响）
  printVal: number | null // 当前动画帧计算出的数值
  displayValue: string // 最终显示在界面上的格式化字符串
  paused: boolean // 是否暂停
  localDuration: number | null // 局部动画时长（暂停恢复后可能缩短）
  startTime: number | null // 动画开始的时间戳
  timestamp: number | null // 当前帧的时间戳
  rAF: any // requestAnimationFrame 的 ID
  remaining: number | null // 剩余动画时间
}>({
  localStartVal: props.startVal,
  displayValue: formatNumber(props.startVal),
  printVal: null,
  paused: false,
  localDuration: props.duration,
  startTime: null,
  timestamp: null,
  remaining: null,
  rAF: null
})

// 将 state.displayValue 转为 ref，用于模板直接绑定
const displayValue = toRef(state, 'displayValue')

// 组件挂载后：如果 autoplay 为 true 则自动开始动画，并发射 mounted 事件
onMounted(() => {
  if (props.autoplay) {
    start()
  }
  emit('mounted')
})

// getCountDown：计算属性，判断当前是否为倒计时模式（起始值 > 结束值）
const getCountDown = computed(() => {
  return props.startVal > props.endVal
})

// 监听 startVal 或 endVal 变化：如果 autoplay 为 true，则重新开始动画
watch([() => props.startVal, () => props.endVal], () => {
  if (props.autoplay) {
    start()
  }
})

/**
 * start：开始动画（使用 requestAnimationFrame 驱动）
 */
const start = () => {
  const { startVal, duration } = props
  state.localStartVal = startVal
  state.startTime = null
  state.localDuration = duration
  state.paused = false
  state.rAF = requestAnimationFrame(count)
}

/**
 * pauseResume：切换暂停/恢复状态
 */
const pauseResume = () => {
  if (state.paused) {
    resume()
    state.paused = false
  } else {
    pause()
    state.paused = true
  }
}

/**
 * pause：暂停动画（取消下一帧）
 */
const pause = () => {
  cancelAnimationFrame(state.rAF)
}

/**
 * resume：从暂停处恢复动画
 * 重新计算剩余时长和起始值，继续请求下一帧
 */
const resume = () => {
  state.startTime = null
  state.localDuration = +(state.remaining as number)
  state.localStartVal = +(state.printVal as number)
  requestAnimationFrame(count)
}

/**
 * reset：重置动画到初始状态（显示起始值）
 */
const reset = () => {
  state.startTime = null
  cancelAnimationFrame(state.rAF)
  state.displayValue = formatNumber(props.startVal)
}

/**
 * count：动画核心函数，由 requestAnimationFrame 逐帧调用
 * @param timestamp - requestAnimationFrame 传递的当前时间戳（毫秒）
 *
 * 计算逻辑：
 * 1. 计算当前帧的进度 progress = timestamp - startTime
 * 2. 根据 useEasing 决定使用缓动函数还是线性插值
 * 3. 支持正数递增和倒数递减两种模式
 * 4. 根据进度决定是继续下一帧还是结束动画
 */
const count = (timestamp: number) => {
  const { useEasing, easingFn, endVal } = props
  if (!state.startTime) state.startTime = timestamp
  state.timestamp = timestamp
  const progress = timestamp - state.startTime // 已过去的时间
  state.remaining = (state.localDuration as number) - progress // 剩余时间

  if (useEasing) {
    // 使用缓动函数：代入 easingFn(t, b, c, d) 计算当前值
    if (unref(getCountDown)) {
      state.printVal =
        state.localStartVal -
        easingFn(progress, 0, state.localStartVal - endVal, state.localDuration as number)
    } else {
      state.printVal = easingFn(
        progress,
        state.localStartVal,
        endVal - state.localStartVal,
        state.localDuration as number
      )
    }
  } else {
    // 线性插值：按时间比例计算当前值
    if (unref(getCountDown)) {
      state.printVal =
        state.localStartVal -
        (state.localStartVal - endVal) * (progress / (state.localDuration as number))
    } else {
      state.printVal =
        state.localStartVal +
        (endVal - state.localStartVal) * (progress / (state.localDuration as number))
    }
  }

  // 钳制数值，确保不超过 endVal 范围
  if (unref(getCountDown)) {
    state.printVal = state.printVal < endVal ? endVal : state.printVal
  } else {
    state.printVal = state.printVal > endVal ? endVal : state.printVal
  }

  // 格式化后更新显示值
  state.displayValue = formatNumber(state.printVal!)

  // 如果动画未结束，继续请求下一帧；否则发射 callback 事件
  if (progress < (state.localDuration as number)) {
    state.rAF = requestAnimationFrame(count)
  } else {
    emit('callback')
  }
}

// 暴露方法给父组件调用：pauseResume 暂停/恢复、reset 重置、start 开始、pause 暂停
defineExpose({
  pauseResume,
  reset,
  start,
  pause
})
</script>

<template>
  <!-- 显示格式化后的动画数值 -->
  <span :class="prefixCls">
    {{ displayValue }}
  </span>
</template>
