<!--
  图片裁剪组件 ImageCropping.vue
  功能：基于 cropperjs 实现图片裁剪功能
  - 支持上传新图片、重置、旋转（顺时针/逆时针）、水平/垂直翻转、放大/缩小
  - 实时显示裁剪结果（支持多种尺寸预览）
  - 使用防抖优化裁剪结果获取性能
-->
<script setup lang="ts">
// 设计工具 hook：获取 CSS 类名前缀
import { useDesign } from '@/hooks/web/useDesign'
// Vue 响应式 API：nextTick 下一帧、unref 解包、ref 引用、watch 监听、onBeforeUnmount 销毁前、onMounted 挂载后、computed 计算属性
import { nextTick, unref, ref, watch, onBeforeUnmount, onMounted, computed } from 'vue'
// cropperjs：图片裁剪核心库
import Cropper from 'cropperjs'
// 导入 cropperjs 的 CSS 样式
import 'cropperjs/dist/cropper.min.css'
// Element Plus 组件：ElDivider 分隔线、ElUpload 上传、UploadFile 上传文件类型、ElMessage 消息提示、ElTooltip 工具提示
import { ElDivider, ElUpload, UploadFile, ElMessage, ElTooltip } from 'element-plus'
// useDebounceFn：防抖函数，避免频繁计算
import { useDebounceFn } from '@vueuse/core'
// BaseButton：通用按钮组件
import { BaseButton } from '@/components/Button'

const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('image-cropping')

// 定义组件 props
const props = defineProps({
  imageUrl: { type: String, default: '', required: true }, // 图片 URL（必填）
  cropBoxWidth: { type: Number, default: 200 }, // 裁剪框宽度
  cropBoxHeight: { type: Number, default: 200 }, // 裁剪框高度
  boxWidth: { type: [Number, String], default: 425 }, // 容器宽度
  boxHeight: { type: [Number, String], default: 320 }, // 容器高度
  showResult: { type: Boolean, default: true }, // 是否显示裁剪结果预览
  showActions: { type: Boolean, default: true } // 是否显示操作按钮
})

// getBase64：防抖获取裁剪后图片的 base64 数据（80ms 防抖间隔）
const getBase64 = useDebounceFn(() => {
  imgBase64.value = unref(cropperRef)?.getCroppedCanvas()?.toDataURL() ?? ''
}, 80)

// resetCropBox：重置裁剪框到初始位置（居中对齐，使用 props 指定的大小）
const resetCropBox = () => {
  const containerData = unref(cropperRef)?.getContainerData()
  unref(cropperRef)?.setCropBoxData({
    width: props.cropBoxWidth,
    height: props.cropBoxHeight,
    left: (containerData?.width || 0) / 2 - 100,
    top: (containerData?.height || 0) / 2 - 100
  })
  imgBase64.value = unref(cropperRef)?.getCroppedCanvas()?.toDataURL() ?? ''
}

// getBoxStyle：计算显示区域容器的样式
const getBoxStyle = computed(() => {
  return {
    width: `${props.boxWidth}px`,
    height: `${props.boxHeight}px`
  }
})

// getCropBoxStyle：计算裁剪结果预览区域的样式
const getCropBoxStyle = computed(() => {
  return {
    width: `${props.cropBoxWidth}px`,
    height: `${props.cropBoxHeight}px`
  }
})

// getScaleSize：根据缩放比例计算预览尺寸
const getScaleSize = (scale: number) => {
  return {
    width: props.cropBoxWidth * scale + 'px',
    height: props.cropBoxHeight * scale + 'px'
  }
}

const imgBase64 = ref('') // 裁剪结果的 base64 数据
const imgRef = ref<HTMLImageElement>() // 图片 DOM 元素引用
const cropperRef = ref<Cropper>() // cropperjs 实例引用

// initCropper：初始化 cropperjs 实例，配置裁剪参数
const intiCropper = () => {
  if (!unref(imgRef)) return
  const imgEl = unref(imgRef)!
  cropperRef.value = new Cropper(imgEl, {
    aspectRatio: 1, // 裁剪比例 1:1（正方形）
    viewMode: 1, // 裁剪框不能超出画布
    dragMode: 'move', // 鼠标拖拽时移动图片而非调整裁剪框
    toggleDragModeOnDblclick: false, // 禁止双击切换拖拽模式
    checkCrossOrigin: false, // 不检查跨域
    ready() {
      // 裁剪器就绪时重置裁剪框
      resetCropBox()
    },
    cropmove() {
      getBase64()
    }, // 裁剪框移动时更新结果
    zoom() {
      getBase64()
    }, // 缩放时更新结果
    crop() {
      getBase64()
    } // 裁剪时更新结果
  })
}

// uploadChange：上传文件变化时的处理函数
const uploadChange = (uploadFile: UploadFile) => {
  if (uploadFile?.raw?.type.indexOf('image') === -1) {
    ElMessage.error('请上传图片格式的文件')
    return
  }
  if (!uploadFile.raw) return
  const url = URL.createObjectURL(uploadFile.raw) // 创建对象 URL
  unref(cropperRef)?.replace(url) // 替换裁剪器的图片
}

const reset = () => {
  unref(cropperRef)?.reset()
} // 重置裁剪状态
const rotate = (deg: number) => {
  unref(cropperRef)?.rotate(deg)
} // 旋转指定角度

// scale：水平/垂直翻转，每次切换正负值
const scaleX = ref(1)
const scaleY = ref(1)
const scale = (type: 'scaleX' | 'scaleY') => {
  if (type === 'scaleX') {
    scaleX.value = scaleX.value === 1 ? -1 : 1
    unref(cropperRef)?.[type](unref(scaleX))
  } else {
    scaleY.value = scaleY.value === 1 ? -1 : 1
    unref(cropperRef)?.[type](unref(scaleY))
  }
}

const zoom = (num: number) => {
  unref(cropperRef)?.zoom(num)
} // 缩放

onMounted(() => {
  intiCropper()
}) // 组件挂载后初始化裁剪器

// 监听 imageUrl 变化：替换裁剪器的图片并重置裁剪框
watch(
  () => props.imageUrl,
  async (url) => {
    if (url) {
      unref(cropperRef)?.replace(url)
      await nextTick()
      resetCropBox()
    }
  }
)

// 组件销毁前销毁 cropper 实例，释放资源
onBeforeUnmount(() => {
  unref(cropperRef)?.destroy()
})

// 暴露 cropper 实例给父组件
defineExpose({
  cropperExpose: cropperRef
})
</script>

<template>
  <div
    :class="{
      [prefixCls]: true,
      'flex items-center': showResult
    }"
  >
    <div>
      <div :style="getBoxStyle" class="flex justify-center items-center">
        <img
          v-show="imageUrl"
          ref="imgRef"
          :src="imageUrl"
          class="block max-w-full"
          crossorigin="anonymous"
          alt=""
          srcset=""
        />
      </div>
      <div v-if="showActions" class="mt-10px flex items-center">
        <div class="flex items-center">
          <ElTooltip content="选择文件" placement="bottom">
            <ElUpload
              action="''"
              accept="image/*"
              :auto-upload="false"
              :show-file-list="false"
              :on-change="uploadChange"
            >
              <BaseButton size="small" type="primary" class="mt-2px"
                ><Icon icon="vi-ep:upload-filled"
              /></BaseButton>
            </ElUpload>
          </ElTooltip>
        </div>
        <div class="flex items-center justify-end flex-1">
          <ElTooltip content="重置" placement="bottom">
            <BaseButton size="small" type="primary" @click="reset"
              ><Icon icon="vi-ep:refresh"
            /></BaseButton>
          </ElTooltip>
          <ElTooltip content="逆时针旋转" placement="bottom">
            <BaseButton size="small" type="primary" @click="rotate(-45)"
              ><Icon icon="vi-ant-design:rotate-left-outlined"
            /></BaseButton>
          </ElTooltip>
          <ElTooltip content="顺时针旋转" placement="bottom">
            <BaseButton size="small" type="primary" @click="rotate(45)"
              ><Icon icon="vi-ant-design:rotate-right-outlined"
            /></BaseButton>
          </ElTooltip>
          <ElTooltip content="水平翻转" placement="bottom">
            <BaseButton size="small" type="primary" @click="scale('scaleX')"
              ><Icon icon="vi-vaadin:arrows-long-h"
            /></BaseButton>
          </ElTooltip>
          <ElTooltip content="垂直翻转" placement="bottom">
            <BaseButton size="small" type="primary" @click="scale('scaleY')"
              ><Icon icon="vi-vaadin:arrows-long-v"
            /></BaseButton>
          </ElTooltip>
          <ElTooltip content="放大" placement="bottom">
            <BaseButton size="small" type="primary" @click="zoom(0.1)"
              ><Icon icon="vi-ant-design:zoom-in-outlined"
            /></BaseButton>
          </ElTooltip>
          <ElTooltip content="缩小" placement="bottom">
            <BaseButton size="small" type="primary" @click="zoom(-0.1)"
              ><Icon icon="vi-ant-design:zoom-out-outlined"
            /></BaseButton>
          </ElTooltip>
        </div>
      </div>
    </div>
    <div v-if="imgBase64 && showResult" class="ml-20px">
      <div class="flex justify-center items-center">
        <img :src="imgBase64" class="rounded-[50%]" :style="getCropBoxStyle" />
      </div>
      <ElDivider />
      <div class="flex justify-center items-center">
        <img :src="imgBase64" class="rounded-[50%]" :style="getScaleSize(0.2)" />
        <img :src="imgBase64" class="rounded-[50%] ml-20px" :style="getScaleSize(0.25)" />
        <img :src="imgBase64" class="rounded-[50%] ml-20px" :style="getScaleSize(0.3)" />
        <img :src="imgBase64" class="rounded-[50%] ml-20px" :style="getScaleSize(0.35)" />
      </div>
    </div>
  </div>
</template>
