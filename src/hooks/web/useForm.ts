//
// useForm — 表单组件操作 Hook
//
// 设计模式: "组件注册 + 方法代理"模式
//
// 核心思想:
//   父组件不直接引用 Form 子组件的 ref (避免耦合),
//   而是通过 useForm 获取操作表单的方法,
//   再通过 register 将子组件的引用"注入"到 useForm 中
//
// 类比后端:
//   把 Form 组件看作一个服务 (Service),
//   useForm 是它的远程代理 (Proxy),
//   父组件调用代理的方法, 代理委托给真实的 Form 实例执行
//
// 工作流程:
//   1. 父组件调用 useForm() → 得到 register 和 methods
//   2. 父组件将 register 传给子组件 (Form 组件通过 props 接收)
//   3. 子组件在 onMounted 中调用 register(this, elFormRef)
//      将自身的引用"注册"到 useForm 中
//   4. 父组件通过 methods.setValues({...}) 等操作表单
//      内部通过 formRef.value 找到子组件的实例, 调用其方法
//
// 使用模式:
//   const { formRegister, formMethods } = useForm()
//   <Form @register="formRegister" />
//   formMethods.setValues({ name: 'xxx' })
//
// 导入说明:
//   typeof Form & FormExpose — Form 组件的实例类型 + 暴露的方法类型
//   ComponentRef<typeof ElForm> — 获取 ElForm 组件实例的类型
//   ref() — 创建响应式引用, .value 访问/修改
//   unref() — 解包 ref, 如果传入的是 ref 则返回 .value, 否则返回原值
//   nextTick() — 在下次 DOM 更新周期后执行

import type { Form, FormExpose } from '@/components/Form'
import type { ElForm, ElFormItem } from 'element-plus'
import { ref, unref, nextTick } from 'vue'
import { FormSchema, FormSetProps, FormProps } from '@/components/Form'
import { isEmptyVal, isObject } from '@/utils/is'

export const useForm = () => {
  // Form 实例引用
  // ref<typeof Form & FormExpose>() — 创建一个类型为 Form & FormExpose 的 ref
  // typeof Form — 获取 Form 组件的类型 (不是实例, 而是组件定义本身)
  // FormExpose — Form 组件通过 defineExpose 暴露的方法接口
  // ref() 的泛型参数指定 ref.value 的类型
  const formRef = ref<typeof Form & FormExpose>()

  // ElForm 实例引用
  // ComponentRef<typeof ElForm> — 从 ElForm 组件类型推导其实例类型
  // ComponentRef 是全局类型: type ComponentRef<T> = InstanceType<T>
  const elFormRef = ref<ComponentRef<typeof ElForm>>()

  /**
   * register — 注册函数, 由子组件 (Form) 在挂载时调用
   *
   * @param ref    Form 组件的 expose 引用 (含 setProps, setValues 等方法)
   * @param elRef  ElForm 组件实例的引用
   *
   * 调用时机: 子组件的 setup 或 onMounted 中
   * 调用方式: <Form @register="formRegister" />
   *   实际上 @register 是 Form 组件 emit 的事件,
   *   Form 在 onMounted 中 emit('register', this, elFormRef)
   *   父组件监听此事件, 回调就是上面定义的 register 函数
   */
  const register = (ref: typeof Form & FormExpose, elRef: ComponentRef<typeof ElForm>) => {
    formRef.value = ref
    elFormRef.value = elRef
  }

  /**
   * getForm — 异步获取 Form 实例
   *
   * 使用 async/await 确保在组件已经注册后才获取到引用
   * await nextTick() — 等待当前微任务队列清空, 确保 DOM 更新
   *   如果 formRef.value 还未赋值 (组件尚未注册), 报错提示
   *
   * 所有 methods 中的函数都先调用 await getForm()
   * 这是"安全获取"模式 —— 确保组件存在再操作
   *
   * @returns Form 实例, 或 undefined (未注册时)
   */
  const getForm = async () => {
    await nextTick()
    const form = unref(formRef)
    if (!form) {
      console.error('The form is not registered. Please use the register method to register')
    }
    return form
  }

  // 一些内置的方法
  const methods = {
    /**
     * setProps — 设置 Form 组件的 props 属性
     *
     * @param props FormProps — Form 组件的配置属性
     *
     * 如果 props 中包含 model (表单数据对象),
     * 同时调用 form.setValues(props.model) 更新表单值
     *
     * 用途: 动态修改表单的标签宽度、大小、是否禁用等配置
     */
    setProps: async (props: FormProps = {}) => {
      const form = await getForm()
      form?.setProps(props)
      if (props.model) {
        form?.setValues(props.model)
      }
    },

    /**
     * setValues — 设置表单数据
     *
     * @param data 需要设置的数据, Recordable 类型 (键值对对象)
     *
     * 例: setValues({ username: 'admin', age: 18 })
     *   表单中 field 为 username 的表单项自动填充为 'admin'
     *
     * 用途: 编辑数据回显 — 从后端获取数据后填入表单
     */
    setValues: async (data: Recordable) => {
      const form = await getForm()
      form?.setValues(data)
    },

    /**
     * setSchema — 修改表单项配置
     *
     * @param schemaProps FormSetProps[] — 需要修改的 schema 配置数组
     *
     * FormSetProps 类型:
     *   { field: string, path: string, value: any }
     *   field — 要修改的表单项的字段名
     *   path — 要修改的属性路径 (如 'componentProps.disabled')
     *   value — 修改后的值
     *
     * 例: setSchema([{ field: 'username', path: 'componentProps.disabled', value: true }])
     *   将 username 输入框禁用
     *
     * 用途: 动态控制表单项的显示/隐藏、禁用/启用、标签文本等
     */
    setSchema: async (schemaProps: FormSetProps[]) => {
      const form = await getForm()
      form?.setSchema(schemaProps)
    },

    /**
     * addSchema — 在指定位置插入新表单项
     *
     * @param formSchema FormSchema — 新表单项的完整配置
     * @param index 插入位置, 不传则追加到末尾
     *
     * 用途: 动态表单 — 根据条件添加额外的输入项
     */
    addSchema: async (formSchema: FormSchema, index?: number) => {
      const form = await getForm()
      form?.addSchema(formSchema, index)
    },

    /**
     * delSchema — 删除指定表单项
     *
     * @param field 要删除的表单项的字段名
     *
     * 用途: 动态表单 — 根据条件移除不需要的输入项
     */
    delSchema: async (field: string) => {
      const form = await getForm()
      form?.delSchema(field)
    },

    /**
     * getFormData — 获取表单数据 (可选过滤空值)
     *
     * @param filterEmptyVal 是否过滤空值, 默认 true
     * @returns Promise<T> — 表单数据对象
     *
     * 泛型 <T = Recordable>:
     *   返回类型默认是 Recordable, 调用者可指定具体的 TS 类型
     *   例: const data = await getFormData<{ name: string }>()
     *   data.name 就有 TS 类型提示了
     *
     * 空值过滤逻辑 (filterEmptyVal = true):
     *   使用 reduce 遍历 model 的所有属性,
     *   对每个属性调用 isEmptyVal(value):
     *     - 空值 (undefined/null/'') → 跳过
     *     - 空对象 {} → 跳过
     *     - 非空值 → 保留
     *
     * reduce 语法:
     *   Object.keys(model).reduce((prev, next) => { ... }, {})
     *   prev — 累积器 (accumulator), 初始值为 {}
     *   next — 当前处理的 key
     *   每次迭代返回新的 prev, 最终 reduce 返回整个累积值
     *
     * 用途: 提交表单前获取数据, 同时过滤掉未填写的字段
     */
    getFormData: async <T = Recordable>(filterEmptyVal = true): Promise<T> => {
      const form = await getForm()
      const model = form?.formModel as any
      if (filterEmptyVal) {
        return Object.keys(model).reduce((prev, next) => {
          const value = model[next]
          if (!isEmptyVal(value)) {
            if (isObject(value)) {
              if (Object.keys(value).length > 0) {
                prev[next] = value
              }
            } else {
              prev[next] = value
            }
          }
          return prev
        }, {}) as T
      } else {
        return model as T
      }
    },

    /**
     * getComponentExpose — 获取某个表单项内部组件的实例
     *
     * @param field 表单项的唯一标识 (对应 FormSchema 中的 field)
     * @returns 该表单项内部组件 (Input/Select/DatePicker 等) 的实例
     *
     * 用途: 直接操作内部组件, 如调用 Input 的 focus()、Select 的 toggleMenu() 等
     */
    getComponentExpose: async (field: string) => {
      const form = await getForm()
      return form?.getComponentExpose(field)
    },

    /**
     * getFormItemExpose — 获取 ElFormItem 组件的实例
     *
     * @param field 表单项的唯一标识
     * @returns ElFormItem 实例, 可调用其 validate / resetField 等方法
     *
     * as ComponentRef<typeof ElFormItem>:
     *   将返回值断言为 ElFormItem 的组件实例类型
     *   便于调用方获得正确的类型提示
     */
    getFormItemExpose: async (field: string) => {
      const form = await getForm()
      return form?.getFormItemExpose(field) as ComponentRef<typeof ElFormItem>
    },

    /**
     * getElFormExpose — 获取 Element Plus 原生 ElForm 实例
     *
     * @returns ElForm 实例, 可直接调用其 validate / resetFields / clearValidate 等方法
     *
     * 用途: 需要调用 ElForm 原生方法时, 绕过 Form 组件的封装层
     */
    getElFormExpose: async () => {
      await getForm()
      return unref(elFormRef)
    },

    /**
     * getFormExpose — 获取自定义 Form 组件的完整实例
     *
     * @returns Form 组件实例 (含 FormExpose 暴露的所有方法)
     */
    getFormExpose: async () => {
      await getForm()
      return unref(formRef)
    }
  }

  /**
   * 返回值:
   *   formRegister — register 引用, 用于传给子组件的 @register 事件
   *   formMethods — methods 对象, 包含所有操作表单的方法
   *
   * 注意命名: formRegister 而非直接 register
   *   因为 useForm 返回后, 父组件中可能会解构出多个 register
   *   加上 form 前缀避免命名冲突
   */
  return {
    formRegister: register,
    formMethods: methods
  }
}
