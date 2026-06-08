<!--
  用户信息下拉组件 UserInfo.vue
  功能：显示用户头像和用户名，点击展开下拉菜单
  菜单项：个人中心、文档、锁定屏幕、退出登录
  同时管理锁屏对话框和锁屏页面
-->
<script setup lang="ts">
// Element Plus 下拉菜单组件
import { ElDropdown, ElDropdownMenu, ElDropdownItem } from 'element-plus'
// 国际化 hook
import { useI18n } from '@/hooks/web/useI18n'
// 设计工具 hook
import { useDesign } from '@/hooks/web/useDesign'
// 锁屏对话框组件
import LockDialog from './components/LockDialog.vue'
import { ref, computed } from 'vue'
// 锁屏页面组件
import LockPage from './components/LockPage.vue'
// 锁屏 store
import { useLockStore } from '@/store/modules/lock'
// 用户 store（用于登出）
import { useUserStore } from '@/store/modules/user'
// 路由跳转
import { useRouter } from 'vue-router'

const { push } = useRouter()

const userStore = useUserStore()
const lockStore = useLockStore()

const getIsLock = computed(() => lockStore.getLockInfo?.isLock ?? false) // 当前是否锁屏

const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('user-info')

const { t } = useI18n()

// loginOut：退出登录（显示确认对话框）
const loginOut = () => {
  userStore.logoutConfirm()
}

const dialogVisible = ref<boolean>(false) // 锁屏对话框是否可见

const lockScreen = () => {
  dialogVisible.value = true // 打开锁屏对话框
}

const toDocument = () => {
  window.open('https://element-plus-admin-doc.cn/') // 打开文档
}

const toPage = (path: string) => {
  push(path) // 路由跳转到指定页面
}
</script>

<template>
  <ElDropdown class="custom-hover" :class="prefixCls" trigger="click">
    <div class="flex items-center">
      <img
        src="@/assets/imgs/avatar.jpg"
        alt=""
        class="w-[calc(var(--logo-height)-25px)] rounded-[50%]"
      />
      <span class="<lg:hidden text-14px pl-[5px] text-[var(--top-header-text-color)]">{{
        userStore.getUserInfo?.username
      }}</span>
    </div>
    <template #dropdown>
      <ElDropdownMenu>
        <ElDropdownItem>
          <div @click="toPage('/personal/personal-center')">
            {{ t('router.personalCenter') }}
          </div>
        </ElDropdownItem>
        <ElDropdownItem>
          <div @click="toDocument">{{ t('common.document') }}</div>
        </ElDropdownItem>
        <ElDropdownItem divided>
          <div @click="lockScreen">{{ t('lock.lockScreen') }}</div>
        </ElDropdownItem>
        <ElDropdownItem>
          <div @click="loginOut">{{ t('common.loginOut') }}</div>
        </ElDropdownItem>
      </ElDropdownMenu>
    </template>
  </ElDropdown>

  <LockDialog v-if="dialogVisible" v-model="dialogVisible" />
  <teleport to="body">
    <transition name="fade-bottom" mode="out-in">
      <LockPage v-if="getIsLock" />
    </transition>
  </teleport>
</template>

<style scoped lang="less">
.fade-bottom-enter-active,
.fade-bottom-leave-active {
  transition:
    opacity 0.25s,
    transform 0.3s;
}

.fade-bottom-enter-from {
  opacity: 0;
  transform: translateY(-10%);
}

.fade-bottom-leave-to {
  opacity: 0;
  transform: translateY(10%);
}
</style>
