//
// useTable — 表格组件操作 Hook
//
// 设计模式: "组件注册 + 状态管理 + 方法代理" 模式
//
// 核心职责:
//   1. 管理表格状态 (loading / currentPage / pageSize / total / dataList)
//   2. 封装数据请求、分页、删除等通用逻辑
//   3. 通过 register 机制代理 Table 组件的操作方法
//
// 类比后端:
//   类似 Spring Data JPA 的 PagingAndSortingRepository:
//     findAll(Pageable) → getList()
//     delete(id) → delList()
//   前端 Hook 包含了"状态 + 操作", 相当于 Repository + Service
//
// 与 useForm 的区别:
//   useForm 是纯方法代理, 状态在 Form 组件内部
//   useTable 自身持有表格状态 (dataList/loading/分页), 因为是"容器组件"
//   Form 只是"输入收集器", Table 是"数据展示器", 需要管理数据源
//
// 工作流程:
//   1. 调用 useTable(config) → 传入配置 (接口函数等)
//   2. 返回 register 用于注册 Table 组件实例
//   3. 返回 methods 和 state 供父组件操作和读取
//   4. 默认在 onMounted 时自动调用 getList() 获取数据
//
// 导入说明:
//   watch() — 监听响应式数据变化, 执行副作用
//   onMounted() — 生命周期钩子, 组件挂载后执行
//   ref / unref — 响应式引用及其解包
//   nextTick — DOM 更新后执行回调

import { useI18n } from '@/hooks/web/useI18n'
import { Table, TableExpose, TableProps, TableSetProps, TableColumn } from '@/components/Table'
import { ElTable, ElMessageBox, ElMessage } from 'element-plus'
import { ref, watch, unref, nextTick, onMounted } from 'vue'

const { t } = useI18n()

/**
 * UseTableConfig — useTable 的配置参数接口
 *
 * 使用 interface 定义调用方需要提供的配置
 * 所有属性通过"配置对象"传入, 类似后端设计模式中的 options pattern
 * 相比逐个传参, 配置对象更灵活: 无需记住参数顺序, 可扩展
 *
 *   immediate: boolean (可选, 默认 true) — 是否在初始化时自动请求数据
 *   fetchDataApi: () => Promise<{ list: any[], total?: number }>
 *     数据请求函数签名:
 *       - 无参数 (分页参数在 useTable 内部管理)
 *       - 返回 { list: 数据数组, total: 总记录数(可选) }
 *   fetchDelApi: (可选) () => Promise<boolean>
 *     删除请求函数签名:
 *       - 无参数 (实际 id 在外部注入)
 *       - 返回 boolean 表示删除是否成功
 */
interface UseTableConfig {
  /**
   * 是否初始化的时候请求一次
   */
  immediate?: boolean
  fetchDataApi: () => Promise<{
    list: any[]
    total?: number
  }>
  fetchDelApi?: () => Promise<boolean>
}

export const useTable = (config: UseTableConfig) => {
  /**
   * 解构赋值 + 默认值:
   *   const { immediate = true } = config
   *   从 config 中取出 immediate, 如果未提供则默认为 true
   */
  const { immediate = true } = config

  // --- 响应式状态 ---
  // ref() 创建响应式数据: 值变化时, 依赖它的模板和 watch 会自动更新
  // ref<T>(initialValue) — 泛型指定值的类型, 初始值为 initialValue
  const loading = ref(false) // 加载状态, true 时显示 loading 动画
  const currentPage = ref(1) // 当前页码, 默认第 1 页
  const pageSize = ref(10) // 每页条数, 默认 10
  const total = ref(0) // 总记录数
  const dataList = ref<any[]>([]) // 表格数据数组

  // isPageSizeChange: 标志位, 用于区分"页大小变更"和"翻页"
  // 当用户改变 pageSize 时, 需要重置 currentPage 为 1
  // 同时触发 currentPage 的 watch → 调用 getList
  // 通过这个标志避免重复请求
  let isPageSizeChange = false

  // --- watch 监听器 ---
  // watch(source, callback): 监听响应式数据的变化
  // source 可以是一个 ref 或 getter 函数

  /**
   * 监听 currentPage 的变化
   *
   * 当 currentPage 变化时 (翻页操作):
   *   如果不是 pageSize 变化触发的 (isPageSizeChange === false),
   *   调用 getList() 重新请求数据
   *
   * 注意: watch 默认是"懒执行"的 — 只有值变化时才执行
   * 首次绑定不会触发, 所以不会在初始化时多请求一次
   */
  watch(
    () => currentPage.value,
    () => {
      if (!isPageSizeChange) methods.getList()
      isPageSizeChange = false
    }
  )

  /**
   * 监听 pageSize 的变化
   *
   * 当 pageSize 变化时 (切换每页条数):
   *   如果当前是第 1 页 → 直接调用 getList()
   *   如果当前 > 第 1 页 → 重置为第 1 页
   *     currentPage.value = 1 会触发上面的 watch
   *     但同时需要禁止上面的 watch 再次调用 getList (通过 isPageSizeChange 标志)
   *     因为这里重置后已经会调用 getList
   */
  watch(
    () => pageSize.value,
    () => {
      if (unref(currentPage) === 1) {
        methods.getList()
      } else {
        currentPage.value = 1
        isPageSizeChange = true
        methods.getList()
      }
    }
  )

  /**
   * onMounted — 组件挂载后执行
   *
   * 如果 immediate === true (默认), 自动调用 getList()
   * 首次数据请求在视图渲染完成后触发, 不会阻塞模板渲染
   * 相当于后端的 @PostConstruct 或 ApplicationRunner
   */
  onMounted(() => {
    if (immediate) {
      methods.getList()
    }
  })

  // Table 实例引用
  const tableRef = ref<typeof Table & TableExpose>()

  // ElTable 实例引用
  const elTableRef = ref<ComponentRef<typeof ElTable>>()

  /**
   * register — 注册函数, 由子组件 (Table) 在挂载时调用
   *
   * @param ref    Table 组件的 expose 引用
   * @param elRef  ElTable 组件实例的引用
   *
   * 与 useForm 的 register 机制相同:
   *   子组件 emit('register', ...) → 父组件监听 → 执行此函数
   *   通过"反向注入"实现父组件操作子组件, 避免直接 ref 耦合
   */
  const register = (ref: typeof Table & TableExpose, elRef: ComponentRef<typeof ElTable>) => {
    tableRef.value = ref
    elTableRef.value = unref(elRef)
  }

  /**
   * getTable — 安全获取 Table 实例
   *
   * await nextTick() — 等待 DOM 更新和组件注册
   * unref(tableRef) — 将 ref 值解包, 等价于 tableRef.value
   *   如果 tableRef.value 未定义 (组件未注册), 报 console.error
   *
   * @returns Table 实例或 undefined
   */
  const getTable = async () => {
    await nextTick()
    const table = unref(tableRef)
    if (!table) {
      console.error('The table is not registered. Please use the register method to register')
    }
    return table
  }

  /**
   * methods — 包含所有表格操作方法的对象
   *
   * 所有方法默认是 async (异步), 内部先 await getTable() 确保组件已注册
   * 这样避免了"调用时组件还未挂载"的时序问题
   */
  const methods = {
    /**
     * getList — 获取表格数据 (核心方法)
     *
     * 流程:
     *   1. loading.value = true — 显示加载状态
     *   2. await config.fetchDataApi() — 调用用户传入的数据接口
     *   3. 成功 → dataList.value = res.list, total.value = res.total
     *   4. 失败 → catch 中打印错误 (不抛出, 避免页面崩溃)
     *   5. finally → loading.value = false (无论成功还是失败都关闭加载)
     *
     * try/catch/finally 模式:
     *   类比 Java 的 try-catch-finally, 保证 finally 块始终执行
     *   finally 适合释放资源/重置状态
     *
     * 注意:
     *   本函数不接收参数, 分页参数在函数外部通过 ref 管理
     *   实际 fetchDataApi 内部应该读取 currentPage / pageSize 等状态
     *   例: fetchDataApi 中使用 getCurrentInstance() 或通过闭包访问
     */
    getList: async () => {
      loading.value = true
      try {
        const res = await config?.fetchDataApi()
        console.log('fetchDataApi res', res)
        if (res) {
          dataList.value = res.list
          total.value = res.total || 0
        }
      } catch (err) {
        console.log('fetchDataApi error')
      } finally {
        loading.value = false
      }
    },

    /**
     * setProps — 设置 Table 组件的 props
     *
     * @param props TableProps — 表格组件配置属性
     *
     * 用途: 动态修改表格配置, 如是否显示边框、斑马纹、高度等
     */
    setProps: async (props: TableProps = {}) => {
      const table = await getTable()
      table?.setProps(props)
    },

    /**
     * setColumn — 修改列配置
     *
     * @param columnProps TableSetProps[] — 需要修改的列配置数组
     *
     * 例: setColumn([{ field: 'name', path: 'width', value: 200 }])
     *   将 name 列的宽度改为 200px
     */
    setColumn: async (columnProps: TableSetProps[]) => {
      const table = await getTable()
      table?.setColumn(columnProps)
    },

    /**
     * addColumn — 在指定位置插入新列
     *
     * @param tableColumn TableColumn — 新列的配置
     * @param index 插入位置, 不传则追加到末尾
     */
    addColumn: async (tableColumn: TableColumn, index?: number) => {
      const table = await getTable()
      table?.addColumn(tableColumn, index)
    },

    /**
     * delColumn — 删除指定列
     *
     * @param field 要删除列的字段名
     */
    delColumn: async (field: string) => {
      const table = await getTable()
      table?.delColumn(field)
    },

    /**
     * getElTableExpose — 获取 Element Plus 原生 ElTable 实例
     *
     * @returns ElTable 实例, 可调用其 clearSelection / toggleRowSelection 等方法
     */
    getElTableExpose: async () => {
      await getTable()
      return unref(elTableRef)
    },

    /**
     * refresh — 刷新数据 (重新调用 getList)
     *
     * 这是 getList 的别名, 语义更清晰
     * 调用方: 增删改操作成功后, 调用 refresh() 刷新表格
     */
    refresh: () => {
      methods.getList()
    },

    // 下面注释掉的是拖拽排序功能 (sortable)
    // sortableChange: (e: any) => {
    //   console.log('sortableChange', e)
    //   const { oldIndex, newIndex } = e
    //   dataList.value.splice(newIndex, 0, dataList.value.splice(oldIndex, 1)[0])
    //   // to do something
    // }

    /**
     * delList — 删除数据
     *
     * @param idsLength 要删除的数据条数 (用于计算删除后的页码)
     *
     * 流程:
     *   1. 检查 fetchDelApi 是否已配置
     *   2. ElMessageBox.confirm() — 弹出确认对话框
     *      三个参数: message, title, options
     *      .then() — 用户点击"确定"后执行
     *   3. await fetchDelApi() — 调用删除接口
     *   4. 成功 → ElMessage.success() 提示成功
     *   5. 计算当前页是否应该减少:
     *      (total % pageSize === idsLength || pageSize === 1) 表示当前页数据删完
     *      currentPage > 1 → currentPage - 1 (返回上一页)
     *      否则保持 currentPage
     *   6. 调用 getList() 刷新
     *
     * 临界点计算:
     *   total % pageSize === idsLength:
     *     如果总数据刚好是 pageSize 的整数倍,
     *     且所有数据都被删完了, 说明当前页已空
     *   pageSize === 1: 特例, 每页 1 条数据时, 删除后页必定为空
     *
     * 注意: idsLength 是外部传入的, 表示实际删除了多少条
     *   通常来自 getTable().getSelectionRows().length
     */
    delList: async (idsLength: number) => {
      const { fetchDelApi } = config
      if (!fetchDelApi) {
        console.warn('fetchDelApi is undefined')
        return
      }
      ElMessageBox.confirm(t('common.delMessage'), t('common.delWarning'), {
        confirmButtonText: t('common.delOk'),
        cancelButtonText: t('common.delCancel'),
        type: 'warning'
      }).then(async () => {
        const res = await fetchDelApi()
        if (res) {
          ElMessage.success(t('common.delSuccess'))

          // 计算出临界点
          const current =
            unref(total) % unref(pageSize) === idsLength || unref(pageSize) === 1
              ? unref(currentPage) > 1
                ? unref(currentPage) - 1
                : unref(currentPage)
              : unref(currentPage)

          currentPage.value = current
          methods.getList()
        }
      })
    }
  }

  /**
   * 返回值:
   *   tableRegister  — 注册函数
   *   tableMethods   — 操作方法集合
   *   tableState     — 表格状态对象 (包含所有响应式数据)
   *
   * 拆分原因:
   *   register 是"单向传递" — 由父组件传给子组件
   *   methods 是"操作" — 父组件调用
   *   state 是"数据" — 父组件读取/绑定到模板
   *
   * state 中包含 ref 对象, 父组件可以读取也可以修改:
   *   tableState.currentPage.value = 2 — 手动跳转到第 2 页
   *   tableState.dataList.value — 访问当前表格数据
   */
  return {
    tableRegister: register,
    tableMethods: methods,
    tableState: {
      currentPage,
      pageSize,
      total,
      dataList,
      loading
    }
  }
}
