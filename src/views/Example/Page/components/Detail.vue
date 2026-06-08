<!--
  Detail.vue - 独立页面模式下使用的详情展示组件
  与 Dialog 模式下的 Detail.vue 功能相同，但 schema 在此组件内部直接定义。
  使用 lang="tsx" 是因为详情插槽中用到了 JSX 渲染 ElTag 和 HTML。
-->

<script setup lang="tsx">
import { PropType, reactive } from 'vue'
import type { TableData } from '@/api/table/types'
import { Descriptions, DescriptionsSchema } from '@/components/Descriptions'
import { useI18n } from '@/hooks/web/useI18n'
import { ElTag } from 'element-plus'

const { t } = useI18n()

// defineProps：定义组件 props，接收父组件传入的 currentRow 数据
defineProps({
  currentRow: {
    type: Object as PropType<Nullable<TableData>>,
    default: () => null
  }
})

// schema：描述列表的字段配置，在本组件内直接定义
// 使用 reactive 创建响应式数组，每个字段配置渲染方式
const schema = reactive<DescriptionsSchema[]>([
  {
    field: 'title',
    label: t('exampleDemo.title'),
    span: 24 // 占满整行
  },
  {
    field: 'author',
    label: t('exampleDemo.author')
  },
  {
    field: 'display_time',
    label: t('exampleDemo.displayTime')
  },
  {
    field: 'importance',
    label: t('exampleDemo.importance'),
    // slots.default：自定义渲染函数，使用 JSX 根据重要性显示不同颜色的标签
    slots: {
      default: (data: any) => {
        return (
          <ElTag
            type={data.importance === 1 ? 'success' : data.importance === 2 ? 'warning' : 'danger'}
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
  },
  {
    field: 'pageviews',
    label: t('exampleDemo.pageviews')
  },
  {
    field: 'content',
    label: t('exampleDemo.content'),
    span: 24,
    // slots.default：使用 v-html（JSX 中写作 innerHTML）渲染富文本内容
    slots: {
      default: (data: any) => {
        return <div innerHTML={data.content}></div>
      }
    }
  }
])
</script>

<template>
  <!--
    Descriptions 描述列表组件：
    :schema 字段配置数组
    :data 要展示的数据对象，currentRow 为 null 时用空对象 {} 兜底
  -->
  <Descriptions :schema="schema" :data="currentRow || {}" />
</template>
