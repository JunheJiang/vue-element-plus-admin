// constants/index.ts — 全局常量定义
//
// 集中管理所有魔法数字/字符串, 提高可维护性
// 类比后端的: application.yml / Constants.java / @Value 常量类
// 原则: 所有硬编码的数值和字符串都应定义为具名常量
// 好处: 一处修改, 全局生效; 命名即文档

/**
 * 请求成功状态码
 * API 返回的 code === SUCCESS_CODE 表示请求成功
 * 后端约定: 0 = 成功, 非 0 = 各种错误码
 * 类比 HTTP 200, 但更细粒度的业务状态码
 */
export const SUCCESS_CODE = 0

/**
 * 请求contentType
 * AxiosContentType: 全局类型, 定义支持的 Content-Type 枚举
 * 'application/json': JSON 格式, 前后端分离最常用的数据格式
 * 其他可选值: 'application/x-www-form-urlencoded', 'multipart/form-data'
 * 类比后端: @RequestMapping(consumes = "application/json")
 */
export const CONTENT_TYPE: AxiosContentType = 'application/json'

/**
 * 请求超时时间
 * 单位: 毫秒 (60,000ms = 60s)
 * 请求超过此时间未收到响应则自动中断并抛出超时错误
 * axios 默认超时: 0 (永不超时), 此处显式设置更安全
 * 类比后端: spring.cloud.openfeign.client.config.default.connectTimeout
 */
export const REQUEST_TIMEOUT = 60000

/**
 * 不重定向白名单
 * 这些路由不受登录拦截——未登录用户也可以访问
 * 场景: 登录页面本身不需要登录, 否则死循环
 * 安全检查: 路由守卫中先判断是否在白名单内
 * 类比后端: Spring Security 的 WebSecurityConfigurerAdapter 中的
 *   .antMatchers("/login").permitAll()
 */
export const NO_REDIRECT_WHITE_LIST = ['/login']

/**
 * 不重置路由白名单
 * 在退出登录/切换角色时, 需要重置所有动态路由
 * 这些路由不会被重置——它们是系统内置的固定路由
 * 包含: 重定向页面、登录页、404 页面、根路由
 * 类比后端: 系统内置接口不参与动态权限加载
 */
export const NO_RESET_WHITE_LIST = ['Redirect', 'RedirectWrap', 'Login', 'NoFind', 'Root']

/**
 * 表格默认过滤列设置字段
 * element-plus el-table 扩展列的类型, 在渲染时应被过滤掉
 * 'expand': 展开行 (type="expand"), 不占数据列
 * 'selection': 多选框 (type="selection"), 不占数据列
 * 应用场景: 生成表格列配置时跳过这些特殊列
 * 类似: 后端查询时过滤掉非数据库字段的 @Transient 属性
 */
export const DEFAULT_FILTER_COLUMN = ['expand', 'selection']

/**
 * 是否根据headers->content-type自动转换数据格式
 * true: 自动转换 (推荐)
 *   根据 Content-Type 自动决定数据序列化方式:
 *   - application/json → JSON.stringify
 *   - multipart/form-data → FormData
 *   类比后端: @RequestBody 自动反序列化
 */
export const TRANSFORM_REQUEST_DATA = true

/**
 * 全局图标前缀
 * 定义项目中所有图标的统一前缀
 * 'vi-': 取自 "Vue Icon" 的缩写
 * 使用方式: <icon name="vi-home" />
 * 目的: 防止图标名称冲突, 区分第三方图标库
 * 类比: CSS 命名空间的 BEM 规范
 */
export const ICON_PREFIX = 'vi-'
