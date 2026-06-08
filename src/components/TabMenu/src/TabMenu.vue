<!--
  Tab 导航菜单组件 TabMenu.vue
  功能：顶部 Tab 式导航菜单，用于 cutMenu（切割菜单）布局
  - 顶部显示一级菜单 Tab，点击后左侧显示对应子菜单
  - 支持固定菜单模式（fixedMenu），自动展开子菜单
  - 点击外部自动收起子菜单
  - 支持菜单折叠/展开
  - 使用 TSX 渲染
-->
<script lang="tsx">
// 权限 store：获取路由表和设置菜单 Tab 路由
import { usePermissionStore } from '@/store/modules/permission'
// 应用 store：获取折叠状态、固定菜单
import { useAppStore } from '@/store/modules/app'
// Vue API：computed 计算、unref 解包、defineComponent 定义、watch 监听、ref 引用、onMounted 挂载
import { computed, unref, defineComponent, watch, ref, onMounted } from 'vue'
// 国际化
import { useI18n } from '@/hooks/web/useI18n'
// Element Plus：ElScrollbar 滚动条、ClickOutside 点击外部指令
import { ElScrollbar, ClickOutside } from 'element-plus'
// 图标组件
import { Icon } from '@/components/Icon'
// 侧边菜单组件
import { Menu } from '@/components/Menu'
// 路由跳转
import { useRouter } from 'vue-router'
// 路径拼接工具
import { pathResolve } from '@/utils/routerHelper'
// 深拷贝
import { cloneDeep } from 'lodash-es'
// 辅助函数：初始化 Tab 路径映射、过滤菜单路径
import { filterMenusPath, initTabMap, tabPathMap } from './helper'
// 设计工具 hook
import { useDesign } from '@/hooks/web/useDesign'
// 判断是否为 URL
import { isUrl } from '@/utils/is'

const { getPrefixCls, variables } = useDesign()
const prefixCls = getPrefixCls('tab-menu')

export default defineComponent({
  name: 'TabMenu',
  directives: {
    ClickOutside // 注册 v-click-outside 指令
  },
  setup() {
    const { push, currentRoute } = useRouter()
    const { t } = useI18n()

    const appStore = useAppStore()

    const collapse = computed(() => appStore.getCollapse) // 侧边栏折叠状态
    const fixedMenu = computed(() => appStore.getFixedMenu) // 是否固定子菜单

    const permissionStore = usePermissionStore()
    const routers = computed(() => permissionStore.getRouters) // 完整路由表

    // tabRouters：过滤掉 hidden 路由后的一级菜单列表
    const tabRouters = computed(() => unref(routers).filter((v) => !v?.meta?.hidden))

    // setCollapse：切换折叠/展开
    const setCollapse = () => {
      appStore.setCollapse(!unref(collapse))
    }

    // 初始化：fixedMenu 模式下，根据当前路由自动找到对应的 Tab 并展开其子菜单
    onMounted(() => {
      if (unref(fixedMenu)) {
        const path = `/${unref(currentRoute).path.split('/')[1]}`
        const children = unref(tabRouters).find(
          (v) =>
            (v.meta?.alwaysShow || (v?.children?.length && v?.children?.length > 1)) &&
            v.path === path
        )?.children

        tabActive.value = path
        if (children) {
          permissionStore.setMenuTabRouters(
            cloneDeep(children).map((v) => {
              v.path = pathResolve(unref(tabActive), v.path)
              return v
            })
          )
        }
      }
    })

    // 监听路由表变化：初始化 tabPathMap 和过滤菜单路径
    watch(
      () => routers.value,
      (routers: AppRouteRecordRaw[]) => {
        initTabMap(routers)
        filterMenusPath(routers, routers)
      },
      { immediate: true, deep: true }
    )

    const showTitle = ref(true) // 是否显示 Tab 标题文字

    // 监听折叠状态：折叠时立即隐藏标题，展开时延迟 200ms 显示（配合动画）
    watch(
      () => collapse.value,
      (collapse: boolean) => {
        if (!collapse) {
          setTimeout(() => {
            showTitle.value = !collapse
          }, 200)
        } else {
          showTitle.value = !collapse
        }
      },
      { immediate: true }
    )

    const showMenu = ref(unref(fixedMenu) ? true : false) // 是否显示左侧子菜单
    const tabActive = ref('') // 当前高亮的 Tab 路径

    /**
     * tabClick：Tab 点击事件
     * - 如果是外部 URL，直接打开新窗口
     * - 如果有子路由，切换子菜单的显示/隐藏
     * - 如果没有子路由，直接跳转
     */
    const tabClick = (item: AppRouteRecordRaw) => {
      if (isUrl(item.path)) {
        window.open(item.path)
        return
      }
      const newPath = item.children ? item.path : item.path.split('/')[0]
      const oldPath = unref(tabActive)
      tabActive.value = item.children ? item.path : item.path.split('/')[0]

      if (item.children) {
        if (newPath === oldPath || !unref(showMenu)) {
          showMenu.value = !unref(showMenu) // 点击同一 Tab 或菜单已隐藏时切换显示
        }
        if (unref(showMenu)) {
          // 设置当前 Tab 的子菜单路由列表
          permissionStore.setMenuTabRouters(
            cloneDeep(item.children).map((v) => {
              v.path = pathResolve(unref(tabActive), v.path)
              return v
            })
          )
        }
      } else {
        push(item.path) // 无子路由，直接跳转
        permissionStore.setMenuTabRouters([])
        showMenu.value = false
      }
    }

    // isActive：判断指定 Tab 是否应该高亮
    const isActive = (currentPath: string) => {
      const { path } = unref(currentRoute)
      return tabPathMap[currentPath]?.includes(path) || false
    }

    // clickOut：点击外部时隐藏子菜单（fixedMenu 模式下不隐藏）
    const clickOut = () => {
      if (!unref(fixedMenu)) {
        showMenu.value = false
      }
    }

    // 返回 TSX 渲染函数
    return () => (
      <div
        id={`${variables.namespace}-menu`}
        v-click-outside={clickOut}
        class={[
          prefixCls,
          'relative bg-[var(--left-menu-bg-color)] top-1px layout-border__right',
          {
            'w-[var(--tab-menu-max-width)]': !unref(collapse),
            'w-[var(--tab-menu-min-width)]': unref(collapse)
          }
        ]}
      >
        {/* Tab 列表容器 */}
        <ElScrollbar class="!h-[calc(100%-var(--tab-menu-collapse-height)-1px)]">
          <div>
            {() => {
              return unref(tabRouters).map((v) => {
                // 如果路由有多个子项或 alwaysShow，使用自身；否则"提升"第一个子路由
                const item = (
                  v.meta?.alwaysShow || (v?.children?.length && v?.children?.length > 1)
                    ? v
                    : {
                        ...(v?.children && v?.children[0]),
                        path: pathResolve(v.path, (v?.children && v?.children[0])?.path as string)
                      }
                ) as AppRouteRecordRaw
                return (
                  <div
                    class={[
                      `${prefixCls}__item`,
                      'text-center text-12px relative py-12px cursor-pointer',
                      { 'is-active': isActive(v.path) }
                    ]}
                    onClick={() => {
                      tabClick(item)
                    }}
                  >
                    <div>
                      <Icon icon={item?.meta?.icon}></Icon>
                    </div>
                    {!unref(showTitle) ? undefined : (
                      <p class="break-words mt-5px px-2px">{t(item.meta?.title || '')}</p>
                    )}
                  </div>
                )
              })
            }}
          </div>
        </ElScrollbar>

        {/* 底部折叠按钮 */}
        <div
          class={[
            `${prefixCls}--collapse`,
            'text-center h-[var(--tab-menu-collapse-height)] leading-[var(--tab-menu-collapse-height)] cursor-pointer'
          ]}
          onClick={setCollapse}
        >
          <Icon icon={unref(collapse) ? 'ep:d-arrow-right' : 'ep:d-arrow-left'}></Icon>
        </div>

        {/* 左侧子菜单（绝对定位，固定在 Tab 菜单右侧） */}
        <Menu
          class={[
            '!absolute top-0 z-3000',
            {
              '!left-[var(--tab-menu-min-width)]': unref(collapse),
              '!left-[var(--tab-menu-max-width)]': !unref(collapse),
              '!w-[var(--left-menu-max-width)] border-r-1 border-r-solid border-[var(--el-border-color)]':
                unref(showMenu) || unref(fixedMenu),
              '!w-0': !unref(showMenu) && !unref(fixedMenu)
            }
          ]}
          style="transition: width var(--transition-time-02), left var(--transition-time-02);"
        ></Menu>
      </div>
    )
  }
})
</script>

<style lang="less" scoped>
@prefix-cls: ~'@{adminNamespace}-tab-menu';

.@{prefix-cls} {
  transition: all var(--transition-time-02);

  &__item {
    color: var(--left-menu-text-color);
    transition: all var(--transition-time-02);

    &:hover {
      color: var(--left-menu-text-active-color);
      // background-color: var(--left-menu-bg-active-color);
    }
  }

  &--collapse {
    color: var(--left-menu-text-color);
    background-color: var(--left-menu-bg-light-color);
  }

  .is-active {
    color: var(--left-menu-text-active-color);
    background-color: var(--left-menu-bg-active-color);
  }
}
</style>
