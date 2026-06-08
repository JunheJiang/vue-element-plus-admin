<script setup lang="ts">
// ============================================================
// Dialog 组件 — 基于 Element Plus ElDialog 的二次封装
// 核心功能：
// 1. v-model 控制显示/隐藏（modelValue）
// 2. 支持全屏切换
// 3. 可滚动的内容区域（ElScrollbar）
// 4. 自定义头部（含全屏/关闭按钮）
// 5. 支持拖拽、锁定滚动等特性
// ============================================================
import { ElDialog, ElScrollbar } from 'element-plus'
import { propTypes } from '@/utils/propTypes'
import { computed, useAttrs, ref, unref, useSlots, watch, nextTick } from 'vue'
import { isNumber } from '@/utils/is'

const slots = useSlots()

const props = defineProps({
  modelValue: propTypes.bool.def(false), // v-model: 是否显示对话框
  title: propTypes.string.def('Dialog'), // 对话框标题
  fullscreen: propTypes.bool.def(true), // 是否允许全屏切换
  maxHeight: propTypes.oneOfType([String, Number]).def('400px') // 内容最大高度
})

// ============================================================
// getBindValue — 计算透传给 ElDialog 的属性
// 过滤掉本组件自定义的属性（fullscreen、title、maxHeight）
// 只保留 Element Plus ElDialog 原生支持的属性
// ============================================================
const getBindValue = computed(() => {
  const delArr: string[] = ['fullscreen', 'title', 'maxHeight']
  const attrs = useAttrs()
  const obj = { ...attrs, ...props }
  for (const key in obj) {
    if (delArr.indexOf(key) !== -1) {
      delete obj[key]
    }
  }
  return obj
})

// 是否全屏
const isFullscreen = ref(false)

// 切换全屏状态
const toggleFull = () => {
  isFullscreen.value = !unref(isFullscreen)
}

// 对话框内容高度（响应式）
const dialogHeight = ref(isNumber(props.maxHeight) ? `${props.maxHeight}px` : props.maxHeight)

/**
 * 监听全屏状态变化，重新计算高度
 * 全屏时：高度 = 窗口高度 - 顶部工具栏(55) - 底部空白(60) - footer(63 如果有)
 * 非全屏时：使用传入的 maxHeight
 */
watch(
  () => isFullscreen.value,
  async (val: boolean) => {
    await nextTick() // 等待 DOM 更新
    if (val) {
      const windowHeight = document.documentElement.offsetHeight
      dialogHeight.value = `${windowHeight - 55 - 60 - (slots.footer ? 63 : 0)}px`
    } else {
      dialogHeight.value = isNumber(props.maxHeight) ? `${props.maxHeight}px` : props.maxHeight
    }
  },
  {
    immediate: true
  }
)

// 监听外部传入的 maxHeight 变化
watch(
  () => props.maxHeight,
  (val) => {
    dialogHeight.value = isNumber(val) ? `${val}px` : val
  }
)

// 对话框内容的样式对象
const dialogStyle = computed(() => {
  return {
    height: unref(dialogHeight)
  }
})
</script>

<template>
  <!--
    ElDialog 配置说明：
    - v-bind="getBindValue"：透传外部传入的所有属性
    - :fullscreen="isFullscreen"：绑定全屏状态
    - destroy-on-close：关闭弹窗销毁内部DOM，避免数据缓存
    - lock-scroll：弹窗打开时锁定页面滚动
    - draggable：允许拖拽弹窗头部
    - top="0"：弹窗顶部距离页面顶部为 0
    - :close-on-click-modal="false"：点击遮罩层不关闭弹窗
    - :show-close="false"：隐藏组件默认关闭按钮，使用自定义按钮
  -->
  <ElDialog
    v-bind="getBindValue"
    :fullscreen="isFullscreen"
    destroy-on-close
    lock-scroll
    draggable
    top="0"
    :close-on-click-modal="false"
    :show-close="false"
  >
    <!-- 自定义头部插槽：标题 + 全屏/关闭操作按钮 -->
    <template #header="{ close }">
      <div class="flex justify-between items-center h-[54px] px-[15px] relative">
        <!-- 标题插槽，外部可自定义标题，无则使用默认 title -->
        <slot name="title">
          {{ title }}
        </slot>

        <!-- 操作按钮组：全屏 + 关闭 -->
        <div class="flex items-center gap-[10px] absolute right-[15px] top-1/2 -translate-y-1/2">
          <!-- 全屏切换按钮：始终显示，根据状态切换图标 -->
          <Icon
            class="cursor-pointer is-hover h-[54px] flex items-center"
            :icon="
              isFullscreen ? 'vi-radix-icons:exit-full-screen' : 'vi-radix-icons:enter-full-screen'
            "
            color="var(--el-color-info)"
            hover-color="var(--el-color-primary)"
            @click="toggleFull"
          />
          <!-- 关闭按钮，调用弹窗内置 close 方法 -->
          <Icon
            class="cursor-pointer is-hover h-[54px] flex items-center"
            icon="vi-ep:close"
            color="var(--el-color-info)"
            hover-color="var(--el-color-primary)"
            @click="close"
          />
        </div>
      </div>
    </template>

    <!-- 弹窗内容区域，使用滚动条优化长内容 -->
    <ElScrollbar :style="dialogStyle">
      <!-- 默认匿名插槽，承载弹窗主体内容 -->
      <slot></slot>
    </ElScrollbar>

    <!-- 底部插槽：外部传入 footer 插槽才展示 -->
    <template #footer>
      <slot name="footer" v-if="$slots.footer"></slot>
    </template>
  </ElDialog>
</template>

<style lang="less">
// 遮罩层：使用 flex 居中对话框
.@{elNamespace}-overlay-dialog {
  display: flex;
  justify-content: center;
  align-items: center;
}

// 对话框样式覆盖
.@{elNamespace}-dialog {
  margin: 0 !important;

  &__header {
    height: 54px;
    padding: 0;
    margin-right: 0 !important;
    border-bottom: 1px solid var(--el-border-color);
  }

  &__body {
    padding: 15px !important;
  }

  &__footer {
    border-top: 1px solid var(--el-border-color);
  }

  &__headerbtn {
    top: 0;
  }
}
</style>
