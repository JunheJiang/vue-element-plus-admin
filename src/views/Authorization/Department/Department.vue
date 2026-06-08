<!--
  Department.vue - 部门管理页面 (RBAC 部门管理)
  功能：展示部门列表（表格），支持搜索、新增/编辑/查看部门，批量删除
  核心模式：
    - 使用 useTable Hook 管理表格数据加载和删除
    - 使用 useCrudSchemas 统一管理表格列、搜索表单、编辑表单、详情展示的字段配置
    - 与 User.vue 不同：此处不需要左侧部门树，直接展示表格
    - 部门的"所属部门"字段使用 TreeSelect 组件，可无级关联
-->
<script setup lang="tsx">
// 内容包裹容器
import { ContentWrap } from '@/components/ContentWrap'
// Search 搜索组件
import { Search } from '@/components/Search'
// Dialog 弹窗组件
import { Dialog } from '@/components/Dialog'
// 国际化 Hook
import { useI18n } from '@/hooks/web/useI18n'
// ElTag 标签组件：显示状态
import { ElTag } from 'element-plus'
// Table 表格组件
import { Table } from '@/components/Table'
// API 函数：getDepartmentApi 获取部门树（用于 TreeSelect），getDepartmentTableApi 获取分页列表，saveDepartmentApi 保存，deleteDepartmentApi 删除
import {
  getDepartmentApi,
  getDepartmentTableApi,
  saveDepartmentApi,
  deleteDepartmentApi
} from '@/api/department'
// 部门类型定义
import type { DepartmentItem } from '@/api/department/types'
// useTable Hook
import { useTable } from '@/hooks/web/useTable'
// Vue API
import { ref, unref, reactive } from 'vue'
// 子组件
import Write from './components/Write.vue'
import Detail from './components/Detail.vue'
// CRUD Schema 类型和 Hook
import { CrudSchema, useCrudSchemas } from '@/hooks/web/useCrudSchemas'
// BaseButton 按钮组件
import { BaseButton } from '@/components/Button'

// ===== 删除 ID 列表 =====
const ids = ref<string[]>([])

// ===== useTable Hook =====
const { tableRegister, tableState, tableMethods } = useTable({
  // fetchDataApi: 获取部门分页列表
  fetchDataApi: async () => {
    const { currentPage, pageSize } = tableState
    const res = await getDepartmentTableApi({
      pageIndex: unref(currentPage),
      pageSize: unref(pageSize),
      ...unref(searchParams) // 展开搜索参数
    })
    return {
      list: res.data.list,
      total: res.data.total
    }
  },
  // fetchDelApi: 批量删除部门
  fetchDelApi: async () => {
    const res = await deleteDepartmentApi(unref(ids))
    return !!res
  }
})
// 解构状态和方法
const { loading, dataList, total, currentPage, pageSize } = tableState
const { getList, getElTableExpose, delList } = tableMethods

// ===== 搜索逻辑 =====
const searchParams = ref({})
const setSearchParams = (params: any) => {
  searchParams.value = params
  getList()
}

const { t } = useI18n()

// ===== CRUD Schemas 配置 =====
// crudSchemas 定义该页面所有字段在 4 个场景下的行为：
// table: 表格列；search: 搜索表单；form: 编辑表单；detail: 详情展示
const crudSchemas = reactive<CrudSchema[]>([
  // 复选框列（批量选择）
  {
    field: 'selection',
    search: { hidden: true },
    form: { hidden: true },
    detail: { hidden: true },
    table: { type: 'selection' }
  },
  // 行号列
  {
    field: 'index',
    label: t('tableDemo.index'),
    type: 'index',
    search: { hidden: true },
    form: { hidden: true },
    detail: { hidden: true }
  },
  // 部门名称
  {
    field: 'id',
    label: t('userDemo.departmentName'),
    // 表格列：自定义渲染显示 departmentName
    table: {
      slots: {
        default: (data: any) => {
          return <>{data.row.departmentName}</>
        }
      }
    },
    // 编辑表单：使用 TreeSelect 树形下拉选择器（部门可无级关联，即选择上级部门）
    form: {
      component: 'TreeSelect',
      componentProps: {
        nodeKey: 'id',
        props: { label: 'departmentName' }
      },
      optionApi: async () => {
        const res = await getDepartmentApi()
        return res.data.list
      }
    },
    // 详情展示：显示 departmentName
    detail: {
      slots: {
        default: (data: any) => {
          return <>{data.departmentName}</>
        }
      }
    }
  },
  // 状态（启用/禁用）
  {
    field: 'status',
    label: t('userDemo.status'),
    search: { hidden: true },
    table: {
      slots: {
        default: (data: any) => {
          const status = data.row.status
          return (
            <>
              <ElTag type={status === 0 ? 'danger' : 'success'}>
                {status === 1 ? t('userDemo.enable') : t('userDemo.disable')}
              </ElTag>
            </>
          )
        }
      }
    },
    form: {
      component: 'Select',
      componentProps: {
        options: [
          { value: 0, label: t('userDemo.disable') },
          { value: 1, label: t('userDemo.enable') }
        ]
      }
    },
    detail: {
      slots: {
        default: (data: any) => {
          return (
            <>
              <ElTag type={data.status === 0 ? 'danger' : 'success'}>
                {data.status === 1 ? t('userDemo.enable') : t('userDemo.disable')}
              </ElTag>
            </>
          )
        }
      }
    }
  },
  // 创建时间
  {
    field: 'createTime',
    label: t('tableDemo.displayTime'),
    search: { hidden: true },
    form: { hidden: true }
  },
  // 备注（textarea 多行文本）
  {
    field: 'remark',
    label: t('userDemo.remark'),
    search: { hidden: true },
    form: {
      component: 'Input',
      componentProps: {
        type: 'textarea',
        rows: 5
      },
      colProps: { span: 24 }
    },
    detail: {
      slots: {
        default: (data: any) => {
          return <>{data.remark}</>
        }
      }
    }
  },
  // 操作列
  {
    field: 'action',
    width: '260px',
    label: t('tableDemo.action'),
    search: { hidden: true },
    form: { hidden: true },
    detail: { hidden: true },
    table: {
      slots: {
        default: (data: any) => {
          return (
            <>
              <BaseButton type="primary" onClick={() => action(data.row, 'edit')}>
                {t('exampleDemo.edit')}
              </BaseButton>
              <BaseButton type="success" onClick={() => action(data.row, 'detail')}>
                {t('exampleDemo.detail')}
              </BaseButton>
              <BaseButton type="danger" onClick={() => delData(data.row)}>
                {t('exampleDemo.del')}
              </BaseButton>
            </>
          )
        }
      }
    }
  }
])

// useCrudSchemas: 根据 crudSchemas 生成四套配置
// allSchemas 包含 searchSchema / formSchema / detailSchema / tableColumns
const { allSchemas } = useCrudSchemas(crudSchemas)

// ===== 弹窗控制 =====
const dialogVisible = ref(false)
const dialogTitle = ref('')

const currentRow = ref<DepartmentItem | null>(null)
const actionType = ref('') // '' 新增 / 'edit' 编辑 / 'detail' 详情

const AddAction = () => {
  dialogTitle.value = t('exampleDemo.add')
  currentRow.value = null
  dialogVisible.value = true
  actionType.value = ''
}

// ===== 删除逻辑 =====
const delLoading = ref(false)

const delData = async (row: DepartmentItem | null) => {
  const elTableExpose = await getElTableExpose()
  // 确定要删除的 ID 列表
  ids.value = row
    ? [row.id]
    : elTableExpose?.getSelectionRows().map((v: DepartmentItem) => v.id) || []
  delLoading.value = true
  // 调用 delList（内部调用 fetchDelApi）
  await delList(unref(ids).length).finally(() => {
    delLoading.value = false
  })
}

// action: 编辑/详情操作
const action = (row: DepartmentItem, type: string) => {
  dialogTitle.value = t(type === 'edit' ? 'exampleDemo.edit' : 'exampleDemo.detail')
  actionType.value = type
  currentRow.value = row
  dialogVisible.value = true
}

// ===== 保存逻辑 =====
const writeRef = ref<ComponentRef<typeof Write>>()

const saveLoading = ref(false)

const save = async () => {
  const write = unref(writeRef)
  const formData = await write?.submit()
  if (formData) {
    saveLoading.value = true
    const res = await saveDepartmentApi(formData)
      .catch(() => {})
      .finally(() => {
        saveLoading.value = false
      })
    if (res) {
      dialogVisible.value = false
      currentPage.value = 1
      getList() // 刷新列表
    }
  }
}
</script>

<template>
  <ContentWrap>
    <!-- Search 搜索组件（使用 allSchemas.searchSchema） -->
    <Search :schema="allSchemas.searchSchema" @search="setSearchParams" @reset="setSearchParams" />

    <!-- 操作按钮 -->
    <div class="mb-10px">
      <BaseButton type="primary" @click="AddAction">{{ t('exampleDemo.add') }}</BaseButton>
      <BaseButton :loading="delLoading" type="danger" @click="delData(null)">
        {{ t('exampleDemo.del') }}
      </BaseButton>
    </div>

    <!--
      Table 表格组件：
      v-model:pageSize / v-model:currentPage 双向绑定分页
      :columns 列配置（含状态 ElTag 和操作按钮的 JSX 渲染）
      @register 注册到 useTable Hook
    -->
    <Table
      v-model:pageSize="pageSize"
      v-model:currentPage="currentPage"
      :columns="allSchemas.tableColumns"
      :data="dataList"
      :loading="loading"
      :pagination="{ total: total }"
      @register="tableRegister"
    />
  </ContentWrap>

  <!-- Dialog 弹窗 -->
  <Dialog v-model="dialogVisible" :title="dialogTitle">
    <Write
      v-if="actionType !== 'detail'"
      ref="writeRef"
      :form-schema="allSchemas.formSchema"
      :current-row="currentRow"
    />
    <Detail
      v-if="actionType === 'detail'"
      :detail-schema="allSchemas.detailSchema"
      :current-row="currentRow"
    />

    <template #footer>
      <BaseButton
        v-if="actionType !== 'detail'"
        type="primary"
        :loading="saveLoading"
        @click="save"
      >
        {{ t('exampleDemo.save') }}
      </BaseButton>
      <BaseButton @click="dialogVisible = false">{{ t('dialogDemo.close') }}</BaseButton>
    </template>
  </Dialog>
</template>
