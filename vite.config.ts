// ============================================================
// vite.config.ts — Vite 构建工具配置
// Vite: 基于 esbuild + Rollup 的下一代前端构建工具
// 类比后端的: Maven/Gradle (构建) + Tomcat (开发服务器)
//
// 核心职责:
//   1. 开发时: esbuild 极速编译 + HMR (热模块替换)
//   2. 构建时: Rollup 打包 + 代码分割 + 压缩
//
// 文件导出: 一个接收 ConfigEnv 返回 UserConfig 的函数
// 因为配置中需要读取环境变量, 而环境变量加载需要知道当前 mode
// ============================================================

import { resolve } from 'path'
import { loadEnv } from 'vite'
import type { UserConfig, ConfigEnv } from 'vite'

// --- 插件导入 (以下均为 Vite 插件, 在构建的不同阶段执行) ---
import Vue from '@vitejs/plugin-vue' // ★★★ 编译 .vue 单文件组件 (SFC)
import VueJsx from '@vitejs/plugin-vue-jsx' // 编译 JSX/TSX
import progress from 'vite-plugin-progress' // 构建进度条
import EslintPlugin from 'vite-plugin-eslint' // 开发时 ESLint 提示
import { ViteEjsPlugin } from 'vite-plugin-ejs' // EJS 模板注入 (index.html)
import { viteMockServe } from 'vite-plugin-mock' // Mock 数据服务
import PurgeIcons from 'vite-plugin-purge-icons' // 按需加载图标
import ServerUrlCopy from 'vite-plugin-url-copy' // 构建后复制 URL
import VueI18nPlugin from '@intlify/unplugin-vue-i18n/vite' // 国际化编译时优化
import { createSvgIconsPlugin } from 'vite-plugin-svg-icons' // SVG 图标按需注册
import { createStyleImportPlugin, ElementPlusResolve } from 'vite-plugin-style-import' // 按需导入 CSS
import UnoCSS from 'unocss/vite' // ★★★ UnoCSS 原子化 CSS
import { visualizer } from 'rollup-plugin-visualizer' // 打包体积分析

const root = process.cwd() // process.cwd() = 当前工作目录, 即项目根目录

function pathResolve(dir: string) {
  return resolve(root, '.', dir)
}

// configEnv: { command: 'serve' | 'build', mode: 'base' | 'pro' | 'test' | 'gitee' }
// command = serve 表示开发 serve 模式, build 表示构建模式
// mode 由 --mode xxx 参数传入, 对应 .env.xxx 文件
export default ({ command, mode }: ConfigEnv): UserConfig => {
  let env = {} as any
  const isBuild = command === 'build'
  // loadEnv: 加载 .env.{mode} 文件中的环境变量
  // 开发时从 argv 取 mode, 构建时从 ConfigEnv 取 mode
  if (!isBuild) {
    env = loadEnv(process.argv[3] === '--mode' ? process.argv[4] : process.argv[3], root)
  } else {
    env = loadEnv(mode, root)
  }
  return {
    // base: 部署时的基础路径 (对应 .env 中的 VITE_BASE_PATH)
    base: env.VITE_BASE_PATH,
    plugins: [
      // ★★★ @vitejs/plugin-vue: 编译 .vue 文件的核心插件
      Vue({
        script: {
          defineModel: true // 启用 Vue 3.4+ 的 defineModel 宏
        }
      }),
      // ★★★ @vitejs/plugin-vue-jsx: Vue JSX/TSX 支持
      VueJsx(),
      // vite-plugin-url-copy: 构建完成时复制部署 URL 到剪贴板
      ServerUrlCopy(),
      // vite-plugin-progress: 构建时的终端进度条
      progress(),

      // vite-plugin-style-import: 按需导入 Element Plus CSS
      // (条件启用: VITE_USE_ALL_ELEMENT_PLUS_STYLE === 'false' 才启用)
      // 如果未启用, 则加载全部 Element Plus 样式
      // 按需导入 = 只导入当前页面用到的组件的样式, 减小打包体积
      env.VITE_USE_ALL_ELEMENT_PLUS_STYLE === 'false'
        ? createStyleImportPlugin({
            resolves: [ElementPlusResolve()],
            libs: [
              {
                libraryName: 'element-plus',
                esModule: true,
                resolveStyle: (name) => {
                  // click-outside 是指令, 无对应样式文件
                  if (name === 'click-outside') {
                    return ''
                  }
                  // 转换: el-button → element-plus/es/components/button/style/css
                  return `element-plus/es/components/${name.replace(/^el-/, '')}/style/css`
                }
              }
            ]
          })
        : undefined,

      // vite-plugin-eslint: 开发时在浏览器中弹出 ESLint 错误
      EslintPlugin({
        cache: false,
        failOnWarning: false, // 警告不阻断构建
        failOnError: false, // 错误不阻断构建
        include: ['src/**/*.vue', 'src/**/*.ts', 'src/**/*.tsx']
      }),

      // @intlify/unplugin-vue-i18n: 国际化编译插件
      // 编译时优化: 将 i18n 消息内联, 运行时不再需要 JSON 加载
      VueI18nPlugin({
        runtimeOnly: true, // 仅保留运行时 (消息已编译)
        compositionOnly: true, // 仅使用 Composition API
        include: [resolve(__dirname, 'src/locales/**')] // 国际化文件路径
      }),

      // ★★★ vite-plugin-svg-icons: SVG 图标自动注册
      // 将 src/assets/svgs/ 下的 .svg 文件注册为 <svg> 符号
      createSvgIconsPlugin({
        iconDirs: [pathResolve('src/assets/svgs')], // SVG 文件夹
        symbolId: 'icon-[dir]-[name]', // 使用格式: <svg><use href="#icon-dir-name" /></svg>
        svgoOptions: true // SVGO 优化
      }),

      // vite-plugin-purge-icons: 按需打包图标, 减小体积
      PurgeIcons(),

      // vite-plugin-mock: Mock 数据服务
      // (条件启用: VITE_USE_MOCK === 'true' 才启用)
      env.VITE_USE_MOCK === 'true'
        ? viteMockServe({
            ignore: /^\_/, // 忽略以 _ 开头的文件
            mockPath: 'mock', // Mock 文件目录
            localEnabled: !isBuild, // 开发时启用本地 Mock
            prodEnabled: isBuild, // 构建时注入生产 Mock
            injectCode: `
          import { setupProdMockServer } from '../mock/_createProductionServer'

          setupProdMockServer()
          `
          })
        : undefined,

      // vite-plugin-ejs: 向 index.html 注入环境变量
      // 在 index.html 中用 <%= title %> 访问
      ViteEjsPlugin({
        title: env.VITE_APP_TITLE
      }),

      // ★★★ unocss/vite: UnoCSS 原子化 CSS 插件
      // 扫描模板中的 class, 按需生成 CSS
      UnoCSS()
    ],

    // ★★★ css: CSS 预处理器配置
    css: {
      preprocessorOptions: {
        less: {
          // additionalData: 在每个 Less 文件开头自动注入
          // 使所有 .less 文件都能使用 variables.module.less 中的变量
          // 无需手动 @import, 全局可用
          // 类似后端的: Maven 的全局 properties / Gradle 的 ext
          additionalData: '@import "./src/styles/variables.module.less";',
          javascriptEnabled: true // 启用 Less 中 JS 表达式 (如 ~`...`)
        }
      }
    },

    // ★★★ resolve: 模块解析配置
    resolve: {
      // extensions: 导入时自动补全的文件后缀
      // 这样写 import './foo' 会依次尝试 foo.mjs → foo.js → foo.ts ...
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.less', '.css'],
      alias: [
        {
          // vue-i18n 运行时: 使用 CJS 版本避免 ESM 兼容问题
          find: 'vue-i18n',
          replacement: 'vue-i18n/dist/vue-i18n.cjs.js'
        },
        {
          // ★★★ @ 别名: import xx from '@/xxx' → import xx from 'src/xxx'
          // 必须与 tsconfig.json 的 paths 配置一致
          // 类似后端的: classpath 简写 / 模块名映射
          find: /\@\//,
          replacement: `${pathResolve('src')}/`
        }
      ]
    },

    // esbuild: JS/TS 编译时的额外操作
    // esbuild 是 Vite 开发时使用的超快编译器
    // 类比后端的: Javac 编译时注解处理器
    esbuild: {
      // pure: 标记为"纯函数", 在 tree-shaking 时删除
      // 如果 VITE_DROP_CONSOLE === 'true', 移除所有 console.log
      pure: env.VITE_DROP_CONSOLE === 'true' ? ['console.log'] : undefined,
      // drop: 删除指定语法
      drop: env.VITE_DROP_DEBUGGER === 'true' ? ['debugger'] : undefined
    },

    // ★★★ build: 生产构建配置
    build: {
      target: 'es2015', // 输出兼容 ES2015 (ES6) 的代码
      outDir: env.VITE_OUT_DIR || 'dist', // 输出目录
      sourcemap: env.VITE_SOURCEMAP === 'true', // 是否生成 sourcemap

      rollupOptions: {
        // rollup-plugin-visualizer: 打包体积分析 (条件启用)
        plugins: env.VITE_USE_BUNDLE_ANALYZER === 'true' ? [visualizer()] : undefined,

        // ★★★ manualChunks: 代码分割, 将第三方库拆分成独立 chunk
        // 这样用户浏览器可以长期缓存这些不常变化的库
        // 类比后端的: 按模块拆分成多个 JAR / DLL
        output: {
          manualChunks: {
            'vue-chunks': ['vue', 'vue-router', 'pinia', 'vue-i18n'], // Vue 生态
            'element-plus': ['element-plus'], // UI 库
            'wang-editor': ['@wangeditor/editor', '@wangeditor/editor-for-vue'], // 富文本
            echarts: ['echarts', 'echarts-wordcloud'] // 图表
          }
        }
      },

      // cssCodeSplit: 是否拆分 CSS 为独立文件
      // 设为 false 时所有 CSS 合并成一个大文件
      cssCodeSplit: !(env.VITE_USE_CSS_SPLIT === 'false'),
      cssTarget: ['chrome31'] // CSS 兼容目标
    },

    // ★★★ server: 开发服务器配置
    // 类比: 后端的 application.yml 中 server.port / server.proxy
    server: {
      port: 4000, // 开发服务器端口
      proxy: {
        // ★★★ 代理: 将 /api 请求转发到后端
        // 解决开发时的跨域问题
        // 类比 Nginx 的 proxy_pass / Spring Cloud Gateway
        '/api': {
          target: 'http://127.0.0.1:8000', // 后端服务地址
          changeOrigin: true, // 修改请求的 Origin 头
          rewrite: (path) => path.replace(/^\/api/, '') // 重写路径: /api/user → /user
        }
      },
      hmr: {
        overlay: false // 热更新错误不显示浏览器遮罩
      },
      host: '0.0.0.0' // 监听所有网络接口 (可通过局域网访问)
    },

    // ★★★ optimizeDeps: 依赖预优化
    // Vite 在启动时会将这些依赖预打包, 提升加载速度
    // 只有首次启动或依赖变化时才重新预打包
    // 默认自动探测, 此处手动指定确保覆盖
    optimizeDeps: {
      include: [
        'vue',
        'vue-router',
        'vue-types',
        'element-plus/es/locale/lang/zh-cn',
        'element-plus/es/locale/lang/en',
        '@iconify/iconify',
        '@vueuse/core',
        'axios',
        'qs',
        'echarts',
        'echarts-wordcloud',
        'qrcode',
        '@wangeditor/editor',
        '@wangeditor/editor-for-vue',
        'vue-json-pretty',
        '@zxcvbn-ts/core',
        'dayjs',
        'cropperjs'
      ]
    }
  }
}
