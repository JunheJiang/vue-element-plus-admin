<!--
  User.vue - 用户管理页面 (RBAC 用户管理)
  功能：左侧部门树 + 右侧用户表格的经典布局，支持按部门筛选用户、搜索、新增/编辑/删除用户
  核心模式：
    - 左侧 ElTree 展示部门层级，点击部门时切换 currentNodeKey 触发重新加载用户列表
    - 右侧 Table 展示该部门下的用户，配合 Search 组件进行筛选
    - Dialog 弹窗内使用 Write.vue（新增/编辑）或 Detail.vue（查看）子组件
    - 通过 useTable 和 useCrudSchemas 两个 Hook 减少模板代码
-->
<script setup lang="tsx">
// 内容包裹容器：提供内边距和背景，统一页面卡片风格
import { ContentWrap } from '@/components/ContentWrap'
// 国际化 Hook：返回 t 函数用于多语言翻译
import { useI18n } from '@/hooks/web/useI18n'
// 表格组件：封装了 el-table + 分页 + 加载状态
import { Table } from '@/components/Table'
// Vue 响应式 API：ref 声明基本类型响应数据，unref 安全取值，nextTick DOM 更新后回调，watch 监听变化，reactive 声明对象/数组响应数据
import { ref, unref, nextTick, watch, reactive } from 'vue'
// Element Plus 组件：ElTree 树形控件展示部门，ElInput 搜索框，ElDivider 分割线
import { ElTree, ElInput, ElDivider } from 'element-plus'
// API 函数：获取部门列表、按部门 ID 查用户、保存用户、按 ID 删除用户
import { getDepartmentApi, getUserByIdApi, saveUserApi, deleteUserByIdApi } from '@/api/department'
// TypeScript 类型：部门项、部门用户项
import type { DepartmentItem, DepartmentUserItem } from '@/api/department/types'
// 表格 Hook：封装表格数据加载、分页、删除的通用逻辑
import { useTable } from '@/hooks/web/useTable'
// Search 组件：根据传入的 schema 自动渲染搜索表单
import { Search } from '@/components/Search'
// 引入子组件：Write 用于新增/编辑表单，Detail 用于详情展示
import Write from './components/Write.vue'
import Detail from './components/Detail.vue'
// Dialog 组件：封装 el-dialog，提供 v-model 控制显隐
import { Dialog } from '@/components/Dialog'
// API 函数：获取角色列表，用于在表单中以下拉框形式选择角色
import { getRoleListApi } from '@/api/role'
// CRUD Schema 类型定义和 Hook：统一管理表格列、搜索表单、编辑表单、详情展示的字段配置
import { CrudSchema, useCrudSchemas } from '@/hooks/web/useCrudSchemas'
// 基础按钮组件：封装 el-button，统一项目按钮样式
import { BaseButton } from '@/components/Button'

// ===== 国际化 =====
// t 函数用于将 key 翻译为当前语言的文本，如 t('userDemo.username') 输出 '用户名'
const { t } = useI18n()

// ===== useTable Hook：表格核心逻辑 =====
// tableRegister: 将 Table 组件注册到 Hook 中，使 Hook 能控制表格实例
// tableState: 包含表格所有状态：total(总条数), loading(加载中), dataList(数据列表), pageSize(每页条数), currentPage(当前页码)
// tableMethods: 包含表格操作方法：getList(加载数据), getElTableExpose(获取 el-table 实例), delList(执行删除)
// useTable 接受一个配置对象，核心是 fetchDataApi 和可选的 fetchDelApi
const { tableRegister, tableState, tableMethods } = useTable({
  // fetchDataApi: 获取表格数据的异步函数，必须返回 { list, total } 格式
  fetchDataApi: async () => {
    // 从 tableState 解构当前分页信息：pageSize(每页条数), currentPage(当前页码)
    const { pageSize, currentPage } = tableState
    // 调用 API 获取当前部门下的用户列表，传入部门 ID(currentNodeKey)、分页参数和搜索条件
    const res = await getUserByIdApi({
      id: unref(currentNodeKey), // 当前选中的部门 ID，unref() 从 ref 对象中取出原始值
      pageIndex: unref(currentPage), // 当前页码
      pageSize: unref(pageSize), // 每页条数
      ...unref(searchParams) // 展开搜索参数，如用户名等
    })
    // 返回表格需要的数据格式：list 为数据数组，total 为总记录数
    return {
      list: res.data.list || [],
      total: res.data.total || 0
    }
  },
  // fetchDelApi: 执行删除的异步函数（可选），参数为 ids 数组
  fetchDelApi: async () => {
    // 调用删除 API，传入当前选中的 id 列表
    const res = await deleteUserByIdApi(unref(ids))
    return !!res // 转换为布尔值表示删除是否成功
  }
})
// 从 tableState 解构出各个响应式状态，方便在模板中直接使用
// total: 总记录数，loading: 加载状态布尔值，dataList: 表格数据数组
// pageSize: 每页显示的条数，currentPage: 当前页码
const { total, loading, dataList, pageSize, currentPage } = tableState
// 从 tableMethods 解构出操作方法
// getList: 重新加载表格数据，getElTableExpose: 获取 el-table 底层实例，delList: 执行批量删除
const { getList, getElTableExpose, delList } = tableMethods

// ===== CRUD Schemas 配置 =====
// crudSchemas 定义了表格、搜索表单、编辑表单、详情展示四个场景下的字段配置
// 每个字段(CrudSchema)通过 field(字段名)、label(标签文本) 以及 search/form/detail/table 四个子配置
// 分别控制该字段在搜索表单、编辑表单、详情展示、表格列中的行为
// useCrudSchemas 会根据这些配置自动生成 allSchemas，其中包含：
//   - allSchemas.searchSchema: 搜索表单的 schema
//   - allSchemas.formSchema: 编辑表单的 schema
//   - allSchemas.detailSchema: 详情展示的 schema
//   - allSchemas.tableColumns: 表格列的配置
const crudSchemas = reactive<CrudSchema[]>([
  // 第 1 列：复选框选择列 (用于批量操作)
  {
    field: 'selection', // 字段名固定为 selection
    search: { hidden: true }, // 搜索表单中隐藏
    form: { hidden: true }, // 编辑表单中隐藏
    detail: { hidden: true }, // 详情中隐藏
    table: { type: 'selection' } // 表格中渲染为复选框列
  },
  // 第 2 列：行号索引列
  {
    field: 'index',
    label: t('userDemo.index'), // 列标题，如 "序号"
    form: { hidden: true },
    search: { hidden: true },
    detail: { hidden: true },
    table: { type: 'index' } // 表格中渲染为行号列（从 1 开始递增）
  },
  // 第 3 列：用户名
  {
    field: 'username', // 对应后端数据字段
    label: t('userDemo.username') // 列标题，如 "用户名"
    // 未指定 search/form/detail/table 配置，默认在表格列和详情中显示，搜索和表单中自动推断
  },
  // 第 4 列：账号
  {
    field: 'account',
    label: t('userDemo.account')
  },
  // 第 5 列：所属部门
  {
    field: 'department.id', // 支持点号路径，对应嵌套对象如 { department: { id: ... } }
    label: t('userDemo.department'),
    detail: { hidden: true }, // 详情中隐藏（因为详情中不展示此字段）
    search: { hidden: true }, // 搜索中隐藏
    form: {
      // 编辑表单中使用 TreeSelect 组件（树形下拉选择器）
      component: 'TreeSelect',
      componentProps: {
        nodeKey: 'id', // 树节点唯一标识
        props: { label: 'departmentName' } // 树节点显示的文本字段
      },
      // optionApi: 动态获取树形选项数据的异步函数
      optionApi: async () => {
        const res = await getDepartmentApi()
        return res.data.list // 返回部门列表作为树的数据源
      }
    },
    table: { hidden: true } // 表格列中隐藏（因为左侧已有部门树，不必重复显示）
  },
  // 第 6 列：角色
  {
    field: 'role',
    label: t('userDemo.role'),
    search: { hidden: true },
    form: {
      component: 'Select', // 使用下拉选择器
      value: [], // 默认值为空数组（支持多选）
      componentProps: {
        multiple: true, // 开启多选模式
        collapseTags: true, // 选中项过多时折叠显示
        maxCollapseTags: 1 // 最多显示 1 个标签
      },
      // optionApi: 从后端获取角色列表作为选项
      optionApi: async () => {
        const res = await getRoleListApi()
        // 将 API 返回的角色列表映射为 { label, value } 格式供 Select 使用
        return res.data?.list?.map((v) => ({
          label: v.roleName,
          value: v.id
        }))
      }
    }
  },
  // 第 7 列：邮箱
  {
    field: 'email',
    label: t('userDemo.email'),
    form: { component: 'Input' }, // 编辑表单中使用 Input 输入框
    search: { hidden: true }
  },
  // 第 8 列：创建时间
  {
    field: 'createTime',
    label: t('userDemo.createTime'),
    form: { component: 'Input' },
    search: { hidden: true }
  },
  // 第 9 列：操作按钮（编辑/详情/删除）
  {
    field: 'action',
    label: t('userDemo.action'),
    form: { hidden: true },
    detail: { hidden: true },
    search: { hidden: true },
    table: {
      width: 240, // 操作列固定宽度
      // slots.default: 使用 JSX/TSX 渲染自定义内容（Vue 3 中 <script setup lang="tsx"> 支持 JSX）
      // data 参数包含 { row, column, $index }，其中 row 为当前行数据
      slots: {
        default: (data: any) => {
          const row = data.row as DepartmentUserItem
          return (
            <>
              {/* 编辑按钮：点击调用 action(row, 'edit') */}
              <BaseButton type="primary" onClick={() => action(row, 'edit')}>
                {t('exampleDemo.edit')}
              </BaseButton>
              {/* 详情按钮：点击调用 action(row, 'detail') */}
              <BaseButton type="success" onClick={() => action(row, 'detail')}>
                {t('exampleDemo.detail')}
              </BaseButton>
              {/* 删除按钮：点击调用 delData(row) */}
              <BaseButton type="danger" onClick={() => delData(row)}>
                {t('exampleDemo.del')}
              </BaseButton>
            </>
          )
        }
      }
    }
  }
])

// useCrudSchemas: 根据 crudSchemas 配置生成四套 schema（searchSchema / formSchema / detailSchema / tableColumns）
// allSchemas 是一个计算后的结果，可直接传给 Search/Table/Write/Detail 等组件
const { allSchemas } = useCrudSchemas(crudSchemas)

// ===== 搜索逻辑 =====
// searchParams: 存储搜索表单提交的参数，传递给 getList 时一并传给 API
const searchParams = ref({})
// setSearchParams: 搜索或重置时触发，重置到第 1 页并重新加载表格数据
const setSearchParams = (params: any) => {
  currentPage.value = 1
  searchParams.value = params
  getList() // 触发 useTable 的 fetchDataApi
}

// ===== 左侧部门树逻辑 =====
// treeEl: 引用 ElTree 组件实例，通过 ref 获取后可以调用其方法（如 setCurrentKey, filter）
const treeEl = ref<typeof ElTree>()

// currentNodeKey: 当前选中的部门节点 ID，用于筛选该部门下的用户
const currentNodeKey = ref('')
// departmentList: 部门树的数据源
const departmentList = ref<DepartmentItem[]>([])
// fetchDepartment: 加载部门树数据并默认选中第一个部门的第一个子节点
const fetchDepartment = async () => {
  const res = await getDepartmentApi()
  departmentList.value = res.data.list
  // 默认选中第一个有子节点的部门的第一个子节点
  currentNodeKey.value =
    (res.data.list[0] && res.data.list[0]?.children && res.data.list[0].children[0].id) || ''
  // nextTick: 等待 DOM 更新完成后设置树的高亮
  await nextTick()
  unref(treeEl)?.setCurrentKey(currentNodeKey.value) // 设置默认选中节点
}
fetchDepartment() // 组件挂载时立即加载部门树

// currentDepartment: 部门搜索框的输入值，用于在部门树中过滤
const currentDepartment = ref('')
// watch: 监听部门搜索框的值变化，调用 ElTree 的 filter 方法过滤树节点
watch(
  () => currentDepartment.value,
  (val) => {
    unref(treeEl)!.filter(val)
  }
)

// currentChange: ElTree 的 @current-change 事件回调，点击树节点时触发
const currentChange = (data: DepartmentItem) => {
  currentNodeKey.value = data.id // 更新当前选中节点 ID
  currentPage.value = 1 // 重置到第 1 页
  getList() // 按新部门重新加载用户列表
}

// filterNode: ElTree 的 filter-node-method 属性，定义节点过滤规则
// 输入 departmentName 中是否包含搜索关键字
const filterNode = (value: string, data: DepartmentItem) => {
  if (!value) return true // 搜索为空显示全部
  return data.departmentName.includes(value) // 部门名包含关键字则显示
}

// ===== 弹窗控制 =====
// dialogVisible: 控制 Dialog 弹窗的显示/隐藏
const dialogVisible = ref(false)
// dialogTitle: 弹窗标题，根据操作类型显示 "新增"/"编辑"/"详情"
const dialogTitle = ref('')

// currentRow: 当前操作的行数据，传递给 Write/Detail 子组件
const currentRow = ref<DepartmentUserItem>()
// actionType: 操作类型，''(新增) / 'edit'(编辑) / 'detail'(详情)
const actionType = ref('')

// AddAction: 点击"新增"按钮时触发，清空行数据、设置标题为"新增"
const AddAction = () => {
  dialogTitle.value = t('exampleDemo.add')
  currentRow.value = undefined
  dialogVisible.value = true
  actionType.value = ''
}

// ===== 删除逻辑 =====
const delLoading = ref(false)
// ids: 存储要删除的用户 ID 列表
const ids = ref<string[]>([])

// delData: 删除用户，如果传入了 row 则删除该行，否则删除表格中选中的行
const delData = async (row?: DepartmentUserItem) => {
  // 获取 el-table 实例
  const elTableExpose = await getElTableExpose()
  // 确定删除的 ID 列表：单行删除或多选批量删除
  ids.value = row
    ? [row.id] // 单行删除
    : elTableExpose?.getSelectionRows().map((v: DepartmentUserItem) => v.id) || [] // 多选删除
  delLoading.value = true

  // 调用 delList 方法（来自 useTable），内部会调用 fetchDelApi 并刷新列表
  await delList(unref(ids).length).finally(() => {
    delLoading.value = false
  })
}

// action: 点击"编辑"或"详情"按钮时触发
const action = (row: DepartmentUserItem, type: string) => {
  dialogTitle.value = t(type === 'edit' ? 'exampleDemo.edit' : 'exampleDemo.detail')
  actionType.value = type
  // 复制行数据并附带当前选中的部门信息
  currentRow.value = { ...row, department: unref(treeEl)?.getCurrentNode() || {} }
  dialogVisible.value = true
}

// ===== 保存逻辑 =====
// writeRef: 引用 Write 子组件实例，用于调用其 submit 方法获取表单数据
const writeRef = ref<ComponentRef<typeof Write>>()

const saveLoading = ref(false)

// save: 点击弹窗中的"保存"按钮时触发
// 1. 调用 writeRef.submit() 获取表单验证后的数据
// 2. 调用 saveUserApi 发送保存请求
// 3. 成功后刷新列表并关闭弹窗
const save = async () => {
  const write = unref(writeRef)
  const formData = await write?.submit() // 调用子组件的 submit 方法，返回表单数据或 undefined
  if (formData) {
    saveLoading.value = true
    try {
      const res = await saveUserApi(formData) // 调用保存 API
      if (res) {
        currentPage.value = 1 // 成功后跳转到第 1 页
        getList() // 刷新列表
      }
    } catch (error) {
      console.log(error)
    } finally {
      saveLoading.value = false
      dialogVisible.value = false
    }
  }
}
</script>

<!--
  模板部分：
  1. 左侧部门树区域（w-250px 固定宽度）
     - 顶部：标题 + 部门搜索输入框
     - ElTree：展示部门层级，点击切换用户列表
  2. 右侧用户表格区域（flex-[3] 弹性宽度）
     - Search：自动渲染的搜索表单
     - 操作按钮：新增 / 批量删除
     - Table：用户数据表格，含分页
  3. Dialog 弹窗
     - actionType !== 'detail' 时显示 Write 表单（新增/编辑）
     - actionType === 'detail' 时显示 Detail 详情（只读）
-->
<template>
  <!-- flex 弹性布局，左右两栏结构 -->
  <div class="flex w-100% h-100%">
    <!-- 左侧：部门树区域，固定宽度 250px -->
    <ContentWrap class="w-250px">
      <!-- 顶部：部门列表标题 + 搜索框 -->
      <div class="flex justify-center items-center">
        <div class="flex-1">{{ t('userDemo.departmentList') }}</div>
        <!-- v-model 绑定 currentDepartment，输入变化触发 ElTree 的 filter 方法 -->
        <ElInput
          v-model="currentDepartment"
          class="flex-[2]"
          :placeholder="t('userDemo.searchDepartment')"
          clearable
        />
      </div>
      <ElDivider />
      <!--
        ElTree 树形控件：展示部门层级
        ref="treeEl" 获取组件实例，用于调用 setCurrentKey / filter 方法
        :data="departmentList" 树的数据源
        node-key="id" 每个节点的唯一标识字段
        :current-node-key="currentNodeKey" 当前高亮的节点
        :filter-node-method="filterNode" 过滤方法
        @current-change="currentChange" 点击节点时触发
      -->
      <ElTree
        ref="treeEl"
        :data="departmentList"
        default-expand-all
        :expand-on-click-node="false"
        node-key="id"
        :current-node-key="currentNodeKey"
        :props="{
          label: 'departmentName'
        }"
        :filter-node-method="filterNode"
        @current-change="currentChange"
      >
        <!-- 自定义节点内容模板，超出部分省略号显示 -->
        <template #default="{ data }">
          <div
            :title="data.departmentName"
            class="whitespace-nowrap overflow-ellipsis overflow-hidden"
          >
            {{ data.departmentName }}
          </div>
        </template>
      </ElTree>
    </ContentWrap>

    <!-- 右侧：用户表格区域，弹性占比 3，左侧 20px 间距 -->
    <ContentWrap class="flex-[3] ml-20px">
      <!--
        Search 搜索组件：根据 allSchemas.searchSchema 自动渲染搜索表单
        @search / @reset 触发 setSearchParams 重新加载表格
      -->
      <Search
        :schema="allSchemas.searchSchema"
        @reset="setSearchParams"
        @search="setSearchParams"
      />

      <!-- 操作按钮组 -->
      <div class="mb-10px">
        <BaseButton type="primary" @click="AddAction">{{ t('exampleDemo.add') }}</BaseButton>
        <!-- :loading="delLoading" 删除时显示加载状态 -->
        <BaseButton :loading="delLoading" type="danger" @click="delData()">
          {{ t('exampleDemo.del') }}
        </BaseButton>
      </div>

      <!--
        Table 表格组件：封装 el-table + el-pagination
        v-model:current-page / v-model:page-size 双向绑定分页
        :columns="allSchemas.tableColumns" 列配置（包含操作列的 JSX 渲染）
        :data="dataList" 表格数据
        :loading="loading" 加载动画
        @register="tableRegister" 注册到 useTable Hook，让 Hook 能控制表格实例
        :pagination="{ total }" 分页配置，显示总条数
      -->
      <Table
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :columns="allSchemas.tableColumns"
        :data="dataList"
        :loading="loading"
        @register="tableRegister"
        :pagination="{
          total
        }"
      />
    </ContentWrap>

    <!--
      Dialog 弹窗组件：v-model 控制显隐
      根据 actionType 判断显示 Write（表单）还是 Detail（详情）
    -->
    <Dialog v-model="dialogVisible" :title="dialogTitle">
      <!--
        Write 子组件：新增/编辑表单
        v-if="actionType !== 'detail'" 详情模式下隐藏
        ref="writeRef" 获取子组件实例以调用 submit 方法
        :form-schema 编辑表单的 schema 配置
        :current-row 要编辑的行数据
      -->
      <Write
        v-if="actionType !== 'detail'"
        ref="writeRef"
        :form-schema="allSchemas.formSchema"
        :current-row="currentRow"
      />

      <!--
        Detail 子组件：详情展示
        :detail-schema 详情字段的 schema 配置
        :current-row 要查看的行数据
      -->
      <Detail
        v-if="actionType === 'detail'"
        :detail-schema="allSchemas.detailSchema"
        :current-row="currentRow"
      />

      <!-- 弹窗底部操作按钮 -->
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
  </div>
</template>
