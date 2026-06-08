<script lang="tsx" setup>
// ============================================================
// Tree 组件 — 基于 Element Plus ElTree 的二次封装
// 核心功能：
// 1. 树形数据展示（支持自定义节点渲染）
// 2. 右键上下文菜单（自定义菜单内容）
// 3. 点击、展开、折叠事件
// 4. 支持自定义宽度/高度
// ============================================================
import { defineProps, defineEmits, ref, CSSProperties } from 'vue'
import { ElTree } from 'element-plus'

// 树组件属性接口
interface TreeProps {
  data: any[] // 树形数据源
  treeProps?: Record<string, any> // 透传 ElTree 的属性
  width?: string // 容器宽度
  height?: string // 容器高度
}

const props = defineProps<TreeProps>()

// 事件定义：使用 TypeScript 函数重载语法
const emit = defineEmits<{
  (e: 'node-click', nodeData: any): void // 节点点击事件
  (e: 'node-expand', nodeData: any): void // 节点展开事件
  (e: 'node-collapse', nodeData: any): void // 节点折叠事件
}>()

// 树容器引用
const treeContainer = ref<any>(null)

// 是否显示右键菜单
const showTreeMenu = ref(false)

// 右键点击的节点数据
const contextNode = ref<any>(null)

// 右键菜单的样式（定位）
const menuStyle = ref<any>({})

// 容器默认尺寸
const defaultWidth = '300px'
const defaultHeight = '400px'

/**
 * 关闭右键菜单
 * 移除全局事件监听
 */
const closeTreeMenu = () => {
  showTreeMenu.value = false
  document.removeEventListener('click', closeTreeMenu)
  document.removeEventListener('contextmenu', closeTreeMenu)
}

/**
 * 右键菜单事件处理
 * 计算菜单位置（相对于树容器），显示菜单
 *
 * @param event  - 鼠标事件对象
 * @param data   - 节点数据
 * @param _node  - 节点对象
 * @param _target - 触发事件的元素
 */
const openTreeMenu = (event: MouseEvent, data: any, _node: any, _target: HTMLElement) => {
  contextNode.value = data
  if (!treeContainer.value) return

  // 计算菜单相对于容器的偏移量
  const containerRect = treeContainer.value.getBoundingClientRect()
  const nodeRect = (event.target as HTMLElement).getBoundingClientRect()

  // 考虑滚动的偏移
  const top = nodeRect.top - containerRect.top + treeContainer.value.scrollTop
  const left = nodeRect.left - containerRect.left + treeContainer.value.scrollLeft

  menuStyle.value = {
    position: 'absolute',
    top: `${top + 20}px`,
    left: `${left + 20}px`
  }

  showTreeMenu.value = true

  // 点击其他位置关闭菜单
  document.addEventListener('click', closeTreeMenu)
  document.addEventListener('contextmenu', closeTreeMenu)
}

// 节点点击 -> 发射事件
const handleNodeClick = (data: any) => {
  emit('node-click', data)
  closeTreeMenu()
}

// 节点展开 -> 发射事件
const handleNodeExpand = (data: any) => {
  emit('node-expand', data)
  closeTreeMenu()
}

// 节点折叠 -> 发射事件
const handleNodeCollapse = (data: any) => {
  emit('node-collapse', data)
  closeTreeMenu()
}

// 计算容器样式
const containerStyle: CSSProperties = {
  position: 'relative',
  overflow: 'auto',
  width: props.width ?? defaultWidth,
  height: props.height ?? defaultHeight
}
</script>

<template>
  <!-- 树容器：提供相对定位和溢出滚动 -->
  <div class="tree-container" ref="treeContainer" :style="containerStyle">
    <!-- ElTree 渲染树形数据 -->
    <ElTree
      v-bind="treeProps"
      :data="data"
      @node-click="handleNodeClick"
      @node-expand="handleNodeExpand"
      @node-collapse="handleNodeCollapse"
      @node-contextmenu="openTreeMenu"
    >
      <!-- 自定义节点渲染插槽 -->
      <template #default="{ node }">
        <template v-if="$slots['render-node']">
          <slot name="render-node" :node="node"></slot>
        </template>
        <template v-else>
          <span>{{ node.label }}</span>
        </template>
      </template>
    </ElTree>

    <!-- 右键菜单浮层 -->
    <div class="treeMenu" v-show="showTreeMenu" :style="menuStyle">
      <slot name="context-menu" :node="contextNode" :data="contextNode">
        <div style="padding: 8px">No menu defined</div>
      </slot>
    </div>

    <!-- 默认插槽（可用于放置额外内容） -->
    <slot></slot>
  </div>
</template>

<style scoped lang="less">
.treeMenu {
  position: absolute;
  padding: 5px;
  font-size: 14px;
  color: #606266;
  background-color: rgb(255 255 255 / 90%);
  border: 1px solid #dcdcdc;
  border-radius: 5px;
  box-shadow: 0 4px 10px rgb(0 0 0 / 40%);

  // 箭头（向上指向节点）
  &::after {
    position: absolute;
    top: -6px;
    left: 50%;
    border-right: 6px solid transparent;
    border-bottom: 6px solid rgb(206 194 194);
    border-left: 6px solid transparent;
    content: '';
    transform: translateX(-50%);
  }
}
</style>
