<!--
  组件尺寸切换下拉框 SizeDropdown.vue
  功能：切换 Element Plus 组件的全局尺寸（large / default / small）
  使用 ElDropdown 展示可选尺寸列表
-->
<script setup lang="ts">
// computed 计算属性
import { computed } from 'vue'
// Element Plus 下拉菜单组件和 ComponentSize 类型
import { ElDropdown, ElDropdownMenu, ElDropdownItem, ComponentSize } from 'element-plus'
// 应用配置 store，管理当前尺寸
import { useAppStore } from '@/store/modules/app'
// 国际化 hook
import { useI18n } from '@/hooks/web/useI18n'
// propTypes
import { propTypes } from '@/utils/propTypes'
// 设计工具 hook
import { useDesign } from '@/hooks/web/useDesign'

const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('size-dropdown')

defineProps({
  color: propTypes.string.def('') // 图标颜色
})

const { t } = useI18n()

const appStore = useAppStore()

const sizeMap = computed(() => appStore.sizeMap) // 尺寸映射表（实际项目中定义）

// setCurrentSize：设置新的组件尺寸到 store
const setCurrentSize = (size: ComponentSize) => {
  appStore.setCurrentSize(size)
}
</script>

<template>
  <ElDropdown :class="prefixCls" trigger="click" @command="setCurrentSize">
    <Icon :size="18" icon="vi-mdi:format-size" :color="color" class="cursor-pointer" />
    <template #dropdown>
      <ElDropdownMenu>
        <ElDropdownItem v-for="item in sizeMap" :key="item" :command="item">
          {{ t(`size.${item}`) }}
        </ElDropdownItem>
      </ElDropdownMenu>
    </template>
  </ElDropdown>
</template>
