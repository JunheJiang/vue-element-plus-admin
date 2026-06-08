<!--
  描述列表组件 Descriptions.vue
  功能：展示键值对形式的描述信息（类似 Element Plus 的 Descriptions）
  增强功能：
  - 支持折叠/展开内容区域
  - 支持自定义 schema 配置字段和插槽
  - 支持水平/垂直两种排列方向
  - 移动端自动切换为垂直布局
  使用 TSX 渲染方式编写
-->
<script lang="tsx">
// Element Plus 组件：ElCollapseTransition 折叠动画、ElTooltip 提示、ElRow/ElCol 栅格布局
import { ElCollapseTransition, ElTooltip, ElRow, ElCol } from 'element-plus'
// 设计工具 hook：获取 CSS 类名和命名空间
import { useDesign } from '@/hooks/web/useDesign'
// propTypes：类型安全的 props 定义
import { propTypes } from '@/utils/propTypes'
// ref 响应式引用、unref 解包、PropType 类型推导、computed 计算属性、defineComponent 组件定义
import { ref, unref, PropType, computed, defineComponent } from 'vue'
// 应用配置 store，获取移动端状态
import { useAppStore } from '@/store/modules/app'
// DescriptionsSchema 类型定义
import { DescriptionsSchema } from './types'
// 图标组件
import { Icon } from '@/components/Icon'
// lodash 的 get 方法：安全地获取深层嵌套对象属性
import { get } from 'lodash-es'

const appStore = useAppStore()

// 计算属性：是否为移动端（移动端强制垂直布局）
const mobile = computed(() => appStore.getMobile)

const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('descriptions')

// 默认空数据占位符
const defaultData = '-'

export default defineComponent({
  name: 'Descriptions',
  props: {
    title: propTypes.string.def(''), // 标题
    message: propTypes.string.def(''), // 标题旁的提示信息（问号图标）
    collapse: propTypes.bool.def(true), // 是否可折叠
    border: propTypes.bool.def(true), // 是否显示边框
    column: propTypes.number.def(2), // 列数
    size: propTypes.oneOf(['large', 'default', 'small']).def('default'), // 尺寸
    direction: propTypes.oneOf(['horizontal', 'vertical']).def('horizontal'), // 方向
    extra: propTypes.string.def(''), // 额外内容
    schema: {
      type: Array as PropType<DescriptionsSchema[]>, // 字段配置数组
      default: () => []
    },
    data: {
      type: Object as PropType<any>, // 绑定的数据对象
      default: () => ({})
    }
  },
  setup(props, { attrs }) {
    // getBindValue：从 props+attrs 中提取 ElRow 可用的属性（排除自定义属性和 class）
    const getBindValue = computed((): any => {
      const delArr: string[] = ['title', 'message', 'collapse', 'schema', 'data', 'class']
      const obj = { ...attrs, ...props }
      for (const key in obj) {
        if (delArr.indexOf(key) !== -1) {
          delete obj[key]
        }
      }
      // 移动端强制设为垂直布局
      if (unref(mobile)) {
        obj.direction = 'vertical'
      }
      return obj
    })

    // getBindItemValue：从 schema 项中提取 ElCol 可用的属性（排除 field 字段）
    const getBindItemValue = (item: DescriptionsSchema) => {
      const delArr: string[] = ['field']
      const obj = { ...item }
      for (const key in obj) {
        if (delArr.indexOf(key) !== -1) {
          delete obj[key]
        }
      }
      return {
        labelClassName: `${prefixCls}-label`, // 设置 label 的样式类
        ...obj
      }
    }

    // show：控制内容区域的折叠状态
    const show = ref(true)

    // toggleClick：点击标题切换折叠/展开
    const toggleClick = () => {
      if (props.collapse) {
        show.value = !unref(show)
      }
    }

    // 返回渲染函数（TSX 方式）
    return () => {
      return (
        <div
          class={[
            prefixCls,
            'bg-[var(--el-color-white)] dark:bg-[var(--el-bg-color)] dark:border-[var(--el-border-color)] dark:border-1px'
          ]}
        >
          {/* 如果有 title，渲染头部区域：标题文字 + 可选的问号提示图标 + 折叠箭头 */}
          {props.title ? (
            <div
              class={[
                `${prefixCls}-header`,
                'relative h-50px flex justify-between items-center layout-border__bottom px-10px cursor-pointer'
              ]}
              onClick={toggleClick}
            >
              <div class={[`${prefixCls}-header__title`, 'relative font-18px font-bold ml-10px']}>
                <div class="flex items-center">
                  {props.title}
                  {props.message ? (
                    <ElTooltip content={props.message} placement="right">
                      <Icon icon="vi-bi:question-circle-fill" class="ml-5px" size={14} />
                    </ElTooltip>
                  ) : null}
                </div>
              </div>
              {/* collapse 为 true 时显示折叠箭头，箭头方向随 show 状态变化 */}
              {props.collapse ? (
                <Icon icon={show.value ? 'vi-ep:arrow-down' : 'vi-ep:arrow-up'} />
              ) : null}
            </div>
          ) : null}

          {/* ElCollapseTransition 提供折叠/展开的过渡动画 */}
          <ElCollapseTransition>
            <div v-show={unref(show)} class={[`${prefixCls}-content`, 'p-20px']}>
              {/* ElRow 栅格行，绑定 ElRow 有效属性；gutter 为 0 */}
              <ElRow
                gutter={0}
                {...unref(getBindValue)}
                class="outline-1px outline-[var(--el-border-color-lighter)] outline-solid"
              >
                {props.schema.map((item) => {
                  return (
                    <ElCol
                      key={item.field}
                      span={item.span || 24 / props.column} // 每列宽度 = 总宽 24 / 列数，支持自定义 span
                      class="flex items-stretch"
                    >
                      {/* 水平布局：左侧 label 标签，右侧 value 值 */}
                      {props.direction === 'horizontal' ? (
                        <div class="flex items-stretch bg-[var(--el-fill-color-light)] outline-1px outline-[var(--el-border-color-lighter)] outline-solid flex-1">
                          <div
                            {...getBindItemValue(item)}
                            class="w-120px text-left px-8px py-11px font-700 color-[var(--el-text-color-regular)] border-r-1px border-r-[var(--el-border-color-lighter)] border-r-solid "
                          >
                            {item.label}
                          </div>
                          <div class="flex-1 px-8px py-11px bg-[var(--el-bg-color)] color-[var(--el-text-color-primary)] text-size-14px">
                            {/* 优先使用 slots.default 自定义渲染，否则用 get 从 data 取字段值，取不到则用默认占位符 "-" */}
                            {item.slots?.default
                              ? item.slots?.default(props.data)
                              : (get(props.data, item.field) ?? defaultData)}
                          </div>
                        </div>
                      ) : (
                        /* 垂直布局：label 在上方，value 在下方 */
                        <div class="bg-[var(--el-fill-color-light)] outline-1px outline-[var(--el-border-color-lighter)] outline-solid flex-1">
                          <div
                            {...getBindItemValue(item)}
                            class="text-left px-8px py-11px font-700 color-[var(--el-text-color-regular)] border-b-1px border-b-[var(--el-border-color-lighter)] border-b-solid"
                          >
                            {item.label}
                          </div>
                          <div class="flex-1 px-8px py-11px bg-[var(--el-bg-color)] color-[var(--el-text-color-primary)] text-size-14px">
                            {item.slots?.default
                              ? item.slots?.default(props.data)
                              : (get(props.data, item.field) ?? defaultData)}
                          </div>
                        </div>
                      )}
                    </ElCol>
                  )
                })}
              </ElRow>
            </div>
          </ElCollapseTransition>
        </div>
      )
    }
  }
})
</script>

<style lang="less" scoped>
@prefix-cls: ~'@{adminNamespace}-descriptions';

:deep(.@{elNamespace}-descriptions__header) {
  display: none !important;
}

.@{prefix-cls}-header {
  &__title {
    &::after {
      position: absolute;
      top: 3px;
      left: -10px;
      width: 4px;
      height: 70%;
      background: var(--el-color-primary);
      content: '';
    }
  }
}

:deep(.@{prefix-cls}-label) {
  width: 150px !important;
}

// .@{prefix-cls}-content {
//   :deep(.@{elNamespace}-descriptions__cell) {
//     width: 0;
//   }
// }
</style>
