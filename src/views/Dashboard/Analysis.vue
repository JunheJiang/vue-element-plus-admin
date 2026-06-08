<!--
  Analysis.vue — 分析页（数据概览与图表面板）
  功能：展示系统运营数据核心指标，包含顶部统计面板（PanelGroup）和三个 ECharts 图表：
        饼图（用户来源）、柱状图（周活跃量）、折线图（月销售总额预估与实际对比）。
  数据流：页面加载时并发请求三个 API，填充图表数据；支持深色模式切换时自动更新图例文字颜色。
-->
<script setup lang="ts">
// ---- 子组件 ----
import PanelGroup from './components/PanelGroup.vue' // 顶部统计数字面板

// ---- Element Plus 组件 ----
import { ElRow, ElCol, ElCard, ElSkeleton } from 'element-plus'
// Row/Col: 栅格布局系统，Card: 卡片容器，Skeleton: 骨架屏加载占位

// ---- 自定义组件 ----
import { Echart } from '@/components/Echart' // ECharts 封装组件

// ---- 图表配置数据 ----
import { pieOptions, barOptions, lineOptions } from './echarts-data'
// 饼图/柱状图/折线图的基础配置（含国际化标签）

// ---- Vue API ----
import { ref, reactive, computed, watch, onMounted } from 'vue'

// ---- API 函数 ----
import {
  getUserAccessSourceApi, // 获取用户来源数据
  getWeeklyUserActivityApi, // 获取周活跃量数据
  getMonthlySalesApi // 获取每月销售额数据
} from '@/api/dashboard/analysis'

// ---- 工具 ----
import { set } from 'lodash-es' // 安全的深层属性设置（set(obj, 'path', value)）
import { EChartsOption } from 'echarts' // ECharts 配置项的类型
import { useI18n } from '@/hooks/web/useI18n' // 国际化 Hook
import { useAppStore } from '@/store/modules/app' // 应用 Store（可获取是否为暗色模式）

// ---- 国际化 ----
const { t } = useI18n()

// ---- 加载状态 ----
const loading = ref(true) // 控制骨架屏显示：数据加载完成前显示骨架屏

// ---- 暗色模式 ----
const appStore = useAppStore()
const isDark = computed(() => appStore.getIsDark) // 计算属性：当前是否为暗色模式

// ---- 饼图配置（用户来源） ----
// 将静态的 pieOptions 转换为响应式对象，后续通过 API 数据修改其属性
const pieOptionsData = reactive<EChartsOption>(pieOptions) as EChartsOption

// 调用 API 获取用户来源数据，动态更新饼图的 legend 和 series 数据
const getUserAccessSource = async () => {
  // .catch(() => {}) 静默处理请求失败，避免未捕获的 Promise 异常
  const res = await getUserAccessSourceApi().catch(() => {})
  if (res) {
    // 使用 lodash.set 安全地更新嵌套属性：xAxis.data
    set(
      pieOptionsData,
      'legend.data',
      res.data.map((v) => t(v.name)) // legend 文字需要国际化翻译
    )
    // 直接修改 series[0].data
    pieOptionsData!.series![0].data = res.data.map((v) => ({
      name: t(v.name), // 每项名称（国际化）
      value: v.value // 每项数值
    }))
  }
}

// ---- 柱状图配置（周活跃量） ----
const barOptionsData = reactive<EChartsOption>(barOptions) as EChartsOption

const getWeeklyUserActivity = async () => {
  const res = await getWeeklyUserActivityApi().catch(() => {})
  if (res) {
    // 动态设置 X 轴数据（星期几，带国际化）
    set(
      barOptionsData,
      'xAxis.data',
      res.data.map((v) => t(v.name))
    )
    // 动态设置 series 数据（柱状图）
    set(barOptionsData, 'series', [
      {
        name: t('analysis.activeQuantity'),
        data: res.data.map((v) => v.value),
        type: 'bar' // bar 类型柱状图
      }
    ])
  }
}

// ---- 折线图配置（每月销售额） ----
const lineOptionsData = reactive<EChartsOption>(lineOptions) as EChartsOption

const getMonthlySales = async () => {
  const res = await getMonthlySalesApi().catch(() => {})
  if (res) {
    // 设置 X 轴月份数据
    set(
      lineOptionsData,
      'xAxis.data',
      res.data.map((v) => t(v.name))
    )
    // 设置两条折线：预估（estimate）和实际（actual）
    set(lineOptionsData, 'series', [
      {
        name: t('analysis.estimate'),
        smooth: true, // 平滑曲线
        type: 'line',
        data: res.data.map((v) => v.estimate),
        animationDuration: 2800, // 动画时长
        animationEasing: 'cubicInOut' // 动画缓动函数
      },
      {
        name: t('analysis.actual'),
        smooth: true,
        type: 'line',
        itemStyle: {},
        data: res.data.map((v) => v.actual),
        animationDuration: 2800,
        animationEasing: 'quadraticOut'
      }
    ])
  }
}

// ---- 暗色模式下更新图例文字颜色 ----
// 监听 isDark 变化，调用此函数更新三个图表的 title 和 legend 颜色
const updateLegendTextStyle = (options) => {
  const newTextStyle = {
    color: isDark.value ? '#ccc' : '#333' // 暗色模式用浅色，亮色模式用深色
  }
  const inactiveColor = isDark.value ? '#abacac' : '#ccc' // 未选中图例的颜色
  set(options, 'title.textStyle', newTextStyle) // 更新标题文字颜色
  // 柱状图的 ECharts 版本可能没有 legend，需跳过
  if (options !== barOptionsData) {
    set(options, 'legend.textStyle', newTextStyle)
    set(options, 'legend.inactiveColor', inactiveColor)
  }
  // 饼图额外更新空环颜色
  options === pieOptionsData && set(options, 'series[0].emptyCircleStyle.color', inactiveColor)
}

// ---- 并发加载所有图表数据 ----
const getAllApi = async () => {
  // Promise.all 并发请求三个 API，提高页面加载速度
  await Promise.all([getUserAccessSource(), getWeeklyUserActivity(), getMonthlySales()])
  loading.value = false // 数据加载完成，隐藏骨架屏
}

// 立即执行数据加载
getAllApi()

// ---- 监听暗色模式切换 ----
// isDark 变化时刷新图表文字颜色，使 ECharts 适配主题
watch(isDark, () => {
  updateLegendTextStyle(pieOptionsData)
  updateLegendTextStyle(barOptionsData)
  updateLegendTextStyle(lineOptionsData)
})

// 组件挂载时立刻执行一次，确保图例颜色与当前主题一致
onMounted(() => {
  updateLegendTextStyle(pieOptionsData)
  updateLegendTextStyle(barOptionsData)
  updateLegendTextStyle(lineOptionsData)
})
</script>

<template>
  <!-- 顶部的统计数字面板组件（用户数、消息数、交易额等） -->
  <PanelGroup />

  <!--
    ElRow / ElCol: Element Plus 栅格布局
    - :gutter="20": 列间距 20px
    - justify="space-between": 两端对齐
    - 响应式断点: xl(超大) / lg(大) / md(中) / sm(小) / xs(极小)
      例如饼图在 xl 下占 10/24，在 md 下占满整行
  -->
  <ElRow :gutter="20" justify="space-between">
    <!-- 左列：饼图（用户访问来源） -->
    <ElCol :xl="10" :lg="10" :md="24" :sm="24" :xs="24">
      <ElCard shadow="hover" class="mb-20px">
        <!--
          ElSkeleton: 加载完成前显示骨架屏占位
          - :loading: 控制是否显示骨架屏
          - animated: 骨架屏动画效果
        -->
        <ElSkeleton :loading="loading" animated>
          <!-- Echart 通用图表组件，传入配置 options 和高度 -->
          <Echart :options="pieOptionsData" :height="300" />
        </ElSkeleton>
      </ElCard>
    </ElCol>

    <!-- 右列：柱状图（周用户活跃量） -->
    <ElCol :xl="14" :lg="14" :md="24" :sm="24" :xs="24">
      <ElCard shadow="hover" class="mb-20px">
        <ElSkeleton :loading="loading" animated>
          <Echart :options="barOptionsData" :height="300" />
        </ElSkeleton>
      </ElCard>
    </ElCol>

    <!-- 底部全宽：折线图（月销售总额） -->
    <ElCol :span="24">
      <ElCard shadow="hover" class="mb-20px">
        <ElSkeleton :loading="loading" animated :rows="4">
          <Echart :options="lineOptionsData" :height="350" />
        </ElSkeleton>
      </ElCard>
    </ElCol>
  </ElRow>
</template>
