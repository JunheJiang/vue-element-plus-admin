<!--
  ExampleDialog.vue - 基于弹窗（Dialog）的 CRUD 示例页面
  该组件演示了如何在弹窗中完成数据的 新增/编辑/详情/删除 操作。
  使用 lang="tsx" 是因为表格列和详情渲染中用到了 JSX 语法（如 ElTag、innerHTML）。
-->

<!-- 脚本区：lang="tsx" 表示支持 TS + JSX 语法 -->
<script setup lang="tsx">
// ---------- 导入组件和工具函数 ----------
// ContentWrap：页面内容容器，提供统一的布局和样式
import { ContentWrap } from '@/components/ContentWrap'
// Search：搜索栏组件，配合 schema 自动渲染搜索表单
import { Search } from '@/components/Search'
// Dialog：弹窗组件，用于承载新增/编辑/详情的表单内容
import { Dialog } from '@/components/Dialog'
// useI18n：国际化 Hook，通过 t() 函数获取多语言文本
import { useI18n } from '@/hooks/web/useI18n'
// ElTag：Element Plus 的标签组件，用于渲染"重要性"字段
import { ElTag } from 'element-plus'
// Table：表格组件，封装了 Element Plus 的 el-table，支持分页和扩展
import { Table } from '@/components/Table'
// getTableListApi / saveTableApi / delTableListApi：表格数据的 API 接口函数
import { getTableListApi, saveTableApi, delTableListApi } from '@/api/table'
// useTable：表格逻辑 Hook，封装了数据加载、分页、删除等通用操作
import { useTable } from '@/hooks/web/useTable'
// TableData：表格数据项的 TypeScript 类型定义
import { TableData } from '@/api/table/types'
// ref / unref / reactive：Vue 3 的组合式 API
//   ref() 创建响应式引用，通过 .value 读写
//   unref() 如果参数是 ref 则返回其 .value，否则返回参数本身
//   reactive() 创建响应式对象，适用于复杂嵌套数据
import { ref, unref, reactive } from 'vue'
// Write / Detail：子组件，分别对应弹窗中的表单编辑和详情展示
import Write from './components/Write.vue'
import Detail from './components/Detail.vue'
// CrudSchema / useCrudSchemas：CRUD 字段配置方案 Hook
//   统一配置字段在"搜索/表格/表单/详情"四种场景下的行为
import { CrudSchema, useCrudSchemas } from '@/hooks/web/useCrudSchemas'
// BaseButton：封装的按钮组件，支持 loading 等状态
import { BaseButton } from '@/components/Button'

// ---------- 响应式状态 ----------
// ids：存储选中行的 ID 数组，用于批量删除
const ids = ref<string[]>([])

// ---------- 表格实例 ----------
// useTable 返回：表格注册函数、表格状态、表格操作方法
//   fetchDataApi：请求表格数据的回调函数
//   fetchDelApi：执行删除的回调函数
const { tableRegister, tableState, tableMethods } = useTable({
  // 获取表格列表数据的异步函数
  fetchDataApi: async () => {
    // 从 tableState 中解构出当前页码和每页条数
    const { currentPage, pageSize } = tableState
    // 调用 API 获取数据，传参：页码 + 每页条数 + 搜索条件
    const res = await getTableListApi({
      pageIndex: unref(currentPage), // unref() 获取 ref 的当前值
      pageSize: unref(pageSize),
      ...unref(searchParams) // 展开搜索参数对象
    })
    return {
      list: res.data.list, // 当前页的数据列表
      total: res.data.total // 数据总条数，用于分页
    }
  },
  // 执行删除的异步函数
  fetchDelApi: async () => {
    const res = await delTableListApi(unref(ids))
    return !!res // 转为布尔值表示删除是否成功
  }
})
// 从 tableState 解构出响应式状态（这些都是 ref 对象）
const { loading, dataList, total, currentPage, pageSize } = tableState
// 从 tableMethods 解构出操作方法
const { getList, getElTableExpose, delList } = tableMethods

// ---------- 搜索功能 ----------
// searchParams：存储搜索条件的响应式对象
const searchParams = ref({})
// setSearchParams：当搜索或重置时调用，更新搜索参数并重新加载表格
const setSearchParams = (params: any) => {
  searchParams.value = params
  getList() // 触发表格重新请求数据
}

// ---------- 国际化 ----------
// t() 函数用于获取 i18n 多语言文本，如 t('tableDemo.title') 返回对应语言的"标题"
const { t } = useI18n()

// ---------- CRUD 字段配置 ----------
// crudSchemas：使用 reactive 创建响应式的字段配置数组
//   每个字段可配置在 search（搜索栏）/ form（表单）/ detail（详情）/ table（表格）中的行为
const crudSchemas = reactive<CrudSchema[]>([
  // === 字段1：多选框列（selection） ===
  {
    field: 'selection', // 字段名，对应 data 中的键名
    search: { hidden: true }, // 搜索栏中隐藏
    form: { hidden: true }, // 表单中隐藏
    detail: { hidden: true }, // 详情中隐藏
    table: { type: 'selection' } // 表格中渲染为多选 checkbox
  },
  // === 字段2：行号列（index） ===
  {
    field: 'index',
    label: t('tableDemo.index'), // 列标题，从国际化 JSON 中读取
    type: 'index', // 表格中渲染为递增行号
    search: { hidden: true },
    form: { hidden: true },
    detail: { hidden: true }
  },
  // === 字段3：标题（title） ===
  {
    field: 'title',
    label: t('tableDemo.title'),
    search: { component: 'Input' }, // 搜索栏用 Input 组件
    form: {
      component: 'Input',
      colProps: { span: 24 } // 表单中占满一行（24 列栅格）
    },
    detail: { span: 24 } // 详情中也占满一行
  },
  // === 字段4：作者（author） ===
  {
    field: 'author',
    label: t('tableDemo.author'),
    search: { hidden: true } // 搜索栏隐藏，但表格列会显示
  },
  // === 字段5：发布时间（display_time） ===
  {
    field: 'display_time',
    label: t('tableDemo.displayTime'),
    search: { hidden: true },
    form: {
      component: 'DatePicker', // 表单中用日期选择器
      componentProps: {
        type: 'datetime', // 日期时间格式
        valueFormat: 'YYYY-MM-DD HH:mm:ss' // 绑定值的格式
      }
    }
  },
  // === 字段6：重要性（importance） ===
  {
    field: 'importance',
    label: t('tableDemo.importance'),
    search: { hidden: true },
    form: {
      component: 'Select', // 表单中用下拉选择框
      componentProps: {
        style: { width: '100%' },
        options: [
          // 下拉选项列表
          { label: '重要', value: 3 },
          { label: '良好', value: 2 },
          { label: '一般', value: 1 }
        ]
      }
    },
    detail: {
      // 详情中自定义渲染：使用 JSX 根据重要性显示不同颜色的 ElTag 标签
      slots: {
        default: (data: any) => {
          return (
            <ElTag
              type={
                data.importance === 1 ? 'success' : data.importance === 2 ? 'warning' : 'danger'
              }
            >
              {data.importance === 1
                ? t('tableDemo.important')
                : data.importance === 2
                  ? t('tableDemo.good')
                  : t('tableDemo.commonly')}
            </ElTag>
          )
        }
      }
    }
  },
  // === 字段7：页面浏览量（pageviews） ===
  {
    field: 'pageviews',
    label: t('tableDemo.pageviews'),
    search: { hidden: true },
    form: {
      component: 'InputNumber', // 数字输入框
      value: 0 // 默认值 0
    }
  },
  // === 字段8：内容（content） ===
  {
    field: 'content',
    label: t('exampleDemo.content'),
    search: { hidden: true },
    table: { show: false }, // 表格列中不显示（内容太长不适合表格）
    form: {
      component: 'Editor', // 富文本编辑器
      colProps: { span: 24 }
    },
    detail: {
      span: 24,
      // 详情中使用 v-html 渲染富文本内容（JSX 中写作 innerHTML）
      slots: {
        default: (data: any) => {
          return <div innerHTML={data.content}></div>
        }
      }
    }
  },
  // === 字段9：操作列（action） ===
  {
    field: 'action',
    width: '260px', // 列宽固定 260 像素
    label: t('tableDemo.action'),
    search: { hidden: true },
    form: { hidden: true }, // 操作列不参与表单
    detail: { hidden: true },
    table: {
      // 表格中渲染三个按钮：编辑 / 详情 / 删除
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

// @ts-ignore 忽略类型检查
// useCrudSchemas 根据 crudSchemas 自动生成：
//   allSchemas.searchSchema  -> 搜索栏配置
//   allSchemas.formSchema    -> 表单配置
//   allSchemas.detailSchema  -> 详情配置
//   allSchemas.tableColumns  -> 表格列配置
const { allSchemas } = useCrudSchemas(crudSchemas)

// ---------- 弹窗控制 ----------
// dialogVisible：控制弹窗的显示/隐藏
const dialogVisible = ref(false)
// dialogTitle：弹窗标题（新增/编辑/详情）
const dialogTitle = ref('')
// currentRow：当前选中的行数据，传给子组件用于编辑或查看
const currentRow = ref<TableData | null>(null)
// actionType：当前操作类型 ''（新增）| 'edit'（编辑）| 'detail'（详情）
const actionType = ref('')

// AddAction：点击"新增"按钮时触发
const AddAction = () => {
  dialogTitle.value = t('exampleDemo.add') // 设置标题为"新增"
  currentRow.value = null // 清空当前行（新增模式）
  dialogVisible.value = true // 打开弹窗
  actionType.value = '' // 设置为新增模式
}

// ---------- 删除功能 ----------
// delLoading：删除按钮的 loading 状态
const delLoading = ref(false)

// delData：删除单行或批量删除
//   row != null => 删除单行
//   row == null => 删除表格中选中的多行
const delData = async (row: TableData | null) => {
  // 获取 el-table 的实例引用
  const elTableExpose = await getElTableExpose()
  // 如果 row 存在则删除单行，否则获取多选行 ID 批量删除
  ids.value = row ? [row.id] : elTableExpose?.getSelectionRows().map((v: TableData) => v.id) || []
  delLoading.value = true
  // delList 内部会调用 fetchDelApi，参数是待删除的数量，用于确认提示
  await delList(unref(ids).length).finally(() => {
    delLoading.value = false
  })
}

// action：点击表格中的"编辑"或"详情"按钮时触发
const action = (row: TableData, type: string) => {
  dialogTitle.value = t(type === 'edit' ? 'exampleDemo.edit' : 'exampleDemo.detail')
  actionType.value = type // 记录操作类型
  currentRow.value = row // 保存当前行数据以传给子组件
  dialogVisible.value = true // 打开弹窗
}

// ---------- 保存功能 ----------
// writeRef：子组件 Write 的模板引用，用于调用其 submit 方法
const writeRef = ref<ComponentRef<typeof Write>>()
// saveLoading：保存按钮的 loading 状态
const saveLoading = ref(false)

// save：触发表单提交
const save = async () => {
  const write = unref(writeRef)
  // 调用 Write 子组件的 submit() 方法，返回表单数据（内部会做校验）
  const formData = await write?.submit()
  if (formData) {
    saveLoading.value = true
    // 调用保存 API
    const res = await saveTableApi(formData)
      .catch(() => {}) // 捕获异常，防止报错中断
      .finally(() => {
        saveLoading.value = false
      })
    if (res) {
      dialogVisible.value = false // 关闭弹窗
      currentPage.value = 1 // 跳回第一页
      getList() // 刷新表格数据
    }
  }
}
</script>

<!-- ========== 模板区 ========== -->

<template>
  <!-- ContentWrap：页面内容容器，提供统一的间距和背景 -->
  <ContentWrap>
    <!-- Search：搜索栏，由 allSchemas.searchSchema 自动生成搜索表单 -->
    <!-- @search 事件：点击搜索按钮时触发，传入搜索参数字段 -->
    <!-- @reset 事件：点击重置按钮时触发，清空搜索条件 -->
    <Search :schema="allSchemas.searchSchema" @search="setSearchParams" @reset="setSearchParams" />

    <!-- 操作按钮区域：新增 + 删除 -->
    <div class="mb-10px">
      <!-- 新增按钮，调用 AddAction 打开弹窗 -->
      <BaseButton type="primary" @click="AddAction">{{ t('exampleDemo.add') }}</BaseButton>
      <!-- 删除按钮，:loading 绑定 delLoading 在删除时显示加载动画 -->
      <BaseButton :loading="delLoading" type="danger" @click="delData(null)">
        {{ t('exampleDemo.del') }}
      </BaseButton>
    </div>

    <!-- Table 表格组件 -->
    <!--
      v-model:pageSize 双向绑定每页条数
      v-model:currentPage 双向绑定当前页码
      :columns 传入表格列配置（由 allSchemas.tableColumns 自动生成）
      :data 表格数据源
      :loading 表格加载状态
      :pagination.total 总数据条数
      @register 注册表格实例，使父组件能调用表格方法
    -->
    <Table
      v-model:pageSize="pageSize"
      v-model:currentPage="currentPage"
      :columns="allSchemas.tableColumns"
      :data="dataList"
      :loading="loading"
      :pagination="{
        total: total
      }"
      @register="tableRegister"
    />
  </ContentWrap>

  <!-- Dialog 弹窗：用于承载新增/编辑/详情 -->
  <!-- v-model 控制显示隐藏，:title 动态绑定标题 -->
  <Dialog v-model="dialogVisible" :title="dialogTitle">
    <!-- Write 表单组件：非详情模式（新增/编辑）时显示 -->
    <!-- ref="writeRef" 获取子组件实例，以便调用 submit() -->
    <!-- :form-schema 表单字段配置 :current-row 编辑时传入当前行数据 -->
    <Write
      v-if="actionType !== 'detail'"
      ref="writeRef"
      :form-schema="allSchemas.formSchema"
      :current-row="currentRow"
    />

    <!-- Detail 详情组件：仅详情模式时显示 -->
    <Detail
      v-if="actionType === 'detail'"
      :detail-schema="allSchemas.detailSchema"
      :current-row="currentRow"
    />

    <!-- 弹窗底部按钮 -->
    <!-- #footer 是 Dialog 组件提供的插槽，用于放置底部按钮 -->
    <template #footer>
      <!-- 保存按钮：非详情模式才显示 -->
      <BaseButton
        v-if="actionType !== 'detail'"
        type="primary"
        :loading="saveLoading"
        @click="save"
      >
        {{ t('exampleDemo.save') }}
      </BaseButton>
      <!-- 关闭按钮 -->
      <BaseButton @click="dialogVisible = false">{{ t('dialogDemo.close') }}</BaseButton>
    </template>
  </Dialog>
</template>
