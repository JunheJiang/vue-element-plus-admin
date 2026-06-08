// ============================================================
// Form 组件类型定义
// 定义整个 schema 驱动表单的类型系统
// ============================================================

// Element Plus 相关组件属性类型
import {
  AutocompleteProps,
  InputNumberProps,
  SwitchProps,
  InputProps,
  RateProps,
  ColorPickerProps,
  TransferProps,
  RadioGroupProps,
  RadioButtonProps,
  CheckboxGroupProps,
  DividerProps,
  DatePickerProps,
  FormItemProps as ElFormItemProps,
  FormProps as ElFormProps,
  ISelectProps,
  UploadProps
} from 'element-plus'
import { IEditorConfig } from '@wangeditor/editor'
import { JsonEditorProps } from '@/components/JsonEditor'
import { IAgreeProps } from '@/components/IAgree'
import { CSSProperties } from 'vue'

/**
 * 占位文本模型
 * 用于自动设置表单组件的 placeholder 属性
 * 支持单占位（placeholder）和范围占位（start/end + 分隔符）
 */
export interface PlaceholderModel {
  placeholder?: string // 普通组件的占位文本
  startPlaceholder?: string // 范围选择器的起始占位
  endPlaceholder?: string // 范围选择器的结束占位
  rangeSeparator?: string // 范围分隔符，如 '-'
}

/**
 * 组件名称枚举
 * 定义所有支持的 Form 表单组件类型
 * 每个枚举值对应 componentMap 中的一个组件
 */
export enum ComponentNameEnum {
  RADIO_GROUP = 'RadioGroup', // 单选框组
  RADIO_BUTTON = 'RadioButton', // 单选框按钮组
  CHECKBOX_GROUP = 'CheckboxGroup', // 复选框组
  CHECKBOX_BUTTON = 'CheckboxButton', // 复选框按钮组
  INPUT = 'Input', // 文本输入框
  AUTOCOMPLETE = 'Autocomplete', // 自动补全
  INPUT_NUMBER = 'InputNumber', // 数字输入框
  SELECT = 'Select', // 选择器
  CASCADER = 'Cascader', // 级联选择器
  SWITCH = 'Switch', // 开关
  SLIDER = 'Slider', // 滑块
  TIME_PICKER = 'TimePicker', // 时间选择器
  DATE_PICKER = 'DatePicker', // 日期选择器
  RATE = 'Rate', // 评分
  COLOR_PICKER = 'ColorPicker', // 颜色选择器
  TRANSFER = 'Transfer', // 穿梭框
  DIVIDER = 'Divider', // 分割线（用于表单分组）
  TIME_SELECT = 'TimeSelect', // 时间选择（固定选项）
  SELECT_V2 = 'SelectV2', // 虚拟列表选择器（大数据量）
  INPUT_PASSWORD = 'InputPassword', // 密码输入框（含强度检测）
  EDITOR = 'Editor', // 富文本编辑器
  TREE_SELECT = 'TreeSelect', // 树形选择器
  UPLOAD = 'Upload', // 文件上传
  JSON_EDITOR = 'JsonEditor', // JSON 编辑器
  ICON_PICKER = 'IconPicker', // 图标选择器
  I_AGREE = 'IAgree' // 协议勾选
}

// 将枚举值转换为驼峰命名（如 INPUT_PASSWORD -> InputPassword）
type CamelCaseComponentName = keyof typeof ComponentNameEnum extends infer K
  ? K extends string
    ? K extends `${infer A}_${infer B}`
      ? `${Capitalize<Lowercase<A>>}${Capitalize<Lowercase<B>>}`
      : Capitalize<Lowercase<K>>
    : never
  : never

// 组件的字符串名称类型
export type ComponentName = CamelCaseComponentName

// ============================================================
// 各表单组件的 prop 接口定义
// 每个接口定义了对应组件支持的 props、events、slots 等
// ============================================================

/** 密码输入框属性 */
export interface InputPasswordComponentProps {
  strength?: boolean // 是否显示密码强度检测
  style?: CSSProperties
}

/** 文本输入框属性（扩展 Element Plus 的 InputProps） */
export interface InputComponentProps extends Partial<InputProps> {
  rows?: number // textarea 行数
  on?: {
    // 事件监听（内部转换为 JSX 格式）
    blur?: (event: FocusEvent) => void
    focus?: (event: FocusEvent) => void
    change?: (value: string | number) => void
    clear?: () => void
    input?: (value: string | number) => void
  }
  slots?: {
    // 插槽配置
    prefix?: (...args: any[]) => JSX.Element | null // 前置图标
    suffix?: (...args: any[]) => JSX.Element | null // 后置图标
    prepend?: (...args: any[]) => JSX.Element | null // 前置内容
    append?: (...args: any[]) => JSX.Element | null // 后置内容
  }
  style?: CSSProperties
}

/** 自动补全组件属性 */
export interface AutocompleteComponentProps extends Partial<AutocompleteProps> {
  on?: { select?: (item: any) => void; change?: (value: string | number) => void }
  slots?: { default?; prefix?; suffix?; prepend?; append? }
  style?: CSSProperties
}

/** 数字输入框属性 */
export interface InputNumberComponentProps extends Partial<InputNumberProps> {
  on?: { change?; blur?; focus? }
  style?: CSSProperties
}

/** 选择器选项类型 */
export interface SelectOption {
  label?: string // 显示文本
  disabled?: boolean // 是否禁用
  value?: any // 选项值
  key?: string | number // 唯一键
  options?: SelectOption[] // 子选项（分组）
  [key: string]: any
}

/** 选择器属性（扩展 Element Plus 的 ISelectProps） */
export interface SelectComponentProps extends Omit<Partial<ISelectProps>, 'options'> {
  props?: { key?; value?; label?; children? } // 数据字段别名映射
  on?: { change?; visibleChange?; removeTag?; clear?; blur?; focus? }
  slots?: { default?; optionGroupDefault?; optionDefault?; prefix?; empty? }
  options?: SelectOption[]
  style?: CSSProperties
}

/** 虚拟列表选择器属性 */
export interface SelectV2ComponentProps {
  multiple?
  disabled?
  valueKey?
  size?
  clearable?
  collapseTags?
  multipleLimit?
  filterable?
  placement?
  remote?
  remoteMethod?
  options?
  slots?
  style?
  [key: string]: any
}

/** 级联选择器属性 */
export interface CascaderComponentProps {
  options?
  props?
  size?
  placeholder?
  disabled?
  clearable?
  filterable?
  filterMethod?
  popperClass?
  tagType?
  on?
  slots?
  style?
  [key: string]: any
}

/** 开关属性 */
export interface SwitchComponentProps extends Partial<SwitchProps> {
  on?: { change?: (value: boolean | string | number) => void }
  style?: CSSProperties
}

/** 评分属性 */
export interface RateComponentProps extends Partial<RateProps> {
  on?: { change?: (value: number) => void }
  style?: CSSProperties
}

/** 颜色选择器属性 */
export interface ColorPickerComponentProps extends Partial<ColorPickerProps> {
  on?: { change?; activeChange? }
  style?: CSSProperties
}

/** 穿梭框属性 */
export interface TransferComponentProps extends Partial<TransferProps> {
  on?: { change?; leftCheckChange?; rightCheckChange? }
  slots?: { default?; leftFooter?; rightFooter? }
  style?: CSSProperties
}

/** 单选项 */
export interface RadioOption {
  label?
  value?
  disabled?
  border?
  size?
  name?
  [key: string]: any
}

/** 单选框组属性 */
export interface RadioGroupComponentProps extends Partial<RadioGroupProps> {
  options?: RadioOption[]
  props?: { label?; value?; disabled? } // 字段别名
  on?: { change? }
  slots?: { default? }
  style?: CSSProperties
}

/** 单选框按钮组属性 */
export interface RadioButtonComponentProps extends Partial<RadioButtonProps> {
  options?: RadioOption[]
  props?: { label?; value?; disabled? }
  on?: { change? }
  slots?: { default? }
  style?: CSSProperties
}

/** 复选框选项 */
export interface CheckboxOption {
  label?
  value?
  disabled?
  trueLabel?
  falseLabel?
  border?
  size?
  name?
  checked?
  indeterminate?
  [key: string]: any
}

/** 复选框组属性 */
export interface CheckboxGroupComponentProps extends Partial<CheckboxGroupProps> {
  options?: CheckboxOption[]
  props?: { label?; value?; disabled? }
  on?: { change? }
  slots?: { default? }
  style?: CSSProperties
}

/** 分割线属性 */
export interface DividerComponentProps extends Partial<DividerProps> {
  on?: { change?; input? }
  style?: CSSProperties
}

/** 日期选择器属性 */
export interface DatePickerComponentProps extends Partial<DatePickerProps> {
  on?: { change?; blur?; focus?; calendarChange?; panelChange?; visibleChange? }
  slots?: { default?; rangeSeparator? }
  style?: CSSProperties
}

/** 日期时间选择器属性 */
export interface DateTimePickerComponentProps {
  readonly?
  disabled?
  editable?
  clearable?
  size?
  placeholder?
  startPlaceholder?
  endPlaceholder?
  type?
  format?
  popperClass?
  rangeSeparator?
  shortcuts?
  disabledDate?
  teleported?
  on?
  slots?
  style?
  [key: string]: any
}

/** 时间选择器属性 */
export interface TimePickerComponentProps {
  readonly?
  disabled?
  clearable?
  size?
  placeholder?
  isRange?
  format?
  teleported?
  on?
  slots?
  style?
  [key: string]: any
}

/** 时间选择（固定选项）属性 */
export interface TimeSelectComponentProps {
  disabled?
  editable?
  clearable?
  size?
  placeholder?
  start?
  end?
  step?
  minTime?
  maxTime?
  format?
  on?
  style?
  [key: string]: any
}

/** 富文本编辑器属性 */
export interface EditorComponentProps {
  editorConfig?: IEditorConfig // wangeditor 配置
  style?: CSSProperties
}

/** 栅格列属性（ElCol） */
export interface ColProps {
  span?: number // 占用的列数（共 24 列）
  xs?: number // <768px
  sm?: number // >=768px
  md?: number // >=992px
  lg?: number // >=1200px
  xl?: number // >=1920px
  tag?: string // 自定义元素标签
}

/** 修改表单项属性的配置接口 */
export interface FormSetProps {
  field: string // 要修改的表单字段名
  path: string // 属性路径，如 'componentProps.placeholder'
  value: any // 新值
}

/** 表单项（ElFormItem）属性 */
export interface FormItemProps extends Partial<ElFormItemProps> {
  style?: CSSProperties
  slots?: {
    default?: (...args: any[]) => JSX.Element | null // 内容插槽
    label?: (...args: any[]) => JSX.Element | null // 标签插槽
    error?: (...args: any[]) => JSX.Element | null // 错误提示插槽
  }
}

/** 上传组件属性 */
export interface UploadComponentProps extends Partial<UploadProps> {
  slots?: { default?; trigger?; tip?; file? }
  style?: CSSProperties
}

/** 树形选择器属性 */
export interface TreeSelectComponentProps
  extends Omit<Partial<SelectComponentProps>, 'props' | 'on' | 'slots'> {
  data?
  emptyText?
  nodeKey?
  props?
  renderAfterExpand?
  load?
  renderContent?
  highlightCurrent?
  defaultExpandAll?
  expandOnClickNode?
  checkOnClickNode?
  autoExpandParent?
  showCheckbox?
  checkStrictly?
  defaultCheckedKeys?
  currentNodeKey?
  filterNodeMethod?
  accordion?
  indent?
  icon?
  lazy?
  draggable?
  on?
  slots?
  style?
  [key: string]: any
}

// ============================================================
// FormSchema — 表单配置的核心接口
// 每个表单项由 FormSchema 定义
// ============================================================
export interface FormSchema {
  /**
   * 字段名（唯一标识）
   * 对应 formModel 中的 key
   * 支持深层路径如 'user.address.city'
   */
  field: string

  /**
   * 标签文本
   */
  label?: string

  /**
   * ElCol 栅格属性（控制表单项宽度和响应式）
   */
  colProps?: ColProps

  /**
   * 表单组件属性
   * 具体属性参考对应组件的接口定义
   * 如 Input 组件参考 InputComponentProps
   */
  componentProps?:
    | InputComponentProps
    | AutocompleteComponentProps
    | InputNumberComponentProps
    | SelectComponentProps
    | SelectV2ComponentProps
    | CascaderComponentProps
    | SwitchComponentProps
    | RateComponentProps
    | ColorPickerComponentProps
    | TransferComponentProps
    | RadioGroupComponentProps
    | RadioButtonComponentProps
    | DividerComponentProps
    | DatePickerComponentProps
    | DateTimePickerComponentProps
    | TimePickerComponentProps
    | InputPasswordComponentProps
    | TreeSelectComponentProps
    | UploadComponentProps
    | JsonEditorProps
    | IAgreeProps
    | any // 允许扩展

  /**
   * form-item 属性
   * 如 label-width、rules、class 等
   */
  formItemProps?: FormItemProps

  /**
   * 渲染的组件名称
   * 如 'Input', 'Select', 'DatePicker' 等
   */
  component?: ComponentName

  /**
   * 初始值
   */
  value?: any

  /**
   * 是否删除（类似 v-if）
   * 为 true 时彻底从 formModel 中移除该字段
   */
  remove?: boolean

  /**
   * 样式隐藏（类似 v-show）
   * 组件依然存在，只是不可见
   */
  hidden?: boolean

  /**
   * @returns 远程加载选项数据的函数
   * 常用于异步获取 Select 的下拉选项
   */
  optionApi?: any
}

/**
 * Form 组件属性接口
 * 继承 Element Plus 的 ElFormProps
 * 扩展 schema 驱动表单需要的自定义属性
 */
export interface FormProps extends Partial<ElFormProps> {
  schema?: FormSchema[] // 表单结构配置
  isCol?: boolean // 是否使用栅格布局
  model?: Recordable // 表单数据
  autoSetPlaceholder?: boolean // 是否自动设置 placeholder
  isCustom?: boolean // 是否自定义内容
  [key: string]: any // 允许其他属性透传
}
