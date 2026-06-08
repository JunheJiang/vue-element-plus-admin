// ============================================================
// 部门管理模块类型定义
// ============================================================

/**
 * 部门节点（树形结构）
 * @property {string} id              - 部门 ID
 * @property {string} departmentName  - 部门名称
 * @property {DepartmentItem[]} [children] - 子部门列表（可选）
 *
 * 关键 TS 语法：
 *   children?: DepartmentItem[]
 *   - ? 表示该属性为"可选"（optional），在部门是叶子节点时可以不传
 *   - DepartmentItem[] 表示递归引用自身类型，形成树形结构
 *   - 这是 TypeScript 支持递归类型定义的典型场景
 */
export interface DepartmentItem {
  id: string
  departmentName: string
  children?: DepartmentItem[]
}

/**
 * 部门列表接口返回结构
 * @property {DepartmentItem[]} list - 部门树根节点数组
 *
 * 说明：list 中的每项都可能包含嵌套的 children，形成完整的组织架构树
 */
export interface DepartmentListResponse {
  list: DepartmentItem[]
}

/**
 * 部门用户查询参数
 * @property {number} pageSize    - 每页条数
 * @property {number} pageIndex   - 当前页码（通常从 1 开始）
 * @property {string} id          - 所属部门 ID
 * @property {string} [username]  - 用户名筛选（可选）
 * @property {string} [account]   - 账号筛选（可选）
 *
 * 可选字段说明：username? 和 account? 用于搜索筛选，
 * 不传时返回该部门下所有用户。
 */
export interface DepartmentUserParams {
  pageSize: number
  pageIndex: number
  id: string
  username?: string
  account?: string
}

/**
 * 部门用户列表项
 * @property {string} id         - 用户 ID
 * @property {string} username   - 用户名
 * @property {string} account    - 账号
 * @property {string} email      - 邮箱
 * @property {string} createTime - 创建时间
 * @property {string} role       - 用户角色
 * @property {DepartmentItem} department - 所属部门（引用 DepartmentItem 类型）
 */
export interface DepartmentUserItem {
  id: string
  username: string
  account: string
  email: string
  createTime: string
  role: string
  department: DepartmentItem
}

/**
 * 部门用户列表分页响应
 * @property {DepartmentUserItem[]} list  - 当前页用户列表
 * @property {number} total               - 用户总数（用于前端分页组件）
 *
 * 这是典型的分页接口返回格式，与 Element Plus 的 Pagination 组件配合使用。
 */
export interface DepartmentUserResponse {
  list: DepartmentUserItem[]
  total: number
}
