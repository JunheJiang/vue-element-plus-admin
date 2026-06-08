<!--
  useCrudSchemas Hook 演示页面
  功能：演示 useCrudSchemas 的用法，展示如何定义 CRUD schema
  并将 schema 转换为表格、搜索、表单、详情等不同场景的数据结构
  使用 JsonEditor 实时展示各种转换后的数据结构
-->
<script setup lang="ts">
// CrudSchema 类型和 useCrudSchemas hook
import { CrudSchema, useCrudSchemas } from '@/hooks/web/useCrudSchemas'
import { useI18n } from '@/hooks/web/useI18n'
import { reactive } from 'vue'
import { JsonEditor } from '@/components/JsonEditor'
import { ContentWrap } from '@/components/ContentWrap'
import { ElRow, ElCol } from 'element-plus'

const { t } = useI18n()

// crudSchemas：定义 CRUD 各个字段的配置
// 每个字段可以配置在搜索(search)、表单(form)、表格(table)、详情(detail)中的行为
const crudSchemas = reactive<CrudSchema[]>([
  {
    field: 'selection', // 多选框列（表格）
    search: { hidden: true },
    form: { hidden: true },
    detail: { hidden: true },
    table: { type: 'selection' }
  },
  {
    field: 'index', // 序号列
    label: t('tableDemo.index'),
    type: 'index',
    search: { hidden: true },
    form: { hidden: true },
    detail: { hidden: true }
  },
  {
    field: 'title', // 标题字段
    label: t('tableDemo.title'),
    search: { component: 'Input' },
    form: { component: 'Input', colProps: { span: 24 } },
    detail: { span: 24 }
  },
  {
    field: 'author', // 作者字段
    label: t('tableDemo.author'),
    search: { hidden: true }
  },
  {
    field: 'display_time', // 显示时间字段，使用 DatePicker
    label: t('tableDemo.displayTime'),
    search: { hidden: true },
    form: {
      component: 'DatePicker',
      componentProps: { type: 'datetime', valueFormat: 'YYYY-MM-DD HH:mm:ss' }
    }
  },
  {
    field: 'importance', // 重要程度字段，使用 Select 下拉选择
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
    }
  },
  {
    field: 'pageviews', // 页面浏览量字段，使用 InputNumber
    label: t('tableDemo.pageviews'),
    search: { hidden: true },
    form: { component: 'InputNumber', value: 0 }
  },
  {
    field: 'content', // 内容字段，使用富文本编辑器
    label: t('exampleDemo.content'),
    search: { hidden: true },
    table: { show: false },
    form: { component: 'Editor', colProps: { span: 24 } },
    detail: { span: 24 }
  },
  {
    field: 'action', // 操作列
    width: '260px',
    label: t('tableDemo.action'),
    search: { hidden: true },
    form: { hidden: true },
    detail: { hidden: true }
  }
])

// useCrudSchemas：将 schema 数组转换为各场景可用的数据结构
const { allSchemas } = useCrudSchemas(crudSchemas)
</script>

<template>
  <ContentWrap title="useCrudSchemas">
    <ElRow :gutter="20">
      <ElCol :span="24">
        <!-- 显示原始 schema 数据 -->
        <ContentWrap title="原始数据数据" class="mt-20px">
          <JsonEditor v-model="crudSchemas" />
        </ContentWrap>
      </ElCol>
      <ElCol :span="24">
        <!-- 显示转换后的搜索组件 schema -->
        <ContentWrap title="查询组件数据结构" class="mt-20px">
          <JsonEditor v-model="allSchemas.searchSchema" />
        </ContentWrap>
      </ElCol>
      <ElCol :span="24">
        <!-- 显示转换后的表单组件 schema -->
        <ContentWrap title="表单组件数据结构" class="mt-20px">
          <JsonEditor v-model="allSchemas.formSchema" />
        </ContentWrap>
      </ElCol>
      <ElCol :span="24">
        <!-- 显示转换后的表格列配置 -->
        <ContentWrap title="表格组件数据结构" class="mt-20px">
          <JsonEditor v-model="allSchemas.tableColumns" />
        </ContentWrap>
      </ElCol>
      <ElCol :span="24">
        <!-- 显示转换后的详情组件 schema -->
        <ContentWrap title="详情组件数据结构" class="mt-20px">
          <JsonEditor v-model="allSchemas.detailSchema" />
        </ContentWrap>
      </ElCol>
    </ElRow>
  </ContentWrap>
</template>
