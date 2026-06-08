// ============================================================
// Form 组件 —— 组件注册表
// 核心设计：将表单字段的组件名称（字符串）映射到实际的 Vue 组件
// 这样 Form.vue 可以通过名称动态查找并渲染对应的表单组件
// ============================================================

// Component 是 Vue 中任意组件的类型
import type { Component } from 'vue'

// Element Plus 原生表单组件
import {
  ElCascader, // 级联选择器
  ElCheckboxGroup, // 复选框组
  ElColorPicker, // 颜色选择器
  ElDatePicker, // 日期选择器
  ElInput, // 输入框
  ElInputNumber, // 数字输入框
  ElRadioGroup, // 单选框组
  ElRate, // 评分
  ElSelect, // 选择器
  ElSelectV2, // 虚拟化选择器（大数据量优化）
  ElSlider, // 滑块
  ElSwitch, // 开关
  ElTimePicker, // 时间选择器
  ElTimeSelect, // 时间选择（固定选项）
  ElTransfer, // 穿梭框
  ElAutocomplete, // 自动补全
  ElDivider, // 分割线（用于表单分组）
  ElTreeSelect, // 树形选择器
  ElUpload // 上传
} from 'element-plus'

// 项目自定义组件
import { InputPassword } from '@/components/InputPassword' // 密码输入框（含强度检测）
import { Editor } from '@/components/Editor' // 富文本编辑器（基于 wangeditor）
import { JsonEditor } from '@/components/JsonEditor' // JSON 编辑器
import { IconPicker } from '@/components/IconPicker' // 图标选择器
import { IAgree } from '@/components/IAgree' // 协议勾选组件
import { ComponentName } from '../types'

// ============================================================
// componentMap — 组件名称到实际组件的映射表
// key: 字符串名称，对应 ComponentNameEnum 中的枚举值
// value: 实际的 Vue 组件实例
//
// Recordable<Component, ComponentName> 的含义：
//   索引签名：key 为 ComponentName 类型
//   值类型：Component（任意 Vue 组件）
// ============================================================
const componentMap: Recordable<Component, ComponentName> = {
  RadioGroup: ElRadioGroup,
  RadioButton: ElRadioGroup,
  CheckboxGroup: ElCheckboxGroup,
  CheckboxButton: ElCheckboxGroup,
  Input: ElInput,
  Autocomplete: ElAutocomplete,
  InputNumber: ElInputNumber,
  Select: ElSelect,
  Cascader: ElCascader,
  Switch: ElSwitch,
  Slider: ElSlider,
  TimePicker: ElTimePicker,
  DatePicker: ElDatePicker,
  Rate: ElRate,
  ColorPicker: ElColorPicker,
  Transfer: ElTransfer,
  Divider: ElDivider,
  TimeSelect: ElTimeSelect,
  SelectV2: ElSelectV2,
  InputPassword: InputPassword,
  Editor: Editor,
  TreeSelect: ElTreeSelect,
  Upload: ElUpload,
  JsonEditor: JsonEditor,
  IconPicker: IconPicker,
  IAgree: IAgree
}

export { componentMap }
