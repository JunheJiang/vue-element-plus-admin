整合 **Vue2、Vue3 组合式、React Hooks**，把 `<KeepAlive>` 专属生命周期一并纳入完整对照表、代码示例，统一汇总。

# 一、完整生命周期总表（含 KeepAlive 缓存钩子）

## 执行阶段 + 三方 API 一一对应

| 阶段 | Vue2 选项式 | Vue3 组合式 API | React 函数组件 (Hooks) | 补充说明 & 用途 |
| :-: | :-: | :-: | :-: | :-: |
| 实例初始化 | beforeCreate | `<script setup>` 顶层代码 | 函数组件顶层代码 | 定义数据、变量、方法；**无 DOM** |
| 挂载前 | beforeMount | onBeforeMount | - | 模板编译完成，DOM 未渲染 |
| 挂载完成 | mounted | onMounted | `useEffect(()=>{}, [])` | DOM 就绪，发请求、操作 DOM、初始化插件 |
| **缓存激活**(KeepAlive 专属) | activated | onActivated | 无原生 API | 组件被缓存，**每次切入都触发**👉 页面刷新数据、恢复轮播 / 定时器 |
| 更新前 | beforeUpdate | onBeforeUpdate | - | 数据变更，视图即将重绘 |
| 更新完成 | updated | onUpdated | `useEffect(()=>{}, [依赖])` | 视图更新完毕后执行逻辑 |
| **缓存失活**(KeepAlive 专属) | deactivated | onDeactivated | 无原生 API | 组件被缓存，**每次切走都触发**👉 暂停轮播、清除临时定时器 |
| 卸载前 | beforeDestroy | onBeforeUnmount | useEffect 内部返回清理函数 | 清除定时器、解绑全局事件、取消订阅 |
| 卸载完成 | destroyed | onUnmounted | - | 组件实例彻底销毁 |

---

# 二、执行顺序区分（重点：普通组件 vs 被 KeepAlive 缓存组件）

## 1. 普通组件（未缓存）

### Vue2

```
beforeCreate` → `created` → `beforeMount` → `mounted
```

切走组件：`beforeUpdate`(如有更新) → `beforeDestroy` → `destroyed`

### Vue3

setup 代码 → `onBeforeMount` → `onMounted`

切走组件：`onBeforeUpdate`(如有更新) → `onBeforeUnmount` → `onUnmounted`

### React

顶层代码渲染 → `useEffect(挂载)`

切走组件：执行 useEffect **清理函数**

## 2. 被 `<KeepAlive>` 缓存的组件（Vue 特有）

### 首次进入（走完整挂载流程）

Vue2：

`beforeCreate` → `created` → `beforeMount` → `mounted` → **`activated`**

Vue3：

setup 代码 → `onBeforeMount` → `onMounted` → **`onActivated`**

### 再次切回（组件已缓存，**不重建、不执行挂载钩子**）

Vue2 / Vue3：仅触发 **`activated`**

### 切走缓存组件（不执行销毁钩子）

Vue2 / Vue3：仅触发 **`deactivated`**

### 彻底销毁（关闭页面 / 缓存被淘汰）

才会正常执行 `beforeDestroy/destroyed` / `onBeforeUnmount/onUnmounted`

---

# 三、完整代码示例（含 KeepAlive + 全生命周期）

## 1. Vue2 完整版

```vue
<template>
  <div>{{ msg }}</div>
</template>

<script>
export default {
  name: 'CachePage', // keep-alive include/exclude 依赖此名称
  data() {
    return { msg: '测试缓存' }
  },

  beforeCreate() {
    console.log('beforeCreate')
  },
  created() {
    console.log('created')
  },
  beforeMount() {
    console.log('beforeMount')
  },
  mounted() {
    console.log('mounted 仅首次进入执行')
  },

  // ========== KeepAlive 专属钩子 ==========
  activated() {
    console.log('activated 每次切入缓存组件执行')
    // 每次进页面刷新数据
  },
  deactivated() {
    console.log('deactivated 每次切走缓存组件执行')
    // 暂停轮播、临时定时器
  },
  // =======================================

  beforeUpdate() {
    console.log('beforeUpdate')
  },
  updated() {
    console.log('updated')
  },

  beforeDestroy() {
    console.log('beforeDestroy 仅组件真正销毁时执行')
  },
  destroyed() {
    console.log('destroyed')
  }
}
</script>
```

**外层路由使用 KeepAlive**

```vue
<!-- App.vue -->
<template>
  <!-- 只缓存 name=CachePage 的组件 -->
  <keep-alive include="CachePage">
    <router-view />
  </keep-alive>
</template>
```

## 2. Vue3 `<script setup>` 完整版

```vue
<template>
  <div>{{ msg }}</div>
</template>

<script setup>
import {
  ref,
  onBeforeMount,
  onMounted,
  onBeforeUpdate,
  onUpdated,
  onBeforeUnmount,
  onUnmounted,
  onActivated,
  onDeactivated // KeepAlive 钩子必须手动导入
} from 'vue'

const msg = ref('Vue3 缓存组件')
console.log('setup 初始化代码')

onBeforeMount(() => {
  console.log('onBeforeMount')
})
onMounted(() => {
  console.log('onMounted 仅首次进入执行')
})

// KeepAlive 激活
onActivated(() => {
  console.log('onActivated 每次切入执行')
})
// KeepAlive 失活
onDeactivated(() => {
  console.log('onDeactivated 每次切走执行')
})

onBeforeUpdate(() => {
  console.log('onBeforeUpdate')
})
onUpdated(() => {
  console.log('onUpdated')
})

onBeforeUnmount(() => {
  console.log('onBeforeUnmount')
})
onUnmounted(() => {
  console.log('onUnmounted')
})
</script>

<!-- 声明组件 name，供 keep-alive 匹配 -->
<script>
export default {
  name: 'CachePage'
}
</script>
```

## 3. React 补充说明

React **没有内置组件缓存 + 专属生命周期**，一般用状态手动控制组件显示 / 隐藏，或第三方库实现缓存；

依靠 `useEffect` 模拟切入 / 切走逻辑，无 `activated/deactivated` 概念。

```jsx
import { useState, useEffect } from 'react'

function Page() {
  const [show, setShow] = useState(true)

  // 模拟“进入”逻辑
  useEffect(() => {
    if (show) {
      console.log('组件显示/切入')
    }
  }, [show])

  // 模拟“离开”逻辑
  useEffect(() => {
    return () => {
      if (!show) {
        console.log('组件隐藏/切走')
      }
    }
  }, [show])

  return show ? <div>React 页面</div> : null
}
```

---

# 四、实战规则 & 避坑（整合版）

1. **`name` 必写**

   Vue 组件使用 `keep-alive` 的 `include/exclude` 时，必须配置组件 `name`。

2. **代码位置区分**

- 只需要**首次进入执行**：放 `mounted` / `onMounted`
- **每次进入都要执行**（刷新列表、统计曝光）：放 `activated` / `onActivated`
- **每次离开暂停 / 清理临时逻辑**：放 `deactivated` / `onDeactivated`

1. **缓存组件销毁钩子特点**

   路由切换不会触发 `beforeDestroy` / `onBeforeUnmount`，只有组件被彻底销毁、缓存被清理时才执行。

   全局事件、长连接建议在 `deactivated` 中解绑。

2. **路由精细化缓存（常用）**

```js
// 路由配置 meta 标记是否缓存
routes: [
  {
    path: '/list',
    name: 'List',
    component: List,
    meta: { keepAlive: true } // 需要缓存
  }
]
```

```vue
<!-- 模板分层控制 -->
<keep-alive>
  <router-view v-if="$route.meta.keepAlive" />
</keep-alive>
<router-view v-if="!$route.meta.keepAlive" />
```

什么情况下切走组件

结合 Vue + `<KeepAlive>`，分**场景、触发行为、钩子执行**讲清楚「切走组件」，同时区分**普通组件**和**缓存组件**的差异。

# 一、哪些操作属于「切走组件」

日常开发里，下面这些行为都会判定为**离开 / 切走当前组件**：

## 1. 路由跳转（最常见）

### 场景 1：同项目内切换页面

- 从 `/列表页` → `/详情页`

- 从 /首页→ /个人中心

  👉 当前路由组件被切走

### 场景 2：返回上一级路由

浏览器返回按钮、代码 `$router.back()`、页面返回

👉 原页面被切走

## 2. 动态组件切换 `<component :is="xxx">`

```vue
<component :is="currentComp"></component>
```

修改 `currentComp` 切换不同组件，**上一个组件被切走**。

## 3. 组件通过 `v-if` 销毁隐藏

```vue
<div v-if="isShow">当前组件</div>
```

`isShow = false` 时：组件**直接销毁**，属于彻底切走。

## 4. 弹窗 / 子组件关闭

弹窗、抽屉、自定义子组件执行关闭逻辑，子组件被切走。

---

# 二、分两类组件：切走后生命周期差异（重点）

## 一）未被 `<KeepAlive>` 缓存的组件

切走 = **组件销毁重建**

执行顺序：

`beforeUpdate`（有数据更新才走）

→ **beforeDestroy**

→ **destroyed**（Vue2）

`onBeforeUnmount` → `onUnmounted`（Vue3）

**特点**：

下次再进来，会重新执行 `created / mounted` 全套生命周期。

---

## 二）被 `<KeepAlive>` 缓存的组件（核心）

切走 ≠ 销毁，只是**临时失活、保留实例**

### 1. 正常路由 / 动态组件切换（只是页面看不见）

只执行：

- Vue2：`deactivated`
- Vue3：`onDeactivated`

**不会执行**：销毁相关钩子（`beforeDestroy` / `onBeforeUnmount`）

### 2. 再次切回该组件

只执行：

- Vue2：`activated`
- Vue3：`onActivated`

**不会再执行**：`created` / `mounted`，实例一直存在。

### 3. 真正触发「销毁钩子」的情况（缓存组件才会走卸载）

只有下面几种极端场景，缓存组件才会彻底销毁：

1. 关闭当前浏览器标签页 / 刷新页面
2. 组件被 `v-if` 强制销毁
3. `<KeepAlive>` 设置了 `max` 最大缓存数，超出后 **LRU 淘汰**
4. 路由被替换、页面被整体卸载

满足以上任意一种，才会执行：

`beforeDestroy` / `destroyed`（Vue2）

`onBeforeUnmount` / `onUnmounted`（Vue3）

---

# 三、结合业务：代码该写在哪个钩子？

## 1. 每次切走都要暂停 / 清理（推荐放 deactivated）

适用：轮播、音频 / 视频、页面计时器、埋点暂停

```js
// Vue2
deactivated() {
  clearInterval(this.timer)
}

// Vue3
onDeactivated(() => {
  clearInterval(timer)
})
```

## 2. 组件彻底消失才清理（放销毁钩子）

适用：全局 `window` 事件监听、WebSocket、长轮询

```js
// Vue2
beforeDestroy() {
  window.removeEventListener('resize', this.handler)
}
```

## 3. 每次切回来都要刷新数据（放 activated）

适用：列表刷新、接口请求、页面状态重置

```js
activated() {
  this.getList()
}
```

---

# 四、一句话总结速记

1. **路由跳转、切换动态组件 = 切走组件**
2. **无 KeepAlive**：切走 → 直接销毁，走 `destroy` 系列钩子
3. **有 KeepAlive**：切走 → 仅失活，只走 `deactivated`，**不销毁**
4. 缓存组件**只有关页面、超缓存数量、v-if 销毁**，才会真正执行卸载钩子。
