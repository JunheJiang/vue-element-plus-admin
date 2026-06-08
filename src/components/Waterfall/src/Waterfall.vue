<!--
  瀑布流布局组件 Waterfall.vue
  功能：实现图片瀑布流布局，支持两种布局算法：
  1. flex 模式：按列平均分配元素，使用 CSS flex 布局
  2. javascript 模式：JS 计算每个元素的绝对定位（最短列优先算法）
  支持：列数自适应、触底加载更多（IntersectionObserver）、窗口尺寸变化重新布局
-->
<script lang="ts" setup>
import { propTypes } from '@/utils/propTypes'
import { useDesign } from '@/hooks/web/useDesign'
import { ref, nextTick, unref, onMounted, watch } from 'vue'
// @vueuse/core：useEventListener 事件监听、useIntersectionObserver 交叉观察器（检测触底）
import { useEventListener, useIntersectionObserver } from '@vueuse/core'
// debounce：防抖，避免频繁重排
import { debounce } from 'lodash-es'

const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('waterfall')

const emit = defineEmits(['loadMore'])

const prop = defineProps({
  data: propTypes.arrayOf(propTypes.any), // 数据数组（图片对象列表）
  reset: propTypes.bool.def(true), // 窗口变化时是否重新布局
  width: propTypes.number.def(200), // 每项宽度
  gap: propTypes.number.def(20), // 间距
  props: propTypes.objectOf(propTypes.string).def({
    // 数据字段映射
    src: 'src', // 图片地址字段名
    height: 'height' // 图片高度字段名
  }),
  cols: propTypes.number.def(undefined), // 列数（不设置则自动计算）
  loadingText: propTypes.string.def('加载中...'),
  loading: propTypes.bool.def(false),
  end: propTypes.bool.def(false),
  endText: propTypes.string.def('没有更多了'),
  autoCenter: propTypes.bool.def(true), // 是否居中
  layout: propTypes.oneOf(['javascript', 'flex']).def('flex') // 布局模式
})

const wrapEl = ref<HTMLDivElement>() // 容器元素引用
const heights = ref<number[]>([]) // 每列当前高度（javascript 模式）
const wrapHeight = ref(0) // 容器总高度
const wrapWidth = ref(0) // 容器总宽度
const loadMore = ref<HTMLDivElement>() // "加载更多"触发器元素
const innerCols = ref(0) // 实际列数
const filterData = ref<any[]>([]) // 布局计算后的数据

/**
 * filterWaterfall：JS 模式布局计算（最短列优先算法）
 * 1. 计算列数
 * 2. 第一行：按列顺序排列，记录每列高度
 * 3. 后续行：找到当前最矮的列，将元素放在该列下方
 * 通过计算每个元素的 top（垂直位置）和 left（水平位置）实现瀑布流
 */
const filterWaterfall = async () => {
  filterData.value = []
  const { props, width, gap } = prop
  const data = prop.data as any[]
  await nextTick()

  const container = unref(wrapEl) as HTMLElement
  if (!container) return
  innerCols.value = prop.cols ?? Math.floor(container.clientWidth / (width + gap))

  const length = data.length
  for (let i = 0; i < length; i++) {
    if (i < unref(innerCols)) {
      // 第一行：每项依次排开
      heights.value[i] = data[i][props.height as string]
      filterData.value.push({ ...data[i], top: 0, left: i * (width + gap) })
    } else {
      // 后续行：找到当前最矮的列
      let minHeight = heights.value[0]
      let index = 0
      for (let j = 1; j < unref(innerCols); j++) {
        if (unref(heights)[j] < minHeight) {
          minHeight = unref(heights)[j]
          index = j
        }
      }
      // 更新该列高度
      heights.value[index] += data[i][props.height as string] + gap
      filterData.value.push({
        ...data[i],
        top: minHeight + gap,
        left: index * (width + gap)
      })
    }
  }
  wrapHeight.value = Math.max(...unref(heights)) // 容器高度 = 最高列
  wrapWidth.value = unref(innerCols) * (width + gap) - gap // 容器宽度
}

/**
 * flexWaterfall：flex 模式布局
 * 按列数创建数组，将元素按列循环分配（第 i 个元素放到第 i%cols 列）
 * 直接使用 CSS flex 布局自动排列
 */
const flexWaterfall = async () => {
  const { width, gap } = prop
  const data = prop.data as any[]
  await nextTick()

  const container = unref(wrapEl) as HTMLElement
  if (!container) return
  innerCols.value = prop.cols ?? Math.floor(container.clientWidth / (width + gap))

  const length = data.length
  const arr = new Array(unref(innerCols)).fill([])
  for (let i = 0; i < length; i++) {
    const index = i % unref(innerCols)
    arr[index] = [...arr[index], data[i]]
  }
  filterData.value = arr // 二维数组，每列一个子数组
}

// initLayout：根据布局模式选择算法
const initLayout = () => {
  const { layout } = prop
  if (layout === 'javascript') {
    filterWaterfall()
  } else if (layout === 'flex') {
    flexWaterfall()
  }
}

// 监听数据和列数变化，重新布局
watch(
  () => [prop.data, prop.cols],
  () => {
    initLayout()
  },
  { immediate: true }
)

onMounted(() => {
  // 窗口 resize 时重新布局（防抖 300ms）
  if (unref(prop.reset)) {
    useEventListener(window, 'resize', debounce(initLayout, 300))
  }
  // IntersectionObserver 检测"加载更多"元素是否进入视口
  useIntersectionObserver(
    unref(loadMore),
    ([{ isIntersecting }]) => {
      if (isIntersecting && !prop.loading && !prop.end) {
        emit('loadMore') // 触发了加载更多
      }
    },
    { threshold: 0.1 }
  )
})
</script>

<template>
  <div
    :class="[
      prefixCls,
      'flex',
      'items-center',
      {
        'justify-center': autoCenter
      }
    ]"
    ref="wrapEl"
    :style="{
      height: `${layout === 'javascript' ? wrapHeight + 40 : 'auto'}px`
    }"
  >
    <template v-if="layout === 'javascript'">
      <div class="relative" :style="{ width: `${wrapWidth}px`, height: `${wrapHeight + 40}px` }">
        <div
          v-for="(item, $index) in filterData"
          :class="[
            `${prefixCls}-item__${$index}`,
            {
              absolute: layout === 'javascript'
            }
          ]"
          :key="`water-${$index}`"
          :style="{
            width: `${width}px`,
            height: `${item[props.height as string]}px`,
            top: `${item.top}px`,
            left: `${item.left}px`
          }"
        >
          <img :src="item[props.src as string]" class="w-full h-full block" alt="" srcset="" />
        </div>
        <div
          ref="loadMore"
          class="h-40px flex justify-center absolute w-full"
          :style="{
            top: `${wrapHeight + gap}px`
          }"
        >
          {{ end ? endText : loadingText }}
        </div>
      </div>
    </template>
    <template v-else-if="layout === 'flex'">
      <div
        class="relative flex pb-40px"
        :style="{
          width: cols ? '100%' : 'auto'
        }"
      >
        <div
          v-for="(item, $index) in filterData"
          :key="`waterWrap-${$index}`"
          class="flex-1"
          :style="{
            marginRight: $index === filterData.length - 1 ? '0' : `${gap}px`
          }"
        >
          <div
            v-for="(child, i) in item"
            :key="`waterWrap-${$index}-${i}`"
            :style="{
              marginBottom: `${gap}px`,
              width: cols ? '100%' : `${width}px`,
              height: cols ? 'auto' : `${child[props.height as string]}px`
            }"
          >
            <img :src="child[props.src as string]" class="w-full h-full block" alt="" srcset="" />
          </div>
        </div>
        <div
          ref="loadMore"
          class="h-40px flex justify-center absolute w-full items-center"
          :style="{
            bottom: 0
          }"
        >
          {{ end ? endText : loadingText }}
        </div>
      </div>
    </template>
  </div>
</template>
