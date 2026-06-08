<template>
  <div style="max-width: 900px; padding: 24px; margin: 0 auto">
    <h1 style="margin-bottom: 24px; text-align: center">React 生命周期</h1>
    <el-alert
      title="这是纯文档页面，方便对比学习"
      type="warning"
      show-icon
      :closable="false"
      style="margin-bottom: 16px"
    />

    <el-tabs v-model="activeTab">
      <!-- ─── 类组件 ─── -->
      <el-tab-pane label="类组件（Class）" name="class">
        <div v-for="(item, i) in classLifecycle" :key="i" style="margin-bottom: 16px">
          <el-card>
            <template #header>
              <span
                ><b>{{ item.phase }}</b></span
              >
            </template>
            <pre style="padding: 12px; overflow-x: auto; background: #f5f7fa; border-radius: 6px">{{
              item.code
            }}</pre>
          </el-card>
        </div>
      </el-tab-pane>

      <!-- ─── Hooks ─── -->
      <el-tab-pane label="函数组件（Hooks）" name="hooks">
        <div v-for="(item, i) in hooksLifecycle" :key="i" style="margin-bottom: 16px">
          <el-card>
            <template #header>
              <span
                ><b>{{ item.title }}</b></span
              >
            </template>
            <pre style="padding: 12px; overflow-x: auto; background: #f5f7fa; border-radius: 6px">{{
              item.code
            }}</pre>
          </el-card>
        </div>
      </el-tab-pane>

      <!-- ─── Vue vs React ─── -->
      <el-tab-pane label="Vue vs React 对比" name="compare">
        <el-table :data="compareMap" border stripe>
          <el-table-column prop="phase" label="阶段" width="120" />
          <el-table-column prop="vue" label="Vue" width="200" />
          <el-table-column prop="reactClass" label="React 类组件" width="200" />
          <el-table-column prop="reactHooks" label="React Hooks" />
        </el-table>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const activeTab = ref('class')

const classLifecycle = [
  {
    phase: '挂载阶段（Mount）',
    code: `import React from 'react'

class App extends React.Component {
  // 1. 初始化 state、绑定 this
  constructor(props) {
    super(props)
    this.state = { count: 0 }
  }

  // 2. 根据 props 更新 state（静态方法，无 this）
  static getDerivedStateFromProps(props, state) {
    return null // 返回 null 表示不更新
  }

  // 3. 渲染虚拟 DOM（纯函数，不能发请求、改 state）
  render() {
    return <div>{this.state.count}</div>
  }

  // 4. DOM 挂载完成 ✅ 发请求、操作 DOM、定时器
  componentDidMount() {
    fetch('/api/data')
    this.timer = setInterval(() => {}, 1000)
  }
}`
  },
  {
    phase: '更新阶段（Update）',
    code: `class App extends React.Component {
  // props 或 state 变化时触发

  // 1. 根据新 props 更新 state
  static getDerivedStateFromProps(props, state) {
    return null
  }

  // 2. 性能优化：是否要重新渲染（类比 Vue computed 缓存）
  shouldComponentUpdate(nextProps, nextState) {
    return nextState.count !== this.state.count // true=重新渲染
  }

  // 3. 重新渲染
  render() { return <div>{this.state.count}</div> }

  // 4. 更新前获取 DOM 快照（如滚动位置）
  getSnapshotBeforeUpdate(prevProps, prevState) {
    return document.getElementById('list')?.scrollHeight
  }

  // 5. 更新完成 ✅
  componentDidUpdate(prevProps, prevState, snapshot) {
    if (prevState.count !== this.state.count) {
      // 发请求、操作 DOM
    }
  }
}`
  },
  {
    phase: '卸载阶段（Unmount）',
    code: `class App extends React.Component {
  componentDidMount() {
    this.timer = setInterval(() => {}, 1000)
    window.addEventListener('scroll', this.handleScroll)
  }

  // ⚠️ 组件卸载前：清除定时器、取消事件、解绑订阅
  componentWillUnmount() {
    clearInterval(this.timer)        // 清除定时器
    window.removeEventListener('scroll', this.handleScroll) // 解绑事件
    // 不清除 = 内存泄漏！
  }
}`
  },
  {
    phase: '错误捕获（Error）',
    code: `class App extends React.Component {
  // 1. 捕获错误 → 更新 state 显示降级 UI
  static getDerivedStateFromError(error) {
    return { hasError: true }
  }

  // 2. 记录错误日志
  componentDidCatch(error, info) {
    console.log(error, info.componentStack)
  }
}`
  }
]

const hooksLifecycle = [
  {
    title: '模拟 componentDidMount（挂载完成）',
    code: `function App() {
  const [count, setCount] = useState(0)

  // 空依赖 [] → 只在挂载时执行一次
  useEffect(() => {
    fetch('/api/data')          // 发请求 ✅
    const timer = setInterval(() => {}, 1000) // 定时器 ✅
  }, [])  // ← 空数组是关键
}`
  },
  {
    title: '模拟 componentDidUpdate（更新完成）',
    code: `function App() {
  const [count, setCount] = useState(0)

  // 依赖 [count] → count 变化时才执行
  useEffect(() => {
    console.log('count 更新了:', count)
    document.title = \`点击了 \${count} 次\`
  }, [count]) // ← 监听的依赖
}`
  },
  {
    title: '模拟 componentWillUnmount（卸载清除）',
    code: `function App() {
  useEffect(() => {
    const timer = setInterval(() => {
      console.log('tick')
    }, 1000)

    window.addEventListener('scroll', handleScroll)

    // 返回的清理函数 → 组件卸载时自动执行
    return () => {
      clearInterval(timer)            // 清除定时器
      window.removeEventListener('scroll', handleScroll) // 解绑事件
    }
  }, []) // 空依赖：mount 时注册，unmount 时清除
}`
  },
  {
    title: '三合一模式（挂载 + 更新 + 卸载）',
    code: `function App() {
  const [count, setCount] = useState(0)

  // 不传依赖 → 每次渲染都执行（挂载 + 每次更新）
  useEffect(() => {
    console.log('每次渲染都执行')

    return () => {
      console.log('清理上一次 effect')
    }
  }) // ← 不传依赖数组

  // 执行顺序：
  // 1. mount     → log("每次渲染都执行")
  // 2. count++   → log("清理上一次") → log("每次渲染都执行")
  // 3. unmount   → log("清理上一次")
}`
  },
  {
    title: '性能优化：React.memo + useMemo + useCallback',
    code: `// ─── 类组件：shouldComponentUpdate ───
class Child extends React.Component {
  shouldComponentUpdate(nextProps) {
    return nextProps.name !== this.props.name
  }
}

// ─── 函数组件：React.memo（等价于 PureComponent）───
const Child = React.memo(function Child({ name }) {
  return <div>{name}</div>
})

// ─── useMemo：缓存计算结果（类比 Vue computed）───
const total = useMemo(() => {
  return items.reduce((sum, i) => sum + i.price, 0)
}, [items]) // items 没变就不重新计算

// ─── useCallback：缓存函数引用（防止子组件不必要渲染）───
const handleClick = useCallback(() => {
  setCount(c => c + 1)
}, []) // 空依赖 → 函数引用永远不变
}`
  }
]

const compareMap = [
  {
    phase: '初始化',
    vue: 'setup / beforeCreate → created',
    reactClass: 'constructor',
    reactHooks: 'useState 初始化'
  },
  {
    phase: '挂载 DOM',
    vue: 'onMounted / mounted',
    reactClass: 'componentDidMount',
    reactHooks: 'useEffect(()=>{}, [])'
  },
  {
    phase: '更新',
    vue: 'onUpdated / updated',
    reactClass: 'componentDidUpdate',
    reactHooks: 'useEffect(()=>{}, [deps])'
  },
  {
    phase: '卸载',
    vue: 'onBeforeUnmount / beforeDestroy',
    reactClass: 'componentWillUnmount',
    reactHooks: 'useEffect 清理函数'
  },
  {
    phase: '性能优化',
    vue: 'computed（自动）',
    reactClass: 'shouldComponentUpdate',
    reactHooks: 'React.memo + useMemo'
  },
  {
    phase: '错误捕获',
    vue: 'onErrorCaptured',
    reactClass: 'componentDidCatch',
    reactHooks: '无原生 Hook，用 class 组件包裹'
  },
  { phase: '缓存组件', vue: 'onActivated / deactivated', reactClass: '无', reactHooks: '无' }
]
</script>

<style scoped>
pre {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
}
</style>
