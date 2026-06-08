// ============================================================
// Form 组件辅助函数
// 提供表单渲染所需的各种工具函数
// ============================================================
import { useI18n } from '@/hooks/web/useI18n'
import { PlaceholderModel, FormSchema, ComponentNameEnum, ColProps } from '../types'
import { isFunction } from '@/utils/is'
import { firstUpperCase, humpToDash } from '@/utils'
import { set, get } from 'lodash-es'

const { t } = useI18n()

/**
 * 自动设置表单组件的 placeholder（占位提示文本）
 *
 * @param schema - 当前表单项的配置
 * @returns placeholder 配置对象
 *
 * 根据不同的组件类型，自动生成合适的 placeholder 文本：
 * - 输入型组件（Input、Autocomplete 等）-> "请输入"
 * - 选择型组件（Select、DatePicker 等）-> "请选择"
 * - 范围选择器（datetimerange、daterange 等）-> 起始/结束占位 + 分隔符
 */
export const setTextPlaceholder = (schema: FormSchema): PlaceholderModel => {
  // 输入型组件列表：需要显示 "请输入..."
  const textMap = [
    ComponentNameEnum.INPUT,
    ComponentNameEnum.AUTOCOMPLETE,
    ComponentNameEnum.INPUT_NUMBER,
    ComponentNameEnum.INPUT_PASSWORD
  ]
  // 选择型组件列表：需要显示 "请选择..."
  const selectMap = [
    ComponentNameEnum.SELECT,
    ComponentNameEnum.TIME_PICKER,
    ComponentNameEnum.DATE_PICKER,
    ComponentNameEnum.TIME_SELECT,
    ComponentNameEnum.SELECT_V2
  ]
  if (textMap.includes(schema?.component as ComponentNameEnum)) {
    return {
      placeholder: t('common.inputText') // 对应国际化 key "请输入"
    }
  }
  if (selectMap.includes(schema?.component as ComponentNameEnum)) {
    // 范围选择器（如日期范围、时间范围等）需要起始和结束两个占位
    const twoTextMap = ['datetimerange', 'daterange', 'monthrange', 'datetimerange', 'daterange']
    if (
      twoTextMap.includes(
        ((schema?.componentProps as any)?.type ||
          (schema?.componentProps as any)?.isRange) as string
      )
    ) {
      return {
        startPlaceholder: t('common.startTimeText'), // "开始时间/日期"
        endPlaceholder: t('common.endTimeText'), // "结束时间/日期"
        rangeSeparator: '-' // 范围分隔符
      }
    } else {
      return {
        placeholder: t('common.selectText') // "请选择"
      }
    }
  }
  return {}
}

/**
 * 设置栅格布局属性（ElCol 组件）
 *
 * @param col - 用户自定义的栅格配置
 * @returns 合并后的栅格属性
 *
 * 设计思路：
 * - 如果用户没有指定 colProps.span 属性，则使用默认的响应式断点配置
 * - 默认配置：xs=24(手机全宽), sm=12(平板半宽), md=12, lg=12, xl=12
 * - 如果用户指定了 span，则完全使用用户的配置（不设置默认值）
 */
export const setGridProp = (col: ColProps = {}): ColProps => {
  const colProps: ColProps = {
    ...(col.span
      ? {} // 有 span 表示用户自定义，不设置默认响应式
      : {
          xs: 24, // <768px 时占满整行
          sm: 12, // >=768px 时占半行
          md: 12, // >=992px
          lg: 12, // >=1200px
          xl: 12 // >=1920px
        }),
    ...col // 用户的配置覆盖默认值
  }
  return colProps
}

/**
 * 设置组件属性
 * 主要功能：
 * 1. 默认添加 clearable（可清空）属性
 * 2. 将 events 对象转换为 JSX 格式的事件监听
 *    Vue 标准: @change="fn"  -> 组件内部写 onChange
 *    JSX 格式: onChange={fn}  -> 需要转换为 onXxx 驼峰格式
 * 3. 剔除 slots 和 on 等不需要透传到组件本身的属性
 *
 * @param item - 表单项配置
 * @returns 处理后的组件 props
 */
export const setComponentProps = (item: FormSchema): Recordable => {
  // 提取并转换事件处理器
  const onEvents = (item?.componentProps as any)?.on || {}
  const newOnEvents: Recordable = {}

  // 遍历 on 对象中的事件，转换为 JSX 格式
  // 例如: { change: fn } -> { onChange: fn }
  for (const key in onEvents) {
    if (onEvents[key]) {
      newOnEvents[`on${firstUpperCase(key)}`] = (...args: any[]) => {
        onEvents[key](...args)
      }
    }
  }

  const componentProps: Recordable = {
    clearable: true, // 默认可清空
    ...item.componentProps, // 用户配置覆盖默认
    ...newOnEvents // 追加转换后的事件
  }
  // 删除不应透传到元素上的属性
  if (componentProps.slots) {
    delete componentProps.slots
  }
  if (componentProps.on) {
    delete componentProps.on
  }
  return componentProps
}

/**
 * 处理组件的插槽属性
 * 将组件配置中的 slots 转换为 JSX 渲染函数格式
 * 同时处理函数插槽和静态插槽（非函数则直接作为静态内容渲染）
 *
 * @param slotsProps - 插槽配置对象
 * @returns 转换后的插槽对象（key 转为连字符格式）
 */
export const setItemComponentSlots = (slotsProps: Recordable = {}): Recordable => {
  const slotObj: Recordable = {}
  for (const key in slotsProps) {
    if (slotsProps[key]) {
      if (isFunction(slotsProps[key])) {
        // 函数插槽：humpToDash 转为连字符命名（如 prefixIcon -> prefix-icon）
        slotObj[humpToDash(key)] = (...args: any[]) => {
          return slotsProps[key]?.(...args)
        }
      } else {
        // 静态内容插槽：直接渲染
        slotObj[humpToDash(key)] = () => {
          return slotsProps[key]
        }
      }
    }
  }
  return slotObj
}

/**
 * 初始化表单数据模型
 * 根据 schema 配置生成完整的 formModel 对象
 *
 * 逻辑说明：
 * 1. 遍历 schema 数组
 * 2. 如果字段标记为 remove=true，从 model 中删除该字段
 * 3. 如果字段不是 Divider 分隔线，检查该字段是否已有值
 *    - 已有值：保留现有值（不覆盖用户已输入的数据）
 *    - 无值：使用 schema 中定义的 value 默认值
 *    - 既无值也无默认值：设为 undefined
 * 4. 最后清理：删除 schema 中不存在但 model 中残留的字段
 *
 * @param schema   - 表单配置结构数组
 * @param formModel - 当前表单数据对象
 * @returns 更新后的表单数据对象
 */
export const initModel = (schema: FormSchema[], formModel: Recordable) => {
  const model: Recordable = { ...formModel }
  schema.map((v) => {
    if (v.remove) {
      // remove=true 的字段彻底删除
      delete model[v.field]
    } else if (v.component !== 'Divider') {
      // Divider 不是表单字段，不需要绑定数据
      const hasField = get(model, v.field)
      // 如果已有值则保留，否则使用 value 默认值，都没有则设为 undefined
      set(
        model,
        v.field,
        hasField !== void 0 ? get(model, v.field) : v.value !== void 0 ? v.value : undefined
      )
    }
  })
  // 清理：schema 中不存在但 model 中残留的字段
  for (let i = 0; i < schema.length; i++) {
    const key = schema[i].field
    if (!Object.prototype.hasOwnProperty.call(model, key)) {
      delete model[key]
    }
  }
  return model
}
