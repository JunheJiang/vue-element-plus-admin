<script lang="tsx" setup>
// ============================================================
// ResizeDialog 组件 — 可拖拽改变大小的对话框
// 基于 Dialog 组件包装，添加边缘拖拽调整尺寸功能
//
// 实现方式：
// 1. 使用自定义指令 v-resize 监听 DOM 变化
// 2. 当 el-dialog 渲染完成后，调用 useResize Hook
// 3. useResize 通过鼠标事件实现 8 个方向的大小调整
// ============================================================
import { propTypes } from '@/utils/propTypes'
import { computed, getCurrentInstance, onMounted, unref, useAttrs, useSlots } from 'vue'
import Dialog from './Dialog.vue'
import { useResize } from '../hooks/useResize'

const props = defineProps({
  modelValue: propTypes.bool.def(false), // v-model 显示/隐藏
  title: propTypes.string.def('Dialog'), // 标题
  fullscreen: propTypes.bool.def(true), // 是否允许全屏
  initWidth: propTypes.number.def(window.innerWidth / 2), // 初始宽度
  initHeight: propTypes.number.def(200), // 初始高度
  minResizeWidth: propTypes.number.def(window.innerWidth / 2), // 最小可调整宽度
  minResizeHeight: propTypes.number.def(200) // 最小可调整高度
})

// 调用 useResize Hook，获取拖拽调整大小所需的方法和数据
const { maxHeight, minWidth, setupDrag } = useResize({
  minHeightPx: props.minResizeHeight,
  minWidthPx: props.minResizeWidth,
  initHeight: props.initHeight,
  initWidth: props.initWidth
})

// ============================================================
// v-resize 自定义指令
// 使用 MutationObserver 监听 DOM 变化
// 等待 el-dialog 渲染完成后绑定拖拽事件
//
// MutationObserver 的用途：
// 由于 el-dialog 在 v-model 为 true 时才渲染到 DOM，
// 直接 onMounted 无法获取到 .el-dialog 元素，
// 所以需要观察 DOM 变化，在出现 .el-dialog 时绑定事件
// ============================================================
const vResize = {
  mounted(el) {
    const observer = new MutationObserver(() => {
      const elDialog = el.querySelector('.el-dialog')
      if (elDialog) {
        // 找到对话框元素后，绑定拖拽事件
        setupDrag(elDialog, el)
      }
    })
    // 监听子节点变化（对话框渲染时触发）
    observer.observe(el, { childList: true, subtree: true })
  }
}

// 透传的属性（过滤掉 ResizeDialog 自定义的属性）
const attrs = useAttrs()
const slots = useSlots()
const getBindValue = computed(() => {
  const delArr: string[] = ['maxHeight', 'width']
  const obj = Object.assign({}, { ...unref(attrs), ...props })
  for (const key in obj) {
    if (delArr.indexOf(key) !== -1) {
      delete obj[key]
    }
  }
  return obj
})

// 获取当前组件实例，用于注册全局自定义指令
const instance = getCurrentInstance()

// 初始化 v-resize 指令
// 检查指令是否已注册，避免重复注册导致的警告
const initDirective = () => {
  const directives = instance?.appContext?.app._context?.directives
  if (!directives || !directives['resize']) {
    instance?.appContext?.app.directive('resize', vResize)
  }
}

onMounted(() => {
  initDirective()
})
</script>

<template>
  <!-- v-resize 指令绑定到外层容器，等待对话框渲染 -->
  <div v-resize>
    <!-- 组合 Dialog 组件 -->
    <Dialog v-bind="getBindValue" :maxHeight="maxHeight" :width="minWidth">
      <slot></slot>
      <template v-if="slots.footer" #footer>
        <slot name="footer"></slot>
      </template>
    </Dialog>
  </div>
</template>
