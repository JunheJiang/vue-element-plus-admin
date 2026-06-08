<!--
  Login.vue — 登录页面
  功能：作为系统的登录入口页面，包含登录表单和注册表单的切换展示。
  布局：左右两栏布局，左栏展示品牌信息和欢迎文案，右栏展示登录/注册表单。
  响应式：大屏显示双栏，小屏（小于 xl）隐藏左栏，仅展示表单区域。
-->
<script setup lang="ts">
// ---- 组件导入 ----
// 从当前目录的 components/index.ts 导入登录表单和注册表单组件
import { LoginForm, RegisterForm } from './components'
// 主题切换按钮组件（亮色/暗色模式切换）
import { ThemeSwitch } from '@/components/ThemeSwitch'
// 语言下拉切换组件（国际化多语言切换）
import { LocaleDropdown } from '@/components/LocaleDropdown'
// 国际化 Hook，用于获取翻译函数 t()
import { useI18n } from '@/hooks/web/useI18n'
// 工具函数：将下划线命名转为驼峰命名（用于显示应用标题）
import { underlineToHump } from '@/utils'
// 全局状态管理：app store，用于获取应用配置（如标题、主题等）
import { useAppStore } from '@/store/modules/app'
// 设计相关 Hook：获取组件 CSS 类名前缀，配合 Less 变量使用
import { useDesign } from '@/hooks/web/useDesign'
// Vue 响应式 API：ref 用于创建响应式引用
import { ref } from 'vue'
// Element Plus 滚动条组件（当内容溢出时提供平滑滚动）
import { ElScrollbar } from 'element-plus'

// ---- 设计前缀 & Store ----
// 获取设计系统提供的类名前缀，例如生成 "admin-login" 作为根类名
const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('login')

// 获取应用全局状态
const appStore = useAppStore()

// 获取国际化翻译函数
const { t } = useI18n()

// ---- 登录/注册切换状态 ----
// isLogin 为 true 时显示登录表单，false 时显示注册表单
const isLogin = ref(true)

// 切换到注册模式（由 LoginForm 的 to-register 事件触发）
const toRegister = () => {
  isLogin.value = false
}

// 切换到登录模式（由 RegisterForm 的 to-login 事件触发）
const toLogin = () => {
  isLogin.value = true
}
</script>

<template>
  <!--
    根容器：绑定动态类名 prefixCls，使用 UnoCSS 响应式工具类
    - h-[100%]: 高度占满父容器
    - relative: 相对定位
    - lt-xl:bg-[var(--login-bg-color)]: 小于 xl 断点时设置登录背景色
    - lt-sm/lt-xl/lt-md:px-10px: 小屏幕下减少左右内边距
  -->
  <div
    :class="prefixCls"
    class="h-[100%] relative lt-xl:bg-[var(--login-bg-color)] lt-sm:px-10px lt-xl:px-10px lt-md:px-10px"
  >
    <!-- ElScrollbar: 当页面内容超出视口高度时提供自定义滚动条 -->
    <ElScrollbar class="h-full">
      <div class="relative flex mx-auto min-h-100vh">
        <!--
          左侧品牌展示区域（只在 xl 及以上屏幕显示，lt-xl:hidden 在小屏隐藏）
          背景半透明灰色，展示 Logo、应用名称和欢迎文案
        -->
        <div
          :class="`${prefixCls}__left flex-1 bg-gray-500 bg-opacity-20 relative p-30px lt-xl:hidden`"
        >
          <div class="flex items-center relative text-white">
            <!-- 应用 Logo 图片 -->
            <img src="@/assets/imgs/logo.png" alt="" class="w-48px h-48px mr-10px" />
            <!-- 应用标题：使用 underlineToHump 将下划线转为驼峰显示 -->
            <span class="text-20px font-bold">{{ underlineToHump(appStore.getTitle) }}</span>
          </div>
          <div class="flex justify-center items-center h-[calc(100%-60px)]">
            <!--
              TransitionGroup: Vue 内置过渡组件，用于列表元素的进入/离开动画
              - appear: 元素首次渲染时也播放动画
              - enter-active-class: 使用 animate.css 的 bounceInLeft 动画
              - 每个子元素需要唯一的 key 值
            -->
            <TransitionGroup
              appear
              tag="div"
              enter-active-class="animate__animated animate__bounceInLeft"
            >
              <!-- key="1": 登录页装饰 SVG 插画 -->
              <img src="@/assets/svgs/login-box-bg.svg" key="1" alt="" class="w-350px" />
              <!-- key="2": 欢迎语，使用国际化 t() 函数 -->
              <div class="text-3xl text-white" key="2">{{ t('login.welcome') }}</div>
              <!-- key="3": 提示信息，使用国际化 t() 函数 -->
              <div class="mt-5 font-normal text-white text-14px" key="3">
                {{ t('login.message') }}
              </div>
            </TransitionGroup>
          </div>
        </div>

        <!--
          右侧表单区域
          - 深色模式下设置登录背景色
          - 响应式内边距
        -->
        <div class="flex-1 p-30px lt-sm:p-10px dark:bg-[var(--login-bg-color)] relative">
          <!-- 顶部工具栏：Logo（小屏显示） + 主题切换 + 语言切换 -->
          <div
            class="flex justify-between items-center text-white at-2xl:justify-end at-xl:justify-end"
          >
            <!-- 小屏显示的 Logo 和标题（在 at-2xl 及以上隐藏，在大屏左侧已有） -->
            <div class="flex items-center at-2xl:hidden at-xl:hidden">
              <img src="@/assets/imgs/logo.png" alt="" class="w-48px h-48px mr-10px" />
              <span class="text-20px font-bold">{{ underlineToHump(appStore.getTitle) }}</span>
            </div>
            <!-- 主题切换和语言下拉组件 -->
            <div class="flex justify-end items-center space-x-10px">
              <ThemeSwitch />
              <LocaleDropdown class="lt-xl:text-white dark:text-white" />
            </div>
          </div>

          <!--
            Transition: 表单切换时的进入动画
            - appear: 首次渲染播放动画
            - enter-active-class: 使用 animate.css 的 bounceInRight 动画
          -->
          <Transition appear enter-active-class="animate__animated animate__bounceInRight">
            <div
              class="h-full flex items-center m-auto w-[100%] at-2xl:max-w-500px at-xl:max-w-500px at-md:max-w-500px at-lg:max-w-500px"
            >
              <!-- v-if="isLogin": 根据 isLogin 状态条件渲染登录表单或注册表单 -->
              <LoginForm
                v-if="isLogin"
                class="p-20px h-auto m-auto lt-xl:rounded-3xl lt-xl:light:bg-white"
                @to-register="toRegister"
              />
              <RegisterForm
                v-else
                class="p-20px h-auto m-auto lt-xl:rounded-3xl lt-xl:light:bg-white"
                @to-login="toLogin"
              />
            </div>
          </Transition>
        </div>
      </div>
    </ElScrollbar>
  </div>
</template>

<style lang="less" scoped>
// 使用 Less 变量拼接类名前缀（与 useDesign 中的 @adminNamespace 保持一致）
@prefix-cls: ~'@{adminNamespace}-login';

// 根选择器：允许滚动溢出
.@{prefix-cls} {
  overflow: auto;

  // 左侧区域的伪元素背景
  &__left {
    &::before {
      position: absolute;
      top: 0;
      left: 0;
      z-index: -1; // 置于文字/图片之后
      width: 100%;
      height: 100%;
      background-image: url('@/assets/svgs/login-bg.svg'); // 登录页背景 SVG
      background-position: center;
      background-repeat: no-repeat;
      content: ''; // 伪元素必须有 content 属性才能显示
    }
  }
}
</style>
