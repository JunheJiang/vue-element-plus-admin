<script lang="tsx">
// ============================================================
// Form 组件 — 基于 Element Plus 表单的二次封装
// 核心设计：Schema（配置）驱动渲染
// 通过传入 schema 数组，自动生成对应的表单控件
// 支持栅格布局、远程加载选项、自定义插槽、表单验证等
// ============================================================

import { PropType, defineComponent, ref, computed, unref, watch, onMounted } from 'vue'
import {
  ElForm, // 表单容器
  ElFormItem, // 表单项（包裹每个控件）
  ElRow, // 行布局
  ElCol, // 列布局（栅格）
  FormRules, // 验证规则类型
  ComponentSize // 组件尺寸类型
} from 'element-plus'
import { componentMap } from './helper/componentMap' // 组件注册表：名称 -> 实际组件
import { propTypes } from '@/utils/propTypes'
import { getSlot } from '@/utils/tsxHelper'
import {
  setTextPlaceholder, // 自动设置 placeholder
  setGridProp, // 设置栅格属性
  setComponentProps, // 处理组件属性 + 事件转换
  setItemComponentSlots, // 处理组件插槽
  initModel // 初始化表单数据模型
} from './helper'
import { useRenderSelect } from './components/useRenderSelect' // 渲染 Select 选项
import { useRenderRadio } from './components/useRenderRadio' // 渲染 Radio 选项
import { useRenderCheckbox } from './components/useRenderCheckbox' // 渲染 Checkbox 选项
import { useDesign } from '@/hooks/web/useDesign'
import { findIndex } from '@/utils'
import { get, set } from 'lodash-es'
import { FormProps } from './types'
import {
  FormSchema,
  FormSetProps,
  ComponentNameEnum,
  SelectComponentProps,
  RadioGroupComponentProps,
  CheckboxGroupComponentProps
} from './types'

// 调用 hook 获取可复用的选项渲染函数
const { renderSelectOptions } = useRenderSelect()
const { renderRadioOptions } = useRenderRadio()
const { renderCheckboxOptions } = useRenderCheckbox()

const { getPrefixCls } = useDesign()

const prefixCls = getPrefixCls('form')

export default defineComponent({
  name: 'Form',
  props: {
    // 生成 Form 的布局结构数组，每个元素定义一个表单项
    schema: {
      type: Array as PropType<FormSchema[]>,
      default: () => []
    },
    // 是否使用栅格布局（ElRow + ElCol）
    isCol: propTypes.bool.def(true),
    // 表单数据对象
    model: {
      type: Object as PropType<any>,
      default: () => ({})
    },
    // 是否自动设置 placeholder（根据组件类型生成 "请输入" / "请选择"）
    autoSetPlaceholder: propTypes.bool.def(true),
    // 是否自定义内容（isCustom=true 则完全由插槽控制，schema 不生效）
    isCustom: propTypes.bool.def(false),
    // 表单 label 宽度
    labelWidth: propTypes.oneOfType([String, Number]).def('auto'),
    // 验证规则
    rules: {
      type: Object as PropType<FormRules>,
      default: () => ({})
    },
    // label 对齐方式
    labelPosition: propTypes.oneOf(['left', 'right', 'top']).def('right'),
    labelSuffix: propTypes.string.def(''), // label 后缀
    hideRequiredAsterisk: propTypes.bool.def(false), // 是否隐藏必填星号
    requireAsteriskPosition: propTypes.oneOf(['left', 'right']).def('left'), // 星号位置
    showMessage: propTypes.bool.def(true), // 是否显示验证错误信息
    inlineMessage: propTypes.bool.def(false), // 是否行内显示错误信息
    statusIcon: propTypes.bool.def(false), // 是否显示状态图标
    validateOnRuleChange: propTypes.bool.def(true), // 规则变化时是否重新验证
    size: {
      // 组件尺寸
      type: String as PropType<ComponentSize>,
      default: undefined
    },
    disabled: propTypes.bool.def(false), // 是否禁用
    scrollToError: propTypes.bool.def(false), // 验证失败时是否滚动到错误位置
    scrollToErrorOffset: propTypes.oneOfType([Boolean, Object]).def(undefined) // 滚动偏移量
  },
  emits: ['register'],
  setup(props, { slots, expose, emit }) {
    // Element Plus 的 ElForm 实例引用
    const elFormRef = ref<ComponentRef<typeof ElForm>>()

    // 外部传入的合并 props
    const mergeProps = ref<FormProps>({})

    // 计算属性：合并当前 props 与外部传入的 props
    const getProps = computed(() => {
      const propsObj = { ...props }
      Object.assign(propsObj, unref(mergeProps))
      return propsObj
    })

    // 存储每个表单组件的实例（按 field 索引）
    const formComponents = ref({})
    // 存储每个 form-item 实例（按 field 索引）
    const formItemComponents = ref({})

    // 表单数据（响应式）
    const formModel = ref<Recordable>(props.model)

    // 组件挂载后向外层发射 register 事件
    onMounted(() => {
      emit('register', unref(elFormRef)?.$parent, unref(elFormRef))
    })

    // ============================================================
    // 外部操作 API（通过 expose 暴露给父组件）
    // ============================================================

    /** 批量给表单赋值 */
    const setValues = (data: Recordable = {}) => {
      formModel.value = Object.assign(unref(formModel), data)
    }

    /** 动态设置表单 props */
    const setProps = (props: FormProps = {}) => {
      mergeProps.value = Object.assign(unref(mergeProps), props)
    }

    /** 根据 field 删除某个表单项 */
    const delSchema = (field: string) => {
      const { schema } = unref(getProps)
      const index = findIndex(schema, (v: FormSchema) => v.field === field)
      if (index > -1) {
        schema.splice(index, 1)
      }
    }

    /** 新增表单项（支持指定位置插入） */
    const addSchema = (formSchema: FormSchema, index?: number) => {
      const { schema } = unref(getProps)
      if (index !== void 0) {
        schema.splice(index, 0, formSchema)
        return
      }
      schema.push(formSchema)
    }

    /** 动态修改表单项的属性 */
    const setSchema = (schemaProps: FormSetProps[]) => {
      const { schema } = unref(getProps)
      for (const v of schema) {
        for (const item of schemaProps) {
          if (v.field === item.field) {
            set(v, item.path, item.value)
          }
        }
      }
    }

    /** 远程加载选项数据（如 Select 的下拉选项） */
    const getOptions = async (fn: Function, item: FormSchema) => {
      const options = await fn()
      if (!options || options.length == 0) return
      setSchema([
        {
          field: item.field,
          path:
            item.component === ComponentNameEnum.TREE_SELECT ||
            item.component === ComponentNameEnum.TRANSFER
              ? 'componentProps.data' // TreeSelect/Transfer 用 data
              : 'componentProps.options', // 其他选择组件用 options
          value: options
        }
      ])
    }

    /** 获取指定字段的表单组件实例 */
    const getComponentExpose = (filed: string) => {
      return unref(formComponents)[filed]
    }

    /** 获取指定字段的 form-item 实例 */
    const getFormItemExpose = (filed: string) => {
      return unref(formItemComponents)[filed]
    }

    // 注册组件实例到 map
    const setComponentRefMap = (ref: any, filed: string) => {
      formComponents.value[filed] = ref
    }

    // 注册 form-item 实例到 map
    const setFormItemRefMap = (ref: any, filed: string) => {
      formItemComponents.value[filed] = ref
    }

    // 对外暴露的方法
    expose({
      setValues, // 赋值
      formModel, // 表单数据（可直接访问）
      setProps, // 设置 props
      delSchema, // 删除表单项
      addSchema, // 添加表单项
      setSchema, // 修改表单项属性
      getComponentExpose, // 获取组件实例
      getFormItemExpose // 获取 form-item 实例
    })

    // ============================================================
    // 监听 schema 变化，自动更新 formModel
    // immediate: true 表示在组件创建时立即执行一次
    // deep: true 表示深度监听，schema 内属性变化也会触发
    // ============================================================
    watch(
      () => unref(getProps).schema,
      (schema = []) => {
        formModel.value = initModel(schema, unref(formModel))
      },
      {
        immediate: true,
        deep: true
      }
    )

    // ============================================================
    // 渲染包裹标签：决定是否使用栅格布局
    // isCol=true  -> ElRow + ElCol 响应式布局
    // isCol=false -> 直接渲染表单项（无栅格）
    // ============================================================
    const renderWrap = () => {
      const { isCol } = unref(getProps)
      const content = isCol ? (
        <ElRow gutter={20}>{renderFormItemWrap()}</ElRow> // 栅格布局
      ) : (
        renderFormItemWrap() // 不包裹 ElRow
      )
      return content
    }

    // ============================================================
    // 渲染表单项目包裹层
    // 遍历 schema，对每个表单项：
    // 1. 过滤 remove=true 的项（不渲染）
    // 2. Divider 组件单独处理（独占一行，不包裹 ElCol）
    // 3. isCol=true 时，每个表单项包裹 ElCol 实现栅格
    // 4. 调用 renderFormItem 渲染每个表单项
    // ============================================================
    const renderFormItemWrap = () => {
      const { schema = [], isCol } = unref(getProps)

      return schema
        .filter((v) => !v.remove) // 过滤掉标记为 remove 的项
        .map((item) => {
          // Divider 分割线：独占一行，不参与表单布局
          const isDivider = item.component === 'Divider'
          const Com = componentMap['Divider'] as ReturnType<typeof defineComponent>
          return isDivider ? (
            <Com {...{ contentPosition: 'left', ...item.componentProps }}>{item?.label}</Com>
          ) : isCol ? (
            // 栅格布局：用 ElCol 包裹
            <ElCol {...setGridProp(item.colProps)}>{renderFormItem(item)}</ElCol>
          ) : (
            renderFormItem(item)
          )
        })
    }

    // ============================================================
    // renderFormItem — 渲染单个表单项
    // 核心逻辑：
    // 1. 如果 schema 配置了 optionApi，尝试远程加载选项
    // 2. 根据 field 创建双向绑定（vModel）
    // 3. 根据 component 名称从 componentMap 获取组件
    // 4. 处理 Select/Radio/Checkbox 的选项渲染
    // 5. 处理插槽（default、label、error）
    // 6. 将组件包裹在 ElFormItem 中
    // ============================================================
    const renderFormItem = (item: FormSchema) => {
      // 远程加载选项：如果配置了 optionApi 且当前没有 options
      if (
        item.optionApi &&
        (!item.componentProps?.options || !item.componentProps?.options.length)
      ) {
        getOptions(item.optionApi, item) // 异步获取选项数据
      }

      // formItem 插槽定义
      const formItemSlots: Recordable = {
        default: () => {
          // 如果 formItemProps 中有自定义 default 插槽，优先使用
          if (item?.formItemProps?.slots?.default) {
            return item?.formItemProps?.slots?.default(formModel.value)
          } else {
            // 从 componentMap 获取对应的组件
            const Com = componentMap[item.component as string] as ReturnType<typeof defineComponent>
            const { autoSetPlaceholder } = unref(getProps)

            // 处理组件的插槽（用户配置的 slot 模板）
            const componentSlots = (item?.componentProps as any)?.slots || {}
            const slotsMap: Recordable = {
              ...setItemComponentSlots(componentSlots)
            }

            // ----- Select 组件：自动渲染 options -----
            if (item.component === ComponentNameEnum.SELECT) {
              slotsMap.default = !componentSlots.default
                ? () => renderSelectOptions(item) // 默认渲染
                : () =>
                    componentSlots.default(
                      unref((item?.componentProps as SelectComponentProps)?.options)
                    )
            }

            // ----- 虚拟列表 SelectV2 -----
            if (item.component === ComponentNameEnum.SELECT_V2 && componentSlots.default) {
              slotsMap.default = ({ item }) => {
                return componentSlots.default(item)
              }
            }

            // ----- RadioGroup / RadioButton -----
            if (
              item.component === ComponentNameEnum.RADIO_GROUP ||
              item.component === ComponentNameEnum.RADIO_BUTTON
            ) {
              slotsMap.default = !componentSlots.default
                ? () => renderRadioOptions(item)
                : () =>
                    componentSlots.default(
                      unref((item?.componentProps as CheckboxGroupComponentProps)?.options)
                    )
            }

            // ----- CheckboxGroup / CheckboxButton -----
            if (
              item.component === ComponentNameEnum.CHECKBOX_GROUP ||
              item.component === ComponentNameEnum.CHECKBOX_BUTTON
            ) {
              slotsMap.default = !componentSlots.default
                ? () => renderCheckboxOptions(item)
                : () =>
                    componentSlots.default(
                      unref((item?.componentProps as RadioGroupComponentProps)?.options)
                    )
            }

            // ============================================================
            // Comp — 核心渲染函数
            // 使用 lodash 的 get/set 实现深层路径的双向绑定
            // 例如 field='user.address.city' 可以操作嵌套对象
            //
            // vModel 与 vModel:file-list 的区别：
            // - 普通组件：使用 vModel 指令（value + @input 的语法糖）
            // - Upload 组件：使用 vModel:file-list 绑定 fileList
            // ============================================================
            const Comp = () => {
              // 使用 computed 实现 getter/setter 形式的 v-model
              // get: 从 formModel 中读取当前值（支持深层路径）
              // set: 将新值写入 formModel 对应路径
              const itemVal = computed({
                get: () => {
                  return get(formModel.value, item.field)
                },
                set: (val) => {
                  set(formModel.value, item.field, val)
                }
              })

              return item.component === ComponentNameEnum.UPLOAD ? (
                <Com
                  vModel:file-list={itemVal.value}
                  ref={(el: any) => setComponentRefMap(el, item.field)}
                  {...(autoSetPlaceholder && setTextPlaceholder(item))} // 自动 placeholder
                  {...setComponentProps(item)} // 组件属性 + 事件
                  style={item.componentProps?.style || { width: '100%' }}
                >
                  {{ ...slotsMap }}
                </Com>
              ) : (
                <Com
                  vModel={itemVal.value}
                  ref={(el: any) => setComponentRefMap(el, item.field)}
                  {...(autoSetPlaceholder && setTextPlaceholder(item))}
                  {...setComponentProps(item)}
                  style={item.componentProps?.style || { width: '100%' }}
                >
                  {{ ...slotsMap }}
                </Com>
              )
            }

            return <>{Comp()}</>
          }
        }
      }

      // 自定义 label 插槽（替换默认 label 文本）
      if (item?.formItemProps?.slots?.label) {
        formItemSlots.label = (...args: any[]) => {
          return (item?.formItemProps?.slots as any)?.label(...args)
        }
      }
      // 自定义 error 插槽（替换默认错误提示）
      if (item?.formItemProps?.slots?.error) {
        formItemSlots.error = (...args: any[]) => {
          return (item?.formItemProps?.slots as any)?.error(...args)
        }
      }

      // 渲染 ElFormItem 包裹层
      return (
        <ElFormItem
          v-show={!item.hidden} // hidden 使用 v-show 控制
          ref={(el: any) => setFormItemRefMap(el, item.field)}
          {...(item.formItemProps || {})} // form-item 原生属性
          prop={item.field} // 验证规则对应的字段
          label={item.label || ''} // 标签文本
        >
          {formItemSlots}
        </ElFormItem>
      )
    }

    // ============================================================
    // getFormBindValue — 过滤传递给 ElForm 的属性
    // 剔除自定义属性（schema、isCol 等），只保留 Element Plus
    // 表单原生支持的属性
    // ============================================================
    const getFormBindValue = () => {
      const delKeys = ['schema', 'isCol', 'autoSetPlaceholder', 'isCustom', 'model']
      const props = { ...unref(getProps) }
      for (const key in props) {
        if (delKeys.indexOf(key) !== -1) {
          delete props[key]
        }
      }
      return props as FormProps
    }

    // ============================================================
    // 渲染函数（返回 JSX）
    // ============================================================
    return () => (
      <ElForm
        ref={elFormRef}
        {...getFormBindValue()}
        model={unref(getProps).isCustom ? unref(getProps).model : formModel}
        class={prefixCls}
        // @ts-ignore: 阻止表单的默认提交行为
        onSubmit={(e: Event) => {
          e.preventDefault()
        }}
      >
        {{
          // isCustom=true：完全由插槽控制内容
          // isCustom=false：根据 schema 自动渲染
          default: () => {
            const { isCustom } = unref(getProps)
            return isCustom ? getSlot(slots, 'default') : renderWrap()
          }
        }}
      </ElForm>
    )
  }
})
</script>

<style lang="less" scoped>
.@{elNamespace}-form.@{adminNamespace}-form .@{elNamespace}-row {
  margin-right: 0 !important;
  margin-left: 0 !important;
}

.@{elNamespace}-form--inline {
  :deep(.el-form-item__content) {
    & > :first-child {
      min-width: 229.5px;
    }
  }
  .@{elNamespace}-input-number {
    // 229.5px 是兼容 el-input-number 的最小宽度
    min-width: 229.5px;
  }
}
</style>
