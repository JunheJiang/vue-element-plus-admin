<!--
  Test.vue - 权限管理功能演示页面（Permission）
  演示三种权限判断方式：
  1. 组件方式（<Permission> 标签）- 支持动态修改
  2. 指令方式（v-hasPermi 自定义指令）- 不支持动态修改
  3. 函数方式（hasPermi() 搭配 v-if）- 支持动态修改
  通过 setTimeout 3 秒后将 permission 从 'add' 切换为 'view'，观察不同方式的响应差异。
-->

<script setup lang="tsx">
import { ContentWrap } from '@/components/ContentWrap'
import { ref, unref } from 'vue'
import { ElDivider, ElRow, ElCol } from 'element-plus'
// hasPermi：权限判断函数，检查当前用户是否拥有指定权限标识
import { hasPermi } from '@/components/Permission'

// permission：响应式权限标识，初始为 'add'，3 秒后变为 'view'
const permission = ref('add')

setTimeout(() => {
  permission.value = 'view' // 3秒后切换权限标识，用于演示动态响应差异
}, 3000)
</script>

<template>
  <ContentWrap>
    <!-- ====== 方式一：组件方式 ====== -->
    <!--
      <Permission> 组件是一个全局注册的组件，通过 :permission prop 传入权限标识
      优点：支持动态修改（permission 值变化时组件会重新计算显隐）
    -->
    <ElDivider>组件方式判断（已经全局注册，支持动态修改）</ElDivider>
    <ElRow :gutter="20">
      <ElCol :span="8">
        新增权限：
        <Permission permission="add">
          <BaseButton type="primary"> Add </BaseButton>
        </Permission>
      </ElCol>
      <ElCol :span="8">
        删除权限：
        <Permission permission="delete">
          <BaseButton type="danger"> Delete </BaseButton>
        </Permission>
      </ElCol>
      <ElCol :span="8">
        <!-- 3秒后 permission 变为 'view'，组件能动态响应显示 View 按钮 -->
        3秒后切换查看权限：
        <Permission :permission="permission">
          <BaseButton type="primary"> View </BaseButton>
        </Permission>
      </ElCol>
    </ElRow>

    <!-- ====== 方式二：指令方式 ====== -->
    <!--
      v-hasPermi 是全局注册的自定义指令
      缺点：不支持动态修改（指令在元素挂载时一次性计算，后续值变化不会重新渲染）
    -->
    <ElDivider>指令方式判断（已经全局注册，不支持动态修改）</ElDivider>
    <ElRow :gutter="20">
      <ElCol :span="8">
        新增权限：
        <BaseButton v-hasPermi="'add'" type="primary"> Add </BaseButton>
      </ElCol>
      <ElCol :span="8">
        删除权限：
        <BaseButton v-hasPermi="'delete'" type="danger"> Delete </BaseButton>
      </ElCol>
      <ElCol :span="8">
        <!-- 3秒后 permission 变为 'view'，但指令绑定的按钮不会变化（初始计算为 'add'） -->
        3秒后切换查看权限（无法动态修改）：
        <BaseButton v-hasPermi="permission" type="primary"> View </BaseButton>
      </ElCol>
    </ElRow>

    <!-- ====== 方式三：函数方式 ====== -->
    <!--
      hasPermi() 函数配合 v-if 使用，在模板中直接调用函数判断
      优点：支持动态修改（v-if 每次重新渲染时会重新调用函数，因此能响应变化）
    -->
    <ElDivider>函数方式判断</ElDivider>
    <ElRow :gutter="20">
      <ElCol :span="8">
        新增权限：
        <BaseButton v-if="hasPermi('add')" type="primary"> Add </BaseButton>
      </ElCol>
      <ElCol :span="8">
        删除权限：
        <BaseButton v-if="hasPermi('delete')" type="danger"> Delete </BaseButton>
      </ElCol>
      <ElCol :span="8">
        <!-- 3秒后 permission 变为 'view'，v-if 重新计算 hasPermi(unref(permission)) 能正确响应 -->
        3秒后切换查看权限：
        <BaseButton v-if="hasPermi(unref(permission))" type="primary"> View </BaseButton>
      </ElCol>
    </ElRow>
  </ContentWrap>
</template>
