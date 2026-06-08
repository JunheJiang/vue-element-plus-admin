<!-- ============================================================
ToolHeader.vue — 顶部工具栏 (顶栏)
============================================================
核心职责:
  显示在页面顶部的工具栏, 包含:
    - 左侧: 菜单折叠按钮 (hamburger) + 面包屑导航
    - 右侧: 全屏按钮 + 尺寸切换 + 多语言切换 + 用户信息

条件渲染:
  top 布局不显示左侧区 (因为菜单已在顶栏中)
  cutMenu 布局不显示 Hamburger (由 TabMenu 替代)

类比:
  类似后端管理系统的顶栏,
  左侧 = 导航辅助 (面包屑轨迹, 菜单折叠)
  右侧 = 系统功能 (全屏, 语言, 主题, 用户头像)
============================================================ -->

<script lang="tsx">
// ------------------------------------------------------------------
// 导入
// ------------------------------------------------------------------

// defineComponent: Vue 3 组件定义函数
// computed: 计算属性 (依赖变化自动更新)
import { defineComponent, computed } from 'vue'

// Collapse: 菜单折叠/展开按钮 (三条横线图标)
import { Collapse } from '@/components/Collapse'

// LocaleDropdown: 多语言切换下拉菜单 (中文/English)
import { LocaleDropdown } from '@/components/LocaleDropdown'

// SizeDropdown: 组件尺寸切换 (大/小/默认)
import { SizeDropdown } from '@/components/SizeDropdown'

// UserInfo: 用户头像+下拉 (个人信息/退出登录)
import { UserInfo } from '@/components/UserInfo'

// Screenfull: 全屏切换按钮
import { Screenfull } from '@/components/Screenfull'

// Breadcrumb: 面包屑导航 (显示当前页面路径)
import { Breadcrumb } from '@/components/Breadcrumb'

// useAppStore: 应用配置 (各功能开关)
import { useAppStore } from '@/store/modules/app'

// useDesign: CSS 类名前缀 + 命名空间变量
import { useDesign } from '@/hooks/web/useDesign'

// ------------------------------------------------------------------
// 响应式状态
// ------------------------------------------------------------------

const { getPrefixCls, variables } = useDesign()

// CSS 类名前缀: 'admin-tool-header'
const prefixCls = getPrefixCls('tool-header')

const appStore = useAppStore()

// 是否显示面包屑导航
const breadcrumb = computed(() => appStore.getBreadcrumb)

// 是否显示菜单折叠按钮 (hamburger 图标)
const hamburger = computed(() => appStore.getHamburger)

// 是否显示全屏按钮
const screenfull = computed(() => appStore.getScreenfull)

// 是否显示组件尺寸切换下拉
const size = computed(() => appStore.getSize)

// 当前布局类型
const layout = computed(() => appStore.getLayout)

// 是否显示多语言切换下拉
const locale = computed(() => appStore.getLocale)

// ------------------------------------------------------------------
// 组件定义
// ------------------------------------------------------------------
export default defineComponent({
  name: 'ToolHeader',
  setup() {
    return () => (
      // 顶栏容器: 水平排列, 左右两端布局 (justify-between)
      <div
        id={`${variables.namespace}-tool-header`}
        class={[
          prefixCls,
          'h-[var(--top-tool-height)] relative px-[var(--top-tool-p-x)] flex items-center justify-between'
        ]}
      >
        {/* ---- 左侧区域: 仅在非 top 布局显示 ---- */}
        {layout.value !== 'top' ? (
          <div class="h-full flex items-center">
            {/* 菜单折叠按钮: cutMenu 布局不显示 (TabMenu 替代) */}
            {hamburger.value && layout.value !== 'cutMenu' ? (
              <Collapse class="custom-hover" color="var(--top-header-text-color)"></Collapse>
            ) : undefined}
            {/* 面包屑导航: 移动端隐藏 (<md:hidden) */}
            {breadcrumb.value ? <Breadcrumb class="<md:hidden"></Breadcrumb> : undefined}
          </div>
        ) : undefined}

        {/* ---- 右侧区域: 功能图标 ---- */}
        <div class="h-full flex items-center">
          {/* 全屏切换 */}
          {screenfull.value ? (
            <Screenfull class="custom-hover" color="var(--top-header-text-color)"></Screenfull>
          ) : undefined}
          {/* 组件尺寸切换 */}
          {size.value ? (
            <SizeDropdown class="custom-hover" color="var(--top-header-text-color)"></SizeDropdown>
          ) : undefined}
          {/* 多语言切换 */}
          {locale.value ? (
            <LocaleDropdown
              class="custom-hover"
              color="var(--top-header-text-color)"
            ></LocaleDropdown>
          ) : undefined}
          {/* 用户信息 (头像+下拉菜单) */}
          <UserInfo></UserInfo>
        </div>
      </div>
    )
  }
})
</script>

<!--
  scoped 样式:
  只影响当前组件, Vue 添加 data-v-xxxxx 属性隔离

  @prefix-cls: ~'@{adminNamespace}-tool-header'
  编译为: .admin-tool-header { transition: left 0.2s; }

  transition: left — 当 left 属性变化时使用 0.2s 过渡动画
  用于布局切换或菜单折叠时, 顶栏平滑移动
-->
<style lang="less" scoped>
@prefix-cls: ~'@{adminNamespace}-tool-header';

.@{prefix-cls} {
  transition: left var(--transition-time-02);
}
</style>
