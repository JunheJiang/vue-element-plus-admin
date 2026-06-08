<!--
  图标选择器组件 IconPicker.vue
  功能：弹窗式图标选择器，支持 Element Plus、Ant Design、TDesign 三套图标库
  - 支持按图标名称搜索
  - 分页浏览图标
  - 点击选中图标，再次点击清空
  - 支持 v-model 双向绑定
-->
<script setup lang="ts">
// 图标库数据：分别导入 EP、Ant Design、TDesign 三套图标名称列表
import epIcons from './data/icons.ep'
import antIcons from './data/icons.ant-design'
import tIcons from './data/icons.tdesign'
// 设计工具 hook：获取 CSS 类名前缀
import { useDesign } from '@/hooks/web/useDesign'
// Element Plus 组件：ElInput 输入框（显示选中图标名）、ElPopover 弹出框（图标面板）、ElScrollbar 滚动条、ElTabs/ElTabPane 标签页、ElPagination 分页
import { ElInput, ElPopover, ElScrollbar, ElTabs, ElTabPane, ElPagination } from 'element-plus'
// 应用配置 store，用于获取组件尺寸设置
import { useAppStore } from '@/store/modules/app'
// computed 计算属性、CSSProperties CSS 类型、ref 响应式引用、unref 解包、watch 监听、nextTick 下一帧
import { computed, CSSProperties, ref, unref, watch } from 'vue'
import { nextTick } from 'vue'

/**
 * init：根据图标名称初始化选择器状态
 * 解析图标名（格式 "图标库前缀:图标名" 如 "vi-ep:edit"），定位到对应的标签页和页码
 */
const init = async (icon?: string) => {
  if (!icon) return
  const iconInfo = icon.split(':') // 按 ":" 分割，得到 [图标库前缀, 图标名]
  iconName.value = iconInfo[0] // 设置当前标签页为该图标库
  const wrapIndex = icons.findIndex((item) => item.prefix === iconInfo[0])
  // 在当前图标库列表中查找该图标的索引
  const index = filterItemIcons(icons[wrapIndex].icons).findIndex((item) => item === icon)
  // 计算该图标所在的页码
  await nextTick()
  currentPage.value = Math.ceil((index + 1) / unref(pageSize))
}

// v-model 双向绑定：选中的图标名称（字符串格式 "vi-xxx:xxx"）
const modelValue = defineModel<string>()

const appStore = useAppStore()

// size：当前组件的全局尺寸设置（small / default / large）
const size = computed(() => appStore.getCurrentSize)

// iconSize：根据尺寸设置计算图标选择器区域的宽高 CSS 变量值
const iconSize = computed(() => {
  return unref(size) === 'small'
    ? 'var(--el-component-size-small)'
    : unref(size) === 'large'
      ? 'var(--el-component-size-large)'
      : 'var(--el-component-size)'
})

// iconWrapStyle：输入框右侧图标预览区域的样式（内嵌阴影边框、居中展示）
const iconWrapStyle = computed((): CSSProperties => {
  return {
    width: unref(iconSize),
    height: unref(iconSize),
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 0 0 1px var(--el-input-border-color,var(--el-border-color)) inset',
    position: 'relative',
    left: '-1px',
    cursor: 'pointer'
  }
})

const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('icon-picker')

// icons：三套图标库的配置数组，每个元素包含 name（显示名称）、prefix（前缀）、icons（图标名称列表）
const icons = [epIcons, antIcons, tIcons]

// iconName：当前选中的图标库标签（如 "vi-ep"）
const iconName = ref(icons[0].prefix)

// currentIconNameIndex：当前标签页在 icons 数组中的索引
const currentIconNameIndex = computed(() => {
  const index = icons.findIndex((item) => item.prefix === unref(iconName))
  return index < 0 ? 0 : index
})

// tabChange：切换标签页时重置到第一页
const tabChange = () => {
  currentPage.value = 1
}

const pageSize = ref(49) // 每页显示 49 个图标
const currentPage = ref(1) // 当前页码

// filterIcons：根据当前页码裁剪图标数组，实现分页
const filterIcons = (icons: string[]) => {
  const start = (unref(currentPage) - 1) * unref(pageSize)
  const end = unref(currentPage) * unref(pageSize)
  return icons.slice(start, end)
}

// 监听 modelValue 变化：初始化定位到对应图标
watch(
  () => modelValue.value,
  async (val) => {
    await nextTick()
    val && init(val)
  },
  {
    immediate: true
  }
)

// popoverShow：弹出框打开时的回调，定位到当前已选图标
const popoverShow = () => {
  init(unref(modelValue))
}

// iconSelect：点击选择图标；如果点击的是当前已选中的图标，则清空（相当于取消选择）
const iconSelect = (icon: string) => {
  if (icon === unref(modelValue)) {
    modelValue.value = '' // 再次点击同一个图标 -> 清空
    return
  }
  modelValue.value = icon // 选中新图标
}

const search = ref('') // 搜索关键词

// filterItemIcons：根据搜索关键词过滤图标名称列表
const filterItemIcons = (icons: string[]) => {
  return icons.filter((item) => item.includes(unref(search)))
}

// inputClear：清空输入框时重新初始化
const inputClear = () => {
  init(unref(modelValue))
}
</script>

<template>
  <div :class="prefixCls" class="flex justify-center items-center box">
    <ElInput disabled v-model="modelValue" clearable />
    <ElPopover
      placement="bottom"
      trigger="click"
      :width="450"
      popper-style="box-shadow: rgb(14 18 22 / 35%) 0px 10px 38px -10px, rgb(14 18 22 / 20%) 0px 10px 20px -15px; height: 380px;"
      @show="popoverShow"
    >
      <template #reference>
        <div :style="iconWrapStyle">
          <Icon v-if="modelValue" :icon="modelValue" />
        </div>
      </template>
      <ElScrollbar class="h-[calc(100%-50px)]!">
        <ElInput
          v-model="search"
          class="mb-20px"
          clearable
          placeholder="搜索图标"
          @clear="inputClear"
        />
        <ElTabs tab-position="left" v-model="iconName" @tab-change="tabChange">
          <ElTabPane v-for="item in icons" :key="item.name" :label="item.name" :name="item.prefix">
            <div class="flex flex-wrap box-border">
              <div
                v-for="icon in filterIcons(filterItemIcons(item.icons))"
                :key="icon"
                :style="{
                  width: iconSize,
                  height: iconSize,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  border: `1px solid ${
                    icon === modelValue ? 'var(--el-color-primary)' : 'var(--el-border-color)'
                  }`,
                  boxSizing: 'border-box',
                  margin: '2px',
                  transition: 'all 0.3s'
                }"
                class="hover:border-color-[var(--el-color-primary)]!"
                @click="iconSelect(icon)"
              >
                <Icon
                  :icon="icon"
                  :color="icon === modelValue ? 'var(--el-color-primary)' : 'inherit'"
                />
              </div>
            </div>
          </ElTabPane>
        </ElTabs>
      </ElScrollbar>
      <div
        class="h-50px absolute bottom-0 left-0 flex items-center pl-[var(--el-popover-padding)] pr-[var(--el-popover-padding)]"
      >
        <ElPagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :pager-count="5"
          size="small"
          :page-sizes="[100, 200, 300, 400]"
          layout="total, prev, pager, next, jumper"
          :total="filterItemIcons(icons[currentIconNameIndex].icons).length"
        />
      </div>
    </ElPopover>
  </div>
</template>

<style lang="less" scoped>
@prefix-cls: ~'@{adminNamespace}-icon-picker';

.@{prefix-cls} {
  :deep(.@{elNamespace}-input__wrapper) {
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
  }
}
</style>
