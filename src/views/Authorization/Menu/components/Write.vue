<!--
  Write.vue - 菜单新增/编辑表单子组件
  功能：完整的菜单编辑表单，包含：
    - 菜单类型切换（目录/菜单）：联动 component 字段的禁用状态
    - 父级菜单选择（TreeSelect）：联动 component 值的自动设置
    - 基础字段：名称、组件、路由 path、图标、状态等
    - 按钮权限管理：内嵌 ElTable 展示/编辑/删除按钮权限，通过 AddButtonPermission 抽屉新增
    - 开关配置：隐藏、始终显示、清除缓存、面包屑、固定标签、隐藏标签、可跳转
  核心模式：
    - 使用 useForm Hook 管理表单
    - setSchema 动态修改表单项属性（如禁用/启用）
    - 权限列表使用 ElTable + 行内编辑（点击编辑按钮切换为 Input）
    - 通过 AddButtonPermission 子组件（ElDrawer）新增权限项
-->
<script setup lang="tsx">
// Form 表单组件和类型
import { Form, FormSchema } from '@/components/Form'
// useForm Hook
import { useForm } from '@/hooks/web/useForm'
// Vue API
import { PropType, reactive, watch, ref, unref } from 'vue'
// 表单验证 Hook
import { useValidator } from '@/hooks/web/useValidator'
// 国际化 Hook
import { useI18n } from '@/hooks/web/useI18n'
// API 函数：获取菜单列表（用于父级菜单 TreeSelect 的数据源）
import { getMenuListApi } from '@/api/menu'
// Element Plus 组件：ElButton 按钮，ElInput 输入框，ElPopconfirm 确认弹窗，ElTable/ElTableColumn 表格，ElTag 标签
import { ElButton, ElInput, ElPopconfirm, ElTable, ElTableColumn, ElTag } from 'element-plus'
// 子组件：新增按钮权限的抽屉面板
import AddButtonPermission from './AddButtonPermission.vue'
// BaseButton 项目按钮组件
import { BaseButton } from '@/components/Button'
// lodash-es 工具库：深拷贝
import { cloneDeep } from 'lodash-es'

const { t } = useI18n()
const { required } = useValidator()

// ===== Props =====
const props = defineProps({
  currentRow: {
    type: Object as PropType<any>,
    default: () => null
  }
})

// ===== 权限列表操作 =====
// handleClose: 删除权限项（Popconfirm 确认后触发）
const handleClose = async (tag: any) => {
  const formData = await getFormData()
  // 从 permissionList 中过滤掉要删除的项
  setValues({
    permissionList: formData?.permissionList?.filter((v: any) => v.value !== tag.value)
  })
}

// handleEdit: 开始编辑某行权限，将行数据存入 permissionEditingRow
const handleEdit = async (row: any) => {
  // 深拷贝当前行数据到编辑行，避免直接修改原始数据
  permissionEditingRow.value = { ...row }
}

// handleSave: 保存编辑的权限行
const handleSave = async () => {
  const formData = await getFormData()
  // 在 permissionList 中找到正在编辑的行并替换
  const index = formData?.permissionList?.findIndex((x) => x.id === permissionEditingRow.value.id)
  if (index !== -1) {
    formData.permissionList[index] = { ...permissionEditingRow.value }
    permissionEditingRow.value = null // 重置编辑状态
  }
}

// showDrawer: 控制 AddButtonPermission 抽屉的显示
const showDrawer = ref(false)
// permissionEditingRow: 存储正在编辑的权限行数据（id, value, label）
const permissionEditingRow = ref<any>(null)

// ===== 表单字段 Schema =====
const formSchema = reactive<FormSchema[]>([
  // 1. 菜单类型：RadioButton（目录/菜单）
  {
    field: 'type',
    label: '菜单类型',
    component: 'RadioButton', // 单选按钮组
    value: 0, // 默认值为 0（目录）
    colProps: { span: 24 },
    componentProps: {
      options: [
        { label: '目录', value: 0 }, // 目录：无组件，只有子路由
        { label: '菜单', value: 1 } // 菜单：有实际组件
      ],
      // on.change: 类型切换时的联动逻辑
      on: {
        change: async (val: number) => {
          const formData = await getFormData()
          if (val === 1) {
            // 切换到"菜单"：启用 component 字段
            setSchema([{ field: 'component', path: 'componentProps.disabled', value: false }])
            setValues({ component: unref(cacheComponent) })
          } else {
            // 切换到"目录"：禁用 component 字段
            setSchema([{ field: 'component', path: 'componentProps.disabled', value: true }])
            // 根据是否有父级设置不同的占位符
            if (formData.parentId === void 0) {
              setValues({ component: '#' }) // 顶级目录
            } else {
              setValues({ component: '##' }) // 子目录
            }
          }
        }
      }
    }
  },
  // 2. 父级菜单：TreeSelect 树形下拉选择器
  {
    field: 'parentId',
    label: '父级菜单',
    component: 'TreeSelect',
    componentProps: {
      nodeKey: 'id',
      props: {
        label: 'title',
        value: 'id',
        children: 'children'
      },
      highlightCurrent: true,
      expandOnClickNode: false,
      checkStrictly: true,
      checkOnClickNode: true,
      clearable: true,
      // 选择父级时联动更新 component 值
      on: {
        change: async (val: number) => {
          const formData = await getFormData()
          if (val && formData.type === 0) {
            setValues({ component: '##' }) // 选择了父级的目录 -> 子目录
          } else if (!val && formData.type === 0) {
            setValues({ component: '#' }) // 没选父级的目录 -> 顶级目录
          } else if (formData.type === 1) {
            setValues({ component: unref(cacheComponent) ?? '' }) // 菜单类型 -> 恢复缓存的组件路径
          }
        }
      }
    },
    // optionApi: 动态获取菜单树作为选项
    optionApi: async () => {
      const res = await getMenuListApi()
      return res.data.list || []
    }
  },
  // 3. 菜单名称
  {
    field: 'meta.title',
    label: t('menu.menuName'),
    component: 'Input'
  },
  // 4. 组件路径
  {
    field: 'component',
    label: '组件',
    component: 'Input',
    value: '#',
    componentProps: {
      disabled: true, // 默认禁用，由类型切换控制
      placeholder: '#为顶级目录，##为子目录',
      on: {
        change: (val: string) => {
          cacheComponent.value = val // 缓存用户输入的组件路径
        }
      }
    }
  },
  // 5. 组件名称（路由 name）
  {
    field: 'name',
    label: t('menu.name'),
    component: 'Input'
  },
  // 6. 图标
  {
    field: 'meta.icon',
    label: t('menu.icon'),
    component: 'Input'
  },
  // 7. 路由路径
  {
    field: 'path',
    label: t('menu.path'),
    component: 'Input'
  },
  // 8. 高亮菜单（侧边栏激活的菜单路径）
  {
    field: 'meta.activeMenu',
    label: t('menu.activeMenu'),
    component: 'Input'
  },
  // 9. 状态（启用/禁用）
  {
    field: 'status',
    label: t('menu.status'),
    component: 'Select',
    componentProps: {
      options: [
        { label: t('userDemo.disable'), value: 0 },
        { label: t('userDemo.enable'), value: 1 }
      ]
    }
  },
  // 10. 按钮权限：自定义渲染区域
  {
    field: 'permissionList',
    label: t('menu.permission'),
    component: 'CheckboxGroup',
    colProps: { span: 24 },
    formItemProps: {
      slots: {
        default: (data: any) => (
          <>
            {/* 添加权限按钮：打开抽屉 */}
            <BaseButton
              class="m-t-5px"
              type="primary"
              size="small"
              onClick={() => (showDrawer.value = true)}
            >
              添加权限
            </BaseButton>
            {/* 权限列表表格：展示当前所有权限项，支持行内编辑和删除 */}
            <ElTable data={data?.permissionList}>
              <ElTableColumn type="index" prop="id" />
              <ElTableColumn
                prop="value"
                label="Value"
                v-slots={{
                  default: ({ row }: any) =>
                    // 编辑模式：显示 Input；非编辑模式：显示文本
                    permissionEditingRow.value && permissionEditingRow.value.id === row.id ? (
                      <ElInput v-model={permissionEditingRow.value.value} size="small" />
                    ) : (
                      <span>{row.value}</span>
                    )
                }}
              />
              <ElTableColumn
                prop="label"
                label="Label"
                v-slots={{
                  default: ({ row }: any) =>
                    permissionEditingRow.value && permissionEditingRow.value.id === row.id ? (
                      <ElInput v-model={permissionEditingRow.value.label} size="small" />
                    ) : (
                      <ElTag class="mr-1" key={row.value}>
                        {row.label}
                      </ElTag>
                    )
                }}
              />
              <ElTableColumn
                label="Operations"
                width="180"
                v-slots={{
                  default: ({ row }: any) =>
                    permissionEditingRow.value && permissionEditingRow.value.id === row.id ? (
                      // 编辑中：显示"确定"按钮
                      <ElButton size="small" type="primary" onClick={handleSave}>
                        确定
                      </ElButton>
                    ) : (
                      <>
                        {/* 非编辑中：显示"编辑"和"删除"按钮 */}
                        <ElButton size="small" type="primary" onClick={() => handleEdit(row)}>
                          编辑
                        </ElButton>
                        <ElPopconfirm
                          title="Are you sure to delete this?"
                          onConfirm={() => handleClose(row)}
                        >
                          {{
                            reference: () => (
                              <ElButton size="small" type="danger">
                                删除
                              </ElButton>
                            )
                          }}
                        </ElPopconfirm>
                      </>
                    )
                }}
              />
            </ElTable>
          </>
        )
      }
    }
  },
  // 11-17: 各开关配置项
  { field: 'meta.hidden', label: t('menu.hidden'), component: 'Switch' },
  { field: 'meta.alwaysShow', label: t('menu.alwaysShow'), component: 'Switch' },
  { field: 'meta.noCache', label: t('menu.noCache'), component: 'Switch' },
  { field: 'meta.breadcrumb', label: t('menu.breadcrumb'), component: 'Switch' },
  { field: 'meta.affix', label: t('menu.affix'), component: 'Switch' },
  { field: 'meta.noTagsView', label: t('menu.noTagsView'), component: 'Switch' },
  { field: 'meta.canTo', label: t('menu.canTo'), component: 'Switch' }
])

// ===== 验证规则 =====
const rules = reactive({
  component: [required()],
  path: [required()],
  'meta.title': [required()]
})

// ===== useForm Hook =====
const { formRegister, formMethods } = useForm()
const { setValues, getFormData, getElFormExpose, setSchema } = formMethods

// ===== submit 方法 =====
const submit = async () => {
  const elForm = await getElFormExpose()
  const valid = await elForm?.validate().catch((err) => {
    console.log(err)
  })
  if (valid) {
    const formData = await getFormData()
    return formData
  }
}

// ===== 组件路径缓存 =====
// cacheComponent: 当 type 在"目录"和"菜单"间切换时，缓存用户输入的组件路径
const cacheComponent = ref('')

// ===== 监听 currentRow 变化 =====
watch(
  () => props.currentRow,
  (value) => {
    if (!value) return
    const currentRow = cloneDeep(value) // 深拷贝避免修改原始数据
    cacheComponent.value = currentRow.type === 1 ? currentRow.component : ''

    // 根据 parentId 决定 component 的禁用状态
    if (currentRow.parentId === 0) {
      // 顶级菜单：禁用 component（显示 #）
      setSchema([{ field: 'component', path: 'componentProps.disabled', value: true }])
    } else {
      setSchema([{ field: 'component', path: 'componentProps.disabled', value: false }])
    }

    // 根据 type 决定 component 的禁用状态
    if (currentRow.type === 1) {
      setSchema([{ field: 'component', path: 'componentProps.disabled', value: false }])
    } else {
      setSchema([{ field: 'component', path: 'componentProps.disabled', value: true }])
    }

    setValues(currentRow) // 回填表单数据
  },
  {
    deep: true,
    immediate: true
  }
)

// ===== 暴露方法 =====
defineExpose({
  submit
})

// ===== 新增权限确认 =====
// confirm: AddButtonPermission 抽屉确认时触发，将新权限项追加到 permissionList
const confirm = async (data: any) => {
  const formData = await getFormData()
  setValues({
    permissionList: [...(formData?.permissionList || []), data]
  })
}
</script>

<template>
  <!-- Form 表单组件（自动渲染所有 schema 字段） -->
  <Form :rules="rules" @register="formRegister" :schema="formSchema" />
  <!-- AddButtonPermission 抽屉组件：v-model 控制显隐，@confirm 接收新增的权限数据 -->
  <AddButtonPermission v-model="showDrawer" @confirm="confirm" />
</template>
