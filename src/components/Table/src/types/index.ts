// ============================================================
// Table 组件类型定义
// 核心组件：基于 Element Plus 表格的二次封装表格组件
// 提供列配置、分页、选择、排序等功能的类型系统
// ============================================================

// 从 element-plus 导入原生的表格属性类型，用于扩展
import { TableProps as ElTableProps } from 'element-plus'

/**
 * 表格列配置接口
 * 定义每一列的显示方式、数据字段、排序、过滤等属性
 * field 是唯一标识，必须传入
 */
export interface TableColumn {
  field: string // 列字段名，对应数据对象中的 key
  label?: string // 列标题文本
  type?: string // 列类型，如 'index'(序号) | 'selection'(选择框) | 'expand'(展开)
  /**
   * 是否隐藏该列
   */
  hidden?: boolean
  children?: TableColumn[] // 子列配置，用于实现多级表头（表头分组）
  slots?: {
    default?: (...args: any[]) => JSX.Element | JSX.Element[] | null // 自定义单元格渲染插槽
    header?: (...args: any[]) => JSX.Element | null // 自定义表头渲染插槽
  }
  index?: number | ((index: number) => number) // type=index 时的序号计算方法
  columnKey?: string // column 的 key，用于在筛选等场景中标识列
  width?: string | number // 列宽度
  minWidth?: string | number // 最小列宽度
  fixed?: boolean | 'left' | 'right' // 固定列到左侧或右侧
  renderHeader?: (...args: any[]) => JSX.Element | null // 自定义渲染表头函数
  // sortable?: boolean
  sortMethod?: (...args: any[]) => number // 自定义排序方法
  sortBy?: string | string[] | ((...args: any[]) => string | string[]) // 指定排序依据的字段
  sortOrders?: (string | null)[] // 排序顺序数组，如 ['ascending', 'descending', null]
  resizable?: boolean // 是否允许拖动调整列宽
  formatter?: (...args: any[]) => any // 格式化单元格内容的函数
  showOverflowTooltip?: boolean // 当内容过长时是否显示 tooltip
  align?: 'left' | 'center' | 'right' // 列内容对齐方式
  headerAlign?: 'left' | 'center' | 'right' // 表头对齐方式
  className?: string // 列的 className
  labelClassName?: string // 表头标签的 className
  selectable?: (...args: any[]) => boolean // type=selection 时，判断某行是否可选的函数
  reserveSelection?: boolean // 数据更新后是否保留之前选中的行
  filters?: Array<{ text: string; value: string }> // 列筛选选项数组
  filterPlacement?: string // 筛选下拉菜单的弹出位置
  filterMultiple?: boolean // 是否支持多选筛选
  filterMethod?: (...args: any[]) => boolean // 自定义筛选方法
  filteredValue?: string[] // 当前筛选条件的值
  [key: string]: any // 允许扩展其他属性（如透传至 ElTableColumn）
}

/**
 * 表格默认插槽的数据结构
 * 在自定义渲染时会传入 row(行数据)、column(列配置)、$index(行索引)
 */
export interface TableSlotDefault {
  row: Recordable // 当前行的数据对象
  column: TableColumn // 当前列的配置
  $index: number // 当前行的索引（从 0 开始）
  [key: string]: any // 允许扩展其他属性
}

/**
 * 分页配置接口
 * 对应 Element Plus 的 ElPagination 组件的配置项
 */
export interface Pagination {
  small?: boolean // 是否使用小型分页样式
  background?: boolean // 是否为分页按钮添加背景色
  pageSize?: number // 每页显示条目数
  defaultPageSize?: number // 默认的每页条目数
  total?: number // 总条目数
  pageCount?: number // 总页数（设置了 total 后会自动计算）
  pagerCount?: number // 页码按钮的数量，当总页数超过该值时会折叠
  currentPage?: number // 当前页数
  defaultCurrentPage?: number // 默认的当前页
  layout?: string // 组件布局，子组件名用逗号分隔，如 'total, sizes, prev, pager, next, jumper'
  pageSizes?: number[] // 每页显示个数选择器的选项设置
  popperClass?: string // 下拉菜单的类名
  prevText?: string // 上一页按钮的文本
  nextText?: string // 下一页按钮的文本
  disabled?: boolean // 是否禁用分页
  hideOnSinglePage?: boolean // 只有一页时是否隐藏
}

/**
 * 列属性设置接口
 * 用于在外部动态修改某一列的特定属性
 * field 定位到列，path 指定属性路径，value 为新值
 */
export interface TableSetProps {
  field: string // 列字段名，用于查找对应的列
  path: string // 要修改的属性路径，如 'width' 或 'align'
  value: any // 属性新值
}

/**
 * 表格组件属性接口
 * 继承 Element Plus 的 ElTableProps（排除 data 属性），并扩展自定义属性
 * Omit<Partial<ElTableProps<any[]>>, 'data'> 表示从原生表格属性中排除 data，我们自己定义
 */
export interface TableProps extends Omit<Partial<ElTableProps<any[]>>, 'data'> {
  pageSize?: number // 每页显示条数
  currentPage?: number // 当前页码
  showAction?: boolean // 是否显示操作栏（列显隐、刷新、尺寸切换等）
  // 是否所有的超出隐藏，优先级低于schema中的showOverflowTooltip
  showOverflowTooltip?: boolean
  // 表头
  columns?: TableColumn[]
  // 是否展示分页
  pagination?: Pagination | undefined
  // 仅对 type=selection 的列有效，为 true 则会在数据更新之后保留之前选中的数据（需指定 row-key）
  reserveSelection?: boolean
  // 加载状态
  loading?: boolean
  // 是否叠加索引（跨页索引连续，即下一页从上一页结尾处+1开始）
  reserveIndex?: boolean
  // 对齐方式
  align?: 'left' | 'center' | 'right'
  // 表头对齐方式
  headerAlign?: 'left' | 'center' | 'right'
  imagePreview?: string[] // 需要图片预览的字段名数组
  videoPreview?: string[] // 需要视频预览的字段名数组
  sortable?: boolean // 是否允许排序
  data?: Recordable // 表格数据
}
