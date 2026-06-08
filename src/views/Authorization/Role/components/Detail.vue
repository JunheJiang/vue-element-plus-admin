<!--
  Detail.vue - 角色详情展示子组件
  功能：展示角色名称、状态、备注，以及菜单权限分配详情
  核心模式：
    - 使用 Descriptions 描述列表组件展示字段
    - 菜单分配字段使用 ElTree 展示角色拥有的菜单层级（只读），点击节点查看该菜单的按钮权限标签
    - 与 Write.vue 不同：此处是只读视图，复选框不显示，只展示树结构
-->
<script setup lang="tsx">
// PropType 类型推断
import { PropType, ref, unref, nextTick } from 'vue'
// Descriptions 描述列表组件：根据 schema 自动渲染只读字段
import { Descriptions, DescriptionsSchema } from '@/components/Descriptions'
// Element Plus 组件：ElTag 标签显示按钮权限，ElTree 树显示菜单层级
import { ElTag, ElTree } from 'element-plus'
// 工具函数：findIndex 在数组中搜索元素
import { findIndex } from '@/utils'
// API 函数：获取菜单列表
import { getMenuListApi } from '@/api/menu'

// ===== Props =====
// 接收父组件传入的当前角色行数据
defineProps({
  currentRow: {
    type: Object as PropType<any>,
    default: () => undefined
  }
})

// ===== 工具函数 =====
// filterPermissionName: 根据 value 从当前选中节点的 permissionList 中查找对应的 label
const filterPermissionName = (value: string) => {
  const index = findIndex(unref(currentTreeData)?.permissionList || [], (item) => {
    return item.value === value
  })
  return (unref(currentTreeData)?.permissionList || [])[index].label ?? ''
}

// renderTag: 渲染启用/禁用的 ElTag 标签
const renderTag = (enable?: boolean) => {
  return <ElTag type={!enable ? 'danger' : 'success'}>{enable ? '启用' : '禁用'}</ElTag>
}

// ===== 树引用和状态 =====
// treeRef: 引用 ElTree 组件实例
const treeRef = ref<typeof ElTree>()

// currentTreeData: 当前选中的菜单节点数据
const currentTreeData = ref()
// nodeClick: 树节点点击事件，记录当前点击的节点
const nodeClick = (treeData: any) => {
  currentTreeData.value = treeData
}

// treeData: 菜单树数据源
const treeData = ref<any[]>([])
// getMenuList: 从后端加载菜单树
const getMenuList = async () => {
  const res = await getMenuListApi()
  if (res) {
    treeData.value = res.data.list
    await nextTick() // 等待 DOM 更新
  }
}
getMenuList() // 组件挂载时加载

// ===== 详情 Schema =====
// detailSchema 定义 Descriptions 组件要展示的字段
// 每个字段配置 field(数据字段路径)、label(标签文本)、span(跨列数)、slots(自定义渲染)
const detailSchema = ref<DescriptionsSchema[]>([
  // 角色名称
  {
    field: 'roleName',
    label: '角色名称'
  },
  // 状态：使用自定义渲染显示 ElTag 标签
  {
    field: 'status',
    label: '状态',
    slots: {
      default: (data: any) => {
        return renderTag(data.status)
      }
    }
  },
  // 备注：span: 24 表示占一整行
  {
    field: 'remark',
    label: '备注',
    span: 24
  },
  // 菜单分配：自定义渲染区域，展示 ElTree + 按钮权限标签
  {
    field: 'permissionList',
    label: '菜单分配',
    span: 24,
    slots: {
      default: () => {
        return (
          <>
            <div class="flex w-full">
              {/* 左侧：菜单树（只读，无复选框） */}
              <div class="flex-1">
                <ElTree
                  ref={treeRef}
                  node-key="id"
                  // props 指定树节点的 children 字段和 label 显示字段
                  props={{ children: 'children', label: 'title' }}
                  highlight-current
                  expand-on-click-node={false}
                  data={treeData.value}
                  onNode-click={nodeClick}
                >
                  {{
                    default: (data) => {
                      return <span>{data?.data?.title}</span>
                    }
                  }}
                </ElTree>
              </div>
              {/* 右侧：当前选中菜单的按钮权限标签列表 */}
              <div class="flex-1">
                {unref(currentTreeData)
                  ? unref(currentTreeData)?.meta?.permission?.map((v: string) => {
                      return <ElTag class="ml-2 mt-2">{filterPermissionName(v)}</ElTag>
                    })
                  : null}
              </div>
            </div>
          </>
        )
      }
    }
  }
])
</script>

<template>
  <!--
    Descriptions 描述列表：
    :schema 字段配置
    :data 数据源（当前角色数据）
  -->
  <Descriptions :schema="detailSchema" :data="currentRow || {}" />
</template>
