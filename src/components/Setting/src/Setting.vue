<!--
  设置面板组件 Setting.vue
  功能：固定在页面右侧的设置按钮，点击打开抽屉面板
  包含：主题切换、布局切换、系统主题色、头部主题色、菜单主题色、界面显示选项、配置拷贝、缓存清空
-->
<script setup lang="ts">
// Element Plus 抽屉、分隔线、消息提示
import { ElDrawer, ElDivider, ElMessage } from 'element-plus'
import { ref, unref } from 'vue'
// 国际化
import { useI18n } from '@/hooks/web/useI18n'
// 主题切换组件
import { ThemeSwitch } from '@/components/ThemeSwitch'
// useCssVar：读取 CSS 变量值
import { useCssVar } from '@vueuse/core'
// 应用配置 store
import { useAppStore } from '@/store/modules/app'
// trim 去除空格、setCssVar 设置 CSS 变量
import { trim, setCssVar } from '@/utils'
// 颜色选择器组件
import ColorRadioPicker from './components/ColorRadioPicker.vue'
// 界面显示设置组件
import InterfaceDisplay from './components/InterfaceDisplay.vue'
// 布局选择器组件
import LayoutRadioPicker from './components/LayoutRadioPicker.vue'
// 本地存储 hook
import { useStorage } from '@/hooks/web/useStorage'
// 剪贴板 hook（复制配置）
import { useClipboard } from '@vueuse/core'
// 设计工具 hook
import { useDesign } from '@/hooks/web/useDesign'

const { clear: storageClear } = useStorage('localStorage')

const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('setting')

const appStore = useAppStore()
const { t } = useI18n()

const drawer = ref(false) // 抽屉是否打开

// ---------- 主题色 ----------
const systemTheme = ref(appStore.getTheme.elColorPrimary)

const setSystemTheme = (color: string) => {
  setCssVar('--el-color-primary', color) // 设置 CSS 变量
  appStore.setTheme({ elColorPrimary: color }) // 保存到 store
  const leftMenuBgColor = useCssVar('--left-menu-bg-color', document.documentElement)
  setMenuTheme(trim(unref(leftMenuBgColor) as string)) // 同步更新菜单主题
}

// ---------- 头部主题 ----------
const headerTheme = ref(appStore.getTheme.topHeaderBgColor || '')
const setHeaderTheme = (color: string) => {
  appStore.setHeaderTheme(color)
}

// ---------- 菜单主题 ----------
const menuTheme = ref(appStore.getTheme.leftMenuBgColor || '')
const setMenuTheme = (color: string) => {
  appStore.setMenuTheme(color)
}

// ---------- 拷贝配置 ----------
const copyConfig = async () => {
  const { copy, copied, isSupported } = useClipboard({
    source: `
      // 面包屑
      breadcrumb: ${appStore.getBreadcrumb},
      // 面包屑图标
      breadcrumbIcon: ${appStore.getBreadcrumbIcon},
      // 折叠图标
      hamburger: ${appStore.getHamburger},
      // 全屏图标
      screenfull: ${appStore.getScreenfull},
      // 尺寸图标
      size: ${appStore.getSize},
      // 多语言图标
      locale: ${appStore.getLocale},
      // 标签页
      tagsView: ${appStore.getTagsView},
      // 标签页图标
      getTagsViewIcon: ${appStore.getTagsViewIcon},
      // logo
      logo: ${appStore.getLogo},
      // 菜单手风琴
      uniqueOpened: ${appStore.getUniqueOpened},
      // 固定header
      fixedHeader: ${appStore.getFixedHeader},
      // 页脚
      footer: ${appStore.getFooter},
      // 灰色模式
      greyMode: ${appStore.getGreyMode},
      // layout布局
      layout: '${appStore.getLayout}',
      // 暗黑模式
      isDark: ${appStore.getIsDark},
      // 组件尺寸
      currentSize: '${appStore.getCurrentSize}',
      // 主题相关
      theme: {
        elColorPrimary: '${appStore.getTheme.elColorPrimary}',
        leftMenuBorderColor: '${appStore.getTheme.leftMenuBorderColor}',
        leftMenuBgColor: '${appStore.getTheme.leftMenuBgColor}',
        leftMenuBgLightColor: '${appStore.getTheme.leftMenuBgLightColor}',
        leftMenuBgActiveColor: '${appStore.getTheme.leftMenuBgActiveColor}',
        leftMenuCollapseBgActiveColor: '${appStore.getTheme.leftMenuCollapseBgActiveColor}',
        leftMenuTextColor: '${appStore.getTheme.leftMenuTextColor}',
        leftMenuTextActiveColor: '${appStore.getTheme.leftMenuTextActiveColor}',
        logoTitleTextColor: '${appStore.getTheme.logoTitleTextColor}',
        logoBorderColor: '${appStore.getTheme.logoBorderColor}',
        topHeaderBgColor: '${appStore.getTheme.topHeaderBgColor}',
        topHeaderTextColor: '${appStore.getTheme.topHeaderTextColor}',
        topHeaderHoverColor: '${appStore.getTheme.topHeaderHoverColor}',
        topToolBorderColor: '${appStore.getTheme.topToolBorderColor}'
      }
    `,
    legacy: true
  })
  if (!isSupported) {
    ElMessage.error(t('setting.copyFailed'))
  } else {
    await copy()
    if (unref(copied)) {
      ElMessage.success(t('setting.copySuccess'))
    }
  }
}

// ---------- 清空缓存 ----------
const clear = () => {
  storageClear() // 清空 localStorage
  window.location.reload() // 刷新页面
}
</script>

<template>
  <div
    :class="prefixCls"
    class="fixed top-[45%] right-0 w-40px h-40px flex items-center justify-center bg-[var(--el-color-primary)] cursor-pointer z-10"
    @click="drawer = true"
  >
    <Icon icon="vi-ant-design:setting-outlined" color="#fff" />
  </div>

  <ElDrawer v-model="drawer" direction="rtl" size="350px" :z-index="4000">
    <template #header>
      <span class="text-16px font-700">{{ t('setting.projectSetting') }}</span>
    </template>

    <div class="text-center">
      <!-- 主题 -->
      <ElDivider>{{ t('setting.theme') }}</ElDivider>
      <ThemeSwitch />

      <!-- 布局 -->
      <ElDivider>{{ t('setting.layout') }}</ElDivider>
      <LayoutRadioPicker />

      <!-- 系统主题 -->
      <ElDivider>{{ t('setting.systemTheme') }}</ElDivider>
      <ColorRadioPicker
        v-model="systemTheme"
        :schema="[
          '#409eff',
          '#009688',
          '#536dfe',
          '#ff5c93',
          '#ee4f12',
          '#0096c7',
          '#9c27b0',
          '#ff9800'
        ]"
        @change="setSystemTheme"
      />

      <!-- 头部主题 -->
      <ElDivider>{{ t('setting.headerTheme') }}</ElDivider>
      <ColorRadioPicker
        v-model="headerTheme"
        :schema="[
          '#fff',
          '#151515',
          '#5172dc',
          '#e74c3c',
          '#24292e',
          '#394664',
          '#009688',
          '#383f45'
        ]"
        @change="setHeaderTheme"
      />

      <!-- 菜单主题 -->
      <ElDivider>{{ t('setting.menuTheme') }}</ElDivider>
      <ColorRadioPicker
        v-model="menuTheme"
        :schema="[
          '#fff',
          '#001529',
          '#212121',
          '#273352',
          '#191b24',
          '#383f45',
          '#001628',
          '#344058'
        ]"
        @change="setMenuTheme"
      />
    </div>

    <!-- 界面显示 -->
    <ElDivider>{{ t('setting.interfaceDisplay') }}</ElDivider>
    <InterfaceDisplay />

    <ElDivider />
    <div>
      <BaseButton type="primary" class="w-full" @click="copyConfig">{{
        t('setting.copy')
      }}</BaseButton>
    </div>
    <div class="mt-5px">
      <BaseButton type="danger" class="w-full" @click="clear">
        {{ t('setting.clearAndReset') }}
      </BaseButton>
    </div>
  </ElDrawer>
</template>

<style lang="less" scoped>
@prefix-cls: ~'@{adminNamespace}-setting';

.@{prefix-cls} {
  border-radius: 6px 0 0 6px;
}
</style>
