<!--
  ExampleDetail.vue - 独立页面模式下的"数据详情"页面
  通过路由 /example/example-detail?id=xxx 访问。
  根据路由参数 id 加载数据，并以描述列表形式展示。
-->

<script setup lang="ts">
import Detail from './components/Detail.vue'
import { ContentDetailWrap } from '@/components/ContentDetailWrap'
import { ref } from 'vue'
import { useI18n } from '@/hooks/web/useI18n'
import { useRouter, useRoute } from 'vue-router'
import { getTableDetApi } from '@/api/table'
import { TableData } from '@/api/table/types'

// useRouter：路由导航，push() 跳转，go(-1) 返回
const { push, go } = useRouter()
// useRoute：获取当前路由信息，query 包含 URL 查询参数
const { query } = useRoute()

// useI18n：国际化
const { t } = useI18n()

// currentRow：存储从 API 获取的数据详情
const currentRow = ref<Nullable<TableData>>(null)

// getTableDet：根据路由参数 id 调用 API 获取单条数据详情
const getTableDet = async () => {
  const res = await getTableDetApi(query.id as string)
  if (res) {
    currentRow.value = res.data
  }
}

// 组件挂载后立即加载数据
getTableDet()
</script>

<template>
  <!--
    ContentDetailWrap：详情页容器
    :title 标题
    @back 点击返回按钮时跳回列表页
  -->
  <ContentDetailWrap :title="t('exampleDemo.detail')" @back="push('/example/example-page')">
    <template #header>
      <!-- 返回按钮，go(-1) 相当于浏览器后退 -->
      <BaseButton @click="go(-1)">
        {{ t('common.back') }}
      </BaseButton>
    </template>
    <!-- Detail 详情子组件，传入 currentRow 展示数据 -->
    <Detail :current-row="currentRow" />
  </ContentDetailWrap>
</template>
