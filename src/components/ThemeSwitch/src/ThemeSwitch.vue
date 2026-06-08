<!--
  主题切换开关 ThemeSwitch.vue
  功能：切换亮色/暗黑模式，使用 ElSwitch 组件
  自定义开关图标：白天显示太阳，夜晚显示月亮
  切换时会同步更新菜单和头部背景色
-->
<script setup lang="ts">
// computed 计算属性
import { computed } from 'vue'
// 应用配置 store，管理暗黑模式状态
import { useAppStore } from '@/store/modules/app'
// ElSwitch：开关组件
import { ElSwitch } from 'element-plus'
// useIcon：创建图标 VNode 的工具 hook
import { useIcon } from '@/hooks/web/useIcon'
// 设计工具 hook：获取 CSS 类名前缀
import { useDesign } from '@/hooks/web/useDesign'
// getCssVar：读取 CSS 变量值
import { getCssVar } from '@/utils'

const { getPrefixCls } = useDesign()

const emit = defineEmits(['change'])

const prefixCls = getPrefixCls('theme-switch')

// 太阳图标（亮色模式）
const Sun = useIcon({ icon: 'vi-emojione-monotone:sun', color: '#fde047' })
// 月亮图标（暗黑模式）
const CrescentMoon = useIcon({ icon: 'vi-emojione-monotone:crescent-moon', color: '#fde047' })

const appStore = useAppStore()

// isDark：计算属性，实现 v-model 双向绑定
const isDark = computed({
  get() {
    return appStore.getIsDark
  },
  set(val: boolean) {
    appStore.setIsDark(val)
    const color = getCssVar('--el-bg-color') // 获取 Element Plus 的背景色 CSS 变量
    appStore.setMenuTheme(color) // 同步设置菜单主题色
    appStore.setHeaderTheme(color) // 同步设置头部主题色
    emit('change', val) // 发射 change 事件
  }
})

const blackColor = 'var(--el-color-black)' // Switch 的背景色
</script>

<template>
  <ElSwitch
    :class="prefixCls"
    v-model="isDark"
    inline-prompt
    :border-color="blackColor"
    :inactive-color="blackColor"
    :active-color="blackColor"
    :active-icon="Sun"
    :inactive-icon="CrescentMoon"
  />
</template>

<style lang="less" scoped>
:deep(.el-switch__core .el-switch__inner .is-icon) {
  overflow: visible;
}
</style>
