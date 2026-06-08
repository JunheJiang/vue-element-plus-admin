// ============================================================
// 表格模块类型定义
// ============================================================

/**
 * 表格行数据结构（示例文章列表）
 * @property {string} id           - 唯一标识
 * @property {string} author       - 作者
 * @property {string} title        - 标题
 * @property {string} content      - 内容摘要
 * @property {number} importance   - 重要性等级（通常 1-3）
 * @property {string} display_time - 发布时间（ISO 字符串格式）
 * @property {number} pageviews    - 页面浏览量
 *
 * 使用说明：
 *   - 用于标准表格（/mock/example/list）、卡片表格（/mock/card/list）、树表格（/mock/example/treeList）
 *   - Partial<TableData> 在 saveTableApi 中使用，表示"所有字段均为可选"，
 *     因为新增时可能只提交部分字段
 */
export type TableData = {
  id: string
  author: string
  title: string
  content: string
  importance: number
  display_time: string
  pageviews: number
}
