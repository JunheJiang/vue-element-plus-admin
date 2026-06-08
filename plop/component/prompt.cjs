//CJS 与 MJS 快速区分（Node.js 两大模块规范）
// 一、基本定义
// CJS（CommonJS）
// Node.js 默认传统模块，后缀 .cjs，也是普通 .js 在 Node 默认模式下的解析规则。
// MJS（ES Module / ESM）
// ES6 标准模块，后缀 .mjs，浏览器、现代 Node 通用标准模块。
// 二、核心差异对比
// 表格
// 特性	CJS (.cjs/ 默认.js)	MJS (.mjs)
// 导入语法	require()	import
// 导出语法	module.exports / exports	export / export default
// 加载时机	运行时加载（动态）	编译时加载（静态）
// 文件后缀识别	优先按 CJS 解析	后缀 .mjs 强制走 ESM
// 顶层 this	指向 当前模块	指向 undefined
// 可混用语法	不能直接用 import/export	不能直接用 require/module
// 文件路径	可省略后缀、可省略 ./	必须写完整路径 + 后缀，相对路径必带 ./
// 三、代码示例
// 1. CJS（CommonJS）
// a.cjs
// javascript
// 运行
// // 导出
// module.exports = { name: "cjs" };
//
// // 导入
// const a = require("./a.cjs");
// 2. MJS（ES Module）
// b.mjs
// javascript
// 运行
// // 导出
// export const name = "mjs";
// export default "default value";
//
// // 导入（必须带 ./ 和后缀）
// import { name } from "./b.mjs";
// import def from "./b.mjs";
// 四、Node.js 识别规则（重点）
// 文件后缀优先级
// .mjs → 强制 ESM
// .cjs → 强制 CJS
// package.json 配置
// 加 "type": "module"：目录下所有 .js 默认按 ESM 解析
// 不加 / "type": "commonjs"：目录下 .js 默认按 CJS 解析
// 五、常见坑
// ESM 里不能用 require，CJS 里不能直接用 import。
// ESM 导入本地文件：import x from "a.js" ❌ 必须写 import x from "./a.js" ✅。
// 混用项目：想用两种规范，直接用 .cjs + .mjs 区分最稳妥。
// 六、选型建议
// 老项目、传统 Node 脚本：用 CJS
// 新项目、跨浏览器 / Node、TS、现代前端：统一用 ESM(.mjs / type:module)
const toUpperCase = (str) => str.charAt(0).toUpperCase() + str.slice(1)

module.exports = {
  description: 'Create vue component',
  prompts: [
    {
      type: 'input',
      name: 'name',
      message: '请输入组件名称（Please enter the component name）'
    }
  ],
  actions: (data) => {
    const { name } = data
    const upperFirstName = toUpperCase(name)

    const actions = []
    if (name) {
      actions.push({
        type: 'add',
        path: `./src/components/${upperFirstName}/src/${upperFirstName}.vue`,
        templateFile: './plop/component/component.hbs',
        data: {
          name,
          upperFirstName
        }
      }, {
        type: 'add',
        path: `./src/components/${upperFirstName}/index.ts`,
        templateFile: './plop/component/index.hbs',
        data: {
          upperFirstName
        }
      })
    }

    return actions
  }
}
// 类似java 模版引擎
//.hbs 文件详解（Handlebars 模板）
// .hbs 是 Handlebars 模板文件后缀，属于逻辑分离型前端模板引擎，常用来写页面组件、静态模板，和你提到的 component.hbs 就是组件模板。
// 一、基础认知
// 全称：Handlebars.js，基于 Mustache 扩展的模板引擎
// 用途
// 拆分页面为组件（component.hbs 就是组件模板）
// 数据 + 模板分离，避免 HTML 硬编码拼接
// 多用于 Node 服务端渲染 (SSR)、Hexo/Eleventy、Express、Egg、Ghost 等框架
// 运行环境：浏览器 / Node.js 都支持
// 二、核心语法（最简常用）
// 1. 变量插值（最基础）
// handlebars
// <!-- component.hbs -->
// <!-- 双大括号 {{ }} 输出变量，自动转义HTML -->
// <h1>{{ title }}</h1>
// <p>{{ content }}</p>
//
// <!-- 三重大括号 {{{ }}} 不转义，输出原生HTML -->
// {{{ htmlStr }}}
// 2. 组件 / 局部引入（对应 component 组件）
// Handlebars 里组件 = 局部模板 (Partial)，专门拆分复用组件：
// handlebars
// <!-- 引入组件 -->
// {{> component }}
//
// <!-- 传参给组件 -->
// {{> component name="张三" age=18 }}
// 3. 条件判断
// handlebars
// {{
// #if
//  isShow}}
//   显示内容
// {{else}}
//   隐藏内容
// {{/if}}
//
// {{#unless isHide}}
//   等价 if (!isHide)
// {{/unless}}
// 4. 循环遍历
// handlebars
// <!-- 遍历数组 list -->
// {{#each list}}
//   <div>{{ this.name }}</div>
// {{/each}}
//
// <!-- 带索引 -->
// {{#each list as |item index|}}
//   {{index}} - {{item.title}}
// {{/each}}
// 5. 注释
// handlebars
// {{! 模板注释，编译后不输出 }}
// <!-- HTML注释，编译后保留 -->
// 三、典型项目结构（组件化场景）
// 常见目录，专门存放 .hbs 组件：
// plaintext
// views/
// ├── components/       # 组件目录
// │   ├── header.hbs    # 头部组件
// │   ├── footer.hbs    # 底部组件
// │   └── card.hbs      # 卡片组件（你说的 component.hbs 这类）
// ├── index.hbs         # 主页面模板
// └── layout.hbs        # 布局模板
// 主页面引入多个组件：
// handlebars
// <!-- index.hbs -->
// {{> components/header }}
// <main>页面主体</main>
// {{> components/footer }}
// 四、和 HTML / 其他模板区别
// 和原生 HTML
// .hbs 是带模板语法的 HTML，编译后最终输出标准 HTML。
// 和 Vue/React 组件区别
// .hbs：纯模板，侧重服务端渲染、静态站点、简单页面
// Vue/React 组件：带 JS 逻辑、状态、交互，偏客户端渲染
// 同类模板对比
// .ejs：嵌入式 JS 语法
// .pug：缩进式模板
// .hbs：语法简洁、无侵入、专注视图渲染
// 五、Node/Express 简单使用示例
// 1. 安装
// bash
// 运行
// npm install express express-handlebars
// 2. 入口文件
// javascript
// 运行
// const express = require('express');
// const hbs = require('express-handlebars');
// const app = express();
//
// // 配置 hbs 模板引擎
// app.engine('hbs', hbs.engine({
//   extname: '.hbs',
//   partialsDir: './views/components' // 组件目录
// }));
// app.set('view engine', 'hbs');
//
// // 路由渲染模板 + 传数据
// app.get('/', (req, res) => {
//   res.render('index', {
//     title: '组件测试',
//     list: [{name: '组件1'}, {name: '组件2'}]
//   });
// });
//
// app.listen(3000);
// 六、常见问题小结
// component.hbs = 可复用的 Handlebars 组件模板
// 核心标记：{{ 变量 }}、{{> 组件名 }}、{{#each}} 循环
// 适用场景：服务端渲染、静态博客、后台页面、轻量组件化页面