/**
 * 面包屑辅助函数 filterBreadcrumb
 *
 * 功能：从完整的菜单路由树中过滤出面包屑导航需要展示的节点。
 * - 隐藏的菜单（meta.hidden）且不可访问（!meta.canTo）将被跳过
 * - 如果路由只有一个子路由且非 alwaysShow，则直接"提升"子路由到当前层级（简化面包屑结构）
 * - 递归处理子节点，拼接完整路径
 */

// pathResolve：拼接父路径和子路径，返回完整路由路径
import { pathResolve } from '@/utils/routerHelper'

/**
 * filterBreadcrumb 过滤函数
 * @param routes - 原始路由数组（树形结构）
 * @param parentPath - 父级路径，用于递归拼接完整路径
 * @returns 过滤后的面包屑路由数组
 */
export const filterBreadcrumb = (
  routes: AppRouteRecordRaw[],
  parentPath = ''
): AppRouteRecordRaw[] => {
  const res: AppRouteRecordRaw[] = [] // 存储过滤后的结果

  for (const route of routes) {
    const meta = route?.meta
    // 跳过隐藏且不能手动访问的路由（hidden + !canTo）
    if (meta.hidden && !meta.canTo) {
      continue
    }

    // 如果路由只有一个子路由且未设置 alwaysShow，则将子路由提升到当前层级
    // 这样面包屑中就不会出现"中间层"只有一项的折叠情况
    const data: AppRouteRecordRaw =
      !meta.alwaysShow && route.children?.length === 1
        ? { ...route.children[0], path: pathResolve(route.path, route.children[0].path) }
        : { ...route }

    // 拼接父路径和当前路径，得到完整绝对路径
    data.path = pathResolve(parentPath, data.path)

    // 如果还有子节点，递归处理
    if (data.children) {
      data.children = filterBreadcrumb(data.children, data.path)
    }
    if (data) {
      res.push(data)
    }
  }
  return res
}
