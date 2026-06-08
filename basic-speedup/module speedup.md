# CJS / MJS 核心速查（Node.js 模块规范）

## 一、基本定义

- **CJS (CommonJS)**：Node.js 传统模块，后缀 `.cjs`，老 Node 默认格式
- **MJS (ES Module / ESM)**：ES6 标准模块，后缀 `.mjs`，现代浏览器 / Node 通用标准

## 二、核心区别

### 1. 语法差异

#### CJS (.cjs/ 默认 `.js`)

```javascript
// 导出
module.exports = { name: 'test' }
exports.foo = 123

// 导入
const mod = require('./file')
```

#### MJS (.mjs)

```javascript
// 导出
export const foo = 123
export default { name: 'test' }

// 导入（相对路径必须写 ./ 与完整后缀）
import mod from './file.mjs'
import { foo } from './file.mjs'
```

### 2. 关键特性对比

|   特性    |            CJS             |               MJS               |
| :-------: | :------------------------: | :-----------------------------: |
| 加载时机  |       运行时动态加载       |         编译时静态解析          |
| 路径规则  |     可省略 `./`、后缀      | 相对路径必须带 `./`，后缀不可省 |
| 顶层 this |        指向当前模块        |           `undefined`           |
| 混用限制  | 不能直接用 `import/export` |   不能直接用 `require/module`   |
|   异步    |         全同步加载         |        支持顶层 `await`         |

## 三、Node.js 识别规则（优先级）

1. 文件后缀（最高优先级）
   - `.mjs` → 强制按 ESM 解析
   - `.cjs` → 强制按 CJS 解析
2. package.json 配置
   - `"type": "module"`：当前目录下所有 `.js` → **ESM**
   - 无此字段 / `"type": "commonjs"`：当前目录 `.js` → **CJS**

## 四、常见使用场景

### 1. 项目区分

- 老项目、传统 Node 脚本、兼容旧包：用 **CJS**
- 新项目、前端同构、TS、跨环境、现代工程：统一 **ESM**

### 2. 混合项目写法

不想改全局配置，直接用后缀区分即可：

- 模块文件写 `.mjs` 走 ESM
- 脚本 / 兼容文件写 `.cjs` 走 CJS

## 五、高频踩坑

1. ESM 里调用 `require()` 直接报错，反之同理；
2. ESM 导入本地文件 `import x from "a.js"` ❌，必须 `import x from "./a.js"` ✅；
3. 根目录 `package.json` 设了 `"type":"module"` 后，原有 `require` 代码全部失效；
4. ESM 天然支持 `import.meta.url` 读取文件路径，CJS 用 `__dirname`/`__filename`。

## 六、快速切换示例

### 场景 1：全局启用 ESM

```
package.json
```

```json
{
  "type": "module"
}
```

此时目录下所有 `.js` 都是 ESM。

### 场景 2：单个文件强制 CJS

新建 `run.cjs`，内部可正常使用 `require`，不受 `type` 影响。
