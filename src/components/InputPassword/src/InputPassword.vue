<script setup lang="ts">
import { ref, unref, computed, watch } from 'vue'
import { ElInput } from 'element-plus'
import { propTypes } from '@/utils/propTypes'
import { useConfigGlobal } from '@/hooks/web/useConfigGlobal'
import { zxcvbn } from '@zxcvbn-ts/core'
import type { ZxcvbnResult } from '@zxcvbn-ts/core'
import { useDesign } from '@/hooks/web/useDesign'

const { getPrefixCls } = useDesign()

const prefixCls = getPrefixCls('input-password')

// ═══════════════════════════════════════════════════════════════
// 一、Props（组件属性）—— 父组件传入的数据
// ═══════════════════════════════════════════════════════════════
//
// defineProps 两种写法：
//
// 写法 A（运行时声明）：
//   defineProps({ key: { type, default, required } })
//   优点是能设 default，缺点是复杂类型要 as PropType<T>
//
// 写法 B（纯类型声明）：
//   defineProps<{ modelValue: string; strength?: boolean }>()
//   优点是更简洁，缺点是不能设 default
//
// ── propTypes 工具说明 ──
// 项目封装的 propTypes.bool.def(false) 等价于：
//   { type: Boolean, default: false }
// propTypes.string.def('') 等价于：
//   { type: String, default: '' }
// 这是为了链式调用更简洁，本质没有区别
// ───────────────────────────────────────────────────────────────

const props = defineProps({
  // 是否显示密码强度条
  strength: propTypes.bool.def(false),
  // ── modelValue：v-model 绑定的值 ──
  // Vue 3 的 v-model 默认绑定到 modelValue prop
  // 父组件写 <InputPassword v-model="pwd" />
  // 等价于 <InputPassword :modelValue="pwd" @update:modelValue="pwd = $event" />
  modelValue: propTypes.string.def('')
})

// ── watch props → 内部状态 ──
// 当父组件修改 binding 的值（如 pwd = 'xxx'），
// props.modelValue 变化，同步到 valueRef
// 用条件判重：避免和下面 valueRef → emit 形成死循环
watch(
  () => props.modelValue,
  (val: string) => {
    if (val === unref(valueRef)) return
    valueRef.value = val
  }
)

const { configGlobal } = useConfigGlobal()

// ═══════════════════════════════════════════════════════════════
// 二、Events（组件事件）—— 向父组件发送消息
// ═══════════════════════════════════════════════════════════════
//
// defineEmits 声明组件会触发哪些事件
//
// 写法 A（数组形式）：
//   defineEmits(['update:modelValue', 'change'])
//
// 写法 B（对象形式，带校验）：
//   defineEmits({ 'update:modelValue': (val: string) => true })
//
// 写法 C（TS 字面量形式）：
//   defineEmits<{ (e: 'update:modelValue', val: string): void }>()
//
// emit('事件名', 参数...)    触发事件
// emit('update:modelValue', val)  → 父组件 @update:modelValue="handler"
//
// ⚠️ 事件名在 emit 中用 camelCase，在模板中用 kebab-case
//    emit('update:modelValue')  →  @update:model-value  （但通常直接写 v-model）
// ───────────────────────────────────────────────────────────────

const emit = defineEmits(['update:modelValue'])

// ── 核心交互：v-model 双向绑定工作流 ──
//
//  父组件                   InputPassword 组件
//  ┌─────────┐            ┌──────────────────────────┐
//  │         │──modelValue─→│ props.modelValue         │
//  │ v-model │            │         ↓                │
//  │  = pwd  │            │   valueRef (内部 ref)     │
//  │         │←─emit──────│   watch valueRef          │
//  │         │ update:    │   → emit(...)             │
//  └─────────┘            └──────────────────────────┘
//
//  步骤：
//  1. 父组件 <InputPassword v-model="pwd" />
//  2. 组件收到 props.modelValue = pwd
//  3. 内部 valueRef = props.modelValue（初始）
//  4. 用户在输入框输入，valueRef 变化
//  5. watch 捕获 → emit('update:modelValue', 新值)
//  6. 父组件 pwd = 新值（自动完成）

// 显示明文/密文切换
const textType = ref<'password' | 'text'>('password')

// 内部响应式值，与输入框 v-model 绑定
// 初始值 = props.modelValue
const valueRef = ref(props.modelValue)

// watch valueRef → 用户输入时通知父组件
watch(
  () => valueRef.value,
  (val: string) => {
    emit('update:modelValue', val)
  }
)

// ═══════════════════════════════════════════════════════════════
// 三、Methods / computed（方法 / 计算属性）
// ═══════════════════════════════════════════════════════════════
//
// computed 是"计算属性"，基于已有数据派生新值
// computed vs 普通函数：
//   const fn = () => expr    → 每次渲染都执行
//   const fn = computed(...) → 只有依赖变化才重新计算（有缓存）
//
// computed 只读（默认），要可写需传 { get, set }
// ───────────────────────────────────────────────────────────────

// 用 zxcvbn 库计算密码强度分数
// zxcvbn 是一个密码强度评估库
// 返回值 score: 0(最弱) ~ 4(最强)
const getPasswordStrength = computed(() => {
  const value = unref(valueRef)
  if (!value) return -1 // 空密码返回 -1（提示无数据）
  const zxcvbnRef = zxcvbn(unref(valueRef)) as ZxcvbnResult
  return zxcvbnRef.score
})
</script>

<template>
  <!--
  ═══════════════════════════════════════════════════════════════
  四、模板详解
  ═══════════════════════════════════════════════════════════════

  :class 的灵活写法
  ─────────────────
  [prefixCls, `${prefixCls}--${configGlobal?.size}`]
  数组语法：多个 class 合并渲染
    如果 size = 'large'，渲染为：
    class="be-input-password be-input-password--large"
  对象语法：
    :class="{ 'is-active': isActive, 'is-disabled': disabled }"
  ─────────────────

  v-bind="$attrs"
  ─────────────────
  透传父组件上未声明为 props 的属性
  比如父组件写 <InputPassword placeholder="输入密码" maxlength="20" />
  placeholder 和 maxlength 不是 InputPassword 的 props
  $attrs 会自动透传给 ElInput

  v-model="valueRef"
  ─────────────────
  绑定到 ElInput 组件，实现输入双向绑定
  Element Plus 的 ElInput 支持 v-model
  用户输入 → valueRef 变化 → watch 触发 emit → 父组件更新
  ─────────────────

  :data-score="getPasswordStrength"
  ─────────────────
  data-* 属性：HTML5 自定义属性
  在 CSS 中可以用属性选择器匹配：
  [data-score='0'] { width: 20%; }
  优点：无需 JS 切换 class，纯 CSS 控制
  ═══════════════════════════════════════════════════════════════
  -->

  <div :class="[prefixCls, `${prefixCls}--${configGlobal?.size}`]">
    <ElInput v-bind="$attrs" v-model="valueRef" showPassword :type="textType" />
    <div
      v-if="strength"
      :class="`${prefixCls}__bar`"
      class="relative h-6px mt-10px mb-6px mr-auto ml-auto"
    >
      <div :class="`${prefixCls}__bar--fill`" :data-score="getPasswordStrength"></div>
    </div>
  </div>
</template>

<style lang="less" scoped>
/* ═══════════════════════════════════════════════════════════════
五、样式详解
═══════════════════════════════════════════════════════════════

scoped（第 1 层）
─────────────────
<style scoped> 让样式只作用于当前组件
Vue 编译时给组件每个 DOM 加一个唯一属性 data-v-xxxx
然后把选择器加上 [data-v-xxxx] 限制

例：
  .foo { color: red }  →  .foo[data-v-xxxx] { color: red }
  保证不会污染其他组件的 .foo

⚠️ scoped 的局限：子组件的根元素也会带上 data-v-xxx
  所以 scoped 可以作用于子组件根元素，但内部不行
  要穿透 scoped 进入子组件内部 → 用 :deep()

@prefix-cls（第 2 层）
─────────────────
@prefix-cls: ~'@{adminNamespace}-input-password';
Less 变量插值 + 波浪号转义
@adminNamespace 是项目全局变量，值为 'be'
~'' 告诉 Less 不编译引号内的内容，直接输出
最终编译为：@prefix-cls: be-input-password;

.@{prefix-cls}（第 3 层）
─────────────────
Less 的选择器插值：.be-input-password
配合 scoped → .be-input-password[data-v-xxxx]

&（第 4 层）—— Less/Sass 父选择器引用
─────────────────
& 代表当前外层选择器
&__bar       → .be-input-password__bar
&--fill      → .be-input-password__bar--fill
&--mini      → .be-input-password--mini
这是 BEM（Block__Element--Modifier）命名法：
  Block      组件名         .be-input-password
  Element    子元素         __bar / __bar--fill
  Modifier   状态/变体      --mini / --large

:deep()（第 5 层）—— 穿透 scoped
─────────────────
:deep(.el-input__clear)
scoped 模式下，子组件内部的元素没有 data-v-xxxx
普通选择器 .el-input__clear 匹配不了
:deep() 告诉 Vue 不要加 data-v 限制
编译为：.be-input-password[data-v-xxxx] .el-input__clear
注意：:deep() 前面必须有一个"普通选择器"做前缀

::before / ::after（第 6 层）
─────────────────
伪元素，在元素内容的前/后插入生成的内容
content: ''   必须要有，否则伪元素不显示
这里的用法是在强度条上画 3 个分隔线（20%、40%、60% 位置）
&::before { left: 20%; }  → 第一条竖线
&::after  { right: 20%; } → 第三条竖线

transition（第 7 层）
─────────────────
transition: width 0.5s ease-in-out, background 0.25s;
宽度变化 0.5 秒缓动，背景颜色变化 0.25 秒
四个参数：属性 时长 缓动函数 延迟
当 data-score 变化导致 width/background 变化时，平滑过渡

[data-score] 属性选择器（第 8 层）
─────────────────
&[data-score='0']  匹配 data-score="0" 的元素
无需 JS 操作 class，直接靠 HTML attribute 控制样式
data-* 是 HTML5 的自定义属性规范

var()（第 9 层）—— CSS 自定义属性
─────────────────
var(--el-color-danger)    → 使用 Element Plus 定义的 CSS 变量
var(--el-color-warning)
var(--el-color-success)
var(--el-text-color-disabled)
var(--el-border-radius-base)
优点：换主题色时所有用 var() 的地方自动跟着变

border-style: solid（第 10 层）
─────────────────
和 border-width: 0 5px 搭配
border-width: 0 5px 意为 上0 右5px 下0 左5px
最终效果：左右边框各 5px，中间透明 → 分隔线效果
═══════════════════════════════════════════════════════════════ */

@prefix-cls: ~'@{adminNamespace}-input-password';

.@{prefix-cls} {
  /* :deep() 穿透：让 ElInput 内部的清空按钮(.el-input__clear)向左移 */
  :deep(.@{elNamespace}-input__clear) {
    margin-left: 5px;
  }

  /* BEM: Block__Element — 强度条容器 */
  &__bar {
    background-color: var(--el-text-color-disabled);
    border-radius: var(--el-border-radius-base);

    /* 两个伪元素，在强度条上创建 3 个分隔区域 */
    &::before,   /* 位置：left: 20%（第 1 条分隔线） */
    &::after {
      /* 位置：right: 20%（第 3 条分隔线） */
      position: absolute;
      z-index: 10;
      display: block;
      width: 20%; /* 每个占 20% */
      height: inherit; /* 继承父元素高度 */
      background-color: transparent;
      border-color: var(--el-color-white);
      border-style: solid;
      border-width: 0 5px; /* 左右 5px 白色边框 = 分隔线 */
      content: '';
    }

    &::before {
      left: 20%; /* 从左边 20% 位置 */
    }

    &::after {
      right: 20%; /* 从右边 20% 位置 */
    }

    /* BEM: Element__Modifier — 填充条（彩色部分） */
    &--fill {
      position: absolute;
      width: 0; /* 默认宽度 0（不可见） */
      height: inherit;
      background-color: transparent;
      border-radius: inherit;

      /* ⚡ 过渡动画：宽度 0.5s 缓动，背景色 0.25s */
      transition:
        width 0.5s ease-in-out,
        background 0.25s;

      /* ── data-score 属性选择器控制宽度和颜色 ── */

      /* score 0 = 最弱（红色 20%） */
      &[data-score='0'] {
        width: 20%;
        background-color: var(--el-color-danger);
      }

      /* score 1 = 弱（红色 40%） */
      &[data-score='1'] {
        width: 40%;
        background-color: var(--el-color-danger);
      }

      /* score 2 = 一般（橙色 60%） */
      &[data-score='2'] {
        width: 60%;
        background-color: var(--el-color-warning);
      }

      /* score 3 = 强（绿色 80%） */
      &[data-score='3'] {
        width: 80%;
        background-color: var(--el-color-success);
      }

      /* score 4 = 最强（绿色 100%） */
      &[data-score='4'] {
        width: 100%;
        background-color: var(--el-color-success);
      }
    }
  }

  /* Modifier: 小尺寸时圆角变小 */
  &--mini > &__bar {
    border-radius: var(--el-border-radius-small);
  }
}
</style>
