<script setup lang="ts">
import { ComponentSize, ElAvatar, ElTooltip } from 'element-plus'
import { PropType, computed } from 'vue'
import { AvatarItem } from './types'
import { useDesign } from '@/hooks/web/useDesign'

const { getPrefixCls } = useDesign()

const prefixCls = getPrefixCls('avatars')

// ═══════════════════════════════════════════════════════════════
// defineProps — 声明组件的 Props（外部传入的属性）
// ═══════════════════════════════════════════════════════════════
//
// 两种写法：
//
// ❶ 运行时声明（本文件用的方式）：
//    defineProps({ key: { type, default, required, validator } })
//    type 可以是构造函数（String/Number/Boolean/Array/Object/Date/Function/Symbol）
//    或数组 [String, Number] 表示多类型
//
// ❷ 纯类型声明（项目中另一种常见写法）：
//    defineProps<{ size?: ComponentSize | number }>()
//    更简洁，类型直接从 TS 推导，但不能指定 default
//
// ⚠️ 两种写法不能混用在一个组件里
//
// ── 常见 type 写法 ──
// type: String            基本类型
// type: [String, Number]  联合类型（多个可接受类型）
// type: Array as PropType<AvatarItem[]>   复杂类型需要 as PropType<T> 断言
// type: Object as PropType<UserInfo>      同上
//
// ── default 注意事项 ──
// 引用类型（Array/Object）的 default 必须用函数返回新实例：
//   default: () => []        ✅ 每次创建新数组
//   default: () => ({})      ✅ 每次创建新对象
//   default: []              ❌ 所有实例共享同一个引用
//
// ── required vs default ──
// required: true   → 父组件必须传该 prop，不传 TS 报错
// 有 default       → 父组件不传时使用默认值
// 无 required 无 default → undefined
// ───────────────────────────────────────────────────────────────

const props = defineProps({
  // 头像尺寸，支持 Element Plus 的预设尺寸或数字
  size: {
    type: [String, Number] as PropType<ComponentSize | number>,
    // [String, Number] 表示接受字符串("large"/"default"/"small") 或数字(50/80)
    // as PropType<...> 是 TS 的 as 断言，让 Vue 理解联合类型
    default: ''
  },
  // 最多显示几个头像，超出部分折叠显示 "+N"
  max: {
    type: Number,
    default: 5
  },
  // 头像数据列表
  data: {
    type: Array as PropType<AvatarItem[]>,
    // Array 是 JS 构造函数，
    // as PropType<AvatarItem[]> 告诉 TS 这是一个 AvatarItem[] 类型
    default: () => [] // ⚡ 引用类型必须用函数返回
  },
  // 是否显示 Tooltip（鼠标悬停提示用户名）
  showTooltip: {
    type: Boolean,
    default: true
  }
})

// ═══════════════════════════════════════════════════════════════
// computed — 计算属性
// ═══════════════════════════════════════════════════════════════
//
// 特点：
// ❶ 基于其他响应式数据（ref / reactive / props）派生新值
// ❷ 有缓存：只有依赖变化时才重新计算，不重复执行
// ❸ 只读（默认）：返回 ComputedRef，只能读不能赋值
// ❹ 可写（.set）：传入对象 { get: () => ..., set: (v) => ... }
//
// 和普通函数的区别：
//   const fn = () => props.data.slice(0, props.max)
//   → 每次渲染都执行，无缓存
//
//   const fn = computed(() => props.data.slice(0, props.max))
//   → 只有 data 或 max 变化时才重新计算
//   → 其他情况直接返回上一次的结果
//
// 和 watch 的区别：
//   computed → 产生一个新值，给模板用
//   watch    → 产生副作用，比如调用 API / 修改其他数据
// ───────────────────────────────────────────────────────────────

// 取 data 的前 max 项
// props.data 变化 → filterData 自动更新
// props.max 变化 → filterData 自动更新
const filterData = computed(() => props.data.slice(0, props.max))
</script>

<template>
  <!-- :class="prefixCls" 和 class="flex items-center" 不冲突，会合并。 动态绑定，值是 JS 表达式 
   │ 运行时根据数据变化动态更新    如果同一个 class 在两边都出现，Vue 会去重，不会重复。 
    :class="prefixCls" — 动态的命名空间类，用于 CSS 作用域防冲突（项目中 useDesign hook 生成，格式如 be-avatars），
    配合 <style scoped> 里 .@{prefix-cls} 使用 -->
  <div :class="prefixCls" class="flex items-center">
    <!--
    v-for="item in filterData" :key="item.url"
    遍历 computed 计算后的前 max 个头像数据
    :key 必须绑定唯一值，Vue 靠它做 DOM 复用优化
    -->
    <template v-for="item in filterData" :key="item.url">
      <!--
      v-if="showTooltip && item.name"
      条件渲染：只有当 showTooltip=true 且 name 存在时才包一层 ElTooltip
      v-if 是"真正"的条件渲染，条件为 false 时不生成任何 DOM
      -->
      <template v-if="showTooltip && item.name">
        <ElTooltip :content="item.name" placement="top">
          <ElAvatar
            :size="size"
            :src="item.url"
            class="relative"
            :style="{
              zIndex: filterData.indexOf(item)
            }"
          />
        </ElTooltip>
      </template>
      <template v-else>
        <!--
        v-else 和上面的 v-if 配对
        如果不显示 Tooltip，直接渲染 ElAvatar
        -->
        <ElAvatar
          :size="size"
          :src="item.url"
          class="relative"
          :style="{
            zIndex: filterData.indexOf(item)
          }"
        />
      </template>
    </template>

    <!--
    v-if="data.length > max"
    如果头像总数超过 max，显示一个 "+(差值)" 的折叠头像
    这里用的是 props.data（原始数据）而非 filterData（截取后数据）
    因为 filterData 已经被 slice 了，用 props.data 才能算对
    -->
    <ElAvatar
      v-if="data.length > max"
      :style="{
        zIndex: data.length
      }"
    >
      <span>+{{ data.length - max }}</span>
    </ElAvatar>
  </div>
</template>

<style scoped lang="less">
@prefix-cls: ~'@{adminNamespace}-avatars';

.@{prefix-cls} {
  .@{elNamespace}-avatar + .@{elNamespace}-avatar {
    margin-left: -15px;
  }
}
</style>
