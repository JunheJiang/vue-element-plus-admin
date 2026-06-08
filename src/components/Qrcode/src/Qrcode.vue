<!--
  二维码组件 Qrcode.vue
  功能：基于 qrcode.js 库生成二维码，支持 canvas 和 img 两种渲染方式
  增强功能：
  - 支持在二维码中心嵌入 Logo（仅 canvas 模式）
  - Logo 支持圆角、背景色、边框等样式配置
  - 支持"过期"状态，显示遮罩层
  - 内容长度不同自动适配容错级别
-->
<script setup lang="ts">
// PropType 类型推导、nextTick 下一帧、ref 引用、watch 监听、computed 计算属性、unref 解包
import { PropType, nextTick, ref, watch, computed, unref } from 'vue'
// QRCode 库：toCanvas 渲染到 canvas、toDataURL 渲染为图片 URL
import QRCode from 'qrcode'
// QRCodeRenderersOptions：qrcode.js 的配置选项类型
import { QRCodeRenderersOptions } from 'qrcode'
// cloneDeep：深拷贝，避免修改原始配置对象
import { cloneDeep } from 'lodash-es'
// propTypes：类型安全的 props 定义
import { propTypes } from '@/utils/propTypes'
// 设计工具 hook：获取 CSS 类名前缀
import { useDesign } from '@/hooks/web/useDesign'
// isString：判断是否为字符串
import { isString } from '@/utils/is'
// QrcodeLogo：Logo 配置的类型定义
import { QrcodeLogo } from '@/components/Qrcode'

const props = defineProps({
  tag: propTypes.string.validate((v: string) => ['canvas', 'img'].includes(v)).def('canvas'), // 渲染方式：canvas 或 img（img 不支持 Logo 嵌套）
  text: {
    type: [String, Array] as PropType<string | Recordable[]>, // 二维码内容（字符串或数组）
    default: null
  },
  options: {
    type: Object as PropType<QRCodeRenderersOptions>, // qrcode.js 的原始配置项
    default: () => ({})
  },
  width: propTypes.number.def(200), // 二维码宽度
  logo: {
    type: [String, Object] as PropType<Partial<QrcodeLogo> | string>, // Logo 配置：可直接传 URL 字符串或包含详细配置的对象
    default: ''
  },
  disabled: propTypes.bool.def(false), // 是否过期/禁用状态
  disabledText: propTypes.string.def('') // 过期状态时显示的提示文字
})

const emit = defineEmits(['done', 'click', 'disabled-click'])

const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('qrcode')

const { toCanvas, toDataURL } = QRCode

const loading = ref(true) // 加载状态

const wrapRef = ref<Nullable<HTMLCanvasElement | HTMLImageElement>>(null) // 二维码 DOM 引用

const renderText = computed(() => String(props.text)) // 将内容转为字符串

const wrapStyle = computed(() => ({
  width: props.width + 'px',
  height: props.width + 'px'
}))

/**
 * initQrcode：初始化生成二维码
 * - canvas 模式：先获取容错级别，计算缩放比例，渲染到 canvas，然后可选地加 Logo
 * - img 模式：直接调用 toDataURL 生成图片 URL 赋给 img 元素
 */
const initQrcode = async () => {
  await nextTick()
  const options = cloneDeep(props.options || {})

  if (props.tag === 'canvas') {
    // 根据内容长度自动选择容错级别：内容越短容错越高
    options.errorCorrectionLevel =
      options.errorCorrectionLevel || getErrorCorrectionLevel(unref(renderText))

    // 获取原始二维码的宽度，按比例计算 scale
    const _width: number = await getOriginWidth(unref(renderText), options)
    options.scale = props.width === 0 ? undefined : (props.width / _width) * 4

    // 渲染到 canvas 元素
    const canvasRef = (await toCanvas(
      unref(wrapRef) as HTMLCanvasElement,
      unref(renderText),
      options
    )) as unknown as HTMLCanvasElement

    if (props.logo) {
      const url = await createLogoCode(canvasRef) // 在二维码上绘制 Logo
      emit('done', url)
      loading.value = false
    } else {
      emit('done', canvasRef.toDataURL())
      loading.value = false
    }
  } else {
    // img 模式：直接生成 base64 图片 URL
    const url = await toDataURL(renderText.value, {
      errorCorrectionLevel: 'H', // img 模式默认最高容错
      width: props.width,
      ...options
    })
    ;(unref(wrapRef) as HTMLImageElement).src = url
    emit('done', url)
    loading.value = false
  }
}

// 监听 text 内容变化，重新生成二维码
watch(
  () => renderText.value,
  (val) => {
    if (!val) return
    initQrcode()
  },
  { deep: true, immediate: true }
)

/**
 * createLogoCode：在已生成的二维码 canvas 上叠加绘制 Logo
 * 过程：
 * 1. 计算 Logo 位置和大小（相对二维码尺寸的比例）
 * 2. 绘制 Logo 背景（圆角矩形）
 * 3. 加载 Logo 图片
 * 4. 将 Logo 绘制到二维码中央
 * 支持两种绘制方式：直接 drawImage（简单）和 canvas pattern（支持圆角）
 */
const createLogoCode = (canvasRef: HTMLCanvasElement) => {
  const canvasWidth = canvasRef.width

  // Logo 配置的默认值，与用户传入的配置合并
  const logoOptions: QrcodeLogo = Object.assign(
    {
      logoSize: 0.15, // Logo 大小占二维码的比例
      bgColor: '#ffffff', // 背景色
      borderSize: 0.05, // 边框占二维码的比例
      crossOrigin: 'anonymous', // 跨域设置
      borderRadius: 8, // Logo 背景圆角
      logoRadius: 0 // Logo 本身圆角（为 0 时直接用 drawImage 简单绘制）
    },
    isString(props.logo) ? {} : props.logo
  )

  const {
    logoSize = 0.15,
    bgColor = '#ffffff',
    borderSize = 0.05,
    crossOrigin = 'anonymous',
    borderRadius = 8,
    logoRadius = 0
  } = logoOptions

  const logoSrc = isString(props.logo) ? props.logo : props.logo.src

  const logoWidth = canvasWidth * logoSize // Logo 宽度
  const logoXY = (canvasWidth * (1 - logoSize)) / 2 // Logo 左上角坐标（居中）
  const logoBgWidth = canvasWidth * (logoSize + borderSize) // Logo 背景宽度
  const logoBgXY = (canvasWidth * (1 - logoSize - borderSize)) / 2 // Logo 背景左上角坐标

  const ctx = canvasRef.getContext('2d')
  if (!ctx) return

  // 绘制 Logo 背景（圆角矩形，白色填充）
  canvasRoundRect(ctx)(logoBgXY, logoBgXY, logoBgWidth, logoBgWidth, borderRadius)
  ctx.fillStyle = bgColor
  ctx.fill()

  // 加载 Logo 图片
  const image = new Image()
  if (crossOrigin || logoRadius) {
    image.setAttribute('crossOrigin', crossOrigin)
  }
  ;(image as any).src = logoSrc

  // drawLogoWithImage：使用 ctx.drawImage 直接绘制 Logo（简单方式）
  const drawLogoWithImage = (image: HTMLImageElement) => {
    ctx.drawImage(image, logoXY, logoXY, logoWidth, logoWidth)
  }

  // drawLogoWithCanvas：先用 canvas 处理，再用 createPattern 绘制（支持 Logo 本身圆角）
  const drawLogoWithCanvas = (image: HTMLImageElement) => {
    const canvasImage = document.createElement('canvas')
    canvasImage.width = logoXY + logoWidth
    canvasImage.height = logoXY + logoWidth
    const imageCanvas = canvasImage.getContext('2d')
    if (!imageCanvas || !ctx) return
    imageCanvas.drawImage(image, logoXY, logoXY, logoWidth, logoWidth)

    canvasRoundRect(ctx)(logoXY, logoXY, logoWidth, logoWidth, logoRadius)
    const fillStyle = ctx.createPattern(canvasImage, 'no-repeat')
    if (fillStyle) {
      ctx.fillStyle = fillStyle
      ctx.fill()
    }
  }

  // 等待图片加载完成后绘制
  return new Promise((resolve: any) => {
    image.onload = () => {
      logoRadius ? drawLogoWithCanvas(image) : drawLogoWithImage(image)
      resolve(canvasRef.toDataURL())
    }
  })
}

// getOriginWidth：获取原始二维码的宽度，用于计算缩放比例
const getOriginWidth = async (content: string, options: QRCodeRenderersOptions) => {
  const _canvas = document.createElement('canvas')
  await toCanvas(_canvas, content, options)
  return _canvas.width
}

/**
 * getErrorCorrectionLevel：根据内容长度自动选择容错级别
 * 内容越短容错越高，确保内容少的二维码也能正确扫描
 * H = 最高(30%)，Q = 高(25%)，M = 中等(15%)
 */
const getErrorCorrectionLevel = (content: string) => {
  if (content.length > 36) {
    return 'M'
  } else if (content.length > 16) {
    return 'Q'
  } else {
    return 'H'
  }
}

// canvasRoundRect：辅助函数，在 canvas 上绘制圆角矩形路径
const canvasRoundRect = (ctx: CanvasRenderingContext2D) => {
  return (x: number, y: number, w: number, h: number, r: number) => {
    const minSize = Math.min(w, h)
    if (r > minSize / 2) r = minSize / 2 // 圆角半径不能超过短边一半
    ctx.beginPath()
    ctx.moveTo(x + r, y)
    ctx.arcTo(x + w, y, x + w, y + h, r)
    ctx.arcTo(x + w, y + h, x, y + h, r)
    ctx.arcTo(x, y + h, x, y, r)
    ctx.arcTo(x, y, x + w, y, r)
    ctx.closePath()
    return ctx
  }
}

const clickCode = () => {
  emit('click')
} // 点击二维码
const disabledClick = () => {
  emit('disabled-click')
} // 点击过期状态的二维码
</script>

<template>
  <div v-loading="loading" :class="[prefixCls, 'relative inline-block']" :style="wrapStyle">
    <component :is="tag" ref="wrapRef" @click="clickCode" />
    <div
      v-if="disabled"
      :class="`${prefixCls}--disabled`"
      class="absolute top-0 left-0 flex w-full h-full items-center justify-center"
      @click="disabledClick"
    >
      <div class="absolute top-[50%] left-[50%] font-bold">
        <Icon icon="vi-ep:refresh-right" :size="30" color="var(--el-color-primary)" />
        <div>{{ disabledText }}</div>
      </div>
    </div>
  </div>
</template>

<style lang="less" scoped>
@prefix-cls: ~'@{adminNamespace}-qrcode';

.@{prefix-cls} {
  &--disabled {
    background: rgb(255 255 255 / 95%);

    & > div {
      transform: translate(-50%, -50%);
    }
  }
}
</style>
