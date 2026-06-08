### 一、插槽基础说明

Vue 插槽（`<slot>`）是组件**内容分发**的语法，用来让父组件向子组件传递 HTML / 内容 / 组件，分为**默认插槽**、**具名插槽**。

Button.vue

---

## 1. 默认插槽 `<slot></slot>`

```vue
<slot></slot>
```

- **作用**：接收父组件写在标签中间的**默认内容**。
- 使用示例（父组件调用你的按钮组件）：

```vue
<!-- 父组件 -->
<MyButton>提交</MyButton>
```

最终渲染：`提交` 这段文字会替换掉 `<slot></slot>`，放在 ElButton 内部。

---

## 2. 具名插槽 `name="icon"` / `name="loading"`

```vue
<slot name="icon"></slot>
<slot name="loading"></slot>
```

给插槽加 `name` 就是**具名插槽**，用来区分多个不同位置的内容。

### 👉 icon 插槽（图标位）

父组件通过 `#icon` 传入图标：

```vue
<MyButton>
  <template #icon>
    <ElIcon><Search /></ElIcon>
  </template>
  搜索
</MyButton>
```

图标会渲染在 `<slot name="icon">` 位置。

### 👉 loading 插槽（加载图标位）

父组件通过 `#loading` 传入加载图标：

```vue
<MyButton>
  <template #loading>
    <ElLoadingIcon />
  </template>
  提交
</MyButton>
```

加载图标会渲染在 `<slot name="loading">` 位置。

---

## 二、你代码里的问题 & 优化

### 问题 1：插槽顺序不合理

现在顺序：**默认插槽 → icon 插槽 → loading 插槽**

实际按钮常规布局：**图标 → 文字 → 加载图标**，建议调整顺序：

```vue
<template>
  <ElButton
    :class="`${prefixCls} color-#fff`"
    v-bind="{ ...props }"
    :color="color"
    :style="style"
    @click="() => emits('click')"
  >
    <!-- 图标 -->
    <slot name="icon"></slot>
    <!-- 按钮文字 -->
    <slot></slot>
    <!-- 加载图标 -->
    <slot name="loading"></slot>
  </ElButton>
</template>
```

### 问题 2：class 写法错误

```css
:class="`${prefixCls} color-#fff`";
```

CSS 类名**不能包含 `#`**，`color-#fff` 是非法类名，会失效。

如果是设置文字颜色，改用 `:style` 或者正常 CSS class。

### 问题 3：点击事件简写优化

```vue
<!-- 原写法 -->
@click="() => emits('click')"
<!-- 简写（等价、更简洁） -->
@click="$emit('click')"
```

### 问题 4：`v-bind="{ ...props }"`

<script setup> 中 defineProps 拿到的 props 直接解构透传没问题，是组件库常用写法。

------

## 三、补充知识点

1. 插槽不传内容会怎样？

   父组件不写对应插槽内容，<slot> 位置就不渲染任何东西，不会报错。

2. 插槽默认内容（可选增强）可以给插槽设置默认内容，父组件不传时显示默认：

   ```vue
   <!-- 不传icon时，显示默认图标 -->
   <slot name="icon">
     <ElIcon :icon="Search" />
   </slot>
   ```

3. 结合你之前的 icon/loadingIcon属性  你 Props 里定义了 icon/loadingIcon

   （支持字符串 / 组件），一般有两种实现方案：

- 方案 A（当前）：**插槽优先**，父组件传插槽就用插槽内容；
- 方案 B：判断 props，有值就渲染图标，无值再走插槽。

------

## 最终整理后可用模板

```vue
<template>
  <ElButton
    :class="prefixCls"
    v-bind="{ ...props }"
    :color="color"
    :style="style"
    @click="$emit('click')"
  >
    <slot name="icon"></slot>
    <slot></slot>
    <slot name="loading"></slot>
  </ElButton>
</template>
```
