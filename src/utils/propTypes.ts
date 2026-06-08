//
// propTypes — Vue 组件 Prop 类型定义工具
//
// 背景:
//   Vue 3 原生使用 defineProps<Type>() 声明 props 类型
//   但在需要运行时验证 (runtime validation) 的场景下, 需要更丰富的手段
//   vue-types 是一个第三方库, 提供类似 React PropTypes 的 API
//
// 本文件扩展 vue-types, 添加了自定义类型 (如 style), 并提供统一导出
//
// 类比后端:
//   类似 Java Bean Validation (@NotNull, @Size, @Pattern)
//   区别: 前端 props 不仅验证类型, 还会影响组件渲染行为
//
// 语法要点:
//   import type { ... } from 'vue-types'   — 导入类型 (type-only import)
//   import { ... } from 'vue-types'        — 导入值 (运行时存在)
//   type PropTypes = VueTypesInterface & { style: ... }  — 交叉类型扩展接口
//   class propTypes extends newPropTypes   — 类继承, 添加静态 getter

import { VueTypeValidableDef, VueTypesInterface, createTypes, toValidableType } from 'vue-types'
import { CSSProperties } from 'vue'

/**
 * PropTypes — 交叉类型, 合并 vue-types 的原始类型接口和自定义的类型
 *
 * VueTypesInterface: vue-types 提供的接口, 包含 string/number/bool 等方法
 * &: 交叉类型, 表示 PropTypes 同时具有 VueTypesInterface 的所有方法和自定义的 style 属性
 * readonly style: VueTypeValidableDef<CSSProperties> — style 属性是只读的, 类型为 VueTypeValidableDef
 *   VueTypeValidableDef<T>: vue-types 中可验证的 prop 类型定义
 *   CSSProperties: Vue 的 style 属性类型 (来自 vue 包)
 */
type PropTypes = VueTypesInterface & {
  readonly style: VueTypeValidableDef<CSSProperties>
}

/**
 * newPropTypes: 调用 createTypes 创建新的 vue-types 实例
 *
 * createTypes({ ... }) 接受一个配置对象:
 *   键为类型名, 值为 undefined (使用默认配置)
 *   它创建一个包含基础类型验证函数的对象: func/bool/string/number/object/integer
 *
 * as PropTypes: 类型断言, 告诉 TS 这个对象同时也是 PropTypes 类型 (有 style 属性)
 * 实际 style 是在下面的 class 中定义的, 这里先断言以通过 TS 检查
 */
const newPropTypes = createTypes({
  func: undefined,
  bool: undefined,
  string: undefined,
  number: undefined,
  object: undefined,
  integer: undefined
}) as PropTypes

/**
 * propTypes 类: 继承 newPropTypes, 添加自定义类型
 *
 * class 继承在此处的作用:
 *   extends newPropTypes — 继承所有基础类型验证方法 (string/number/bool/...)
 *   static get style()    — 添加静态 getter, 使用者可以通过 propTypes.style 获取
 *
 * 静态 getter 语法:
 *   static get style() { return ... }
 *   相当于在类上定义了一个只读属性 propTypes.style
 *
 * toValidableType('style', { type: [String, Object] }):
 *   创建名为 'style' 的可验证类型
 *   type: [String, Object] — style prop 可以是字符串或对象
 *   Vue 中 type 接受数组时表示"满足其中任意一种类型即可"
 *
 * 导出方式:
 *   export { propTypes } — 命名导出 (非 default 导出)
 *   使用时: import { propTypes } from '@/utils/propTypes'
 *   例: 在 defineComponent 中 const props = defineProps({ color: propTypes.string })
 */
class propTypes extends newPropTypes {
  static get style() {
    return toValidableType('style', {
      type: [String, Object]
    })
  }
}

export { propTypes }
