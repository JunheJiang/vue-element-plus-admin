<!--
  侧边栏折叠组件 Collapse.vue
  功能：点击图标切换侧边栏的展开/折叠状态
  图标根据折叠状态动态切换：折叠时显示展开图标，展开时显示折叠图标
-->
<script setup lang="ts">
// computed 计算属性、unref 解包响应式引用
import { computed, unref } from 'vue'
// 应用配置 store，管理全局状态（如 collapse 折叠状态）
import { useAppStore } from '@/store/modules/app'
// propTypes：类型安全的 props 定义工具
import { propTypes } from '@/utils/propTypes'
// 设计工具 hook：获取 CSS 类名前缀
import { useDesign } from '@/hooks/web/useDesign'

const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('collapse')

// 定义 props：color 用于自定义图标颜色，默认空字符串（使用继承色）
defineProps({
  color: propTypes.string.def('')
})

const appStore = useAppStore()

// collapse：从 appStore 读取当前折叠状态（计算属性）
const collapse = computed(() => appStore.getCollapse)

// toggleCollapse：点击时切换折叠状态，取反后写入 appStore
const toggleCollapse = () => {
  const collapsed = unref(collapse)
  appStore.setCollapse(!collapsed)
}
</script>

<template>
  <!-- 点击容器触发切换 -->
  <div :class="prefixCls" @click="toggleCollapse">
    <!--
      Icon 通用图标组件：
      - size="18" 图标尺寸 18px
      - icon 根据 collapse 状态切换：折叠时用 menu-unfold（展开图标），展开时用 menu-fold（折叠图标）
      - cursor-pointer 鼠标手势为指针
    -->
    <Icon
      :size="18"
      :icon="collapse ? 'vi-ant-design:menu-unfold-outlined' : 'vi-ant-design:menu-fold-outlined'"
      :color="color"
      class="cursor-pointer"
    />
  </div>
</template>
