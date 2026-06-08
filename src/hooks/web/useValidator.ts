//
// useValidator — 表单验证规则工厂 Hook
//
// 设计模式: "工厂函数"模式
//   useValidator() 调用时返回一组生成验证规则的方法
//   每个方法返回 FormItemRule (Element Plus 的表单项验证规则)
//
// 类比后端:
//   类似 Spring Validation 的注解系统:
//     @NotNull(message = "必填")  → required()
//     @Size(min = 3, max = 10)   → lengthRange({ min: 3, max: 10 })
//     @Pattern(regexp = "...")    → notSpecialCharacters()
//   区别: 前端规则是 JS 对象, 返回给 Element Plus 的表单组件执行
//
// Hook 模式说明:
//   useValidator 是"纯函数 Hook" — 无内部状态, 每次调用都返回一组新方法
//   与其说它是个 Hook, 不如说它是一个"工具函数集合"
//   命名上遵循 useXxx 约定便于在组合式 API 中统一使用
//
// 导入:
//   useI18n — 嵌套调用另一个 Hook, 用于获取国际化翻译函数 t
//     Hook 可以相互调用, 这是组合式 API 的核心优势
//   FormItemRule — Element Plus 的表单项验证规则类型
//     interface FormItemRule {
//       required?: boolean
//       min?: number
//       max?: number
//       message?: string
//       validator?: (rule, value, callback) => void
//     }

import { useI18n } from '@/hooks/web/useI18n'
import { FormItemRule } from 'element-plus'

const { t } = useI18n()

/**
 * LengthRange — 长度范围验证的配置接口
 *
 * interface 定义对象的结构, 是 TS 的"契约"
 * 类比后端: 一个 POJO 类, 只有字段没有方法
 *
 *   min: number     — 最小长度 (必需)
 *   max: number     — 最大长度 (必需)
 *   message?: string — 自定义错误消息 (可选)
 *
 * ? 表示可选属性, 与 Required<LengthRange> 相对
 */
interface LengthRange {
  min: number
  max: number
  message?: string
}

export const useValidator = () => {
  /**
   * required — 必填验证
   *
   * @param message 可选参数, 自定义错误提示
   * @returns FormItemRule — { required: true, message: '...' }
   *
   * Element Plus 中 required: true 表示该字段必须有值
   * 如果不传自定义 message, 使用国际化 key 'common.required'
   * t('common.required') 会在 i18n 配置中查找对应的中文/英文提示
   *
   * 语法: message?: string — 可选参数, 不传时值为 undefined
   *   message || t('common.required') — 短路运算, 没有自定义消息则取默认值
   */
  const required = (message?: string): FormItemRule => {
    return {
      required: true,
      message: message || t('common.required')
    }
  }

  /**
   * lengthRange — 长度范围验证
   *
   * @param options LengthRange 对象, 包含 min, max, 可选 message
   * @returns FormItemRule — { min, max, message }
   *
   * Element Plus 内置支持 min/max 字段长度验证:
   *   min 和 max 同时设置时, 要求长度在 [min, max] 之间
   *   适用于 Input 组件的字符长度验证
   *
   * 解构赋值: const { min, max, message } = options
   *   从参数对象中提取属性, 避免 options.min / options.max 重复书写
   *
   * 国际化参数: t('common.lengthRange', { min, max })
   *   向 i18n 传递参数对象, 模板中可通过 {min} / {max} 引用
   *   i18n 配置: "长度在 {min} 到 {max} 个字符"
   */
  const lengthRange = (options: LengthRange): FormItemRule => {
    const { min, max, message } = options

    return {
      min,
      max,
      message: message || t('common.lengthRange', { min, max })
    }
  }

  /**
   * notSpace — 禁止包含空格验证
   *
   * 使用自定义验证器 (validator):
   *   validator: (rule, value, callback) => void
   *   rule — 当前验证规则对象
   *   value — 用户输入的值
   *   callback — 回调函数:
   *     callback() — 验证通过
   *     callback(new Error('...')) — 验证失败, 传入错误信息
   *
   * val?.indexOf(' ') !== -1:
   *   ?. 是可选链操作符 (Optional Chaining)
   *   如果 val 为 null 或 undefined, 表达式返回 undefined 而不是抛错
   *   indexOf(' ') !== -1 表示包含空格
   *
   * 例: notSpace('用户名不能包含空格')
   *     输入 'abc def' → 验证失败, 提示 '用户名不能包含空格'
   *     输入 'abcdef'  → 验证通过
   */
  const notSpace = (message?: string): FormItemRule => {
    return {
      validator: (_, val, callback) => {
        if (val?.indexOf(' ') !== -1) {
          callback(new Error(message || t('common.notSpace')))
        } else {
          callback()
        }
      }
    }
  }

  /**
   * notSpecialCharacters — 禁止特殊字符验证
   *
   * 正则表达式解析:
   *   /[`~!@#$%^&*()_+<>?:"{},.\/;'[\]]/gi
   *   [...] — 字符集, 匹配其中任意一个字符
   *   g — 全局匹配 (global)
   *   i — 忽略大小写 (ignore case)
   *   \/ — 转义斜杠
   *   [\]] — 转义右方括号
   *
   * .test(val) — 正则测试方法, val 匹配则返回 true
   *
   * 用途: 用户名、密码等输入, 防止 XSS 或特殊格式错误
   */
  const notSpecialCharacters = (message?: string): FormItemRule => {
    return {
      validator: (_, val, callback) => {
        if (/[`~!@#$%^&*()_+<>?:"{},.\/;'[\]]/gi.test(val)) {
          callback(new Error(message || t('common.notSpecialCharacters')))
        } else {
          callback()
        }
      }
    }
  }

  /**
   * phone — 手机号码验证 (中国大陆)
   *
   * 正则: /^1[3456789]\d{9}$/
   *   ^1     — 以 1 开头
   *   [3456789] — 第二位是 3-9 中的数字 (涵盖所有运营商号段)
   *   \d{9}  — 后面 9 位数字
   *   $      — 结束 (共 11 位)
   *
   * !val 时的 return callback():
   *   如果值为空, 直接 callback() 通过验证
   *   这是"可选验证"模式 —— 手机号不是必填项, 填了才验证格式
   *   如果要必填, 应该与 required() 配合使用
   */
  const phone = (message?: string): FormItemRule => {
    return {
      validator: (_, val, callback) => {
        if (!val) return callback()
        if (!/^1[3456789]\d{9}$/.test(val)) {
          callback(new Error(message || '请输入正确的手机号码'))
        } else {
          callback()
        }
      }
    }
  }

  /**
   * email — 邮箱格式验证
   *
   * 正则: /^(\w-*\.*)+@(\w-?)+(\.\w{2,})+$/
   *   ^(\w-*\.*)+  — 用户名部分: 字母数字下划线 + 可选连字符 + 可选点号
   *   @            — 分隔符
   *   (\w-?)+      — 域名: 字母数字 + 可选连字符
   *   (\.\w{2,})+  — 顶级域名: .com / .cn 等, 至少 2 个字符
   *   $            — 结束
   *
   * 与 phone 相同: 空值时通过, 填了才验证
   */
  const email = (message?: string): FormItemRule => {
    return {
      validator: (_, val, callback) => {
        if (!val) return callback()
        if (!/^(\w-*\.*)+@(\w-?)+(\.\w{2,})+$/.test(val)) {
          callback(new Error(message || '请输入正确的邮箱'))
        } else {
          callback()
        }
      }
    }
  }

  /**
   * maxlength — 最大长度验证
   *
   * @param max 最大字符数
   * @returns FormItemRule — { max, message }
   *
   * 使用 Element Plus 内置的 max 验证支持:
   *   max 与输入值的长度比较, 超出则提示
   *   注意: 这和 HTML 的 maxlength 属性不同, 是 JS 级别的验证
   *
   * 例: maxlength(10) → 输入超过 10 个字符时报错
   */
  const maxlength = (max: number): FormItemRule => {
    return {
      max,
      message: '长度不能超过' + max + '个字符'
    }
  }

  /**
   * check — 通用非空检查验证 (自定义验证器实现)
   *
   * 与 required() 的区别:
   *   required() — 使用 Element Plus 内置的 required 验证
   *   check() — 使用自定义 validator 手动检查
   *
   * 为什么需要 check 而不是只用 required:
   *   required 默认行为对所有空值 (undefined/null/'') 都触发
   *   check 使用自定义验证器, 可以对"空值"有更灵活的控制
   *   比如在某些场景下只检查 null/undefined 而跳过空字符串
   *
   * 这里 check 的逻辑与 required 相同: !val 时报错
   *   保留了自定义验证器的扩展性
   */
  const check = (message?: string): FormItemRule => {
    return {
      validator: (_, val, callback) => {
        if (!val) {
          callback(new Error(message || t('common.required')))
        } else {
          callback()
        }
      }
    }
  }

  /**
   * 返回验证方法集合
   *
   * 这是对象的"简写属性语法" (Shorthand Property Names):
   *   { required, lengthRange, ... }
   *   等价于 { required: required, lengthRange: lengthRange, ... }
   *   当属性名和变量名相同时, 可以简写
   *
   * 使用方式:
   *   const { required, phone, email } = useValidator()
   *   解构出需要的方法, 在表单的 rules 中使用:
   *   rules: { username: [required('请输入用户名'), notSpecialCharacters()] }
   */
  return {
    required,
    lengthRange,
    notSpace,
    notSpecialCharacters,
    phone,
    email,
    maxlength,
    check
  }
}
