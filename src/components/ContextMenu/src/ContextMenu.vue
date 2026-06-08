<!--
  右键菜单组件 ContextMenu.vue
  功能：基于 ElDropdown 实现右键上下文菜单
  支持：自定义菜单项（schema 配置）、命令执行、可见性变化回调
  常用于表格行或标签页的右键操作菜单
-->
<script setup lang="ts">
// Element Plus 下拉菜单组件
import { ElDropdown, ElDropdownMenu, ElDropdownItem } from 'element-plus'
import { PropType, ref } from 'vue'
// 国际化
import { useI18n } from '@/hooks/web/useI18n'
// 设计工具 hook
import { useDesign } from '@/hooks/web/useDesign'
// 路由位置类型
import type { RouteLocationNormalizedLoaded } from 'vue-router'
// 菜单项 schema 类型
import { ContextMenuSchema } from './types'

const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('context-menu')

const { t } = useI18n()

const emit = defineEmits(['visibleChange'])

const props = defineProps({
  schema: {
    type: Array as PropType<ContextMenuSchema[]>, // 菜单项配置数组
    default: () => []
  },
  trigger: {
    type: String as PropType<'click' | 'hover' | 'focus' | 'contextmenu'>, // 触发方式，默认右键
    default: 'contextmenu'
  },
  tagItem: {
    type: Object as PropType<RouteLocationNormalizedLoaded>, // 关联的路由项（用于标签页等场景）
    default: () => ({})
  }
})

// command：执行菜单项的命令回调
const command = (item: ContextMenuSchema) => {
  item.command && item.command(item)
}

// visibleChange：菜单显示/隐藏变化时触发
const visibleChange = (visible: boolean) => {
  emit('visibleChange', visible, props.tagItem)
}

const elDropdownMenuRef = ref<ComponentRef<typeof ElDropdown>>()

defineExpose({ elDropdownMenuRef, tagItem: props.tagItem })
</script>

<template>
  <ElDropdown
    ref="elDropdownMenuRef"
    :class="prefixCls"
    :trigger="trigger"
    placement="bottom-start"
    @command="command"
    @visible-change="visibleChange"
    popper-class="v-context-menu-popper"
  >
    <slot></slot>
    <template #dropdown>
      <ElDropdownMenu>
        <ElDropdownItem
          v-for="(item, index) in schema"
          :key="`dropdown${index}`"
          :divided="item.divided"
          :disabled="item.disabled"
          :command="item"
        >
          <Icon :icon="item.icon" /> {{ t(item.label) }}
        </ElDropdownItem>
      </ElDropdownMenu>
    </template>
  </ElDropdown>
</template>
