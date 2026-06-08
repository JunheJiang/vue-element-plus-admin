// ============================================================
// 登录模块类型定义（TypeScript 接口）
// ============================================================

/**
 * 登录请求参数类型
 * @property {string} username - 用户名
 * @property {string} password - 密码
 *
 * 使用说明：
 *  - 提交登录时用此接口约束请求体
 *  - 对应后端 /mock/user/login 的 POST body
 */
export interface UserLoginType {
  username: string
  password: string
}

/**
 * 用户信息类型（登录成功后的用户数据）
 * @property {string} username - 用户名
 * @property {string} password - 密码
 * @property {string} role    - 角色名称（如 admin / editor）
 * @property {string} roleId  - 角色唯一标识
 *
 * 使用说明：
 *  - 即后端返回的 user 对象结构
 *  - 被 loginApi 返回的 Promise<IResponse<UserType>> 使用
 *  - getUserListApi 的返回列表中，list 项也是该类型
 */
export interface UserType {
  username: string
  password: string
  role: string
  roleId: string
}
