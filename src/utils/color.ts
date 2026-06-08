//
// 颜色处理工具函数集
//
// 功能范围:
//   十六进制(HEX) ↔ RGB 转换
//   颜色亮度判断 (深色/浅色)
//   颜色变暗/变亮 (darken / lighten)
//   颜色混合 (mix)
//   对比度计算 → 选择最佳文字颜色 (黑色或白色)
//
// 设计模式: "纯函数"集合 — 所有函数无副作用, 输入颜色输出颜色
// 类比后端: java.awt.Color / 前端 TinyColor 库的迷你实现
//
// 颜色格式约定:
//   HEX: '#RRGGBB' 或 '#RGB' (3 位简写)
//   RGB: 'RGB(r,g,b)' 或 'RGBA(r,g,b,a)'

/**
 * isHexColor — 判断字符串是否为合法的十六进制颜色值
 *
 * @param color 待检测字符串
 * @returns true 表示合法
 *
 * 正则: /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/
 *   ^#          — 以 # 开头
 *   ()          — 捕获组, 两种格式任选其一
 *   [0-9a-fA-F]{3}  — 3 位简写: #fff, #f00
 *   [0-9a-fA-F]{6}  — 6 位完整: #ffffff, #ff0000
 *   $           — 结束
 *
 * 例: "#fff" → true, "#1234" → false (不是 3 或 6 位)
 */
export const isHexColor = (color: string) => {
  const reg = /^#([0-9a-fA-F]{3}|[0-9a-fA-f]{6})$/
  return reg.test(color)
}

/**
 * rgbToHex — RGB 颜色值转十六进制颜色值
 *
 * @param r 红色分量 (0-255)
 * @param g 绿色分量 (0-255)
 * @param b 蓝色分量 (0-255)
 * @returns 十六进制字符串, 如 '#ff00ff'
 *
 * 实现原理 (位运算):
 *   (r << 16) | (g << 8) | b
 *   r 左移 16 位占据高 8 位 → 0xRR0000
 *   g 左移 8 位占据中 8 位 → 0x00GG00
 *   b 保持不变占据低 8 位 → 0x0000BB
 *   | (按位或) 合并三者 → 0xRRGGBB
 *
 *   .toString(16) — 将数字转为 16 进制字符串
 *
 *   补零: new Array(Math.abs(hex.length - 7)).join('0')
 *   hex.length === 7 时 (如 'ff00ff'), 数组长度为 0, 补零为空
 *   hex.length < 7 时 (如 'fff'), 前面补零到 6 位
 *
 * 例: rgbToHex(255, 0, 0) → '#ff0000'
 * 例: rgbToHex(0, 0, 0) → '#000000'
 */
export const rgbToHex = (r: number, g: number, b: number) => {
  // tslint:disable-next-line:no-bitwise
  const hex = ((r << 16) | (g << 8) | b).toString(16)
  return '#' + new Array(Math.abs(hex.length - 7)).join('0') + hex
}

/**
 * hexToRGB — 十六进制颜色转 RGB 或 RGBA 字符串
 *
 * @param hex     十六进制颜色, 如 '#ff0000' 或 '#f00'
 * @param opacity 可选透明度, 0-1; 提供时返回 'RGBA(r,g,b,opacity)' 格式
 * @returns RGB 或 RGBA 字符串; 传入非合法 HEX 时返回原字符串 (容错)
 *
 * 处理流程:
 *   1. hex.toLowerCase() 统一转小写
 *   2. isHexColor(hex) 校验合法性, 不合法则直接返回
 *   3. 3 位简写展开为 6 位: #f00 → #ff0000
 *      遍历 i=1~3, 每位重复一次: slice(i, i+1) + slice(i, i+1)
 *   4. 遍历 i=1,3,5 步长为 2, 取每两位十六进制转十进制
 *      parseInt('0x' + hex.slice(1, 3), 16) — 将十六进制子串转为数字
 *   5. 根据是否有 opacity 返回 RGB 或 RGBA 字符串
 *
 * 位运算题注:
 *   ~~rgb1[0] 是 "双按位非" 操作, 等价于 Math.floor, 但性能更高
 *   例: ~~3.14 → 3; ~~-1.5 → -1
 */
export const hexToRGB = (hex: string, opacity?: number) => {
  let sHex = hex.toLowerCase()
  if (isHexColor(hex)) {
    if (sHex.length === 4) {
      let sColorNew = '#'
      for (let i = 1; i < 4; i += 1) {
        sColorNew += sHex.slice(i, i + 1).concat(sHex.slice(i, i + 1))
      }
      sHex = sColorNew
    }
    const sColorChange: number[] = []
    for (let i = 1; i < 7; i += 2) {
      sColorChange.push(parseInt('0x' + sHex.slice(i, i + 2)))
    }
    return opacity
      ? 'RGBA(' + sColorChange.join(',') + ',' + opacity + ')'
      : 'RGB(' + sColorChange.join(',') + ')'
  }
  return sHex
}

/**
 * colorIsDark — 判断颜色是否为深色
 *
 * @param color 十六进制颜色字符串
 * @returns true=深色, false=浅色, 非合法HEX返回 undefined
 *
 * 亮度公式 (W3C 推荐的相对亮度计算):
 *   L = 0.299 × R + 0.578 × G + 0.114 × B
 *   这是人眼对不同颜色敏感度的加权和: 绿色最亮, 蓝色最暗
 *
 * 阈值 192: 实验确定的界限值, 在此之上为浅色背景, 之下为深色背景
 *
 * 例: colorIsDark('#000000') → true   (纯黑)
 * 例: colorIsDark('#ffffff') → false  (纯白)
 *
 * 用途: 动态选择文字颜色
 *   深色背景用白色字, 浅色背景用黑色字 → calculateBestTextColor 使用此逻辑
 */
export const colorIsDark = (color: string) => {
  if (!isHexColor(color)) return
  const [r, g, b] = hexToRGB(color)
    .replace(/(?:\(|\)|rgb|RGB)*/g, '')
    .split(',')
    .map((item) => Number(item))
  return r * 0.299 + g * 0.578 + b * 0.114 < 192
}

/**
 * darken — 加深颜色 (按百分比减少亮度)
 *
 * @param color  十六进制颜色
 * @param amount 百分比 (0-100), 数值越大颜色越深
 * @returns 加深后的十六进制颜色
 *
 * 实现原理:
 *   1. 去掉 # 前缀, 拆分 RR/GG/BB
 *   2. amount = Math.trunc((255 * amount) / 100): 将百分比转换为具体的减少值
 *      例: amount=20 → 255*20/100 = 51, 即每个分量减少 51
 *   3. subtractLight(color, amount): 将每个色值分量减去 amount, 最少到 0
 *   4. 拼接为 #RRGGBB
 *
 * 例: darken('#ff8800', 20) → '#cc6600'
 *     0xff - 51 = 0xcc, 0x88 - 51 = 0x66, 0x00 - 0 = 0x00
 */
export const darken = (color: string, amount: number) => {
  color = color.indexOf('#') >= 0 ? color.substring(1, color.length) : color
  amount = Math.trunc((255 * amount) / 100)
  return `#${subtractLight(color.substring(0, 2), amount)}${subtractLight(
    color.substring(2, 4),
    amount
  )}${subtractLight(color.substring(4, 6), amount)}`
}

/**
 * lighten — 减淡颜色 (按百分比增加亮度)
 *
 * @param color  十六进制颜色
 * @param amount 百分比 (0-100), 数值越大颜色越亮
 * @returns 减淡后的十六进制颜色
 *
 * 与 darken 对称, 调用 addLight 增加每个分量的值, 最多到 255
 *
 * 例: lighten('#000000', 10) → '#1a1a1a'
 *     0x00 + 25 = 0x19 → '#191919' (Math.trunc 取整)
 */
export const lighten = (color: string, amount: number) => {
  color = color.indexOf('#') >= 0 ? color.substring(1, color.length) : color
  amount = Math.trunc((255 * amount) / 100)
  return `#${addLight(color.substring(0, 2), amount)}${addLight(
    color.substring(2, 4),
    amount
  )}${addLight(color.substring(4, 6), amount)}`
}

// --- 以下为内部辅助函数 (不导出, 仅本文件使用) ---

/**
 * addLight — 对单个色值分量增加亮度
 *
 * @param color 两位十六进制字符串, 如 'ff'
 * @param amount 增加量 (0-255)
 * @returns 两位十六进制字符串, 超出 255 则截断为 255
 *
 * 流程:
 *   1. parseInt(color, 16): 十六进制转十进制
 *   2. + amount: 增加亮度
 *   3. cc > 255 ? 255 : cc: 截断, 颜色值不能超过 255
 *   4. .toString(16): 转回十六进制
 *   5. length > 1 ? ... : '0' + ...: 确保至少两位, 如 'f' → '0f'
 */
const addLight = (color: string, amount: number) => {
  const cc = parseInt(color, 16) + amount
  const c = cc > 255 ? 255 : cc
  return c.toString(16).length > 1 ? c.toString(16) : `0${c.toString(16)}`
}

/**
 * luminanace — 计算 RGB 颜色的相对亮度
 *
 * 依据 W3C 规范 WCAG 2.0 的相对亮度公式:
 *   sRGB 颜色先进行非线性解码 (gamma 校正):
 *     v / 255 → 归一化到 [0, 1]
 *     v <= 0.03928 → v / 12.92 (线性映射)
 *     v > 0.03928 → ((v + 0.055) / 1.055) ^ 2.4 (gamma 展开)
 *   然后加权求和: 0.2126R + 0.7152G + 0.0722B
 *
 * 相对于 colorIsDark 的简单公式, 这是更精确的亮度计算, 用于 WCAG 无障碍标准
 * 用途: calculateBestTextColor 中计算对比度
 *
 * @param r 红色 (0-255)
 * @param g 绿色 (0-255)
 * @param b 蓝色 (0-255)
 * @returns 相对亮度值 (0-1)
 */
const luminanace = (r: number, g: number, b: number) => {
  const a = [r, g, b].map((v) => {
    v /= 255
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  })
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722
}

/**
 * contrast — 计算两个 RGB 颜色的对比度
 *
 * WCAG 2.0 对比度公式:
 *   (L1 + 0.05) / (L2 + 0.05)
 *   其中 L1 为较亮颜色的亮度, L2 为较暗颜色的亮度
 *   结果范围 1:1 (无对比度) 到 21:1 (最高对比度, 黑 vs 白)
 *
 * @param rgb1 较亮颜色的 RGB 值数组 (字符串数组)
 * @param rgb2 较暗颜色的 RGB 值数组 (数字数组)
 * @returns 对比度比值
 */
const contrast = (rgb1: string[], rgb2: number[]) => {
  return (
    (luminanace(~~rgb1[0], ~~rgb1[1], ~~rgb1[2]) + 0.05) /
    (luminanace(rgb2[0], rgb2[1], rgb2[2]) + 0.05)
  )
}

/**
 * calculateBestTextColor — 给定背景色, 自动选择最适合的文字颜色 (黑或白)
 *
 * @param hexColor 背景色的 HEX 值 (不含 #)
 * @returns '#000000' 或 '#FFFFFF'
 *
 * 逻辑:
 *   1. hexToRGB(color) 将背景色转为 RGB
 *   2. contrast(rgb, [0,0,0]) 计算该背景色与黑色的对比度
 *   3. 对比度 >= 12 → 使用黑色文字, 否则使用白色文字
 *
 * 阈值 12 的含义:
 *   WCAG AA 标准要求正常文字对比度 >= 4.5:1, 大文字 >= 3:1
 *   这里使用更严格的 12:1 保证极端清晰, 尤其适合管理后台的标题/标签场景
 */
export const calculateBestTextColor = (hexColor: string) => {
  const rgbColor = hexToRGB(hexColor.substring(1))
  const contrastWithBlack = contrast(rgbColor.split(','), [0, 0, 0])

  return contrastWithBlack >= 12 ? '#000000' : '#FFFFFF'
}

/**
 * subtractLight — 对单个色值分量减少亮度
 *
 * @param color 两位十六进制字符串, 如 'ff'
 * @param amount 减少量
 * @returns 两位十六进制字符串, 少于 0 则截断为 0
 *
 * 与 addLight 对称, 用于 darken 函数
 */
const subtractLight = (color: string, amount: number) => {
  const cc = parseInt(color, 16) - amount
  const c = cc < 0 ? 0 : cc
  return c.toString(16).length > 1 ? c.toString(16) : `0${c.toString(16)}`
}

/**
 * mix — 混合两种颜色
 *
 * @param color1 第一种颜色, 以 # 开头的 6 位十六进制
 * @param color2 第二种颜色
 * @param weight color1 的权重, 0-1 之间; 0.5 表示各占一半
 * @returns 混合后的 6 位十六进制颜色
 *
 * 实现原理:
 *   对 R/G/B 每个分量按权重线性插值:
 *     c = Math.round(c1 * weight + c2 * (1 - weight))
 *   当 weight=1 时完全为 color1, weight=0 时完全为 color2
 *
 * 用途:
 *   生成渐变色中间值、主题色衍生色
 *   例: mix('#ff0000', '#0000ff', 0.5) → '#7f007f' (红蓝各半, 混合为紫)
 *
 * 语法要点:
 *   color.substring(1 + i * 2, 3 + i * 2):
 *     i=0 → substring(1, 3) → RR
 *     i=1 → substring(3, 5) → GG
 *     i=2 → substring(5, 7) → BB
 *   .padStart(2, '0'): ES2017 方法, 确保字符串长度至少为 2, 不足时前面补 '0'
 */
export const mix = (color1: string, color2: string, weight: number = 0.5): string => {
  let color = '#'
  for (let i = 0; i <= 2; i++) {
    const c1 = parseInt(color1.substring(1 + i * 2, 3 + i * 2), 16)
    const c2 = parseInt(color2.substring(1 + i * 2, 3 + i * 2), 16)
    const c = Math.round(c1 * weight + c2 * (1 - weight))
    color += c.toString(16).padStart(2, '0')
  }
  return color
}
