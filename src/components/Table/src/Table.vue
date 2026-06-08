<script lang="tsx">
// ============================================================
// Table 组件 — 基于 Element Plus 表格的二次封装
// 核心特性：
// 1. 支持 columns 配置式渲染（index/selection/自定义列）
// 2. 支持分页（ElPagination）
// 3. 支持多级表头（树形嵌套 children）
// 4. 支持图片/视频预览
// 5. 支持自定义内容模式（customContent 替换为卡片列表）
// 6. 支持通过 useTable 暴露的 API 动态操作表格
// 7. 使用 TSX（JavaScript + XML）编写渲染函数
// ============================================================

// Element Plus 组件导入
import {
  ElTable, // 表格容器
  ElTableColumn, // 表格列
  ElPagination, // 分页器
  ComponentSize, // 组件尺寸类型
  ElTooltipProps, // 提示框属性类型
  ElImage, // 图片组件（用于预览）
  ElEmpty, // 空状态组件
  ElCard // 卡片组件（用于自定义内容模式）
} from 'element-plus'
import { defineComponent, PropType, ref, computed, unref, watch, onMounted } from 'vue'
import { propTypes } from '@/utils/propTypes'
import { setIndex } from './helper'
import type { TableProps, TableColumn, Pagination, TableSetProps } from './types'
import { set, get } from 'lodash-es'
import { CSSProperties } from 'vue'
import { getSlot } from '@/utils/tsxHelper'
import TableActions from './components/TableActions.vue'
import { createVideoViewer } from '@/components/VideoPlayer'
import { Icon } from '@/components/Icon'
import { BaseButton } from '@/components/Button'

// ============================================================
// 使用 defineComponent 定义组件
// defineComponent 是 Vue 3 中定义组件的推荐方式
// 支持类型推导，让 TypeScript 更好地推断类型
// ============================================================
export default defineComponent({
  name: 'Table',
  // ============================================================
  // props 定义
  // 每个 prop 使用 propTypes 工具或原生类型进行声明
  // ============================================================
  props: {
    pageSize: propTypes.number.def(10), // 每页显示条数，默认 10
    currentPage: propTypes.number.def(1), // 当前页码，默认 1
    // 是否展示表格的工具栏（列显隐、刷新、尺寸切换等）
    showAction: propTypes.bool.def(false),
    // 是否所有的超出隐藏，优先级低于 schema 中的 showOverflowTooltip
    showOverflowTooltip: propTypes.bool.def(true),
    // 列配置数组：定义表格的结构和渲染方式
    columns: {
      type: Array as PropType<TableColumn[]>,
      default: () => []
    },
    // 分页配置对象
    pagination: {
      type: Object as PropType<Pagination>,
      default: (): Pagination | undefined => undefined
    },
    // 仅对 type=selection 的列有效，为 true 则会在数据更新之后保留之前选中的数据（需指定 row-key）
    reserveSelection: propTypes.bool.def(false),
    // 加载状态，为 true 时表格区域显示 loading 动画
    loading: propTypes.bool.def(false),
    // 是否叠加索引（跨页连续计数，如第1页1-10，第2页11-20）
    reserveIndex: propTypes.bool.def(false),
    // 对齐方式，支持 left/center/right
    align: propTypes.string
      .validate((v: string) => ['left', 'center', 'right'].includes(v))
      .def('left'),
    // 表头对齐方式
    headerAlign: propTypes.string
      .validate((v: string) => ['left', 'center', 'right'].includes(v))
      .def('left'),
    // 表格数据源
    data: {
      type: Array as PropType<Recordable[]>,
      default: () => []
    },
    // 需要自动图片预览的字段名数组
    imagePreview: {
      type: Array as PropType<string[]>,
      default: () => []
    },
    // 需要自动视频预览的字段名数组
    videoPreview: {
      type: Array as PropType<string[]>,
      default: () => []
    },
    // 表格高度（可设置固定高度或百分比）
    height: propTypes.oneOfType([Number, String]),
    // 表格最大高度
    maxHeight: propTypes.oneOfType([Number, String]),
    stripe: propTypes.bool.def(false), // 是否斑马纹
    border: propTypes.bool.def(true), // 是否显示边框
    size: {
      // 表格尺寸
      type: String as PropType<ComponentSize>,
      validator: (v: ComponentSize) => ['default', 'small', 'large'].includes(v)
    },
    fit: propTypes.bool.def(true), // 是否自动撑开
    showHeader: propTypes.bool.def(true), // 是否显示表头
    highlightCurrentRow: propTypes.bool.def(false), // 是否高亮当前行
    currentRowKey: propTypes.oneOfType([Number, String]), // 当前行的 key
    // row-class-name — 行类名，可以是函数或字符串
    rowClassName: {
      type: [Function, String] as PropType<(row: Recordable, rowIndex: number) => string | string>,
      default: ''
    },
    rowStyle: {
      // 行样式
      type: [Function, Object] as PropType<
        (row: Recordable, rowIndex: number) => Recordable | CSSProperties
      >,
      default: undefined
    },
    cellClassName: {
      // 单元格类名
      type: [Function, String] as PropType<
        (row: Recordable, column: any, rowIndex: number) => string | string
      >,
      default: ''
    },
    cellStyle: {
      // 单元格样式
      type: [Function, Object] as PropType<
        (row: Recordable, column: any, rowIndex: number) => Recordable | CSSProperties
      >,
      default: undefined
    },
    headerRowClassName: {
      // 表头行类名
      type: [Function, String] as PropType<(row: Recordable, rowIndex: number) => string | string>,
      default: ''
    },
    headerRowStyle: {
      // 表头行样式
      type: [Function, Object] as PropType<
        (row: Recordable, rowIndex: number) => Recordable | CSSProperties
      >,
      default: undefined
    },
    headerCellClassName: {
      // 表头单元格类名
      type: [Function, String] as PropType<
        (row: Recordable, column: any, rowIndex: number) => string | string
      >,
      default: ''
    },
    headerCellStyle: {
      // 表头单元格样式
      type: [Function, Object] as PropType<
        (row: Recordable, column: any, rowIndex: number) => Recordable | CSSProperties
      >,
      default: undefined
    },
    rowKey: propTypes.string.def('id'), // 行数据的 Key，用于优化渲染和选中状态
    emptyText: propTypes.string.def('No Data'), // 空数据时显示的文本
    defaultExpandAll: propTypes.bool.def(false), // 是否默认展开树形数据的所有行
    expandRowKeys: {
      // 展开行的 key 数组
      type: Array as PropType<string[]>,
      default: undefined
    },
    defaultSort: {
      // 默认排序规则
      type: Object as PropType<{ prop: string; order: string }>,
      default: () => ({})
    },
    tooltipEffect: {
      // tooltip 主题（dark/light）
      type: String as PropType<'dark' | 'light'>,
      default: 'dark'
    },
    tooltipOptions: {
      // tooltip 详细配置项
      type: Object as PropType<
        Pick<
          ElTooltipProps,
          | 'effect'
          | 'enterable'
          | 'hideAfter'
          | 'offset'
          | 'placement'
          | 'popperClass'
          | 'popperOptions'
          | 'showAfter'
          | 'showArrow'
        >
      >,
      default: () => ({
        enterable: true,
        placement: 'top',
        showArrow: true,
        hideAfter: 200,
        popperOptions: { strategy: 'fixed' }
      })
    },
    showSummary: propTypes.bool.def(false), // 是否显示合计行
    sumText: propTypes.string.def('Sum'), // 合计行第一列的文本
    summaryMethod: {
      // 自定义合计方法
      type: Function as PropType<(param: { columns: any[]; data: any[] }) => any[]>,
      default: undefined
    },
    spanMethod: {
      // 合并行或列的方法
      type: Function as PropType<
        (param: { row: any; column: any; rowIndex: number; columnIndex: number }) => any[]
      >,
      default: undefined
    },
    selectOnIndeterminate: propTypes.bool.def(true), // 全选时是否包含半选的行
    indent: propTypes.number.def(16), // 树形数据的缩进像素数
    lazy: propTypes.bool.def(false), // 是否懒加载子节点数据
    load: {
      // 懒加载子节点数据的方法
      type: Function as PropType<(row: Recordable, treeNode: any, resolve: Function) => void>,
      default: undefined
    },
    treeProps: {
      // 树形数据配置项
      type: Object as PropType<{ hasChildren?: string; children?: string; label?: string }>,
      default: () => ({ hasChildren: 'hasChildren', children: 'children', label: 'label' })
    },
    tableLayout: {
      // 表格布局算法（auto/fixed）
      type: String as PropType<'auto' | 'fixed'>,
      default: 'fixed'
    },
    scrollbarAlwaysOn: propTypes.bool.def(false), // 是否永远显示滚动条
    flexible: propTypes.bool.def(false), // 是否弹性布局
    // ============================================================
    // 自定义内容模式（customContent）
    // 当为 true 时，表格将不使用 ElTable，而是用 ElCard 包裹每条数据
    // 适用于卡片列表展示场景
    // ============================================================
    customContent: propTypes.bool.def(false),
    cardBodyStyle: {
      // 自定义卡片 body 样式
      type: Object as PropType<CSSProperties>,
      default: () => ({})
    },
    cardBodyClass: {
      // 自定义卡片 body 类名
      type: String as PropType<string>,
      default: ''
    },
    cardWrapStyle: {
      // 自定义卡片容器样式
      type: Object as PropType<CSSProperties>,
      default: () => ({})
    },
    cardWrapClass: {
      // 自定义卡片容器类名
      type: String as PropType<string>,
      default: ''
    }
  },
  // ============================================================
  // emits — 组件向外发送的事件
  // ============================================================
  emits: ['update:pageSize', 'update:currentPage', 'register', 'refresh'],
  // ============================================================
  // setup 函数
  // Vue 3 Composition API 入口，在组件创建时执行
  // 接收 props、attrs、emit、slots、expose 作为参数
  // 返回一个渲染函数（JSX/TSX），替代 template
  // ============================================================
  setup(props, { attrs, emit, slots, expose }) {
    // ElTable 组件实例的引用，用于调用原生表格方法
    const elTableRef = ref<ComponentRef<typeof ElTable>>()

    // 组件挂载完成后，向外发射 register 事件
    // 父组件可以通过 useTable 接收此事件，获取表格实例
    onMounted(() => {
      const tableRef = unref(elTableRef)
      emit('register', tableRef?.$parent, elTableRef)
    })

    // ============================================================
    // 分页响应式数据
    // 通过 ref 创建自身的 pageSize 和 currentPage 副本
    // 避免直接修改 props，实现父子组件双向绑定
    // ============================================================
    const pageSizeRef = ref(props.pageSize)
    const currentPageRef = ref(props.currentPage)

    // useTable 传入的外部 props 缓存
    const outsideProps = ref<TableProps>({})

    // 合并后的 props（外部 props 与 当前 props 合并）
    const mergeProps = ref<TableProps>({})

    // 计算属性：合并当前 props 与外部 props
    // 外部 props 优先级更高，可以覆盖当前 props
    const getProps = computed(() => {
      const propsObj = { ...props }
      Object.assign(propsObj, unref(mergeProps))
      return propsObj
    })

    // 通过 useTable 暴露的设置 props 方法
    const setProps = (props: TableProps = {}) => {
      mergeProps.value = Object.assign(unref(mergeProps), props)
      outsideProps.value = { ...props } as any
    }

    // ============================================================
    // setColumn — 动态修改某一列的属性
    // 遍历 columns 数组，根据 columnProps 中的 field 匹配列
    // 使用 lodash 的 set 方法按 path 设置属性值
    // 支持递归遍历 children（多级表头）
    // ============================================================
    const setColumn = (columnProps: TableSetProps[], columnsChildren?: TableColumn[]) => {
      const { columns } = unref(getProps)
      for (const v of columnsChildren || columns) {
        for (const item of columnProps) {
          if (v.field === item.field) {
            set(v, item.path, item.value)
          } else if (v.children?.length) {
            // 递归处理子列
            setColumn(columnProps, v.children)
          }
        }
      }
    }

    // 动态添加一列（支持指定插入位置）
    const addColumn = (column: TableColumn, index?: number) => {
      const { columns } = unref(getProps)
      if (index !== void 0) {
        columns.splice(index, 0, column)
      } else {
        columns.push(column)
      }
    }

    // 根据 field 动态删除一列
    const delColumn = (field: string) => {
      const { columns } = unref(getProps)
      const index = columns.findIndex((item) => item.field === field)
      if (index > -1) {
        columns.splice(index, 1)
      }
    }

    // 发射 refresh 事件，通知父组件刷新数据
    const refresh = () => {
      emit('refresh')
    }

    // 切换表格尺寸
    const changSize = (size: ComponentSize) => {
      setProps({ size })
    }

    // 确认列设置（从 TableActions 组件传回的列显隐配置）
    const confirmSetColumn = (columns: TableColumn[]) => {
      setProps({ columns })
    }

    // ============================================================
    // expose — 对外暴露的方法
    // 父组件通过 useTable 获取到这些方法，可以直接调用
    // ============================================================
    expose({
      setProps, // 动态设置 props
      setColumn, // 动态修改列属性
      delColumn, // 删除列
      addColumn, // 添加列
      elTableRef // 原生 ElTable 实例引用
    })

    // ============================================================
    // 分页配置计算属性
    // 将组件内部默认值与传入的 pagination 合并
    // 用户传入的属性会覆盖默认值
    // ============================================================
    const pagination = computed(() => {
      return Object.assign(
        {
          small: false,
          background: false,
          pagerCount: 7,
          layout: 'sizes, prev, pager, next, jumper, ->, total',
          pageSizes: [10, 20, 30, 40, 50, 100],
          disabled: false,
          hideOnSinglePage: false,
          total: 10
        },
        unref(getProps).pagination
      )
    })

    // ============================================================
    // 双向绑定监听
    // 监听外部 props 变化 -> 更新 ref
    // 监听 ref 变化 -> 发射 update 事件
    // 实现 v-model:pageSize 和 v-model:currentPage
    // ============================================================
    watch(
      () => unref(getProps).pageSize,
      (val: number) => {
        pageSizeRef.value = val
      }
    )

    watch(
      () => unref(getProps).currentPage,
      (val: number) => {
        currentPageRef.value = val
      }
    )

    watch(
      () => pageSizeRef.value,
      (val: number) => {
        emit('update:pageSize', val)
      }
    )

    watch(
      () => currentPageRef.value,
      (val: number) => {
        emit('update:currentPage', val)
      }
    )

    // ============================================================
    // getBindValue — 计算绑定到 ElTable 上的属性
    // 过滤掉自定义的 columns、data、align 等属性
    // 只保留 Element Plus 表格原生支持的属性
    // ============================================================
    const getBindValue = computed(() => {
      const bindValue: Recordable = { ...attrs, ...unref(getProps) }
      delete bindValue.columns
      delete bindValue.data
      delete bindValue.align
      return bindValue
    })

    // ============================================================
    // renderTreeTableColumn — 渲染树形表格子列
    // 递归处理 children 属性，实现多级表头嵌套
    // ============================================================
    const renderTreeTableColumn = (columnsChildren: TableColumn[]) => {
      const { align, headerAlign, showOverflowTooltip, imagePreview, videoPreview } =
        unref(getProps)
      return columnsChildren.map((v) => {
        if (v.hidden) return null // hidden 列不渲染
        const props = { ...v } as any
        if (props.children) delete props.children

        const children = v.children

        // 构建插槽对象
        const slots = {
          default: (...args: any[]) => {
            const data = args[0] // data = { row, column, $index }
            let isPreview = false
            // 判断当前列是否属于图片/视频预览字段
            isPreview =
              imagePreview.some((item) => (item as string) === v.field) ||
              videoPreview.some((item) => (item as string) === v.field)

            return children && children.length
              ? renderTreeTableColumn(children) // 有子列则递归渲染
              : props?.slots?.default
                ? props.slots.default(...args) // 有自定义插槽则使用插槽
                : v?.formatter
                  ? v?.formatter?.(data.row, data.column, get(data.row, v.field), data.$index) // 有格式化函数则使用
                  : isPreview
                    ? renderPreview(get(data.row, v.field), v.field) // 图片/视频预览
                    : get(data.row, v.field) // 默认直接显示数据
          }
        }
        if (props?.slots?.header) {
          slots['header'] = (...args: any[]) => props.slots.header(...args)
        }

        // JSX: 返回 <ElTableColumn> 虚拟节点
        return (
          <ElTableColumn
            showOverflowTooltip={showOverflowTooltip}
            align={align}
            headerAlign={headerAlign}
            {...props}
            prop={v.field} // 对应数据对象的字段名
          >
            {slots}
          </ElTableColumn>
        )
      })
    }

    // ============================================================
    // renderPreview — 渲染图片或视频预览
    // 根据字段名匹配 imagePreview / videoPreview 数组
    // 图片预览使用 ElImage 组件的 preview-src-list 功能
    // 视频预览使用 BaseButton + createVideoViewer
    // ============================================================
    const renderPreview = (url: string, field: string) => {
      const { imagePreview, videoPreview } = unref(getProps)
      return (
        <div class="flex items-center">
          {imagePreview.includes(field) ? (
            <ElImage
              src={url}
              fit="cover"
              class="w-[100%]"
              lazy
              preview-src-list={[url]}
              preview-teleported // 将预览层挂载到 body 上
            />
          ) : videoPreview.includes(field) ? (
            <BaseButton
              type="primary"
              icon={<Icon icon="vi-ep:video-play" />}
              onClick={() => {
                createVideoViewer({
                  url
                })
              }}
            >
              预览
            </BaseButton>
          ) : null}
        </div>
      )
    }

    // ============================================================
    // renderTableColumn — 渲染所有表格列（主渲染方法）
    // 遍历 columns 数组，根据 type 字段分发渲染：
    //   - 'index'     -> 序号列
    //   - 'selection' -> 选择列
    //   - 其他        -> 普通列（支持 formatter、slot、预览等）
    // ============================================================
    const renderTableColumn = (columnsChildren?: TableColumn[]) => {
      const {
        columns,
        reserveIndex,
        pageSize,
        currentPage,
        align,
        headerAlign,
        showOverflowTooltip,
        reserveSelection,
        imagePreview,
        videoPreview
      } = unref(getProps)

      return (columnsChildren || columns).map((v) => {
        if (v.hidden) return null

        // ---------- 序号列 ----------
        if (v.type === 'index') {
          return (
            <ElTableColumn
              type="index"
              index={
                v.index ? v.index : (index) => setIndex(reserveIndex, index, pageSize, currentPage)
              }
              align={v.align || align}
              headerAlign={v.headerAlign || headerAlign}
              label={v.label}
              fixed={v.fixed}
              width="65px"
            ></ElTableColumn>
          )
          // ---------- 选择列 ----------
        } else if (v.type === 'selection') {
          return (
            <ElTableColumn
              type="selection"
              reserveSelection={reserveSelection}
              align={align}
              headerAlign={headerAlign}
              selectable={v.selectable} // 自定义可选函数
              width="50"
            ></ElTableColumn>
          )
          // ---------- 普通列/自定义列 ----------
        } else {
          const props = { ...v } as any
          if (props.children) delete props.children

          const children = v.children

          const slots = {
            default: (...args: any[]) => {
              const data = args[0]
              let isPreview = false
              isPreview =
                imagePreview.some((item) => (item as string) === v.field) ||
                videoPreview.some((item) => (item as string) === v.field)

              return children && children.length
                ? renderTreeTableColumn(children) // 多级表头递归
                : props?.slots?.default
                  ? props.slots.default(...args) // 自定义插槽
                  : v?.formatter
                    ? v?.formatter?.(data.row, data.column, get(data.row, v.field), data.$index) // 格式化
                    : isPreview
                      ? renderPreview(get(data.row, v.field), v.field) // 预览
                      : get(data.row, v.field) // 默认
            }
          }
          if (props?.slots?.header) {
            slots['header'] = (...args: any[]) => props.slots.header(...args)
          }
          return (
            <ElTableColumn
              showOverflowTooltip={showOverflowTooltip}
              align={align}
              headerAlign={headerAlign}
              {...props}
              prop={v.field}
            >
              {slots}
            </ElTableColumn>
          )
        }
      })
    }

    // ============================================================
    // 渲染函数（替代 template）
    // 返回 JSX 虚拟节点树
    // ============================================================
    return () => {
      // 处理插槽：只处理 empty 和 append 两个特殊插槽
      const tableSlots = {}
      if (getSlot(slots, 'empty')) {
        tableSlots['empty'] = (...args: any[]) => getSlot(slots, 'empty', args)
      }
      if (getSlot(slots, 'append')) {
        tableSlots['append'] = (...args: any[]) => getSlot(slots, 'append', args)
      }

      return (
        <div v-loading={unref(getProps).loading}>
          {/* ---------- 自定义内容模式（卡片列表） ---------- */}
          {unref(getProps).customContent ? (
            <div class="flex flex-wrap">
              {unref(getProps)?.data?.length ? (
                unref(getProps)?.data.map((item) => {
                  const cardSlots = {
                    default: () => {
                      return getSlot(slots, 'content', item)
                    }
                  }
                  if (getSlot(slots, 'content-header')) {
                    cardSlots['header'] = () => {
                      return getSlot(slots, 'content-header', item)
                    }
                  }
                  if (getSlot(slots, 'content-footer')) {
                    cardSlots['footer'] = () => {
                      return getSlot(slots, 'content-footer', item)
                    }
                  }
                  return (
                    <ElCard
                      shadow="hover"
                      class={unref(getProps).cardWrapClass}
                      style={unref(getProps).cardWrapStyle}
                      bodyClass={unref(getProps).cardBodyClass}
                      bodyStyle={unref(getProps).cardBodyStyle}
                    >
                      {cardSlots}
                    </ElCard>
                  )
                })
              ) : (
                <div class="flex flex-1 justify-center">
                  <ElEmpty description="暂无数据" />
                </div>
              )}
            </div>
          ) : (
            /* ---------- 标准表格模式 ---------- */
            <>
              {/* 工具栏：列显隐切换、刷新、尺寸选择 */}
              {unref(getProps).showAction && !unref(getProps).customContent ? (
                <TableActions
                  columns={unref(getProps).columns}
                  onChangSize={changSize}
                  onRefresh={refresh}
                  onConfirm={confirmSetColumn}
                />
              ) : null}
              {/* 核心表格组件 */}
              <ElTable ref={elTableRef} data={unref(getProps).data} {...unref(getBindValue)}>
                {{
                  default: () => renderTableColumn(),
                  ...tableSlots
                }}
              </ElTable>
            </>
          )}
          {/* ---------- 分页器 ---------- */}
          {unref(getProps).pagination ? (
            <ElPagination
              v-model:pageSize={pageSizeRef.value}
              v-model:currentPage={currentPageRef.value}
              class="mt-10px"
              {...unref(pagination)}
            ></ElPagination>
          ) : undefined}
        </div>
      )
    }
  }
})
</script>
