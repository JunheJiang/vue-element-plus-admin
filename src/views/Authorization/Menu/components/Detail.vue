<!--
  Detail.vue - 菜单详情展示子组件
  功能：以只读描述列表展示菜单的完整信息
  核心模式：
    - Descriptions 组件根据 schema 自动渲染
    - 自定义渲染：菜单类型（目录/菜单）、组件路径（#/##/实际路径）、图标（Icon 组件）、权限标签（ElTag）、各项开关状态（ElTag）
-->
<script setup lang="tsx">
// PropType 类型推断，ref 引用
import { PropType, ref } from 'vue'
// Descriptions 描述列表组件和类型
import { Descriptions, DescriptionsSchema } from '@/components/Descriptions'
// Icon 图标组件：渲染菜单图标
import { Icon } from '@/components/Icon'
// ElTag 标签组件：渲染状态
import { ElTag } from 'element-plus'

// ===== Props =====
defineProps({
  currentRow: {
    type: Object as PropType<any>,
    default: () => undefined
  }
})

// ===== 工具函数 =====
// renderTag: 根据布尔值渲染启用/禁用标签
const renderTag = (enable?: boolean) => {
  return <ElTag type={!enable ? 'danger' : 'success'}>{enable ? '启用' : '禁用'}</ElTag>
}

// ===== 详情 Schema =====
const detailSchema = ref<DescriptionsSchema[]>([
  // 菜单类型
  {
    field: 'type',
    label: '菜单类型',
    span: 24,
    slots: {
      default: (data) => {
        const type = data.type
        return <>{type === 1 ? '菜单' : '目录'}</>
      }
    }
  },
  // 父级菜单名称
  { field: 'parentName', label: '父级菜单' },
  // 菜单名称
  { field: 'meta.title', label: '菜单名称' },
  // 组件路径
  {
    field: 'component',
    label: '组件',
    slots: {
      default: (data) => {
        const component = data.component
        return <>{component === '#' ? '顶级目录' : component === '##' ? '子目录' : component}</>
      }
    }
  },
  // 组件名称（路由 name）
  { field: 'name', label: '组件名称' },
  // 图标
  {
    field: 'meta.icon',
    label: '图标',
    slots: {
      default: (data) => {
        const icon = data.icon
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
  // 路径
  { field: 'path', label: '路径' },
  // 高亮菜单
  { field: 'meta.activeMenu', label: '高亮菜单' },
  // 按钮权限列表：渲染为 ElTag 标签组
  {
    field: 'permissionList',
    label: '按钮权限',
    span: 24,
    slots: {
      default: (data: any) => (
        <>
          {data?.permissionList?.map((v) => {
            return (
              <ElTag class="mr-1" key={v.value}>
                {v.label}
              </ElTag>
            )
          })}
        </>
      )
    }
  },
  // 菜单状态
  {
    field: 'menuState',
    label: '菜单状态',
    slots: { default: (data) => renderTag(data.menuState) }
  },
  // 各项开关配置
  {
    field: 'meta.hidden',
    label: '是否隐藏',
    slots: { default: (data) => renderTag(data.enableHidden) }
  },
  {
    field: 'meta.alwaysShow',
    label: '是否一直显示',
    slots: { default: (data) => renderTag(data.enableDisplay) }
  },
  {
    field: 'meta.noCache',
    label: '是否清除缓存',
    slots: { default: (data) => renderTag(data.enableCleanCache) }
  },
  {
    field: 'meta.breadcrumb',
    label: '是否显示面包屑',
    slots: { default: (data) => renderTag(data.enableShowCrumb) }
  },
  {
    field: 'meta.affix',
    label: '是否固定标签页',
    slots: { default: (data) => renderTag(data.enablePinnedTab) }
  },
  {
    field: 'meta.noTagsView',
    label: '是否隐藏标签页',
    slots: { default: (data) => renderTag(data.enableHiddenTab) }
  },
  {
    field: 'meta.canTo',
    label: '是否可跳转',
    slots: { default: (data) => renderTag(data.enableSkip) }
  }
])
</script>

<template>
  <!--
    Descriptions 描述列表：
    :schema 字段配置
    :data 数据源（当前菜单行数据）
  -->
  <Descriptions :schema="detailSchema" :data="currentRow || {}" />
</template>
