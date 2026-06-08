<!-- App.vue — 根组件
  所有页面的最终父容器
  类似 React 的 App.js / Spring Boot 的 index.html 根入口
-->
<script setup lang="ts">
// Vue 组合式 API: ref/reactive/computed/watch 等
import { computed } from 'vue'

// Pinia store: 全局状态管理 (类似后端的 Service/Context)
import { useAppStore } from '@/store/modules/app'

// ConfigGlobal: 全局配置组件, 设置 element-plus 全局 size 属性
import { ConfigGlobal } from '@/components/ConfigGlobal'

// useDesign: 获取 CSS 类名前缀 (统一命名空间, 防止样式冲突)
import { useDesign } from '@/hooks/web/useDesign'

// Element Plus UI 库的通知组件
import { ElNotification } from 'element-plus'

// getPrefixCls: 生成带命名空间的 CSS 类名
// 返回 "{namespace}-{scope}" 格式, 如 "admin-app"
const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('app')

// appStore: Pinia store 的实例
// 类比: 从 IoC 容器获取 AppService 单例
const appStore = useAppStore()

// computed: 计算属性, 依赖的 store 值变化时自动重新计算
// 类似后端的: @Transactional 懒加载代理, 访问时才求值
const currentSize = computed(() => appStore.getCurrentSize)
const greyMode = computed(() => appStore.getGreyMode)

// 初始化主题 (从 localStorage 恢复或设置默认主题)
// initTheme() 内部逻辑:
//   1. 从 localStorage 读取保存的主题配置
//   2. 如果有: 应用保存的主题 (恢复用户上次的选择)
//   3. 如果没有: 使用系统默认主题 (亮色)
//   4. 设置 CSS 变量 (--el-color-primary 等)
// 类比: 启动时从配置文件加载用户偏好设置
appStore.initTheme()

// 启动时弹窗提示 — 在整个应用初始化时立即显示
// 注意: 这段代码在 setup() 中同步执行, 早于任何页面渲染
// 路由守卫 (permission.ts) 在此之后才触发
// 因此这个通知会在用户看到任何页面之前弹出
//
// 设计意图:
//   在开发环境/演示环境中, 提醒用户查阅文档
// 生产环境可通过环境变量或 store 配置关闭
//
// dangerouslyUseHTMLString: true — 允许在消息中使用 HTML
//   这是 Element Plus 的 API, 用于富文本通知内容
//   <a href="..." target="_blank"> 在新标签页打开链接
ElNotification({
  title: '提示',
  type: 'warning',
  duration: 0,
  dangerouslyUseHTMLString: true,
  message:
    '<div><p><strong>遇事不决，请先查阅常见问题，说不定你能找到相关解答</strong></p><p><a href="https://element-plus-admin-doc.cn/guide/fqa.html" target="_blank">链接地址</a></p></div>'
})
</script>

<template>
  <!--
    ConfigGlobal 包裹整个应用的根组件:
      :size="currentSize" — : 是 v-bind: 的缩写, 动态绑定 size 属性
      等价于 v-bind:size="currentSize"

    RouterView: 路由出口, 当前路由匹配的组件会渲染在这里
    相当于后端 Spring MVC 中: 请求进入 DispatcherServlet → Controller 返回视图
  -->
  <ConfigGlobal :size="currentSize">
    <!--
      三元表达式: greyMode 为 true 时添加灰色 CSS 类
      用于特殊悼念日让页面整体变灰
    -->
    <RouterView :class="greyMode ? `${prefixCls}-grey-mode` : ''" />
  </ConfigGlobal>
</template>

<!--
  lang="less" — 使用 Less 预处理器
  Less 是 CSS 的超集, 支持变量 / 嵌套 / 混合 / 运算
  类似:
    Sass = Ruby 生态的 CSS 预处理器
    Less = Node 生态的 CSS 预处理器 (本项目使用)

  ⚠️ 不是 scoped: 此样式作用于全局
  定义 html, body, #app 的基础样式
-->

<style lang="less">
// Less 预处理器: @prefix-cls 是变量
// ~'@{adminNamespace}-app' — ~ 禁止 Less 对值做 URL 转义
// @{...} — Less 变量插值
// 整体效果: 定义 .admin-app 选择器
@prefix-cls: ~'@{adminNamespace}-app';

// .size 是 Less 混合(Mixin): 在其他选择器中通过 .size; 引用
// 类似后端的 @Mixin / 工具类, 一处定义多处复用
.size {
  width: 100%;
  height: 100%;
}

html,
body {
  padding: 0 !important;
  margin: 0;
  overflow: hidden;
  .size; // 引用上面定义的 .size 混合

  #app {
    .size; // 同样引用
  }
}

// .@{prefix-cls}-grey-mode 编译为 .admin-app-grey-mode
// filter: grayscale(100%) 使页面变为灰度
.@{prefix-cls}-grey-mode {
  filter: grayscale(100%);
}
</style>
