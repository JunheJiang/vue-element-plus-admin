结合 **CJS / ESM** 两种模块规范，讲解项目里**用 `index` 文件统一批量导出、对外统一暴露**的常用方案，也是前端 / Node 工程标准写法。

# 一、核心思路

在目录下新建 **`index.js / index.cjs / index.mjs`**，把当前目录下所有模块统一导入再集中导出。

外部使用者**只需要引入当前目录**，不用逐个引入子文件。

目录结构示例：

```
src/
├── utils/
│   ├── a.js
│   ├── b.js
│   └── index.js  # 统一暴露入口
└── main.js       # 外部使用
```

---

# 二、CommonJS（CJS）方案

## 1. 子模块（示例）

```
utils/a.js
```

```javascript
function fnA() {
  return 'A'
}
module.exports = { fnA }
utils / b.js
```

```javascript
function fnB() {
  return 'B'
}
module.exports = { fnB }
```

## 2. 统一入口 `utils/index.js`（自动聚合暴露）

### 写法 1：逐个导出（最常用、清晰）

```javascript
// 导入子模块
const a = require('./a')
const b = require('./b')

// 统一对外暴露
module.exports = {
  ...a,
  ...b
}
```

### 写法 2：别名导出（按需改名）

```javascript
const { fnA } = require('./a')
const { fnB } = require('./b')

module.exports = {
  fnA,
  fnB
}
```

## 3. 外部使用（只引目录即可）

```
main.js
```

```javascript
// 直接引入 utils 目录，自动读取 index.js
const utils = require('./utils')

console.log(utils.fnA())
console.log(utils.fnB())
```

---

# 三、ES Module（ESM /mjs）方案

文件后缀 `.mjs` 或 `package.json` 配置 `"type":"module"`

## 1. 子模块

```
utils/a.mjs
```

```javascript
export function fnA() {
  return 'A'
}
utils / b.mjs
```

```javascript
export function fnB() {
  return 'B'
}
```

## 2. 统一入口 `utils/index.mjs`（聚合导出）

### 写法 1：重导出（ESM 标准语法，推荐）

```javascript
// 批量导出，外部直接使用
export * from './a.mjs'
export * from './b.mjs'
```

### 写法 2：具名整合 + 别名

```javascript
export { fnA } from './a.mjs'
export { fnB } from './b.mjs'

// 如需改名
// export { fnA as funcA } from "./a.mjs";
```

### 写法 3：汇总为默认导出

```javascript
import * as a from './a.mjs'
import * as b from './b.mjs'

export default { ...a, ...b }
```

## 3. 外部使用

```
main.mjs
```

```javascript
// ESM 相对路径必须带 ./
import { fnA, fnB } from './utils/index.mjs'

// 简写：只写目录，自动找 index
import { fnA, fnB } from './utils'

fnA()
```

---

# 四、进阶：批量自动导入（动态遍历文件）

适合文件非常多、不想手动写 `require/import` 的场景（**CJS 可用，ESM 限制较多**）

## CJS 动态批量导出（Node 内置 `fs`）

```
utils/index.js
```

```javascript
const fs = require('fs')
const path = require('path')

const modules = {}

// 读取当前目录所有 .js 文件
fs.readdirSync(__dirname)
  .filter((file) => file !== 'index.js' && file.endsWith('.js'))
  .forEach((file) => {
    const name = path.basename(file, '.js')
    modules[name] = require(`./${file}`)
  })

module.exports = modules
```

> 优点：新增文件**不用改 index**，自动暴露
>
> 缺点：编译期无类型提示，**TS 项目不推荐**

---

# 五、TypeScript 配套用法（工程最常用）

TS 完全沿用上面逻辑，`index.ts` 做统一导出，配合类型：

```typescript
// utils/index.ts
export * from './a'
export * from './b'
```

外部引入：

```typescript
import { fnA } from './utils'
```

---

# 六、关键规则 & 总结

1. **Node 约定**

   引入**目录路径**时，会自动查找目录下 `index` 文件：

   - `require("./utils")` → 找 `utils/index.js`
   - `import ... from "./utils"` → 找 `utils/index.mjs / index.js`

2. 选型建议

   - **简单项目、少量文件**：手动 `export * / require`，可读性最强
   - **大量文件、纯 JS CJS**：用 `fs` 动态遍历自动导入
   - **TS / ESM 项目**：优先手动重导出（保证类型、静态分析正常）

3. 混用提醒

   - CJS 不能用 `export *`
   - ESM 不能用 `require / __dirname / fs 动态导入`（需特殊兼容）
