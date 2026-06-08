## 一、TS ≠ 某个固定 ES 版本

- **TS 是超集**：在 ES 基础上加了**类型、接口、泛型、装饰器**等，**最终编译成纯 ES 代码**。
- 编译成哪个 ES 版本，由 **tsconfig.json 里的 target 决定**。

---

## 二、ES 版本 timeline（关键节点）

| 版本 | 别名 | 发布 | 重要特性 |  |  |
| :-: | :-: | :-: | :-: | :-: | :-: |
| ES5 | ES2009 | 2009 | 严格模式、Array 方法、JSON |  |  |
| **ES6** | **ES2015** | 2015 | **class、let/const、箭头函数、Promise、Map/Set、模块 import/export**TypeScript |  |  |
| ES2016 | ES7 | 2016 | 数组 includes、**幂运算符`\**`** |  |  |
| ES2017 | ES8 | 2017 | async/await、Object.values |  |  |
| ES2018 | ES9 | 2018 | 展开运算符`...`、Promise.finally |  |  |
| ES2019 | ES10 | 2019 | Array.flat、Object.fromEntries |  |  |
| ES2020 | ES11 | 2020 | 可选链`?.`、空值合并`??`、BigInt |  |  |
| ES2021 | ES12 | 2021 | String.replaceAll、逻辑赋值 ` |  | =` |
| ES2022 | ES13 | 2022 | 顶层 await、class 字段声明 |  |  |
| ES2023 | ES14 | 2023 | 数组 findLast、Hashbang |  |  |
| ES2024 | ES15 | 2024 | Promise.withResolvers、Object.groupByTypeScript |  |  |
| ES2025 | ES16 | 2025 | 新增内置方法、优化 |  |  |
| ESNext | — | 动态 | 下一年草案（最新特性）Microsoft Developer Blogs |  |  |

---

## 三、TS 里最关键的三个配置（和 ES 强相关）

### 1. target：编译输出到哪个 ES

```json
{
  "compilerOptions": {
    "target": "es2020"
  }
}
```

- **ES5**：老浏览器（IE11），TS6 已**废弃**
- **ES2015（ES6）**：现代浏览器基线，**TS6 最低支持**
- **ES2020**：主流项目常用（可选链、BigInt）
- **ES2022+**：Node.js 16+、现代前端
- **ESNext**：永远最新（实验特性）Microsoft Developer Blogs

### 2. module：编译成哪种模块系统

```json
{
  "module": "esnext"
}
```

- **CommonJS**：Node.js 老项目（require/module.exports）
- **ES2015/ESNext**：浏览器 / 现代 Node（import/export）TypeScript
- **AMD/UMD**：旧打包 / 浏览器全局

### 3. lib：告诉 TS 运行环境有哪些 ES API

```json
{
  "lib": ["es2020", "dom"]
}
```

- `es5 / es2015 / es2020 / esnext`
- `dom`：浏览器（window、document）
- `dom.iterable`：DOM 集合可迭代

---

## 四、Java 类比版快速结论（适合你）

- **Java**：源码 → 字节码 → JVM；版本是语言 + 运行时一体
- **TS**：源码（TS + 类型） → **指定 ES 版本的 JS** → 浏览器 / Node
- 日常开发建议：
  - 前端浏览器：`target: es2020` + `module: esnext` + `lib: [es2020, dom]`
  - Node.js：`target: es2022` + `module: nodenext`
  - 不兼容 IE：**永远不要用 ES5**

---

## 五、给你一份可直接用的 tsconfig（ES 配置）

```json
{
  "compilerOptions": {
    "target": "es2020",
    "module": "esnext",
    "moduleResolution": "bundler",
    "lib": ["es2020", "dom", "dom.iterable"],
    "strict": true,
    "esModuleInterop": true
  }
}
```
