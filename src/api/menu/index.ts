// ============================================================
// 菜单管理 API 层
// 提供菜单列表等数据请求
// ============================================================

import request from '@/axios'

/**
 * 获取菜单列表
 *
 * @returns {Promise}
 *   返回菜单树形结构数据，包含 name、path、component、children 等字段
 *
 * 说明：
 *   - 该接口返回的菜单数据通常用于"菜单管理页面"的树形表格展示
 *   - 与动态路由权限的 getAdminRoleApi 不同，这里是纯粹的菜单 CRUD 数据
 */
export const getMenuListApi = () => {
  return request.get({ url: '/mock/menu/list' })
}
