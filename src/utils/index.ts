//
// 通用工具函数集合
// 本文件导出纯函数, 不依赖 Vue 运行时, 可以在任意模块中使用
// 类比后端: commons-lang / StringUtils / DateUtils 等静态工具类
//
// 语法速览:
//   export const X = <T>(...): T  泛型箭头函数
//   export function X(...)         具名函数
//   T & Plugin                     交叉类型: 返回值同时满足 T 和 Plugin 类型

/**
 * withInstall — 为组件添加 install 方法, 使其可以通过 app.use() 全局注册
 *
 * @param component 需要注册的组件
 * @param alias 组件别名, 可选; 提供后会挂载到 app.config.globalProperties 上
 * @returns T & Plugin — 交叉类型, 返回值同时保留原组件类型和 Plugin 类型
 *
 * 设计意图:
 *   Vue 组件库中, 组件可以按需导入 (import { X } from ...) 或全局注册 (app.use(X))
 *   withInstall 让组件兼具这两种用法
 *
 * 语法要点:
 *   - <T> 泛型: 不限制传入类型, 保留原始 TS 类型推断
 *   - (component as any): 类型断言, 因为 component 上原本没有 install 属性
 *   - app.component(comp.name || comp.displayName, component): 调用 Vue 的全局注册 API
 *   - app.config.globalProperties[alias] = component: 挂载到全局属性, 模板中可通过 $alias 访问
 */
export const withInstall = <T>(component: T, alias?: string) => {
  const comp = component as any
  comp.install = (app: any) => {
    app.component(comp.name || comp.displayName, component)
    if (alias) {
      app.config.globalProperties[alias] = component
    }
  }
  return component as T & Plugin
}

/**
 * humpToUnderline — 驼峰命名转横杠命名 (kebab-case)
 *
 * @param str 需要转横杠的驼峰字符串
 * @returns 横杠形式的字符串
 *
 * 实现原理: /([A-Z])/g 正则匹配所有大写字母, 替换为 '-' + 该字母, 再整体小写
 * 例: "userName"  →  "user-name"
 * 例: "UserInfo"  →  "user-info"
 *
 * 用途: 在 CSS 变量名、DOM 属性 (data-xxx) 等命名场景常用
 */
export const humpToUnderline = (str: string): string => {
  return str.replace(/([A-Z])/g, '-$1').toLowerCase()
}

/**
 * underlineToHump — 横杠命名转驼峰命名 (camelCase)
 *
 * @param str 需要转驼峰的横杠字符串
 * @returns 驼峰形式的字符串, 传入空字符串时返回空
 *
 * 实现原理:
 *   /\-(\w)/g 匹配 '-' + 字母
 *   回调函数的 _ 代表整个匹配 (如 '-n'), letter 是捕获组 (\w) 即 'n'
 *   将 letter 转为大写
 *
 * 例: "user-name" → "userName"
 * 例: "-webkit-color" → "webkitColor" (首字符大写需要注意, 本函数不会处理首字符)
 */
export const underlineToHump = (str: string): string => {
  if (!str) return ''
  return str.replace(/\-(\w)/g, (_, letter: string) => {
    return letter.toUpperCase()
  })
}

/**
 * humpToDash — 驼峰转横杠 (与 humpToUnderline 完全一致, 命名不同)
 * 项目中提供了两个同名函数, 实际执行相同逻辑, 保持命名风格兼容
 */
export const humpToDash = (str: string): string => {
  return str.replace(/([A-Z])/g, '-$1').toLowerCase()
}

/**
 * setCssVar — 设置 CSS 自定义属性 (CSS Variable)
 *
 * @param prop  属性名, 如 '--primary-color'
 * @param val   属性值, 如 '#409eff'
 * @param dom   目标 DOM 元素, 默认为 document.documentElement (<html>)
 *
 * 底层原理: dom.style.setProperty(prop, val) 等价于在元素上写 style="--primary-color: #409eff"
 * CSS 变量通过 var(--primary-color) 在样式表中引用, 实现运行时主题切换
 *
 * 典型应用: 主题色切换 — 将新颜色写入 --el-color-primary 等 CSS 变量, 所有使用该变量的样式即时更新
 */
export const setCssVar = (prop: string, val: any, dom = document.documentElement) => {
  dom.style.setProperty(prop, val)
}

/**
 * getCssVar — 获取 CSS 自定义属性的计算值
 *
 * @param prop 属性名, 如 '--primary-color'
 * @param dom  目标元素, 默认为 document.documentElement
 * @returns 该 CSS 变量的实际值 (字符串), 如果未设置则返回空字符串
 *
 * 底层原理: getComputedStyle(dom).getPropertyValue(prop)
 *   getComputedStyle 返回元素上所有最终生效的 CSS 属性值 (包含继承和默认值)
 *   getPropertyValue 获取某个 CSS 自定义属性的值
 */
export const getCssVar = (prop: string, dom = document.documentElement) => {
  return getComputedStyle(dom).getPropertyValue(prop)
}

/**
 * findIndex — 查找数组中第一个满足条件的元素下标
 *
 * @param ary 待查找的数组
 * @param fn  判断函数 (与 Array.prototype.findIndex 同签名)
 * @returns 满足条件的元素下标, 未找到返回 -1
 *
 * <T = Recordable>: 泛型默认类型为 Recordable (键值对对象)
 * ary: Array<T> = 元素类型为 T 的数组
 * fn: Fn = 函数类型, Fn 定义在 global.d.ts: (...arg: T[]) => T
 *
 * 兼容处理:
 *   ary.findIndex ? 判断浏览器是否支持 Array.prototype.findIndex
 *   不支持时退化为 ary.some 循环模拟
 *
 * 例: findIndex([{id:1},{id:2}], item => item.id === 2) → 返回 1
 */
export const findIndex = <T = Recordable>(ary: Array<T>, fn: Fn): number => {
  if (ary.findIndex) {
    return ary.findIndex(fn)
  }
  let index = -1
  ary.some((item: T, i: number, ary: Array<T>) => {
    const ret: T = fn(item, i, ary)
    if (ret) {
      index = i
      return ret
    }
  })
  return index
}

/**
 * trim — 去除字符串首尾空格
 *
 * 原理: (^\s*) 匹配开头的空格, (\s*$) 匹配结尾的空格, | 表示"或", 全部替换为 ''
 * 这是 JS 原生 String.prototype.trim 的 polyfill 实现
 *
 * 注意: 在 ES2019+ 环境中可直接用 str.trim()
 */
export const trim = (str: string) => {
  return str.replace(/(^\s*)|(\s*$)/g, '')
}

/**
 * formatTime — 时间格式化
 *
 * @param time 待格式化的时间: Date 对象 | 时间戳 (number) | 时间字符串 (string)
 * @param fmt  格式模板: 'yyyy-MM-dd HH:mm:ss' 等
 * @returns 格式化后的时间字符串, 传入空值时返回空字符串
 *
 * 实现模式: 经典的"替换占位符"模式
 *   1. /(y+)/.test(fmt) — 匹配 yyyy 占位符, 替换为实际年份
 *   2. for...in 遍历 o 对象, 将 M+, d+ 等占位符替换为对应的月/日/时/分/秒
 *   3. 补零逻辑: ('00' + o[k]).substr(('' + o[k]).length)
 *      如 o[k]=5, 则 ('00'+5)='005', .substr(1)='05'
 *
 * 例: formatTime(new Date(), 'yyyy-MM-dd') → '2026-06-07'
 * 例: formatTime(1717728000000, 'yyyy/MM/dd') → '2024/06/07'
 */
export function formatTime(time: Date | number | string, fmt: string) {
  if (!time) return ''
  else {
    const date = new Date(time)
    const o = {
      'M+': date.getMonth() + 1,
      'd+': date.getDate(),
      'H+': date.getHours(),
      'm+': date.getMinutes(),
      's+': date.getSeconds(),
      'q+': Math.floor((date.getMonth() + 3) / 3),
      S: date.getMilliseconds()
    }
    if (/(y+)/.test(fmt)) {
      fmt = fmt.replace(RegExp.$1, (date.getFullYear() + '').substr(4 - RegExp.$1.length))
    }
    for (const k in o) {
      if (new RegExp('(' + k + ')').test(fmt)) {
        fmt = fmt.replace(
          RegExp.$1,
          RegExp.$1.length === 1 ? o[k] : ('00' + o[k]).substr(('' + o[k]).length)
        )
      }
    }
    return fmt
  }
}

/**
 * toAnyString — 生成随机 UUID 风格的字符串
 *
 * 原理: 使用 "xxxxx-xxxxx-4xxxx-yxxxx-xxxxx" 作为模板
 *   [xy] 占位符被替换为随机十六进制字符
 *   '4' 是 UUID v4 的固定标识位 (版本号)
 *   (r & 0x3) | 0x8: 将随机数的高 2 位固定为 '10', 生成 UUID 变体标识
 *
 * 实际上这不是一个严格符合 RFC 4122 的 UUID, 但足够作为唯一标识使用
 * 类似后端: UUID.randomUUID().toString()
 *
 *   let v: number = c === 'x' ? r : (r & 0x3) | 0x8
 *   - c === 'x' → 直接用随机数 (0-15)
 *   - c === 'y' → (r & 0x3) | 0x8, 结果为 8-11, 符合 UUID 标准
 */
export function toAnyString() {
  const str: string = 'xxxxx-xxxxx-4xxxx-yxxxx-xxxxx'.replace(/[xy]/g, (c: string) => {
    const r: number = (Math.random() * 16) | 0
    const v: number = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString()
  })
  return str
}

/**
 * firstUpperCase — 字符串首字母大写 (其余字母小写)
 *
 * @param str 输入字符串
 * @returns 首字母大写, 其余小写
 *
 * 实现步骤:
 *   1. str.toLowerCase() 先将整个字符串转为小写
 *   2. .replace(/( |^)[a-z]/g, ...) 匹配开头或空格后的首字母
 *   3. 回调函数将匹配到的字母转为大写
 *
 * 例: firstUpperCase('hello world') → 'Hello World'
 * 例: firstUpperCase('HELLO') → 'Hello'
 */
export function firstUpperCase(str: string) {
  return str.toLowerCase().replace(/( |^)[a-z]/g, (L) => L.toUpperCase())
}

/**
 * objToFormData — 将普通对象转换为 FormData 格式
 *
 * @param obj 键值对对象, 如 { name: 'John', age: 18 }
 * @returns FormData 对象
 *
 * 用途: 文件上传或 multipart/form-data 请求时需要
 *   浏览器中, FormData 是发送 multipart 数据的标准 API
 *   axios 发送 FormData 对象时自动设置 Content-Type: multipart/form-data
 *
 * 语法要点:
 *   Object.keys(obj): 获取对象自身可枚举属性名的数组
 *   forEach: 遍历属性名, 逐个调用 formData.append(key, value)
 *
 * 局限性: 不支持嵌套对象, 多层结构时会丢失层级信息
 * 扩展方案: 递归遍历 + 用点号拼接 key (如 'user.address.city')
 */
export function objToFormData(obj: Recordable) {
  const formData = new FormData()
  Object.keys(obj).forEach((key) => {
    formData.append(key, obj[key])
  })
  return formData
}
