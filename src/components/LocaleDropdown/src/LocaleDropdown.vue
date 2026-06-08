<!--
  语言切换下拉框 LocaleDropdown.vue
  功能：点击图标展开下拉菜单，选择应用显示语言
  使用 Element Plus 的 ElDropdown 组件 + 国际化 store
-->
<script setup lang="ts">
// computed 计算属性、unref 解包
import { computed, unref } from 'vue'
// Element Plus 下拉菜单组件
import { ElDropdown, ElDropdownMenu, ElDropdownItem } from 'element-plus'
// 语言配置 store
import { useLocaleStore } from '@/store/modules/locale'
// 切换语言 hook
import { useLocale } from '@/hooks/web/useLocale'
// propTypes：类型安全的 props 定义
import { propTypes } from '@/utils/propTypes'
// 设计工具 hook：获取 CSS 类名前缀
import { useDesign } from '@/hooks/web/useDesign'

const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('locale-dropdown')

defineProps({
  color: propTypes.string.def('') // 图标颜色
})

const localeStore = useLocaleStore()

const langMap = computed(() => localeStore.getLocaleMap) // 所有语言选项列表
const currentLang = computed(() => localeStore.getCurrentLocale) // 当前语言

const { changeLocale } = useLocale() // 语言切换方法

// setLang：切换语言，如果与当前语言相同则跳过
const setLang = async (lang: LocaleType) => {
  if (lang === unref(currentLang).lang) return
  localeStore.setCurrentLocale({ lang })
  await changeLocale(lang)
}
</script>

<template>
  <ElDropdown :class="prefixCls" trigger="click" @command="setLang">
    <Icon
      :size="18"
      icon="vi-ion:language-sharp"
      class="cursor-pointer !p-0"
      :class="$attrs.class"
      :color="color"
    />
    <template #dropdown>
      <ElDropdownMenu>
        <ElDropdownItem v-for="item in langMap" :key="item.lang" :command="item.lang">
          {{ item.name }}
        </ElDropdownItem>
      </ElDropdownMenu>
    </template>
  </ElDropdown>
</template>
