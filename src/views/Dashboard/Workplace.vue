<!--
  Workplace.vue — 工作台页面
  功能：展示用户工作台概览，包含欢迎信息、统计数据（项目数/待办/访问量）、
        项目列表、动态消息、快捷操作、能力指数雷达图、团队信息。
  数据流：页面加载时并发请求 5 个 API（统计/项目/动态/团队/雷达图），
        所有数据加载完成后隐藏骨架屏。
-->
<script setup lang="ts">
// ---- Hooks ----
import { useTimeAgo } from '@/hooks/web/useTimeAgo' // 将时间戳转为"xx时间前"的友好格式

// ---- Element Plus 组件 ----
import { ElRow, ElCol, ElSkeleton, ElCard, ElDivider, ElLink } from 'element-plus'
// Row/Col: 栅格布局，Skeleton: 骨架屏，Card: 卡片容器，Divider: 分割线，Link: 文字链接

// ---- Vue API ----
import { ref, reactive } from 'vue'

// ---- Hooks & Store ----
import { useI18n } from '@/hooks/web/useI18n' // 国际化 Hook

// ---- 自定义组件 ----
import { CountTo } from '@/components/CountTo' // 数字滚动动画组件
import { Echart } from '@/components/Echart' // ECharts 图表封装组件
import { Highlight } from '@/components/Highlight' // 文本高亮组件（高亮关键词）
import { Icon } from '@/components/Icon' // 图标组件（注意：模板中有使用）

// ---- 工具 ----
import { formatTime } from '@/utils' // 时间格式化工具函数
import { EChartsOption } from 'echarts' // ECharts 配置类型

// ---- 图表配置 ----
import { radarOption } from './echarts-data' // 雷达图基础配置

// ---- API ----
import {
  getCountApi, // 获取统计数据（项目数、待办、访问量）
  getProjectApi, // 获取项目列表
  getDynamicApi, // 获取动态消息列表
  getTeamApi, // 获取团队成员列表
  getRadarApi // 获取能力指数数据（雷达图）
} from '@/api/dashboard/workplace'

// ---- 类型 ----
import type { WorkplaceTotal, Project, Dynamic, Team } from '@/api/dashboard/workplace/types'

// ---- 工具 ----
import { set } from 'lodash-es' // 安全深层设置对象属性

// 加载状态（控制骨架屏显示）
const loading = ref(true)

// ---- 统计数据 ----
// reactive 创建响应式对象，包含项目数、访问量、待办数
let totalSate = reactive<WorkplaceTotal>({
  project: 0,
  access: 0,
  todo: 0
})

const getCount = async () => {
  const res = await getCountApi().catch(() => {})
  if (res) {
    // Object.assign 合并响应式数据（保持响应性）
    totalSate = Object.assign(totalSate, res.data)
  }
}

// ---- 项目列表 ----
let projects = reactive<Project[]>([])

const getProject = async () => {
  const res = await getProjectApi().catch(() => {})
  if (res) {
    projects = Object.assign(projects, res.data)
  }
}

// ---- 动态消息列表 ----
let dynamics = reactive<Dynamic[]>([])

const getDynamic = async () => {
  const res = await getDynamicApi().catch(() => {})
  if (res) {
    dynamics = Object.assign(dynamics, res.data)
  }
}

// ---- 团队成员 ----
let team = reactive<Team[]>([])

const getTeam = async () => {
  const res = await getTeamApi().catch(() => {})
  if (res) {
    team = Object.assign(team, res.data)
  }
}

// ---- 雷达图（能力指数） ----
const radarOptionData = reactive<EChartsOption>(radarOption) as EChartsOption

const getRadar = async () => {
  const res = await getRadarApi().catch(() => {})
  if (res) {
    // 动态设置雷达图的指标名称（indicator）和最大值
    set(
      radarOptionData,
      'radar.indicator',
      res.data.map((v) => ({
        name: t(v.name), // 指标名称（国际化）
        max: v.max // 指标最大值
      }))
    )
    // 设置雷达图的 series 数据：个人（personal）和团队（team）两组
    set(radarOptionData, 'series', [
      {
        name: `xxx${t('workplace.index')}`,
        type: 'radar',
        data: [
          {
            value: res.data.map((v) => v.personal),
            name: t('workplace.personal')
          },
          {
            value: res.data.map((v) => v.team),
            name: t('workplace.team')
          }
        ]
      }
    ])
  }
}

// ---- 并发请求所有数据 ----
const getAllApi = async () => {
  // Promise.all 并发请求 5 个接口，提升页面加载性能
  await Promise.all([getCount(), getProject(), getDynamic(), getTeam(), getRadar()])
  loading.value = false // 全部加载完成后隐藏骨架屏
}

// 立即执行
getAllApi()

// ---- 国际化 ----
const { t } = useI18n()
</script>

<template>
  <!-- 顶部欢迎区域 + 统计数据 -->
  <div>
    <ElCard shadow="never">
      <ElSkeleton :loading="loading" animated>
        <ElRow :gutter="20" justify="space-between">
          <!-- 左侧：用户头像 + 欢迎语 -->
          <ElCol :xl="12" :lg="12" :md="12" :sm="24" :xs="24">
            <div class="flex items-center">
              <img
                src="@/assets/imgs/avatar.jpg"
                alt=""
                class="w-70px h-70px rounded-[50%] mr-20px"
              />
              <div>
                <div class="text-20px">
                  {{ t('workplace.goodMorning') }}，Archer，{{ t('workplace.happyDay') }}
                </div>
                <div class="mt-10px text-14px text-gray-500">
                  {{ t('workplace.toady') }}，20℃ - 32℃！
                </div>
              </div>
            </div>
          </ElCol>

          <!-- 右侧：项目数/待办/访问量统计（使用 CountTo 数字滚动组件） -->
          <ElCol :xl="12" :lg="12" :md="12" :sm="24" :xs="24">
            <div class="flex h-70px items-center justify-end lt-sm:mt-20px">
              <div class="px-8px text-right">
                <div class="text-14px text-gray-400 mb-20px">{{ t('workplace.project') }}</div>
                <CountTo
                  class="text-20px"
                  :start-val="0"
                  :end-val="totalSate.project"
                  :duration="2600"
                />
              </div>
              <!-- ElDivider 垂直分割线 -->
              <ElDivider direction="vertical" />
              <div class="px-8px text-right">
                <div class="text-14px text-gray-400 mb-20px">{{ t('workplace.toDo') }}</div>
                <CountTo
                  class="text-20px"
                  :start-val="0"
                  :end-val="totalSate.todo"
                  :duration="2600"
                />
              </div>
              <!-- border-style="dashed": 虚线分割线 -->
              <ElDivider direction="vertical" border-style="dashed" />
              <div class="px-8px text-right">
                <div class="text-14px text-gray-400 mb-20px">{{ t('workplace.access') }}</div>
                <CountTo
                  class="text-20px"
                  :start-val="0"
                  :end-val="totalSate.access"
                  :duration="2600"
                />
              </div>
            </div>
          </ElCol>
        </ElRow>
      </ElSkeleton>
    </ElCard>
  </div>

  <!-- 下方主体内容：两栏布局（左 16/24，右 8/24） -->
  <ElRow class="mt-20px" :gutter="20" justify="space-between">
    <!-- ============ 左侧栏 ============ -->
    <ElCol :xl="16" :lg="16" :md="24" :sm="24" :xs="24" class="mb-20px">
      <!-- 项目卡片列表 -->
      <ElCard shadow="never">
        <template #header>
          <div class="flex justify-between">
            <span>{{ t('workplace.project') }}</span>
            <ElLink type="primary" :underline="false">{{ t('workplace.more') }}</ElLink>
          </div>
        </template>
        <ElSkeleton :loading="loading" animated>
          <ElRow>
            <!-- v-for 遍历 projects 数组，动态渲染项目卡片 -->
            <ElCol
              v-for="(item, index) in projects"
              :key="`card-${index}`"
              :xl="8"
              :lg="8"
              :md="12"
              :sm="24"
              :xs="24"
            >
              <ElCard shadow="hover">
                <!-- 项目图标 + 名称 -->
                <div class="flex items-center">
                  <Icon :icon="item.icon" :size="25" class="mr-10px" />
                  <span class="text-16px">{{ item.name }}</span>
                </div>
                <!-- 项目描述 -->
                <div class="mt-15px text-14px text-gray-400">{{ t(item.message) }}</div>
                <!-- 负责人 + 更新时间 -->
                <div class="mt-20px text-12px text-gray-400 flex justify-between">
                  <span>{{ item.personal }}</span>
                  <span>{{ formatTime(item.time, 'yyyy-MM-dd') }}</span>
                </div>
              </ElCard>
            </ElCol>
          </ElRow>
        </ElSkeleton>
      </ElCard>

      <!-- 动态消息列表 -->
      <ElCard shadow="never" class="mt-20px">
        <template #header>
          <div class="flex justify-between">
            <span>{{ t('workplace.dynamic') }}</span>
            <ElLink type="primary" :underline="false">{{ t('workplace.more') }}</ElLink>
          </div>
        </template>
        <ElSkeleton :loading="loading" animated>
          <div v-for="(item, index) in dynamics" :key="`dynamics-${index}`">
            <div class="flex items-center">
              <img
                src="@/assets/imgs/avatar.jpg"
                alt=""
                class="w-35px h-35px rounded-[50%] mr-20px"
              />
              <div>
                <div class="text-14px">
                  <!-- Highlight 组件高亮动态消息中的关键词 -->
                  <Highlight :keys="item.keys.map((v) => t(v))">
                    {{ t('workplace.pushCode') }}
                  </Highlight>
                </div>
                <div class="mt-15px text-12px text-gray-400">
                  <!-- useTimeAgo 将时间转换为 "3 分钟前" 格式 -->
                  {{ useTimeAgo(item.time) }}
                </div>
              </div>
            </div>
            <ElDivider />
          </div>
        </ElSkeleton>
      </ElCard>
    </ElCol>

    <!-- ============ 右侧栏 ============ -->
    <ElCol :xl="8" :lg="8" :md="24" :sm="24" :xs="24" class="mb-20px">
      <!-- 快捷操作 -->
      <ElCard shadow="never">
        <template #header>
          <span>{{ t('workplace.shortcutOperation') }}</span>
        </template>
        <ElSkeleton :loading="loading" animated>
          <ElRow>
            <!-- 循环生成 9 个快捷操作链接 -->
            <ElCol
              v-for="item in 9"
              :key="`card-${item}`"
              :xl="12"
              :lg="12"
              :md="12"
              :sm="24"
              :xs="24"
              class="mb-10px"
            >
              <ElLink type="default" :underline="false">
                {{ t('workplace.operation') }}{{ item }}
              </ElLink>
            </ElCol>
          </ElRow>
        </ElSkeleton>
      </ElCard>

      <!-- 能力指数雷达图 -->
      <ElCard shadow="never" class="mt-20px">
        <template #header>
          <span>xx{{ t('workplace.index') }}</span>
        </template>
        <ElSkeleton :loading="loading" animated>
          <Echart :options="radarOptionData" :height="400" />
        </ElSkeleton>
      </ElCard>

      <!-- 团队信息 -->
      <ElCard shadow="never" class="mt-20px">
        <template #header>
          <span>{{ t('workplace.team') }}</span>
        </template>
        <ElSkeleton :loading="loading" animated>
          <ElRow>
            <ElCol v-for="item in team" :key="`team-${item.name}`" :span="12" class="mb-20px">
              <div class="flex items-center">
                <Icon :icon="item.icon" class="mr-10px" />
                <ElLink type="default" :underline="false">{{ item.name }}</ElLink>
              </div>
            </ElCol>
          </ElRow>
        </ElSkeleton>
      </ElCard>
    </ElCol>
  </ElRow>
</template>
