<!--
  ExamplePage.vue - 基于独立页面（Page）的 CRUD 示例页面
  与 Dialog 模式不同，此页面的新增/编辑/详情操作通过路由跳转到独立页面完成。
  使用 lang="tsx" 是因为表格列和详情渲染中用到了 JSX 语法。
-->

<script setup lang="tsx">
import { ContentWrap } from '@/components/ContentWrap'
import { Search } from '@/components/Search'
import { useI18n } from '@/hooks/web/useI18n'
import { ElTag } from 'element-plus'
import { Table } from '@/components/Table'
import { getTableListApi, delTableListApi } from '@/api/table'
import { useTable } from '@/hooks/web/useTable'
import { TableData } from '@/api/table/types'
import { reactive, ref, unref } from 'vue'
import { useRouter } from 'vue-router'
import { useEventBus } from '@/hooks/event/useEventBus'
import { CrudSchema, useCrudSchemas } from '@/hooks/web/useCrudSchemas'
import { BaseButton } from '@/components/Button'

// defineOptions：定义组件选项，这里设置了组件名称，便于路由缓存（keep-alive）识别
defineOptions({
  name: 'ExamplePage'
})

// useRouter：Vue Router 的导航工具，push() 用于跳转到新路由
const { push } = useRouter()

// ---------- 表格数据与操作 ----------
const ids = ref<string[]>([])

const searchParams = ref({})
const setSearchParams = (params: any) => {
  searchParams.value = params
  getList()
}

const { tableRegister, tableState, tableMethods } = useTable({
  fetchDataApi: async () => {
    const { currentPage, pageSize } = tableState
    const res = await getTableListApi({
      pageIndex: unref(currentPage),
      pageSize: unref(pageSize),
      ...unref(searchParams)
    })
    return {
      list: res.data.list,
      total: res.data.total
    }
  },
  fetchDelApi: async () => {
    const res = await delTableListApi(unref(ids))
    return !!res
  }
})
const { loading, dataList, total, currentPage, pageSize } = tableState
const { getList, getElTableExpose, delList } = tableMethods

// 组件加载后立即请求列表数据
getList()

// useEventBus：事件总线，用于跨组件通信
// 监听 'getList' 事件，当新增/编辑/详情页面保存数据后触发此事件刷新列表
useEventBus({
  name: 'getList',
  callback: (type: string) => {
    if (type === 'add') {
      currentPage.value = 1 // 新增数据后跳回第一页
    }
    getList() // 重新加载表格数据
  }
})

// ---------- 国际化 ----------
const { t } = useI18n()

// ---------- CRUD 字段配置 ----------
const crudSchemas = reactive<CrudSchema[]>([
  {
    field: 'selection',
    search: { hidden: true },
    form: { hidden: true },
    detail: { hidden: true },
    table: { type: 'selection' }
  },
  {
    field: 'index',
    label: t('tableDemo.index'),
    type: 'index',
    search: { hidden: true },
    form: { hidden: true },
    detail: { hidden: true }
  },
  {
    field: 'title',
    label: t('tableDemo.title'),
    search: { component: 'Input' },
    form: { component: 'Input', colProps: { span: 24 } },
    detail: { span: 24 }
  },
  { field: 'author', label: t('tableDemo.author'), search: { hidden: true } },
  {
    field: 'display_time',
    label: t('tableDemo.displayTime'),
    search: { hidden: true },
    form: {
      component: 'DatePicker',
      componentProps: { type: 'datetime', valueFormat: 'YYYY-MM-DD HH:mm:ss' }
    }
  },
  {
    field: 'importance',
    label: t('tableDemo.importance'),
    search: { hidden: true },
    form: {
      component: 'Select',
      componentProps: {
        style: { width: '100%' },
        options: [
          { label: '重要', value: 3 },
          { label: '良好', value: 2 },
          { label: '一般', value: 1 }
        ]
      }
    },
    detail: {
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
  {
    field: 'pageviews',
    label: t('tableDemo.pageviews'),
    search: { hidden: true },
    form: { component: 'InputNumber', value: 0 }
  },
  {
    field: 'content',
    label: t('exampleDemo.content'),
    search: { hidden: true },
    table: { show: false },
    form: { component: 'Editor', colProps: { span: 24 } },
    detail: { span: 24, slots: { default: (data: any) => <div innerHTML={data.content}></div> } }
  },
  {
    field: 'action',
    width: '260px',
    label: t('tableDemo.action'),
    search: { hidden: true },
    form: { hidden: true },
    detail: { hidden: true },
    table: {
      slots: {
        default: (data: any) => (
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
])

// @ts-ignore
const { allSchemas } = useCrudSchemas(crudSchemas)

// ---------- 新增 ----------
// AddAction：跳转到新增页面
const AddAction = () => {
  push('/example/example-add')
}

// ---------- 删除 ----------
const delLoading = ref(false)

const delData = async (row: TableData | null) => {
  const elTableExpose = await getElTableExpose()
  ids.value = row ? [row.id] : elTableExpose?.getSelectionRows().map((v: TableData) => v.id) || []
  delLoading.value = true
  await delList(unref(ids).length).finally(() => {
    delLoading.value = false
  })
}

// ---------- 编辑/详情 ----------
// action：跳转到编辑或详情页面，通过路由参数 id 携带当前行标识
const action = (row: TableData, type: string) => {
  push(`/example/example-${type}?id=${row.id}`)
}
</script>

<template>
  <ContentWrap>
    <!-- 搜索栏 -->
    <Search :schema="allSchemas.searchSchema" @search="setSearchParams" @reset="setSearchParams" />

    <!-- 操作按钮 -->
    <div class="mb-10px">
      <BaseButton type="primary" @click="AddAction">{{ t('exampleDemo.add') }}</BaseButton>
      <BaseButton :loading="delLoading" type="danger" @click="delData(null)">
        {{ t('exampleDemo.del') }}
      </BaseButton>
    </div>

    <!-- 数据表格 -->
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
</template>
