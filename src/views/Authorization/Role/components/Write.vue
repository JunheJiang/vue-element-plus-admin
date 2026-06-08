<!--
  Write.vue - 角色新增/编辑表单子组件
  功能：角色表单 + 菜单权限树（ElTree + ElCheckboxGroup）
  核心模式：
    - 使用 Form 组件渲染基础字段（角色名、状态）
    - 自定义菜单权限字段：左侧 ElTree 显示菜单层级（带复选框），右侧 ElCheckboxGroup 显示当前选中菜单的按钮权限
    - 编辑时回填：遍历 currentRow.menu 树，与全量菜单树对比，设置节点勾选状态和按钮权限
    - 提交时：通过 getCheckedKeys 获取勾选的菜单 ID，filter 过滤出完整的菜单树数据
-->
<script setup lang="tsx">
// Form 表单组件
import { Form, FormSchema } from '@/components/Form'
// useForm Hook
import { useForm } from '@/hooks/web/useForm'
// Vue API：PropType 类型定义，reactive 响应式对象，watch 监听，ref 响应式引用，unref 取值，nextTick DOM 更新后回调
import { PropType, reactive, watch, ref, unref, nextTick } from 'vue'
// 表单验证 Hook
import { useValidator } from '@/hooks/web/useValidator'
// 国际化 Hook
import { useI18n } from '@/hooks/web/useI18n'
// Element Plus 组件：ElTree 树形控件（显示菜单层级），ElCheckboxGroup/ElCheckbox 复选框组（显示按钮权限）
import { ElTree, ElCheckboxGroup, ElCheckbox } from 'element-plus'
// API 函数：获取菜单列表
import { getMenuListApi } from '@/api/menu'
// 工具函数：filter 遍历树并返回符合条件的节点组成的树；eachTree 遍历树的每个节点
import { filter, eachTree } from '@/utils/tree'
// 工具函数：findIndex 类似 Array.findIndex，在数组中查找符合条件的元素索引
import { findIndex } from '@/utils'

const { t } = useI18n()
const { required } = useValidator()

// ===== Props =====
// 只接收 currentRow，不接收 formSchema（此组件自己定义 formSchema）
const props = defineProps({
  currentRow: {
    type: Object as PropType<any>,
    default: () => null
  }
})

// ===== ElTree 引用 =====
// treeRef: 引用 ElTree 组件实例，用于调用 setChecked(设置勾选)、getCheckedKeys(获取勾选键) 等方法
const treeRef = ref<typeof ElTree>()

// ===== 自定义表单 Schema =====
// 注意：此组件不使用父组件传入的 schema，而是自行定义 formSchema
// 因为角色的"菜单权限"字段需要自定义 ElTree + ElCheckboxGroup 的交互，无法通过通用 schema 表达
const formSchema = ref<FormSchema[]>([
  // 角色名称（Input 输入框）
  {
    field: 'roleName',
    label: t('role.roleName'),
    component: 'Input'
  },
  // 状态（Select 下拉选择）
  {
    field: 'status',
    label: t('menu.status'),
    component: 'Select',
    componentProps: {
      options: [
        { label: t('userDemo.disable'), value: 0 }, // 禁用
        { label: t('userDemo.enable'), value: 1 } // 启用
      ]
    }
  },
  // 菜单权限（自定义渲染区域）
  {
    field: 'menu',
    label: t('role.menu'),
    colProps: {
      span: 24 // 独占一行（不与其他字段并排）
    },
    // formItemProps.slots.default: 使用 JSX 自定义表单项的渲染内容
    formItemProps: {
      slots: {
        default: () => {
          return (
            <>
              <div class="flex w-full">
                {/* 左侧：菜单树（带复选框） */}
                <div class="flex-1">
                  <ElTree
                    ref={treeRef}
                    show-checkbox // 显示复选框
                    node-key="id" // 节点唯一标识
                    highlight-current // 高亮当前选中节点
                    check-strictly // 严格模式：父子节点勾选不联动（按钮权限需要精确控制）
                    expand-on-click-node={false}
                    data={treeData.value} // 树的数据源
                    onNode-click={nodeClick} // 点击节点时触发
                  >
                    {{
                      // 自定义节点显示：使用 meta.title 作为节点文本
                      default: (data) => {
                        return <span>{data.data.meta.title}</span>
                      }
                    }}
                  </ElTree>
                </div>
                {/* 右侧：当前选中菜单的按钮权限复选框 */}
                <div class="flex-1">
                  {unref(currentTreeData) && unref(currentTreeData)?.permissionList ? (
                    // ElCheckboxGroup 绑定到当前选中菜单的 meta.permission 数组
                    <ElCheckboxGroup v-model={unref(currentTreeData).meta.permission}>
                      {unref(currentTreeData)?.permissionList.map((v: any) => {
                        return <ElCheckbox label={v.value}>{v.label}</ElCheckbox>
                      })}
                    </ElCheckboxGroup>
                  ) : null}
                </div>
              </div>
            </>
          )
        }
      }
    }
  }
])

// ===== 树节点点击处理 =====
const currentTreeData = ref()
// nodeClick: ElTree 节点点击事件，记录当前点击的节点数据
const nodeClick = (treeData: any) => {
  currentTreeData.value = treeData
}

// ===== 验证规则 =====
const rules = reactive({
  roleName: [required()], // 角色名必填
  role: [required()], // 角色必填
  status: [required()] // 状态必填
})

// ===== useForm Hook =====
const { formRegister, formMethods } = useForm()
const { setValues, getFormData, getElFormExpose } = formMethods

// ===== 加载菜单树 =====
const treeData = ref([]) // 全量菜单树数据
const getMenuList = async () => {
  const res = await getMenuListApi()
  if (res) {
    treeData.value = res.data.list // 保存全量菜单树
    // 如果不是编辑模式，不进行回填操作
    if (!props.currentRow) return
    await nextTick() // 等待 ElTree 渲染完成

    // 编辑回填逻辑：
    // 1. 遍历当前角色已有的菜单权限（currentRow.menu），收集勾选的节点和按钮权限
    const checked: any[] = []
    eachTree(props.currentRow.menu, (v) => {
      checked.push({
        id: v.id,
        permission: v.meta?.permission || [] // 该菜单的按钮权限
      })
    })

    // 2. 将角色已有权限合并到全量菜单树的 meta 中
    eachTree(treeData.value, (v) => {
      const index = findIndex(checked, (item) => {
        return item.id === v.id
      })
      if (index > -1) {
        // 该节点是已勾选的菜单，将按钮权限写入 meta
        const meta = { ...(v.meta || {}) }
        meta.permission = checked[index].permission
        v.meta = meta
      }
    })

    // 3. 设置 ElTree 的勾选状态
    // setChecked(id, checked, deep) 第三个参数 false 表示不联动子节点
    for (const item of checked) {
      unref(treeRef)?.setChecked(item.id, true, false)
    }
  }
}
getMenuList() // 组件挂载时立即加载

// ===== submit 方法 =====
// 暴露给父组件，提交时获取表单数据 + 选中的菜单树
const submit = async () => {
  const elForm = await getElFormExpose()
  // 验证表单
  const valid = await elForm?.validate().catch((err) => {
    console.log(err)
  })
  if (valid) {
    const formData = await getFormData()
    // 获取 ElTree 中所有勾选的节点 ID
    const checkedKeys = unref(treeRef)?.getCheckedKeys() || []
    // 从全量菜单树中过滤出被勾选的节点，保留树形结构
    const data = filter(unref(treeData), (item: any) => {
      return checkedKeys.includes(item.id)
    })
    // 将过滤后的菜单树附加到表单数据中
    formData.menu = data || []
    return formData
  }
}

// ===== 监听 currentRow 变化 =====
watch(
  () => props.currentRow,
  (currentRow) => {
    if (!currentRow) return
    setValues(currentRow) // 回填基础字段（角色名、状态等）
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
</script>

<template>
  <!--
    Form 表单：
    :rules 验证规则
    @register 注册到 useForm Hook
    :schema 字段配置数组（含自定义的菜单权限树区域）
  -->
  <Form :rules="rules" @register="formRegister" :schema="formSchema" />
</template>
