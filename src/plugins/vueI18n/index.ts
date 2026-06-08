// plugins/vueI18n/index.ts — 国际化 (i18n) 插件配置
//
// vue-i18n: Vue 3 的国际化方案, 支持多语言切换
// 类比后端的: Spring 的 MessageSource + LocaleResolver
// 核心概念:
//   - locale: 当前语言 (如 zh-CN, en-US)
//   - messages: 翻译字典 { key: 翻译文本 }
//   - t(): 翻译函数, t('common.save') → "保存"
//
// 工作流程:
//   1. 从 Pinia locale store 读取当前语言配置
//   2. 动态导入对应语言的翻译文件 (.ts)
//   3. 创建 vue-i18n 实例
//   4. 注册到 Vue 应用

import type { App } from 'vue'
// createI18n: vue-i18n 的工厂函数, 创建 I18n 实例
// createI18n(options) → I18n 实例
// options 配置 locale(当前语言), fallbackLocale(降级语言), messages(翻译数据)
import { createI18n } from 'vue-i18n'
// useLocaleStoreWithOut: 在组件外部访问 locale store
// 注意: 此文件在 Vite 构建时就会执行, 不能在 <script setup> 中
// "WithOut" 后缀表示: 无需 setup 上下文即可使用
import { useLocaleStoreWithOut } from '@/store/modules/locale'
// I18n: vue-i18n 实例的类型
// I18nOptions: createI18n 的配置选项类型
import type { I18n, I18nOptions } from 'vue-i18n'
// setHtmlPageLang: 设置 <html> 标签的 lang 属性
// 辅助函数, 在 helper.ts 中定义
// 作用: <html lang="zh-CN"> — 影响浏览器默认行为和 SEO
import { setHtmlPageLang } from './helper'

// 导出 i18n 实例变量 (模块级, 全局单例)
// let: 可重新赋值的变量 (后续 setupI18n 中赋值)
// ReturnType<typeof createI18n>: TypeScript 工具类型
//   自动推导 createI18n 的返回值类型
//   好处: 保持类型一致性, createI18n 改了类型这里自动更新
// 类比后端: public static MessageSource messageSource;
export let i18n: ReturnType<typeof createI18n>

// createI18nOptions: 异步构建 I18n 配置
// async 函数: 返回 Promise, 因为需要动态导入翻译文件
// Promise<I18nOptions>: 返回类型是 Promise 包装的 I18nOptions
// 类比后端的: @Bean public MessageSource messageSource() { ... }
const createI18nOptions = async (): Promise<I18nOptions> => {
  // 从 Pinia store 获取当前语言配置
  // useLocaleStoreWithOut(): 非组件环境下的 store 访问
  const localeStore = useLocaleStoreWithOut()

  // getCurrentLocale: getter, 返回当前语言对象 { lang: 'zh-CN', elLocale: ... }
  // 类似后端的: LocaleContextHolder.getLocale()
  const locale = localeStore.getCurrentLocale

  // getLocaleMap: getter, 返回所有可用语言列表
  // [{ lang: 'zh-CN', elLocale: zhCn }, { lang: 'en', elLocale: en }]
  // 用于生成可用语言选项和动态导入路径
  const localeMap = localeStore.getLocaleMap

  // 动态导入翻译文件
  // import(`../../locales/${locale.lang}.ts`): Vite 的动态导入语法
  // 模板字符串: `../../locales/${locale.lang}.ts`
  //   locale.lang = 'zh-CN' → '../../locales/zh-CN.ts'
  // 动态导入返回 Promise<Module>, 需要 await
  // 类比后端: ResourceBundle.getBundle("messages", locale)
  const defaultLocal = await import(`../../locales/${locale.lang}.ts`)

  // defaultLocal.default: ES modules 的默认导出
  // ?? {}: 空值合并运算符, 如果 default 是 null/undefined, 用空对象兜底
  //   与 || 的区别: ?? 只处理 null/undefined, || 还处理 ''/0/false
  const message = defaultLocal.default ?? {}

  // 设置 <html lang="zh-CN">
  // SEO 优化: 让搜索引擎知道页面语言
  // 浏览器行为: 影响拼写检查、翻译建议等
  setHtmlPageLang(locale.lang)

  // 更新 store 中的当前语言 (确保同步)
  // 只传入 lang, 不传入 elLocale (Element Plus 的语言包)
  // 注释中的 elLocale 表示之前可能传入过, 当前版本不需要
  localeStore.setCurrentLocale({
    lang: locale.lang
    // elLocale: elLocal
  })

  // 返回 I18n 配置对象
  return {
    // legacy: false — 使用 Vue 3 的 Composition API 模式
    // true = Vue 2 的 Options API 模式 (已被弃用)
    // false 时, 在 setup() 中使用 useI18n() 获取 t()
    legacy: false,

    // locale: 当前活动语言
    locale: locale.lang,

    // fallbackLocale: 降级语言
    // 当当前语言的某个 key 不存在时, 回退到此语言查找
    // 这里设置为当前语言本身 (不降级), 缺少翻译时显示 key
    fallbackLocale: locale.lang,

    // messages: 翻译字典数据
    // { [locale.lang]: message } — 计算属性键名语法
    // 等价于: { 'zh-CN': { common: { save: '保存' } } }
    messages: {
      [locale.lang]: message
    },

    // availableLocales: 声明可用的语言列表
    // localeMap.map((v) => v.lang): 从 localeMap 提取所有 lang 值
    // ['zh-CN', 'en', 'ja'] 等
    availableLocales: localeMap.map((v) => v.lang),

    // sync: true — 同步模式
    // true: locale 变化时立即更新视图
    // false: 需要手动触发更新 (性能优化场景)
    sync: true,

    // silentTranslationWarn: true — 静默翻译警告
    // true: 翻译 key 不存在时不打印警告
    // 避免开发时大量 "not translated" 警告干扰
    silentTranslationWarn: true,

    // missingWarn: false — 关闭缺失翻译警告
    // 与上面类似, 但具体控制 missing handler 的警告
    missingWarn: false,

    // silentFallbackWarn: true — 静默降级警告
    // true: 当使用 fallbackLocale 时不打印警告
    // 正常行为, 无需警告
    silentFallbackWarn: true
  }
}

// setupI18n: 初始化国际化插件 (在 main.ts 中被调用)
// async: 需要等待翻译文件加载完成
// @param app: Vue 应用实例
// 作为插件使用: app.use(i18n) 后, 全局可用 $t() 和 useI18n()
export const setupI18n = async (app: App<Element>) => {
  // await: 等待异步配置创建完成
  // 这里加载翻译文件可能需要时间 (动态 import)
  // 类比后端的: 启动时加载 MessageSource 的 properties 文件
  const options = await createI18nOptions()

  // createI18n(options): 创建 vue-i18n 实例
  // as I18n: 类型断言 (createI18n 返回类型复杂, 明确为 I18n)
  // 赋值给模块级变量 i18n: 供其他模块引用 (如 router 中的翻译)
  i18n = createI18n(options) as I18n

  // app.use(i18n): 注册 i18n 插件到 Vue 应用
  // 注册后:
  //   1. 所有组件可通过 useI18n() 获取 t() / locale 等
  //   2. 模板中可使用 $t('key') 直接翻译
  //   3. locale 变化时自动重新渲染
  app.use(i18n)
}
