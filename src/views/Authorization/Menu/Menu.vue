<!--
  Menu.vue - 菜单管理页面 (RBAC 菜单管理)
  功能：展示菜单列表（树形表格），支持搜索、新增/编辑/查看菜单
  核心模式：
    - 使用 useTable Hook 管理数据加载（菜单数据本身就是树形结构，不分页）
    - Table 组件配合 default-expand-all 展开所有行
    - Dialog 弹窗内使用 Write.vue（含菜单类型切换、父级选择、按钮权限管理）或 Detail.vue
-->
<script setup lang="tsx">
// reactive: 响应式对象/数组；ref: 响应式引用；unref: 取原始值
import { reactive, ref, unref } from 'vue'
// API 函数：获取菜单列表
import { getMenuListApi } from '@/api/menu'
// useTable Hook
import { useTable } from '@/hooks/web/useTable'
// 国际化 Hook
import { useI18n } from '@/hooks/web/useI18n'
// Table 表格组件和列配置类型
import { Table, TableColumn } from '@/components/Table'
// ElTag 标签组件：显示启用/禁用状态
import { ElTag } from 'element-plus'
// Icon 图标组件：显示菜单图标
import { Icon } from '@/components/Icon'
// Search 搜索组件
import { Search } from '@/components/Search'
// FormSchema 类型
import { FormSchema } from '@/components/Form'
// ContentWrap 内容包裹容器
import { ContentWrap } from '@/components/ContentWrap'
// 子组件
import Write from './components/Write.vue'
import Detail from './components/Detail.vue'
// Dialog 弹窗组件
import { Dialog } from '@/components/Dialog'
// BaseButton 按钮组件
import { BaseButton } from '@/components/Button'

const { t } = useI18n()

// ===== useTable Hook =====
const { tableRegister, tableState, tableMethods } = useTable({
  fetchDataApi: async () => {
    const res = await getMenuListApi()
    return {
      list: res.data.list || [] // 菜单是树形结构，不分页，所以不返回 total
    }
  }
})

// dataList: 菜单树数据，loading: 加载状态
const { dataList, loading } = tableState
const { getList } = tableMethods

// ===== 表格列配置 =====
const tableColumns = reactive<TableColumn[]>([
  // 行号
  {
    field: 'index',
    label: t('userDemo.index'),
    type: 'index'
  },
  // 菜单名称（显示 meta.title）
  {
    field: 'meta.title',
    label: t('menu.menuName'),
    slots: {
      default: (data: any) => {
        const title = data.row.meta.title
        return <>{title}</>
      }
    }
  },
  // 图标（显示 meta.icon 对应的图标）
  {
    field: 'meta.icon',
    label: t('menu.icon'),
    slots: {
      default: (data: any) => {
        const icon = data.row.meta.icon
        if (icon) {
          return (
            <>
              <Icon icon={icon} />
            </>
          )
        } else {
          return null
        }
      }
    }
  },
  // 组件路径：'#' 表示顶级目录，'##' 表示子目录，其他为实际组件路径
  {
    field: 'component',
    label: t('menu.component'),
    slots: {
      default: (data: any) => {
        const component = data.row.component
        return <>{component === '#' ? '顶级目录' : component === '##' ? '子目录' : component}</>
      }
    }
  },
  // 路由路径
  {
    field: 'path',
    label: t('menu.path')
  },
  // 状态（启用/禁用）
  {
    field: 'status',
    label: t('menu.status'),
    slots: {
      default: (data: any) => {
        return (
          <>
            <ElTag type={data.row.status === 0 ? 'danger' : 'success'}>
              {data.row.status === 1 ? t('userDemo.enable') : t('userDemo.disable')}
            </ElTag>
          </>
        )
      }
    }
  },
  // 操作列：编辑 / 详情 / 删除
  {
    field: 'action',
    label: t('userDemo.action'),
    width: 240,
    slots: {
      default: (data: any) => {
        const row = data.row
        return (
          <>
            <BaseButton type="primary" onClick={() => action(row, 'edit')}>
              {t('exampleDemo.edit')}
            </BaseButton>
            <BaseButton type="success" onClick={() => action(row, 'detail')}>
              {t('exampleDemo.detail')}
            </BaseButton>
            <BaseButton type="danger">{t('exampleDemo.del')}</BaseButton>
          </>
        )
      }
    }
  }
])

// ===== 搜索字段配置 =====
const searchSchema = reactive<FormSchema[]>([
  {
    field: 'meta.title', // 按菜单名称搜索（嵌套路径写法）
    label: t('menu.menuName'),
    component: 'Input'
  }
])

// ===== 搜索逻辑 =====
const searchParams = ref({})
const setSearchParams = (data: any) => {
  searchParams.value = data
  getList() // 触发重新加载
}

// ===== 弹窗控制 =====
const dialogVisible = ref(false)
const dialogTitle = ref('')

const currentRow = ref() // 当前操作的行数据
const actionType = ref('') // '' 新增 / 'edit' 编辑 / 'detail' 详情

const writeRef = ref<ComponentRef<typeof Write>>()

const saveLoading = ref(false)

// action: 点击编辑/详情按钮
const action = (row: any, type: string) => {
  dialogTitle.value = t(type === 'edit' ? 'exampleDemo.edit' : 'exampleDemo.detail')
  actionType.value = type
  currentRow.value = row
  dialogVisible.value = true
}

// AddAction: 点击新增按钮
const AddAction = () => {
  dialogTitle.value = t('exampleDemo.add')
  currentRow.value = undefined
  dialogVisible.value = true
  actionType.value = ''
}

// save: 保存按钮
const save = async () => {
  const write = unref(writeRef)
  const formData = await write?.submit()
  if (formData) {
    saveLoading.value = true
    // 模拟保存（实际应调用 API）
    setTimeout(() => {
      saveLoading.value = false
      dialogVisible.value = false
    }, 1000)
  }
}
</script>

<template>
  <ContentWrap>
    <!-- Search 搜索组件 -->
    <Search :schema="searchSchema" @reset="setSearchParams" @search="setSearchParams" />
    <!-- 新增按钮 -->
    <div class="mb-10px">
      <BaseButton type="primary" @click="AddAction">{{ t('exampleDemo.add') }}</BaseButton>
    </div>
    <!--
      Table 树形表格：
      default-expand-all 默认展开所有行（菜单树需要展开显示层级）
      node-key="id" 节点唯一标识
      不传 pagination 属性（树形数据不需要分页）
    -->
    <Table
      :columns="tableColumns"
      default-expand-all
      node-key="id"
      :data="dataList"
      :loading="loading"
      @register="tableRegister"
    />
  </ContentWrap>

  <!-- Dialog 弹窗 -->
  <Dialog v-model="dialogVisible" :title="dialogTitle">
    <!-- 新增/编辑：Write 子组件（包含菜单类型切换、父级选择、权限管理等复杂表单） -->
    <Write v-if="actionType !== 'detail'" ref="writeRef" :current-row="currentRow" />
    <!-- 详情：Detail 子组件 -->
    <Detail v-if="actionType === 'detail'" :current-row="currentRow" />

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
