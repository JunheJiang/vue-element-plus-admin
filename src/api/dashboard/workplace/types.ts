// ============================================================
// 工作台看板（Dashboard - Workplace）类型定义
// ============================================================

/**
 * 工作台顶部统计卡片数据
 * @property {number} project - 项目数
 * @property {number} access  - 访问量
 * @property {number} todo    - 待办事项数
 *
 * 对应后端：/mock/workplace/total
 */
export type WorkplaceTotal = {
  project: number
  access: number
  todo: number
}

/**
 * 项目列表项
 * @property {string} name    - 项目名称
 * @property {string} icon    - 项目图标（CSS class 或 URL）
 * @property {string} message - 项目描述消息
 * @property {string} personal - 项目负责人
 * @property {Date | number | string} time - 更新时间
 *
 * 对应后端：/mock/workplace/project
 *
 * 类型技巧：
 *   time: Date | number | string 表示"联合类型"，
 *   后端可能返回时间戳(number)、ISO字符串(string)或Date对象，
 *   前端在消费时需做统一格式化处理
 */
export type Project = {
  name: string
  icon: string
  message: string
  personal: string
  time: Date | number | string
}

/**
 * 动态消息列表项
 * @property {string[]} keys - 关键词数组（用于显示标签）
 * @property {Date | number | string} time - 动态发布时间
 *
 * 对应后端：/mock/workplace/dynamic
 */
export type Dynamic = {
  keys: string[]
  time: Date | number | string
}

/**
 * 团队成员
 * @property {string} name - 成员姓名
 * @property {string} icon - 成员头像（CSS class 或 URL）
 *
 * 对应后端：/mock/workplace/team
 */
export type Team = {
  name: string
  icon: string
}

/**
 * 雷达图数据（个人 vs 团队能力对比）
 * @property {number} personal - 个人分值
 * @property {number} team     - 团队平均分值
 * @property {number} max      - 坐标轴最大值（用于雷达图刻度）
 * @property {string} name     - 能力维度名称（如 "效率"、"质量"）
 *
 * 对应后端：/mock/workplace/radar
 */
export type RadarData = {
  personal: number
  team: number
  max: number
  name: string
}
