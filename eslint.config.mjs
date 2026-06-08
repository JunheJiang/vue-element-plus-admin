// ============================================================
// eslint.config.mjs — ESLint 代码规范检查配置
// ESLint: 静态分析工具, 发现代码中的问题并自动修复
// 类比后端: Checkstyle (Java) / Pylint (Python) / RuboCop (Ruby)
//
// .mjs 后缀: 强制使用 ES Module (import/export),
// 即使项目 package.json 没有 "type": "module" 也能用 ESM
//
// 文件命名: eslint.config.mjs (ESLint v9 的 flat config 格式)
// v9 弃用了 .eslintrc.* 改用 eslint.config.*
// ============================================================

// pluginVue: Vue 文件专用的 ESLint 规则集
// 提供 <template> 的规范检查, 如 v-for 必须带 key
import pluginVue from 'eslint-plugin-vue'

// @eslint/js: ESLint 官方的推荐规则配置
import eslint from '@eslint/js'

// typescript-eslint: 让 ESLint 能解析和检查 TypeScript 语法
// 相当于给 ESLint"安装"了 TypeScript 解析能力
import tseslint from 'typescript-eslint'

// vue-eslint-parser: 解析 .vue 文件的专用解析器
// .vue 文件包含 template/script/style, 普通 JS 解析器无法处理
// 这里: 外层 parser = vueParser (先解析整个 .vue)
//      内层 parserOptions.parser = tseslint.parser (再解析 script 中的 TS)
import vueParser from 'vue-eslint-parser'

// eslint-plugin-prettier: 在 ESLint 中运行 Prettier
// 让代码格式问题也以 ESLint 报错的形式展示
import prettier from 'eslint-plugin-prettier'

// tseslint.config() 是扁平配置(Flat Config)的入口函数
// ESLint v9 推荐用 flat config 替代传统的 .eslintrc
// 参数是一个包含 files/extends/plugins/rules 的配置对象
export default tseslint.config({
  // files: 指定该配置作用于哪些文件 (glob 通配符匹配)
  // 只检查 src/ 下的 ts, tsx, vue 文件
  files: ['src/**/*.ts', 'src/**/*.tsx', 'src/**/*.vue'],

  // extends: 继承预设规则集
  // tseslint.config 的扩展语法 (flat config 中 extends 是扁平化的)
  // 类似后端的: parent pom.xml / 继承基础 checkstyle.xml
  extends: [
    eslint.configs.recommended,              // ESLint 内置推荐规则
    ...tseslint.configs.recommended,          // TypeScript 推荐规则
    ...pluginVue.configs['flat/essential']    // Vue 核心规则
  ],

  plugins: {
    prettier  // 注册 prettier 插件, 使 rules 中可以用 prettier/prettier
  },

  languageOptions: {
    // parser: .vue 文件的顶层解析器
    parser: vueParser,
    parserOptions: {
      // parser: .vue 文件内部 <script> 块的解析器 = TypeScript 解析器
      // 双层解析: 先 vueParser 拆出 script → 再用 tseslint.parser 检查 TS
      parser: tseslint.parser,
      sourceType: 'module',        // 使用 ES Module 模块系统
      ecmaVersion: 2020,           // ECMAScript 版本 (支持 ES2020 语法)
      ecmaFeatures: {
        jsx: true                  // 启用 JSX 解析
      }
    }
  },

  // rules: 自定义规则覆盖
  // 0 = off (关闭), 1 = warn (警告), 2 = error (报错)
  // 类比后端: Checkstyle 的 severity 配置
  rules: {
    'prettier/prettier': 'error',  // Prettier 格式错误视为 ESLint 报错
    'no-useless-escape': 0,        // 允许无意义的转义
    'no-undef': 0,                 // 允许未定义变量 (TS 会处理)
    '@typescript-eslint/no-unused-expressions': 0,  // 允许未使用的表达式
    '@typescript-eslint/no-unsafe-function-type': 0,
    'vue/no-setup-props-destructure': 0,   // 允许解构 props
    'vue/script-setup-uses-vars': 1,       // <script setup> 中未使用的变量给出警告
    'vue/no-reserved-component-names': 0,  // 允许使用保留字作组件名
    '@typescript-eslint/ban-ts-ignore': 0, // 允许 @ts-ignore
    '@typescript-eslint/explicit-function-return-type': 0, // 不强制函数返回类型
    '@typescript-eslint/no-explicit-any': 0,  // 允许使用 any
    '@typescript-eslint/no-var-requires': 0,  // 允许 require()
    '@typescript-eslint/no-empty-function': 0, // 允许空函数
    'vue/custom-event-name-casing': 0,    // 不强制事件名格式
    'no-use-before-define': 0,            // 允许变量定义前使用
    '@typescript-eslint/no-use-before-define': 0,
    '@typescript-eslint/ban-ts-comment': 0,   // 允许 @ts-xxx 注释
    '@typescript-eslint/ban-types': 0,         // 允许特定类型
    '@typescript-eslint/no-non-null-assertion': 0, // 允许 ! 非空断言
    '@typescript-eslint/explicit-module-boundary-types': 0, // 不强制导出函数声明类型
    '@typescript-eslint/no-unused-vars': 0,  // 允许未使用变量
    'no-unused-vars': 0,
    'space-before-function-paren': 0,    // 函数括号前空格
    'vue/attributes-order': 0,           // 属性顺序
    'vue/one-component-per-file': 0,     // 允许单文件多组件
    'vue/html-closing-bracket-newline': 0,
    'vue/max-attributes-per-line': 0,    // 每行属性数量
    'vue/multiline-html-element-content-newline': 0,
    'vue/singleline-html-element-content-newline': 0,
    'vue/attribute-hyphenation': 0,      // 不强制属性连字符格式
    'vue/require-default-prop': 0,       // 不强制 props 默认值
    'vue/require-explicit-emits': 0,     // 不强制声明 emits
    'vue/html-self-closing': [           // HTML 自闭合标签规则
      1,                                 // 1 = warn 级别
      {
        html: {
          void: 'always',     // 空元素自动闭合: <br /> ✓
          normal: 'never',    // 普通元素不合: <div></div>
          component: 'always' // 组件自闭合: <MyComp />
        },
        svg: 'always',
        math: 'always'
      }
    ],
    'vue/multi-word-component-names': 0, // 组件名不强制多单词
    'vue/no-v-html': 0,                  // 允许 v-html (渲染原始 HTML)
    'vue/require-toggle-inside-transition': 0
  }
})
