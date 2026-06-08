<!--
  PanelGroup.vue — 分析页顶部统计数字面板组件
  功能：展示四个核心业务指标的统计数字卡片（新用户数、未读信息、交易金额、总购物量）。
  每个卡片包含 SVG 图标、文本标签和 CountTo 数字滚动动画。
  数据流：从 API 获取统计数据，通过 Object.assign 合并到响应式对象中。
-->
<script setup lang="ts">
// ---- Element Plus 组件 ----
import { ElRow, ElCol, ElCard, ElSkeleton } from 'element-plus'
// Row/Col: 栅格系统，Card: 卡片容器，Skeleton: 数据加载前的骨架屏占位

// ---- 自定义组件 ----
import { CountTo } from '@/components/CountTo' // 数字滚动动画组件
import { Icon } from '@/components/Icon' // 图标组件（模板中使用）

// ---- Hooks ----
import { useDesign } from '@/hooks/web/useDesign' // 获取 CSS 类名前缀
import { useI18n } from '@/hooks/web/useI18n' // 国际化 Hook

// ---- Vue API ----
import { ref, reactive } from 'vue'

// ---- API ----
import { getCountApi } from '@/api/dashboard/analysis' // 获取统计数字的 API
import type { AnalysisTotalTypes } from '@/api/dashboard/analysis/types' // 统计数据类型

// ---- 国际化 ----
const { t } = useI18n()

// ---- 类名前缀 ----
// 使用 useDesign 获取与 Less 变量一致的类名前缀，例如生成 "admin-panel"
const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('panel')

// ---- 加载状态 ----
const loading = ref(true) // 数据加载完成前显示骨架屏

// ---- 统计数据 ----
let totalState = reactive<AnalysisTotalTypes>({
  users: 0, // 用户数
  messages: 0, // 消息数
  moneys: 0, // 交易金额
  shoppings: 0 // 购物量
})

// 调用 API 获取统计数据
const getCount = async () => {
  const res = await getCountApi()
    .catch(() => {}) // 静默处理请求失败
    .finally(() => {
      loading.value = false // 无论成功失败都结束 loading
    })
  // Object.assign 合并 API 返回的数据到响应式对象中
  totalState = Object.assign(totalState, res?.data || {})
}

// 组件加载时立即获取数据
getCount()
</script>

<template>
  <!--
    四栏栅格布局：xl(大屏) 每行 4 列，md(中屏) 每行 2 列，xs(极小屏) 每行 1 列
  -->
  <ElRow :gutter="20" justify="space-between" :class="prefixCls">
    <!-- 卡片 1：新用户数 -->
    <ElCol :xl="6" :lg="6" :md="12" :sm="12" :xs="24">
      <ElCard shadow="hover" class="mb-20px">
        <ElSkeleton :loading="loading" animated :rows="2">
          <template #default>
            <div :class="`${prefixCls}__item flex justify-between`">
              <div>
                <!-- 图标容器：使用动态类名设置不同的背景色 -->
                <div
                  :class="`${prefixCls}__item--icon ${prefixCls}__item--peoples p-16px inline-block rounded-6px`"
                >
                  <Icon icon="svg-icon:peoples" :size="40" />
                </div>
              </div>
              <div class="flex flex-col justify-between">
                <div :class="`${prefixCls}__item--text text-16px text-gray-500 text-right`">
                  {{ t('analysis.newUser') }}
                </div>
                <!-- CountTo: 从 0 滚动到目标数值 102400，动画持续 2600ms -->
                <CountTo
                  class="text-20px font-700 text-right"
                  :start-val="0"
                  :end-val="102400"
                  :duration="2600"
                />
              </div>
            </div>
          </template>
        </ElSkeleton>
      </ElCard>
    </ElCol>

    <!-- 卡片 2：未读信息 -->
    <ElCol :xl="6" :lg="6" :md="12" :sm="12" :xs="24">
      <ElCard shadow="hover" class="mb-20px">
        <ElSkeleton :loading="loading" animated :rows="2">
          <template #default>
            <div :class="`${prefixCls}__item flex justify-between`">
              <div>
                <div
                  :class="`${prefixCls}__item--icon ${prefixCls}__item--message p-16px inline-block rounded-6px`"
                >
                  <Icon icon="svg-icon:message" :size="40" />
                </div>
              </div>
              <div class="flex flex-col justify-between">
                <div :class="`${prefixCls}__item--text text-16px text-gray-500 text-right`">
                  {{ t('analysis.unreadInformation') }}
                </div>
                <CountTo
                  class="text-20px font-700 text-right"
                  :start-val="0"
                  :end-val="81212"
                  :duration="2600"
                />
              </div>
            </div>
          </template>
        </ElSkeleton>
      </ElCard>
    </ElCol>

    <!-- 卡片 3：交易金额 -->
    <ElCol :xl="6" :lg="6" :md="12" :sm="12" :xs="24">
      <ElCard shadow="hover" class="mb-20px">
        <ElSkeleton :loading="loading" animated :rows="2">
          <template #default>
            <div :class="`${prefixCls}__item flex justify-between`">
              <div>
                <div
                  :class="`${prefixCls}__item--icon ${prefixCls}__item--money p-16px inline-block rounded-6px`"
                >
                  <Icon icon="svg-icon:money" :size="40" />
                </div>
              </div>
              <div class="flex flex-col justify-between">
                <div :class="`${prefixCls}__item--text text-16px text-gray-500 text-right`">
                  {{ t('analysis.transactionAmount') }}
                </div>
                <CountTo
                  class="text-20px font-700 text-right"
                  :start-val="0"
                  :end-val="9280"
                  :duration="2600"
                />
              </div>
            </div>
          </template>
        </ElSkeleton>
      </ElCard>
    </ElCol>

    <!-- 卡片 4：总购物量 -->
    <ElCol :xl="6" :lg="6" :md="12" :sm="12" :xs="24">
      <ElCard shadow="hover" class="mb-20px">
        <ElSkeleton :loading="loading" animated :rows="2">
          <template #default>
            <div :class="`${prefixCls}__item flex justify-between`">
              <div>
                <div
                  :class="`${prefixCls}__item--icon ${prefixCls}__item--shopping p-16px inline-block rounded-6px`"
                >
                  <Icon icon="svg-icon:shopping" :size="40" />
                </div>
              </div>
              <div class="flex flex-col justify-between">
                <div :class="`${prefixCls}__item--text text-16px text-gray-500 text-right`">
                  {{ t('analysis.totalShopping') }}
                </div>
                <CountTo
                  class="text-20px font-700 text-right"
                  :start-val="0"
                  :end-val="13600"
                  :duration="2600"
                />
              </div>
            </div>
          </template>
        </ElSkeleton>
      </ElCard>
    </ElCol>
  </ElRow>
</template>

<style lang="less" scoped>
// 使用 Less 变量动态生成类名前缀
@prefix-cls: ~'@{adminNamespace}-panel';

.@{prefix-cls} {
  // 每个统计项容器
  &__item {
    // 四个统计项图标各自的默认颜色
    &--peoples {
      color: #40c9c6;
    }

    &--message {
      color: #36a3f7;
    }

    &--money {
      color: #f4516c;
    }

    &--shopping {
      color: #34bfa3;
    }

    // 鼠标悬停效果：图标背景色填充，图标本身变为白色
    &:hover {
      // :deep() 穿透 scoped 样式，修改子组件 Icon 的颜色
      :deep(.@{adminNamespace}-icon) {
        color: #fff !important;
      }
      // 过渡动画
      .@{prefix-cls}__item--icon {
        transition: all 0.38s ease-out;
      }
      // 悬停时各卡片的背景色与默认文字颜色一致
      .@{prefix-cls}__item--peoples {
        background: #40c9c6;
      }
      .@{prefix-cls}__item--message {
        background: #36a3f7;
      }
      .@{prefix-cls}__item--money {
        background: #f4516c;
      }
      .@{prefix-cls}__item--shopping {
        background: #34bfa3;
      }
    }
  }
}
</style>
