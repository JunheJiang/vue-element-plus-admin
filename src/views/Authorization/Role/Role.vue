<!--
  Role.vue - 角色管理页面 (RBAC 角色管理)
  功能：展示角色列表，支持搜索、新增/编辑/查看角色，为角色分配菜单权限
  核心模式：
    - 使用 useTable Hook 管理表格数据加载
    - Search + Table 标准组合
    - Dialog 弹窗内使用 Write.vue（含 ElTree 菜单权限选择树）或 Detail.vue
    - 与 User.vue 不同：此处不使用 useCrudSchemas，而是手动定义 tableColumns 和 searchSchema
-->
<script setup lang="tsx">
// reactive: 声明响应式对象/数组；ref: 声明基础类型响应数据；unref: 安全取 ref 的原始值
import { reactive, ref, unref } from 'vue'
// API 函数：获取角色列表
import { getRoleListApi } from '@/api/role'
// useTable Hook：封装表格数据加载、分页、生命周期管理
import { useTable } from '@/hooks/web/useTable'
// 国际化 Hook
import { useI18n } from '@/hooks/web/useI18n'
// Table 表格组件和列配置类型
import { Table, TableColumn } from '@/components/Table'
// ElTag 标签组件：用于显示角色状态（启用/禁用）
import { ElTag } from 'element-plus'
// Search 搜索组件：根据 schema 自动渲染搜索表单
import { Search } from '@/components/Search'
// FormSchema 类型：搜索表单字段配置的类型
import { FormSchema } from '@/components/Form'
// ContentWrap 内容包裹容器
import { ContentWrap } from '@/components/ContentWrap'
// 子组件：Write 用于新增/编辑（含菜单权限树），Detail 用于详情
import Write from './components/Write.vue'
import Detail from './components/Detail.vue'
// Dialog 弹窗组件
import { Dialog } from '@/components/Dialog'
// BaseButton 基础按钮
import { BaseButton } from '@/components/Button'

// ===== 国际化 =====
const { t } = useI18n()

// ===== useTable Hook =====
// 配置 fetchDataApi 为获取角色列表的异步函数
const { tableRegister, tableState, tableMethods } = useTable({
  fetchDataApi: async () => {
    const res = await getRoleListApi()
    return {
      list: res.data.list || [],
      total: res.data.total
    }
  }
})

// 从 tableState 解构状态：dataList(数据列表), loading(加载中), total(总记录数)
const { dataList, loading, total } = tableState
// 从 tableMethods 解构方法：getList(重新加载数据)
const { getList } = tableMethods

// ===== 表格列配置 =====
// tableColumns: 手动定义所有列的配置数组
// 每个 TableColumn 包含 field(字段路径), label(标题), type(内置类型如 index), slots(自定义渲染) 等
const tableColumns = reactive<TableColumn[]>([
  // 行号列
  {
    field: 'index',
    label: t('userDemo.index'),
    type: 'index' // type: 'index' 自动渲染行号（1, 2, 3...）
  },
  // 角色名称列
  {
    field: 'roleName',
    label: t('role.roleName')
  },
  // 状态列：使用 ElTag 标签自定义渲染，status=0 为禁用(红色)，status=1 为启用(绿色)
  {
    field: 'status',
    label: t('menu.status'),
    // slots.default 使用 JSX 自定义渲染
    slots: {
      default: (data: any) => {
        // data 包含 { row: 当前行数据, column: 列配置, $index: 行索引 }
        return (
          <>
            {/* ElTag type: success(绿色) / danger(红色) / warning / info */}
            <ElTag type={data.row.status === 0 ? 'danger' : 'success'}>
              {data.row.status === 1 ? t('userDemo.enable') : t('userDemo.disable')}
            </ElTag>
          </>
        )
      }
    }
  },
  // 创建时间列
  {
    field: 'createTime',
    label: t('tableDemo.displayTime')
  },
  // 备注列
  {
    field: 'remark',
    label: t('userDemo.remark')
  },
  // 操作列：编辑 / 详情 / 删除 三个按钮
  {
    field: 'action',
    label: t('userDemo.action'),
    width: 240, // 固定宽度，防止按钮换行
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

// ===== 搜索配置 =====
// searchSchema: 搜索表单字段配置，只有一个 roleName(角色名称) 输入框
const searchSchema = reactive<FormSchema[]>([
  {
    field: 'roleName',
    label: t('role.roleName'),
    component: 'Input' // 使用 Input 输入框组件
  }
])

// searchParams: 搜索参数
const searchParams = ref({})
// setSearchParams: 搜索/重置时触发，重新加载表格数据
const setSearchParams = (data: any) => {
  searchParams.value = data
  getList()
}

// ===== 弹窗控制 =====
const dialogVisible = ref(false)
const dialogTitle = ref('')

const currentRow = ref() // 当前操作的行数据
const actionType = ref('') // '' 新增 / 'edit' 编辑 / 'detail' 详情

// writeRef: 引用 Write 子组件，用于调用 submit 方法
const writeRef = ref<ComponentRef<typeof Write>>()

const saveLoading = ref(false)

// action: 点击编辑/详情按钮时触发
const action = (row: any, type: string) => {
  dialogTitle.value = t(type === 'edit' ? 'exampleDemo.edit' : 'exampleDemo.detail')
  actionType.value = type
  currentRow.value = row
  dialogVisible.value = true
}

// AddAction: 点击新增按钮时触发
const AddAction = () => {
  dialogTitle.value = t('exampleDemo.add')
  currentRow.value = undefined
  dialogVisible.value = true
  actionType.value = ''
}

// save: 保存按钮点击处理
const save = async () => {
  const write = unref(writeRef)
  // 调用 Write 子组件的 submit 方法，获取表单验证后的数据
  const formData = await write?.submit()
  if (formData) {
    saveLoading.value = true
    // 模拟保存延迟（实际项目中应调用 API）
    setTimeout(() => {
      saveLoading.value = false
      dialogVisible.value = false
    }, 1000)
  }
}
</script>

<template>
  <ContentWrap>
    <!-- Search 搜索组件：根据 searchSchema 自动渲染搜索条件 -->
    <Search :schema="searchSchema" @reset="setSearchParams" @search="setSearchParams" />
    <!-- 操作按钮 -->
    <div class="mb-10px">
      <BaseButton type="primary" @click="AddAction">{{ t('exampleDemo.add') }}</BaseButton>
    </div>
    <!--
      Table 表格组件：
      :columns 列配置（含操作列的 JSX 渲染）
      :data 表格数据源
      :loading 加载状态指示
      @register 注册到 useTable Hook
      :pagination 分页配置（数据量较少时可能后端不分页）
    -->
    <Table
      :columns="tableColumns"
      default-expand-all
      node-key="id"
      :data="dataList"
      :loading="loading"
      :pagination="{
        total
      }"
      @register="tableRegister"
    />
  </ContentWrap>

  <!-- Dialog 弹窗 -->
  <Dialog v-model="dialogVisible" :title="dialogTitle">
    <!-- 新增/编辑模式：显示 Write 表单（含菜单权限树） -->
    <Write v-if="actionType !== 'detail'" ref="writeRef" :current-row="currentRow" />
    <!-- 详情模式：显示 Detail 只读视图 -->
    <Detail v-else :current-row="currentRow" />

    <!-- 弹窗底部按钮 -->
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
