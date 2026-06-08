# JS / TS / JSX / TSX 四者区别 & 用法（极简清晰版）

## 1. 基础定义

### 1.1 **JS（JavaScript）**

- 标准**原生脚本语言**，前端 / 后端通用
- 后缀：`.js`
- 纯逻辑代码，**不能直接写 HTML 标签**

示例：

```js
const name = 'hello'
console.log(name)
```

### 1.2 **TS（TypeScript）**

- **JS 的超集**，微软出品，增加**类型校验**
- 后缀：`.ts`
- 完全兼容 JS，适合大型项目、团队协作

示例：

```tsx
const name: string = 'hello'
console.log(name)
```

### 1.3 **JSX（JavaScript XML）**

- **JS + HTML 语法**，React 专属模板语法
- 后缀：`.jsx`
- 本质还是 JS，只是支持在代码里写标签

示例：

```jsx
function App() {
  return <div>Hello React</div>
}
```

### 1.4 **TSX（TypeScript XML）**

- **TS + JSX** = 带类型的 React 语法
- 后缀：`.tsx`
- **现在 React 主流写法**（企业项目首选）

示例：

```tsx
const App: React.FC = () => {
  return <div>Hello TSX</div>
}
```

---

## 2. 核心对比表

|  后缀  |    全称    |          特点          |               适用场景                |
| :----: | :--------: | :--------------------: | :-----------------------------------: |
| `.js`  | JavaScript |     无类型、纯脚本     |      简单脚本、老项目、非 React       |
| `.ts`  | TypeScript |   强类型、无标签语法   |    纯工具函数、Node 服务、非 React    |
| `.jsx` |  JS + JSX  | 可写 HTML 标签、无类型 |           老版 React 小项目           |
| `.tsx` |  TS + JSX  |   强类型 + 标签语法    | **现代 React/Vue3 + TS 项目（主流）** |

---

## 3. 关键规则（必记）

1. 能写标签 → 必须用 JSX / TSX

   React 组件里有 <div>等标签，不能用 .js/.ts

2. 用 TypeScript + React → 统一写 .tsx

   现在工程化项目基本全用 tsx

3. 纯工具函数、工具类

   （无标签）：用 .ts

   （不用 tsx）更规范

---

## 4. 最简选型建议

- 普通网页 / Node 脚本：**.js**
- Node 后端 / 纯工具函数（TS）：**.ts**
- React 项目（不用 TS）：**.jsx**
- **React + TypeScript（工作主流）**：**.tsx**
