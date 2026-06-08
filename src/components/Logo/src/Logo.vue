<!--
  Logo 组件 Logo.vue
  功能：显示应用 Logo 和标题，点击可回到首页
  - 标题文字根据布局模式和折叠状态动态显示/隐藏
  - 支持多种布局模式（classic / topLeft / top / cutMenu）
-->
<script setup lang="ts">
// ref 响应式引用、watch 监听、computed 计算属性、onMounted 生命周期、unref 解包
import { ref, watch, computed, onMounted, unref } from 'vue'
// 应用配置 store，获取标题、布局、折叠状态
import { useAppStore } from '@/store/modules/app'
// 设计工具 hook：获取 CSS 类名前缀
import { useDesign } from '@/hooks/web/useDesign'

const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('logo')

const appStore = useAppStore()

const show = ref(true) // 是否显示标题文字

const title = computed(() => appStore.getTitle) // 应用标题
const layout = computed(() => appStore.getLayout) // 当前布局模式
const collapse = computed(() => appStore.getCollapse) // 菜单是否折叠

// 挂载时：如果当前是折叠状态，隐藏标题
onMounted(() => {
  if (unref(collapse)) show.value = false
})

// 监听折叠状态变化：决定是否显示标题
watch(
  () => collapse.value,
  (collapse: boolean) => {
    // topLeft 和 cutMenu 布局始终显示标题
    if (unref(layout) === 'topLeft' || unref(layout) === 'cutMenu') {
      show.value = true
      return
    }
    show.value = !collapse // 其他布局：折叠时隐藏标题，展开时显示
  }
)

// 监听布局变化：更新标题显示状态
watch(
  () => layout.value,
  (layout) => {
    // top 和 cutMenu 布局始终显示
    if (layout === 'top' || layout === 'cutMenu') {
      show.value = true
    } else {
      show.value = !unref(collapse) // 其他布局：根据折叠状态决定
    }
  }
)
</script>

<template>
  <div>
    <router-link
      :class="[
        prefixCls,
        layout !== 'classic' ? `${prefixCls}__Top` : '',
        'flex !h-[var(--logo-height)] items-center cursor-pointer pl-8px relative decoration-none overflow-hidden'
      ]"
      to="/"
    >
      <img
        src="@/assets/imgs/logo.png"
        class="w-[calc(var(--logo-height)-10px)] h-[calc(var(--logo-height)-10px)]"
      />
      <div
        v-if="show"
        :class="[
          'ml-10px text-16px font-700',
          {
            'text-[var(--logo-title-text-color)]': layout === 'classic',
            'text-[var(--top-header-text-color)]':
              layout === 'topLeft' || layout === 'top' || layout === 'cutMenu'
          }
        ]"
      >
        {{ title }}
      </div>
    </router-link>
  </div>
</template>
