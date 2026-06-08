// ============================================================
// Table 组件辅助函数
// ============================================================

/**
 * 计算表格序号
 * 用于 type="index" 列的自定义索引生成
 *
 * @param reserveIndex - 是否叠加索引（跨页连续计数）
 * @param index        - 当前页内的行索引（从 0 开始）
 * @param size         - 每页显示行数
 * @param current      - 当前页码（从 1 开始）
 * @returns            - 计算后的序号值
 *
 * 使用场景举例：
 * - reserveIndex=false:  第1页显示 1,2,3...  第2页显示 1,2,3...
 * - reserveIndex=true:   第1页显示 1,2,3...  第2页显示 11,12,13...（如果每页10条）
 */
export const setIndex = (reserveIndex: boolean, index: number, size: number, current: number) => {
  // index 从 0 开始，所以 +1 转换为从 1 开始的序号
  const newIndex = index + 1
  if (reserveIndex) {
    // 跨页连续：当前页起始序号 = (每页条数) * (当前页-1) + 当前行序号
    return size * (current - 1) + newIndex
  } else {
    // 每页从 1 开始
    return newIndex
  }
}
