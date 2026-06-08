<!--
  面包屑导航组件 Breadcrumb.vue
  功能：根据当前路由自动生成面包屑导航，支持图标显示和过渡动画
  使用 TSX 语法（script lang="tsx"）编写渲染逻辑
-->
<script lang="tsx">
// Element Plus 的面包屑组件：ElBreadcrumb 容器 和 ElBreadcrumbItem 每一项
import { ElBreadcrumb, ElBreadcrumbItem } from 'element-plus'
// Vue 核心 API：ref 响应式引用、watch 监听、computed 计算属性、unref 解包、defineComponent 定义组件、TransitionGroup 列表过渡动画
import { ref, watch, computed, unref, defineComponent, TransitionGroup } from 'vue'
// Vue Router：useRouter 获取当前路由信息
import { useRouter } from 'vue-router'
// 权限管理 store，用于获取菜单路由树
import { usePermissionStore } from '@/store/modules/permission'
// 面包屑辅助函数：过滤路由树，保留面包屑需要的节点
import { filterBreadcrumb } from './helper'
// 工具函数：filter 树形过滤、treeToList 树转数组（扁平化）
import { filter, treeToList } from '@/utils/tree'
// 路由位置类型（TypeScript 类型）
import type { RouteLocationNormalizedLoaded } from 'vue-router'
// 国际化：useI18n 返回 t 函数用于翻译文本
import { useI18n } from '@/hooks/web/useI18n'
// 图标通用组件
import { Icon } from '@/components/Icon'
// 应用配置 store，用于获取面包屑图标开关状态
import { useAppStore } from '@/store/modules/app'
// 设计工具 hook：获取 CSS 类名前缀
import { useDesign } from '@/hooks/web/useDesign'

// 获取当前组件 CSS 命名空间前缀，例如 "v-breadcrumb"
const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('breadcrumb')

const appStore = useAppStore()

// 计算属性：是否显示面包屑图标（从 appStore 读取配置）
const breadcrumbIcon = computed(() => appStore.getBreadcrumbIcon)

// defineComponent：使用 TSX 方式定义组件，name 为组件名
export default defineComponent({
  name: 'Breadcrumb',
  setup() {
    // currentRoute：当前激活的路由信息
    const { currentRoute } = useRouter()
    // t：国际化翻译函数
    const { t } = useI18n()

    // levelList：匹配到的面包屑层级列表（树形结构）
    const levelList = ref<AppRouteRecordRaw[]>([])

    const permissionStore = usePermissionStore()

    // menuRouters：从权限 store 获取路由表，经过 filterBreadcrumb 预处理后，得到面包屑可用的路由树
    const menuRouters = computed(() => {
      const routers = permissionStore.getRouters
      return filterBreadcrumb(routers)
    })

    // getBreadcrumb：根据当前路由路径，从菜单路由树中筛选出匹配的节点及其祖先节点
    const getBreadcrumb = () => {
      // matched.slice(-1)[0].path 取路由匹配列表的最后一个（最具体的路由）的 path
      const currentPath = currentRoute.value.matched.slice(-1)[0].path
      // filter 是树形过滤函数：遍历菜单路由树，保留路径匹配的节点及其父级
      levelList.value = filter<AppRouteRecordRaw>(unref(menuRouters), (node: AppRouteRecordRaw) => {
        return node.path === currentPath
      })
    }

    // renderBreadcrumb：将树形 levelList 扁平化后，渲染为 ElBreadcrumbItem 数组
    const renderBreadcrumb = () => {
      // treeToList 将树形结构转为平铺数组（保留层级顺序）
      const breadcrumbList = treeToList<AppRouteRecordRaw[]>(unref(levelList))
      return breadcrumbList.map((v) => {
        // disabled：没有 redirect 或 redirect 为 'noredirect' 时，该项不可点击
        const disabled = !v.redirect || v.redirect === 'noredirect'
        const meta = v.meta
        return (
          // ElBreadcrumbItem 的 to 属性：如果 disabled 则为空字符串（不可点击），否则跳转到 v.path
          <ElBreadcrumbItem to={{ path: disabled ? '' : v.path }} key={v.name}>
            {/* 如果有图标且开启了面包屑图标开关，则显示图标 + 翻译后的标题 */}
            {meta?.icon && breadcrumbIcon.value ? (
              <>
                <Icon icon={meta.icon} class="mr-[5px]"></Icon> {t(v?.meta?.title || '')}
              </>
            ) : (
              t(v?.meta?.title || '')
            )}
          </ElBreadcrumbItem>
        )
      })
    }

    // 监听当前路由变化，重新获取面包屑列表；跳过 /redirect/ 开头的重定向路径
    watch(
      () => currentRoute.value,
      (route: RouteLocationNormalizedLoaded) => {
        if (route.path.startsWith('/redirect/')) {
          return
        }
        getBreadcrumb()
      },
      {
        immediate: true // 立即执行一次，确保初始状态也有面包屑
      }
    )

    // 返回渲染函数（TSX 方式）：使用 TransitionGroup 实现列表项依次淡入动画
    return () => (
      <ElBreadcrumb separator="/" class={`${prefixCls} flex items-center h-full ml-[10px]`}>
        <TransitionGroup appear enter-active-class="animate__animated animate__fadeInRight">
          {renderBreadcrumb()}
        </TransitionGroup>
      </ElBreadcrumb>
    )
  }
})
</script>

/* 开启less语法 + 样式隔离scoped：样式只作用于当前组件，不污染全局 */
<style lang="less" scoped>
/* 定义Less变量：拼接Element命名空间 + 面包屑基础类名 el-breadcrumb */
//这是一个 Less 变量，用来存 Element Plus 面包屑组件的完整 CSS 类名。
//elNamespace：Element Plus 全局命名空间（默认值 el）
//拼接后最终值：el-breadcrumb
//所以：
//@prefix-cls = 代指 el-breadcrumb 这个根类名
//2. 为什么要单独定义这个变量？
//简写、少重复
//后面多处用到 .el-breadcrumb，用变量 @{prefix-cls} 代替，代码更简洁。
//便于统一修改
//如果以后改 Element 命名空间（比如把 el 改成别的），只改 elNamespace 一处，所有样式自动生效，不用逐个替换类名。
//规范团队写法
//UI 组件库样式定制的通用写法：统一用「前缀类名变量」管理组件根类。
@prefix-cls: ~'@{elNamespace}-breadcrumb';

/* 选中 el-breadcrumb 根容器 */
.@{prefix-cls} {
  /*
   :deep() Vue深度选择器
   因为加了scoped，组件内样式默认穿透不到子组件DOM，
   :deep() 用于穿透样式，修改 Element 内置子元素样式

   &__item = el-breadcrumb__item 面包屑每一项
  */
  :deep(&__item) {
    display: flex; /* 面包屑单项布局改为弹性布局 */

    /* 面包屑单项内部标签 el-breadcrumb__inner */
    .@{prefix-cls}__inner {
      display: flex;
      align-items: center; /* 垂直居中 */
      color: var(--top-header-text-color); /* 文字使用顶部标题色 */

      &:hover {
        color: var(--el-color-primary); /* 鼠标悬浮变为主题主色 */
      }
    }
  }

  /*
   穿透选中【非最后一个】面包屑项
   :not(:last-child) 排除最后一项
  */
  :deep(&__item):not(:last-child) {
    .@{prefix-cls}__inner {
      color: var(--top-header-text-color);

      &:hover {
        color: var(--el-color-primary); /* 非最后一项：悬浮变色 */
      }
    }
  }

  /*
   穿透选中【最后一个】面包屑项（当前页面）
   :last-child 匹配最后一个元素
  */
  :deep(&__item):last-child {
    .@{prefix-cls}__inner {
      color: var(--el-text-color-placeholder); /* 最后一项使用占位符灰色 */

      /* 最后一项悬浮也不变色，保持灰色（当前页不可点击高亮） */
      &:hover {
        color: var(--el-text-color-placeholder);
      }
    }
  }
}
</style>
