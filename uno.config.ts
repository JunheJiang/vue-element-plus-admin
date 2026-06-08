// ============================================================
// uno.config.ts — UnoCSS 原子化 CSS 框架配置
//
// 什么是原子化 CSS?
//   预定义大量小粒度的 CSS class, 直接在 HTML 中组合使用
//   如: class="flex-1 p-30px text-20px font-bold"
//   类比: 后端的 Builder 模式 / 组合模式 — 小零件组合成大样式
//
// UnoCSS 特点:
//   按需生成 — 只生成你用到的 class, 而不是预设好所有
//   类比: 编译时按需注入, 而不是全量加载
//
// 对比:
//   Tailwind CSS  — 预设了所有 class, 体积大
//   UnoCSS        — 扫描 class 名称, 按需生成, 体积极小
//   Windi CSS     — 类似 UnoCSS, 但已停止维护
// ============================================================

import { defineConfig, toEscapedSelector as e, presetUno, presetIcons } from 'unocss'
import transformerVariantGroup from '@unocss/transformer-variant-group'
import { loadEnv } from 'vite'
import { ICON_PREFIX } from './src/constants'

const root = process.cwd()

// createPresetIcons: 根据环境变量决定是否启用离线图标
// VITE_USE_ONLINE_ICON === 'true' 时使用在线图标, 不传 preset
// 否则使用 presetIcons 离线图标方案
const createPresetIcons = () => {
  const isBuild = !!process.argv[4]
  let env = {} as any
  if (!isBuild) {
    env = loadEnv(process.argv[3], root)
  } else {
    env = loadEnv(process.argv[4], root)
  }
  // @ts-ignore
  if (env.VITE_USE_ONLINE_ICON === 'true') {
    return [] // 在线模式: 不传图标 preset, 直接使用 Iconify CDN
  } else {
    return [
      presetIcons({
        autoInstall: false, // 不自动安装图标包
        prefix: ICON_PREFIX // 图标前缀, 如 'i-' 在 class="i-carbon:logo-github" 中
      })
    ]
  }
}

export default defineConfig({
  // ★★★ rules: 自定义 CSS 规则 (UnoCSS 的规则引擎)
  // 每一条规则是一个 [匹配正则, 生成函数] 的元组
  // 当 class 名匹配正则时, 执行函数生成对应 CSS
  // 类比: 自定义注解处理器 — 匹配模式 → 生成代码
  rules: [
    // --- 自定义规则: 文本省略 ---
    // 使用: class="overflow-ellipsis"
    // 效果: 单行文本超出隐藏并显示 ...
    [
      /^overflow-ellipsis$/,
      ([], { rawSelector }) => {
        const selector = e(rawSelector) // e = toEscapedSelector, 转义特殊字符
        return `
${selector} {
  text-overflow: ellipsis;
}
`
      }
    ],

    // --- 自定义规则: 顶部导航栏 hover 效果 ---
    // 使用: class="custom-hover"
    // 配合 CSS 变量实现亮色/暗黑模式的 hover 效果
    [
      /^custom-hover$/,
      ([], { rawSelector }) => {
        const selector = e(rawSelector)
        return `
${selector} {
  display: flex;
  height: 100%;
  padding: 1px 10px 0;
  cursor: pointer;
  align-items: center;
  transition: background var(--transition-time-02);
}
${selector}:hover {
  background-color: var(--top-header-hover-color);
}
.dark ${selector}:hover {
  background-color: var(--el-bg-color-overlay);
}
`
      }
    ],

    // --- 以下 4 条规则: 布局边框线 ---
    // 使用 :before / :after 伪元素画 1px 边框线
    // 用于经典布局(top/left/right 布局)的分割线
    //
    // layout-border__left  : 左侧边线 (before)
    // layout-border__right : 右侧边线 (after)
    // layout-border__top   : 顶部边线 (before)
    // layout-border__bottom: 底部边线 (after)

    [
      /^layout-border__left$/,
      ([], { rawSelector }) => {
        const selector = e(rawSelector)
        return `${selector}:before {
  content: "";
  position: absolute;
  top: 0; left: 0;
  width: 1px; height: 100%;
  background-color: var(--el-border-color);
  z-index: 3;
}`
      }
    ],

    [
      /^layout-border__right$/,
      ([], { rawSelector }) => {
        const selector = e(rawSelector)
        return `${selector}:after {
  content: "";
  position: absolute;
  top: 0; right: 0;
  width: 1px; height: 100%;
  background-color: var(--el-border-color);
  z-index: 3;
}`
      }
    ],

    [
      /^layout-border__top$/,
      ([], { rawSelector }) => {
        const selector = e(rawSelector)
        return `${selector}:before {
  content: "";
  position: absolute;
  top: 0; left: 0;
  width: 100%; height: 1px;
  background-color: var(--el-border-color);
  z-index: 3;
}`
      }
    ],

    [
      /^layout-border__bottom$/,
      ([], { rawSelector }) => {
        const selector = e(rawSelector)
        return `${selector}:after {
  content: "";
  position: absolute;
  bottom: 0; left: 0;
  width: 100%; height: 1px;
  background-color: var(--el-border-color);
  z-index: 3;
}`
      }
    ]
  ],

  // ★★★ presets: 预设配置
  // presetUno — UnoCSS 官方预设 (提供 flex/p/m/text/grid 等常用工具)
  //   dark: 'class'        — 暗黑模式通过 .dark class 切换 (而非 media query)
  //   attributify: false   — 不启用属性化模式 (即不用 <div flex>)
  // presetIcons — 图标预设 (Iconify 图标)
  presets: [presetUno({ dark: 'class', attributify: false }), ...createPresetIcons()],

  // ★★★ transformers: 编译时转换器
  // transformerVariantGroup: 允许分组编写变体 (variant)
  // 不加: class="hover:bg-red-100 hover:text-red-500"
  // 加后: class="hover:(bg-red-100 text-red-500)"
  // 类似后端的: 宏/语法糖 — 编译时展开
  transformers: [transformerVariantGroup()],

  // content: 指定扫描哪些文件来提取 class 名称
  // UnoCSS 会根据这些文件中出现的 class 名, 按需生成对应的 CSS
  // 这就是"按需生成"的关键 — 只生成你用到的样式
  content: {
    pipeline: {
      include: [/\.(vue|svelte|[jt]sx|mdx?|astro|elm|php|phtml|html|ts)($|\?)/]
    }
  }
})
