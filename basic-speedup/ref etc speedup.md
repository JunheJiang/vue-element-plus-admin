# 一、核心总览

|    API     |             作用             |            适用场景            | 取值 / 赋值 |
| :--------: | :--------------------------: | :----------------------------: | :---------: |
|   `ref`    |   基础类型 / 单个值响应式    |  字符串、数字、布尔、组件实例  |  `.value`   |
| `reactive` |      对象 / 数组响应式       |   复杂对象、表单、多属性集合   |  直接访问   |
| `computed` | 计算属性（依赖变化自动更新） |    派生值、格式化、联动计算    | 只读 / 可写 |
|  `watch`   |  侦听器（监听变化执行逻辑）  | 异步操作、复杂动作、多依赖监听 |  执行函数   |

---

# 二、逐个详解 + 代码示例

## 1. ref

用于**基本类型**（string/number/boolean）、也可存对象。

内部是 **包装对象**，模板中自动解包，`script` 里必须加 `.value`。

```ts
import { ref } from 'vue'

// 基础类型
const count = ref(0)
const text = ref('按钮')

// 赋值
count.value = 10
text.value = '提交'
```

**模板使用**（不用 `.value`）

```vue
<span>{{ count }}</span>
```

---

## 2. reactive

专门用于**对象、数组**，不能用于基础类型。

**无需 `.value`**，直接读写属性。

```ts
import { reactive } from 'vue'

// 按钮配置对象
const btnState = reactive({
  disabled: false,
  loading: false
})

// 读写
btnState.disabled = true
btnState.loading = true
```

> 小规则：
>
> 单个简单值 → `ref`
>
> 一堆属性 / 表单 / 配置 → `reactive`

---

## 3. computed 计算属性

**依赖数据变化，自动重新计算**，有缓存，多次读取只执行一次。

分 **只读**、**可写** 两种。

### 3.1 只读 computed（最常用）

```ts
import { ref, computed } from 'vue'

const size = ref('large')

// 根据尺寸计算宽高
const btnWidth = computed(() => {
  if (size.value === 'large') return '40px'
  if (size.value === 'small') return '24px'
  return '32px'
})
```

模板直接使用：

```vue
<ElButton :style="{ width: btnWidth }">按钮</ElButton>
```

### 3.2 可写 computed（set + get）

```ts
const num = ref(1)
const doubleNum = computed({
  get() {
    return num.value * 2
  },
  set(val) {
    num.value = val / 2
  }
})

doubleNum.value = 10 // 会触发 set，num 变成 5
```

### 适用场景

- 根据 props 拼接 class、style
- 状态联动、文本格式化、筛选列表

---

## 4. watch 侦听器

监听数据变化，**执行一段逻辑**（异步、请求、复杂动作），无缓存。

三种常用写法：监听 `ref` / `reactive` / 多值监听。

### 4.1 监听单个 ref

```ts
import { ref, watch } from 'vue'

const loading = ref(false)

// 监听 loading 变化
watch(loading, (newVal, oldVal) => {
  console.log('加载状态变化：', newVal)
})
```

### 4.2 监听 reactive 对象（深度监听）

对象内层属性变化，默认监听不到，要加 `deep: true`

```ts
const state = reactive({ loading: false })

watch(
  state,
  (newVal) => {
    console.log('状态改变', newVal)
  },
  { deep: true } // 开启深度监听
)
```

### 4.3 监听多个值（数组）

```ts
const a = ref(1)
const b = ref(2)

watch([a, b], ([newA, newB]) => {
  console.log('a或b变了', newA, newB)
})
```

### 4.4 立即执行 `immediate: true`

组件一挂载就执行一次回调：

```ts
watch(
  loading,
  () => {
    // 初始就执行 + 变化也执行
  },
  { immediate: true }
)
```

### 适用场景

- 数据变化后发接口请求
- 弹窗开关、路由监听、日志打印
- 复杂异步逻辑

---

# 三、关键区别（必记）

1. **computed vs watch**
   - `computed`：**有返回值、用于派生数据、带缓存** → 优先用
   - `watch`：**无返回值、执行动作 / 异步** → 处理副作用
2. **ref vs reactive**
   - 基础类型 → `ref`
   - 对象 / 数组 → `reactive`
   - `ref` 内部本质也是 `reactive` 包了一层对象
3. 使用原则
   - 要**算出一个新值** → `computed`
   - 数据变了要**做事** → `watch`
   - 单个简单状态 → `ref`
   - 一组状态 → `reactive`

---

# 四、结合你 **按钮组件** 实战示例

把上面 API 融入你的现有代码：

```ts
import { ref, reactive, computed, watch } from 'vue'
import type { ComponentSize } from '@/types'

const props = defineProps({
  size: String as PropType<ComponentSize>,
  loading: Boolean
})

// 1. ref 单独状态
const isHover = ref(false)

// 2. reactive 一组状态
const btnStatus = reactive({
  focus: false
})

// 3. computed：根据 size 计算样式
const btnStyle = computed(() => {
  switch (props.size) {
    case 'large':
      return { height: '40px' }
    case 'small':
      return { height: '24px' }
    default:
      return { height: '32px' }
  }
})

// 4. watch：监听 loading 变化
watch(
  () => props.loading,
  (newVal) => {
    console.log('加载状态：', newVal)
  },
  { immediate: true }
)
```
