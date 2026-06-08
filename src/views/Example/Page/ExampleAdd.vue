<!--
  ExampleAdd.vue - 独立页面模式下的"新增数据"页面
  通过路由 /example/example-add 访问，包含一个表单用于填写新数据。
-->

<script setup lang="ts">
import Write from './components/Write.vue'
import { ContentDetailWrap } from '@/components/ContentDetailWrap'
import { ref, unref } from 'vue'
import { useI18n } from '@/hooks/web/useI18n'
import { useRouter } from 'vue-router'
import { saveTableApi } from '@/api/table'
import { useEventBus } from '@/hooks/event/useEventBus'

// useEventBus 的 emit()：发送事件，通知列表页面刷新数据
const { emit } = useEventBus()

// useRouter：push() 跳转到指定路由，go(-1) 返回上一页
const { push, go } = useRouter()

// useI18n：国际化
const { t } = useI18n()

// writeRef：对 Write 子组件的模板引用，用于调用其 submit() 方法
const writeRef = ref<ComponentRef<typeof Write>>()

// loading：保存按钮的加载状态
const loading = ref(false)

// save：保存数据
const save = async () => {
  const write = unref(writeRef)
  // 调用子组件的 submit() 方法获取表单数据（内部含校验）
  const formData = await write?.submit()
  if (formData) {
    loading.value = true
    const res = await saveTableApi(formData) // 调用保存 API
      .catch(() => {})
      .finally(() => {
        loading.value = false
      })
    if (res) {
      // 发送事件通知列表页面刷新数据，type 为 'add' 表示新增操作
      emit('getList', 'add')
      // 跳转回列表页面
      push('/example/example-page')
    }
  }
}
</script>

<template>
  <!--
    ContentDetailWrap：详情页内容容器
    :title 页面标题
    @back 点击返回按钮时触发，跳回列表页
  -->
  <ContentDetailWrap :title="t('exampleDemo.add')" @back="push('/example/example-page')">
    <!-- Write 表单子组件，ref 用于获取实例调用 submit() -->
    <Write ref="writeRef" />

    <!-- #header 插槽：页面顶部操作按钮 -->
    <template #header>
      <!-- 返回按钮：go(-1) 相当于浏览器后退 -->
      <BaseButton @click="go(-1)">
        {{ t('common.back') }}
      </BaseButton>
      <!-- 保存按钮：:loading 在请求时显示加载状态 -->
      <BaseButton type="primary" :loading="loading" @click="save">
        {{ t('exampleDemo.save') }}
      </BaseButton>
    </template>
  </ContentDetailWrap>
</template>
