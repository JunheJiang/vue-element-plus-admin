// plugins/svgIcon/index.ts — SVG 图标插件注册
//
// 本文件通过 import 一个虚拟模块来触发 SVG 图标的自动注册
// 使用 vite-plugin-svg-icons (通过 Vite 插件引入)
// 作用: 扫描指定目录下的 .svg 文件, 自动生成 SVG Sprite
//
// SVG Sprite (雪碧图) 技术:
//   将所有 SVG 图标合并为一个 <svg> 元素, 每个图标是一个 <symbol>
//   使用时通过 <use href="#icon-name" /> 引用
//   优点: 只发一次 HTTP 请求, 图标可着色 (currentColor), 无额外请求
//
// 对比其他图标方案:
//   - Icon Font (如 Font Awesome): 矢量, 但有锯齿, 颜色单一
//   - 单个 SVG 文件: 可着色, 但每个图标一次 HTTP 请求
//   - SVG Sprite: 兼顾两者, 一次加载所有图标, 可 CSS 控制颜色

// 'virtual:svg-icons-register' — Vite 虚拟模块
// "virtual:" 前缀: Vite 插件提供的虚拟模块, 不存在于实际文件系统中
// 由 vite-plugin-svg-icons 插件在编译时动态生成
//
// 此 import 执行的内容:
//   1. 扫描 src/assets/icons/ 下的所有 .svg 文件 (配置在 vite.config.ts 中)
//   2. 解析每个 SVG 文件内容
//   3. 生成一个包含所有图标的 <svg> DOM 元素 (SVG Sprite)
//   4. 将此 <svg> 元素插入到 document.body 中
//   5. 每个图标作为 <symbol id="icon-name"> 存在内部
//
// 使用方式:
//   <svg><use href="#icon-home" /></svg>
//   或通过封装的 <Icon> 组件: <Icon name="home" />
//
// 注意: 仅 import 但不导出任何内容 (副作用导入)
// 类似后端的: 在启动时执行的初始化代码
//   @PostConstruct public void init() { ... }
import 'virtual:svg-icons-register'
