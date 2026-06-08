<!-- ============================================================
Layout.vue — 布局根组件 (Layout 模式)
============================================================
核心职责:
  作为所有后台页面的"壳"组件, 根据配置渲染四种布局之一:
    - classic  (经典布局: 左侧菜单 + 右侧内容)
    - topLeft  (顶部+左侧混合布局)
    - top      (顶部导航布局)
    - cutMenu  (截断菜单布局)

类比后端:
  Layout = 装饰器模式 / 模板方法
  → 统一提供 侧边栏 + 顶栏 + TagsView + 内容区 的页面架子
  → 子页面只关注内容, 不需要关心导航和布局

技术要点:
  lang="tsx" — 使用 TSX (JSX in TS) 写渲染逻辑
  defineComponent — Vue 3 的组件定义方式
  setup() 返回渲染函数 — 比模板更灵活的控制渲染输出
  四种布局的 HTML 结构定义在 useRenderLayout.tsx 中
============================================================ -->

<script lang="tsx">
// ------------------------------------------------------------------
// 导入
// ------------------------------------------------------------------

// Vue 组合式 API
// computed: 计算属性, 依赖变化时自动重新计算
//   (类似 Java: Guava 的 Suppliers.memoize, 值变化才重新计算)
// defineComponent: Vue 3 组件定义函数, 提供完整的类型推导
// unref: 解包 ref/computed 的值, val.value → unref(val) 的简写
import { computed, defineComponent, unref } from 'vue'

// Pinia store: 应用全局配置 (布局类型、主题、菜单折叠状态等)
import { useAppStore } from '@/store/modules/app'

// Backtop: 回到顶部按钮 (页面滚动后显示)
import { Backtop } from '@/components/Backtop'

// Setting: 设置面板 (主题色、布局切换等)
import { Setting } from '@/components/Setting'

// useRenderLayout: 四种布局的渲染函数
// 每种布局都是一个返回 JSX 的函数
import { useRenderLayout } from './components/useRenderLayout'

// useDesign: 获取 CSS 类名前缀 (统一命名空间)
// 命名空间前缀: 默认 'admin'
// getPrefixCls('layout') → 'admin-layout'
import { useDesign } from '@/hooks/web/useDesign'

// ------------------------------------------------------------------
// 响应式状态 (从 Pinia store 中读取)
// ------------------------------------------------------------------

const { getPrefixCls } = useDesign()

// CSS 类名前缀: 'admin-layout'
const prefixCls = getPrefixCls('layout')

const appStore = useAppStore()

// 是否是移动端 (通过窗口宽度判断)
// computed: 值变化时自动重新渲染
// 类似 Java: 动态代理, 每次访问都获取最新值
const mobile = computed(() => appStore.getMobile)

// 菜单折叠状态 (侧边栏展开/收起)
const collapse = computed(() => appStore.getCollapse)

// 当前布局类型: 'classic' | 'topLeft' | 'top' | 'cutMenu'
const layout = computed(() => appStore.getLayout)

// 是否隐藏全局设置按钮 (从环境变量读取)
// import.meta.env — Vite 暴露的环境变量 (类似 Java 的 System.getenv())
// 对应 .env 文件中 VITE_HIDE_GLOBAL_SETTING 变量
const hideSetting = computed(() => import.meta.env.VITE_HIDE_GLOBAL_SETTING === 'true')

// ----------------------------------------------------------------
// 点击蒙层关闭菜单 (移动端)
// 当菜单展开时, 点击半透明遮罩层关闭菜单
// ----------------------------------------------------------------
const handleClickOutside = () => {
  appStore.setCollapse(true)
}

// ----------------------------------------------------------------
// 根据当前布局类型渲染对应布局
// unref(layout) = layout.value — 获取 computed 的原始值
// ================================================================
const renderLayout = () => {
  // 解构出自定义 Hook 返回的四个渲染函数
  const { renderClassic, renderTopLeft, renderTop, renderCutMenu } = useRenderLayout()

  // switch-case 根据布局类型选择渲染函数
  // 类似 Java 的策略模式: switch(type) → 选择对应策略实现
  switch (unref(layout)) {
    case 'classic':
      return renderClassic()
    case 'topLeft':
      return renderTopLeft()
    case 'top':
      return renderTop()
    case 'cutMenu':
      return renderCutMenu()
    default:
      break // 理论上不会走到这里
  }
}

// ----------------------------------------------------------------
// defineComponent — 定义 Vue 组件
// name: 'Layout' — 组件名, 用于 devtools 调试和递归组件
// setup(): 组合式 API 入口, 返回渲染函数 (替代 template)
//   返回值可以是:
//     - 渲染函数 (如本例)
//     - 对象 { data, methods, ... } (选项式 API)
//
// 渲染函数返回 JSX:
//   section 标签 = 最外层容器
//   class={[...]} — 数组语法, 多个 CSS 类名
//   {condition ? <A/> : undefined} — 条件渲染
//   <Backtop> — 回到顶部
//   <Setting> — 设置面板
// ================================================================
export default defineComponent({
  name: 'Layout',
  setup() {
    return () => (
      // class 通过数组拼接
      // prefixCls = 'admin-layout'
      // `${prefixCls}__${layout.value}` = 'admin-layout__classic' (用于布局特定样式)
      // 'w-[100%] h-[100%] relative' = UnoCSS 原子化样式
      <section class={[prefixCls, `${prefixCls}__${layout.value}`, 'w-[100%] h-[100%] relative']}>
        {/* ----------------------------------------
            移动端遮罩层:
            当在移动设备上且菜单展开时,
            显示半透明黑色遮罩层,
            点击遮罩层关闭菜单
        ---------------------------------------- */}
        {mobile.value && !collapse.value ? (
          <div
            class="absolute top-0 left-0 w-full h-full opacity-30 z-99 bg-[var(--el-color-black)]"
            onClick={handleClickOutside}
          ></div>
        ) : undefined}

        {/* 渲染当前布局的主体内容 (侧边栏+顶栏+内容区) */}
        {renderLayout()}

        {/* 回到顶部按钮 (页面滚动时显示) */}
        <Backtop></Backtop>

        {/* 设置面板按钮 (可以通过环境变量隐藏) */}
        {!unref(hideSetting) && <Setting></Setting>}
      </section>
    )
  }
})
</script>

<!--
  scoped style — 样式仅作用于当前组件
  Vue 会给 HTML 元素添加 data-v-xxxxx 属性
  生成的 CSS: .admin-layout[data-v-xxxxx] { ... }

  @prefix-cls: ~'@{adminNamespace}-layout' — Less 变量
    adminNamespace 是 Vite 全局变量 (vite.config.ts 中定义)
    默认 'admin', 所以编译为: .admin-layout

  var(--app-content-bg-color) — CSS 变量 (自定义属性)
    在 var.css 或主题配置中定义
    切换主题时, 只需改变 CSS 变量的值
    类似 Java: 配置中心, 动态修改配置项
-->
<style lang="less" scoped>
@prefix-cls: ~'@{adminNamespace}-layout';

.@{prefix-cls} {
  background-color: var(--app-content-bg-color);
}
</style>
