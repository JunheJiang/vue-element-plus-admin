<!--
  JSON 编辑器组件 JsonEditor.vue
  功能：基于 vue-json-pretty 库封装，用于可视化和编辑 JSON 数据
  支持：展开/折叠节点、行号显示、编辑、虚拟滚动、节点选择等多种功能
  通过 v-model 双向绑定 JSON 数据
-->
<script setup lang="ts">
// vue-json-pretty：JSON 数据可视化/编辑组件
import VueJsonPretty from 'vue-json-pretty'
// 导入样式文件
import 'vue-json-pretty/lib/styles.css'
// propTypes：类型安全的 props 定义工具
import { propTypes } from '@/utils/propTypes'
// computed 计算属性
import { computed } from 'vue'

// 定义组件事件
const emits = defineEmits([
  'update:modelValue', // 数据更新
  'node-click', // 点击节点
  'brackets-click', // 点击括号（展开/折叠）
  'icon-click', // 点击图标
  'selected-value' // 选中值变化
])

// 定义 props：几乎所有配置都透传给 vue-json-pretty 组件
const props = defineProps({
  modelValue: { type: Object, default: () => ({}) }, // 绑定的 JSON 数据
  deep: propTypes.number.def(5), // 默认展开深度
  showLength: propTypes.bool.def(true), // 是否显示数组/对象长度
  showLineNumbers: propTypes.bool.def(true), // 是否显示行号
  showLineNumber: propTypes.bool.def(true), // 同上（兼容）
  showIcon: propTypes.bool.def(true), // 是否显示展开/折叠图标
  showDoubleQuotes: propTypes.bool.def(true), // 是否显示双引号
  virtual: propTypes.bool.def(false), // 是否启用虚拟滚动（大数据优化）
  height: propTypes.number.def(400), // 虚拟滚动高度
  itemHeight: propTypes.number.def(20), // 虚拟滚动每项高度
  rootPath: propTypes.string.def('root'), // 根节点路径
  nodeSelectable: propTypes.func.def(), // 节点是否可选的判断函数
  selectableType: propTypes.oneOf<'multiple' | 'single'>(['multiple', 'single']).def(), // 选择类型
  showSelectController: propTypes.bool.def(false), // 是否显示选择控制器
  selectOnClickNode: propTypes.bool.def(true), // 点击节点时选择
  highlightSelectedNode: propTypes.bool.def(true), // 高亮选中节点
  collapsedOnClickBrackets: propTypes.bool.def(true), // 点击括号时折叠
  renderNodeKey: propTypes.func.def(), // 自定义节点 key 渲染
  renderNodeValue: propTypes.func.def(), // 自定义节点 value 渲染
  editable: propTypes.bool.def(true), // 是否可编辑
  editableTrigger: propTypes.oneOf<'click' | 'dblclick'>(['click', 'dblclick']).def('click') // 编辑触发方式
})

const data = computed(() => props.modelValue)

// localModelValue：计算属性实现 v-model 双向绑定
const localModelValue = computed({
  get: () => data.value,
  set: (val) => {
    emits('update:modelValue', val)
  }
})

// 以下函数将 vue-json-pretty 的事件转发到父组件
const nodeClick = (node: any) => {
  emits('node-click', node)
}
const bracketsClick = (collapsed: boolean) => {
  emits('brackets-click', collapsed)
}
const iconClick = (collapsed: boolean) => {
  emits('icon-click', collapsed)
}
const selectedChange = (newVal: any, oldVal: any) => {
  emits('selected-value', newVal, oldVal)
}
</script>

<template>
  <VueJsonPretty
    v-model:data="localModelValue"
    :deep="deep"
    :show-length="showLength"
    :show-line-numbers="showLineNumbers"
    :show-line-number="showLineNumber"
    :show-icon="showIcon"
    :show-double-quotes="showDoubleQuotes"
    :virtual="virtual"
    :height="height"
    :item-height="itemHeight"
    :root-path="rootPath"
    :node-selectable="nodeSelectable"
    :selectable-type="selectableType"
    :show-select-controller="showSelectController"
    :select-on-click-node="selectOnClickNode"
    :highlight-selected-node="highlightSelectedNode"
    :collapsed-on-click-brackets="collapsedOnClickBrackets"
    :render-node-key="renderNodeKey"
    :render-node-value="renderNodeValue"
    :editable="editable"
    :editable-trigger="editableTrigger"
    @node-click="nodeClick"
    @brackets-click="bracketsClick"
    @icon-click="iconClick"
    @selected-change="selectedChange"
  />
</template>
