<!--
  回到顶部组件 Backtop.vue
  功能：页面滚动到一定距离后，点击可平滑回到顶部
  基于 Element Plus 的 ElBacktop 组件封装，指定滚动容器为目标元素
-->
<script setup lang="ts">
// Element Plus 回到顶部组件
import { ElBacktop } from 'element-plus'
// 设计工具 hook：获取 CSS 类名前缀和命名空间变量
import { useDesign } from '@/hooks/web/useDesign'

const { getPrefixCls, variables } = useDesign()

// 生成组件独有 CSS 类名，如 "v-backtop"
const prefixCls = getPrefixCls('backtop')
</script>

<template>
  <!--
    ElBacktop 组件：
    - :target 属性指向页面内容区域的滚动容器（滚动条所在的 DOM 元素）
    - variables.namespace 是项目自定义命名空间，variables.elNamespace 是 Element Plus 的命名空间
    - 通过这种方式精确定位到布局内容区的滚动条元素
  -->
  <ElBacktop
    :class="prefixCls"
    :target="`.${variables.namespace}-layout-content-scrollbar .${variables.elNamespace}-scrollbar__wrap`"
  />
</template>
