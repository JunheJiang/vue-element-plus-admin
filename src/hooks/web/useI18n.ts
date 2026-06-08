//
// useI18n — 带命名空间的国际化 (i18n) 封装 Hook
//
// 设计动机:
//   国际化 key 通常按模块/页面组织, 如:
//     common.required, login.username, system.user.name
//   如果每个组件都要写完整路径, 重复且易错
//
//   本 Hook 允许传入 namespace (模块命名空间),
//   之后通过 t('name') 就能自动拼接为 namespace.name
//   例: useI18n('login') → t('username') 自动变为 'login.username'
//
// 类比后端:
//   类似于 MessageSource 的带前缀代码:
//   messageSource.getMessage("login.username") vs getMessage("login", "username")
//   本质是一个"key 前缀注入"模式
//
// 导入说明:
//   import { i18n } from '@/plugins/vueI18n' — 导入的是 Vue I18n 实例
//   i18n 是 createI18n({ ... }) 的返回值
//   如果 i18n 未创建/未导入, 本 Hook 提供降级方案

import { i18n } from '@/plugins/vueI18n'

/**
 * I18nGlobalTranslation — 国际化翻译函数的多种重载签名
 *
 * 函数重载 (Function Overloads):
 *   同一个函数名可以有多个类型签名, 根据参数数量和类型选择使用哪个签名
 *   TS 编译时根据调用时的参数推断出正确的类型
 *
 * 这里的 6 个重载覆盖了 vue-i18n 的 t() 函数的所有参数形式:
 *   t(key)                      — 仅 key
 *   t(key, locale)              — 指定语言
 *   t(key, locale, list)        — 指定语言 + 数组参数
 *   t(key, locale, named)       — 指定语言 + 具名参数
 *   t(key, list)                — 数组参数
 *   t(key, named)               — 具名参数
 *
 * 具名参数示例: t('hello', { name: 'John' }) → 'Hello, John'
 * 数组参数示例: t('hello', ['John']) → 'Hello, John'
 */
type I18nGlobalTranslation = {
  (key: string): string
  (key: string, locale: string): string
  (key: string, locale: string, list: unknown[]): string
  (key: string, locale: string, named: Record<string, unknown>): string
  (key: string, list: unknown[]): string
  (key: string, named: Record<string, unknown>): string
}

/**
 * I18nTranslationRestParameters — 剩余参数的类型别名
 * [string, any] 表示剩余参数接收两个值: 第一个是 string, 第二个是任意类型
 * 用于 ...arg 的 rest 参数类型标注
 */
type I18nTranslationRestParameters = [string, any]

/**
 * getKey — 根据命名空间拼接完整 key
 *
 * @param namespace 命名空间 (如 'login')
 * @param key       key (如 'username')
 * @returns 完整 key (如 'login.username')
 *
 * 逻辑:
 *   无 namespace → 直接返回 key
 *   key 已以 namespace 开头 → 不再拼接 (防止重复拼接)
 *   其他 → 拼接 namespace + '.' + key
 *
 * 例: getKey('login', 'username')       → 'login.username'
 * 例: getKey('login', 'login.username') → 'login.username' (已包含前缀, 不再拼接)
 * 例: getKey(undefined, 'username')     → 'username' (无 namespace)
 */
const getKey = (namespace: string | undefined, key: string) => {
  if (!namespace) {
    return key
  }
  if (key.startsWith(namespace)) {
    return key
  }
  return `${namespace}.${key}`
}

/**
 * useI18n — 导出的主 Hook
 *
 * @param namespace 可选, 模块的国际化命名空间
 * @returns { t: I18nGlobalTranslation } — 翻译函数
 *
 * 降级处理:
 *   if (!i18n) → 返回 normalFn
 *   当 i18n 插件未安装 (如 mock 测试环境、initial 阶段) 时,
 *   直接返回 key 本身, 避免报错
 *   这是"防御性编程"的常见模式
 *
 * 解构与展开:
 *   const { t, ...methods } = i18n.global
 *   从 i18n.global (VueI18n 实例) 中分离出 t 函数
 *   methods 包含 locale / setLocaleMessage 等其他方法 (本 Hook 返回时一并转发)
 *   ...methods 在 return 时展开, 调用方可以通过 useI18n().locale 访问
 */
export const useI18n = (
  namespace?: string
): {
  t: I18nGlobalTranslation
} => {
  /**
   * normalFn — 降级兜底函数
   * 当 i18n 实例不存在时使用, 直接返回 key 本身
   * 这样即使国际化未配置, 页面也能显示 key 而非空白
   */
  const normalFn = {
    t: (key: string) => {
      return getKey(namespace, key)
    }
  }

  if (!i18n) {
    return normalFn
  }

  const { t, ...methods } = i18n.global

  /**
   * tFn — 替换后的翻译函数
   *
   * @param key 国际化 key
   * @param arg 剩余参数, 透传给 vue-i18n 的 t 函数
   * @returns 翻译后的文本
   *
   * 关键逻辑:
   *   1. !key → 返回 '' (空 key 返回空字符串)
   *   2. !key.includes('.') && !namespace → 无命名空间且 key 本身没有点号, 直接返回 key
   *      这表示无法确定如何翻译, 保留原始 key
   *   3. 其他 → 拼接 namespace + key, 调用 vue-i18n 的 t 函数
   *
   * (t as any): 类型断言, 因为 vue-i18n 的 t 函数重载复杂,
   * 这里用 any 跳过类型检查, 直接透传参数
   */
  const tFn: I18nGlobalTranslation = (key: string, ...arg: any[]) => {
    if (!key) return ''
    if (!key.includes('.') && !namespace) return key
    return (t as any)(getKey(namespace, key), ...(arg as I18nTranslationRestParameters))
  }

  return {
    ...methods,
    t: tFn
  }
}

/**
 * 纯 key 导出 — 用于不需要翻译的场景
 *
 * 有些场景只需要 key 本身作为标识 (如菜单名称中 key 和翻译值相同)
 * 或者用于在 setup 外无法调用 i18n 的地方
 *
 * 例: import { t } from '@/hooks/web/useI18n'
 *     t('common.required') → 直接返回 'common.required' 字符串
 */
export const t = (key: string) => key
