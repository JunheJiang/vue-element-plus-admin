<!--
  ExampleEdit.vue - 独立页面模式下的"编辑数据"页面
  通过路由 /example/example-edit?id=xxx 访问。
  先根据路由参数 id 加载已有数据，再渲染表单供用户修改。
-->

<script setup lang="ts">
import Write from './components/Write.vue'
import { ContentDetailWrap } from '@/components/ContentDetailWrap'
import { ref, unref } from 'vue'
import { useI18n } from '@/hooks/web/useI18n'
import { useRouter, useRoute } from 'vue-router'
import { saveTableApi, getTableDetApi } from '@/api/table'
import { TableData } from '@/api/table/types'
import { useEventBus } from '@/hooks/event/useEventBus'

// useEventBus：用于通知列表页面刷新数据
const { emit } = useEventBus()

// useRouter：路由导航工具
const { push, go } = useRouter()

// useRoute：获取当前路由信息，query 是 URL 查询参数（如 ?id=xxx）
const { query } = useRoute()

// useI18n：国际化
const { t } = useI18n()

// currentRow：当前要编辑的数据，初始为 null，加载 API 后赋值
const currentRow = ref<Nullable<TableData>>(null)

// getTableDet：根据路由参数 id 调用 API 获取数据详情
const getTableDet = async () => {
  const res = await getTableDetApi(query.id as string)
  if (res) {
    currentRow.value = res.data // 将 API 返回的数据赋给 currentRow
  }
}

// 组件挂载后立即加载数据
getTableDet()

// writeRef：Write 子组件的模板引用
const writeRef = ref<ComponentRef<typeof Write>>()

// loading：保存按钮的加载状态
const loading = ref(false)

// save：保存编辑后的数据
const save = async () => {
  const write = unref(writeRef)
  const formData = await write?.submit()
  if (formData) {
    loading.value = true
    const res = await saveTableApi(formData)
      .catch(() => {})
      .finally(() => {
        loading.value = false
      })
    if (res) {
      // 发送事件通知列表页面刷新数据
      emit('getList', 'editor')
      // 跳转回列表页面
      push('/example/example-page')
    }
  }
}
</script>

<template>
  <ContentDetailWrap :title="t('exampleDemo.edit')" @back="push('/example/example-page')">
    <!--
      Write 表单子组件
      :current-row 传入当前行数据，Write 内部会 watch 并填充到表单字段中
    -->
    <Write ref="writeRef" :current-row="currentRow" />

    <template #header>
      <BaseButton @click="go(-1)">
        {{ t('common.back') }}
      </BaseButton>
      <BaseButton type="primary" :loading="loading" @click="save">
        {{ t('exampleDemo.save') }}
      </BaseButton>
    </template>
  </ContentDetailWrap>
</template>
