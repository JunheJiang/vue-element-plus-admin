### 一、内联样式 `:style="{ zIndex: filterData.indexOf(item) }"` 逐行解析

这是 **Vue 模板内联动态样式**（Vue2/Vue3 通用），结合 JS 表达式动态赋值样式。

```vue
<!-- Vue 模板 :style 动态样式绑定 -->
:style="{ zIndex: filterData.indexOf(item) }"
```

1. **`:style`**

   Vue 专属指令，**绑定动态行内样式**，接收一个 JS 对象 / 字符串，区别于原生 `style`（静态样式）。

2. **`{ zIndex: 表达式 }`**

   JS 对象格式：`key` 是 CSS 样式名（驼峰写法，对应 CSS 短横线 `z-index`），`value` 是动态值。

   - CSS：`z-index` → Vue 内联样式统一改为**驼峰** `zIndex`

3. **`filterData.indexOf(item)` 核心逻辑**

   - `filterData`：当前组件内的**数组变量**（列表数据源）
   - `item`：列表循环（`v-for`）中当前遍历的**单项元素**
   - `Array.prototype.indexOf()`：查找 `item` 在数组 `filterData` 中的**下标索引**（从 0 开始）

4. **整体作用**

   给当前 DOM 元素设置**层级堆叠顺序**：

- 数组第 0 项 → `z-index: 0`

- 数组第 1 项 → `z-index: 1`

- 数组第 2 项 →

  ```
  z-index: 2
  ```

  下标越大，层级越高，元素越靠前。

> 业务场景：头像组、标签组、重叠卡片，靠索引控制堆叠层级，后渲染的元素层级更高。

---

### 二、Less 样式部分解析

```less
<!-- 样式标签 -->
<style scoped lang="less">
/* 定义 Less 变量：拼接命名空间前缀 */
@prefix-cls: ~'@{adminNamespace}-avatars';

/* 根类名：拼接后的头像容器类 */
.@{prefix-cls} {
  /* 相邻选择器：当前头像 后面 紧邻的 另一个头像 */
  .@{elNamespace}-avatar + .@{elNamespace}-avatar {
    margin-left: -15px;
  }
}
</style>
```

#### 1. 标签属性说明

- `lang="less"`：指定使用 **Less 预处理器**，支持变量、嵌套、插值等语法。
- `scoped`：Vue 样式隔离，**样式只作用于当前组件**，不会污染全局 DOM。

#### 2. Less 变量与插值

```less
@prefix-cls: ~'@{adminNamespace}-avatars';
```

- `@adminNamespace`：**外部传入 / 全局 Less 变量**（项目统一命名空间，防止样式冲突，常见于后台管理系统）。
- `@{变量名}`：Less **变量插值语法**，把变量值拼接到字符串里。
- `~''`：Less 转义语法，保证拼接后的字符串原样输出为 CSS 类名。

举例：

假设 `@adminNamespace = "admin"`，则最终编译后：

```css
.admin-avatars { ... }
```

#### 3. Less 嵌套 + CSS 相邻兄弟选择器

```less
.@{prefix-cls} {
  .@{elNamespace}-avatar + .@{elNamespace}-avatar {
    margin-left: -15px;
  }
}
```

1. **外层 `.@{prefix-cls}`**

   对应组件根容器类 `admin-avatars`，限定样式**只在头像容器内生效**。

2. **`A + B` 相邻兄弟选择器（CSS 原生）**

   含义：**选中 紧跟在 A 元素后面的第一个 B 元素**。

   - `.@{elNamespace}-avatar`：ElementPlus 头像组件默认类名（`el-avatar`，`@elNamespace` 为 Element 命名空间变量）
   - `el-avatar + el-avatar`：**两个头像相邻时，只给后一个头像设置样式**

3. **`margin-left: -15px`**

   左边距设为**负值**，让后一个头像向左偏移，**叠到前一个头像上方**。

   最终效果：**头像组横向重叠排列**（经典头像墙样式）。

---

### 三、两段代码 联动逻辑（整体业务总结）

1. Less 样式：让多个头像**向左重叠**，形成堆叠效果；
2. 动态 `zIndex`：用数组下标控制每个头像的堆叠层级，**数组靠后的头像层级更高，显示在最上层**；
3. 组合效果：实现 **ElementPlus 重叠头像组**（后台系统头像合集常用方案）。

---

### 补充知识点（踩坑提醒）

1. `indexOf` 找不到元素会返回 `-1`，此时 `z-index: -1` 元素会被底层遮挡，需保证 `item` 一定在 `filterData` 中；
2. `scoped` 样式通过 `data-v-xxx` 属性隔离，外部样式无法穿透；
3. Less 变量 `@adminNamespace` / `@elNamespace` 一般在 `vue.config.js` / 全局 `less` 文件统一注入；
4. CSS 相邻选择器 `+` 只匹配**直接紧邻**的元素，隔一个元素则不生效。
