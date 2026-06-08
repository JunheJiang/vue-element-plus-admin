<!--
  LoginForm.vue — 登录表单组件
  功能：提供用户名/密码输入、表单校验、登录提交、记住我、第三方登录图标展示。
  注意：使用 `lang="tsx"`，模板中可以直接写 JSX 语法（在 script 内通过 slots 渲染）。
  数据流：将表单数据提交到后端 API，登录成功后根据路由模式（静态/动态）跳转。
-->
<script setup lang="tsx">
// ---- Vue 核心 API ----
import { reactive, ref, watch, onMounted, unref } from 'vue'
// ---- 自定义组件 ----
import { Form, FormSchema } from '@/components/Form' // 通用表单组件 + 表单 schema 类型
// ---- Hooks ----
import { useI18n } from '@/hooks/web/useI18n' // 国际化 Hook
import { useForm } from '@/hooks/web/useForm' // 表单操作 Hook（注册、获取数据等）
import { useValidator } from '@/hooks/web/useValidator' // 表单校验规则生成 Hook
// ---- Element Plus 组件 ----
import { ElCheckbox, ElLink, ElAlert } from 'element-plus' // 复选框 / 链接 / 警告提示
// ---- API ----
import { loginApi, getTestRoleApi, getAdminRoleApi } from '@/api/login' // 登录 / 获取角色 API
// ---- Store ----
import { useAppStore } from '@/store/modules/app' // 应用全局状态
import { usePermissionStore } from '@/store/modules/permission' // 权限路由状态
import { useUserStore } from '@/store/modules/user' // 用户信息状态
// ---- 路由 ----
import { useRouter } from 'vue-router'
import type { RouteLocationNormalizedLoaded, RouteRecordRaw } from 'vue-router'
// ---- 类型与工具 ----
import { UserType } from '@/api/login/types' // 登录接口的请求数据类型
import { Icon } from '@/components/Icon' // 图标组件
import { BaseButton } from '@/components/Button' // 按钮组件（带 loading 状态）

// ---- 表单校验规则 ----
// 从 useValidator 获取 required 校验规则生成函数
const { required } = useValidator()
// 校验规则：用户名和密码均为必填项
const rules = {
  username: [required()],
  password: [required()]
}

// ---- 事件定义 ----
// 向父组件（Login.vue）发送事件，通知切换到注册页面
const emit = defineEmits(['to-register'])

// ---- Store 实例化 ----
const appStore = useAppStore() // 应用配置（主题、动态路由开关等）
const userStore = useUserStore() // 用户信息（登录信息、记住我状态等）
const permissionStore = usePermissionStore() // 权限路由

// ---- 路由 ----
const { currentRoute, addRoute, push } = useRouter() // 当前路由、动态添加路由、编程式导航

// ---- 国际化 ----
const { t } = useI18n()

// ---- 表单 Schema 定义 ----
// schema: 表单字段配置数组，使用 reactive 使其响应式
// field: 字段名，label: 标签文本，component: 使用的输入组件类型
// colProps: 布局属性（span 占栅格数）
// formItemProps.slots.default: 自定义渲染插槽（JSX 语法）
const schema = reactive<FormSchema[]>([
  // 标题行：使用 slots 自定义渲染 h2 标题（JSX）
  {
    field: 'title',
    colProps: { span: 24 },
    formItemProps: {
      slots: {
        default: () => <h2 class="text-2xl font-bold text-center w-[100%]">{t('login.login')}</h2>
      }
    }
  },
  // 用户名字段：使用 Input 组件
  {
    field: 'username',
    label: t('login.username'),
    component: 'Input',
    colProps: { span: 24 },
    componentProps: {
      placeholder: 'admin or test' // 输入提示
    }
  },
  // 密码字段：使用 InputPassword 组件（带密码显隐切换）
  {
    field: 'password',
    label: t('login.password'),
    component: 'InputPassword',
    colProps: { span: 24 },
    componentProps: {
      style: { width: '100%' },
      placeholder: 'admin or test',
      // 监听键盘事件：按下回车键直接触发登录
      onKeydown: (_e: any) => {
        if (_e.key === 'Enter') {
          _e.stopPropagation() // 阻止事件冒泡，避免意外触发其他元素事件
          signIn() // 调用登录函数
        }
      }
    }
  },
  // 错误提示行：当 errorMessage 有内容时显示 ElAlert 错误提示（可关闭）
  {
    field: 'error',
    colProps: { span: 24 },
    formItemProps: {
      slots: {
        default: () => {
          if (!unref(errorMessage)) return null
          return (
            <ElAlert
              title={unref(errorMessage)}
              type="error"
              show-icon
              closable
              onClose={() => {
                errorMessage.value = ''
              }}
            />
          )
        }
      }
    }
  },
  // 底部工具栏行：记住我复选框 + 忘记密码链接
  {
    field: 'tool',
    colProps: { span: 24 },
    formItemProps: {
      slots: {
        default: () => (
          <div class="flex justify-between items-center w-[100%]">
            <ElCheckbox v-model={remember.value} label={t('login.remember')} size="small" />
            <ElLink type="primary" underline={false}>
              {t('login.forgetPassword')}
            </ElLink>
          </div>
        )
      }
    }
  },
  // 操作按钮行：登录按钮 + 注册按钮
  {
    field: 'login',
    colProps: { span: 24 },
    formItemProps: {
      slots: {
        default: () => (
          <>
            <div class="w-[100%]">
              <BaseButton
                loading={loading.value} // 登录中显示 loading 状态
                type="primary"
                class="w-[100%]"
                onClick={signIn}
              >
                {t('login.login')}
              </BaseButton>
            </div>
            <div class="w-[100%] mt-15px">
              <BaseButton class="w-[100%]" onClick={toRegister}>
                {t('login.register')}
              </BaseButton>
            </div>
          </>
        )
      }
    }
  },
  // 第三方登录分隔线
  {
    field: 'other',
    component: 'Divider',
    label: t('login.otherLogin'),
    componentProps: { contentPosition: 'center' } // 分隔线文字居中
  },
  // 第三方登录图标行（GitHub / 微信 / 支付宝 / 微博）
  {
    field: 'otherIcon',
    colProps: { span: 24 },
    formItemProps: {
      slots: {
        default: () => (
          <div class="flex justify-between w-[100%]">
            <Icon
              icon="vi-ant-design:github-filled"
              size={iconSize}
              class="cursor-pointer ant-icon"
              color={iconColor}
              hoverColor={hoverColor}
            />
            <Icon
              icon="vi-ant-design:wechat-filled"
              size={iconSize}
              class="cursor-pointer ant-icon"
              color={iconColor}
              hoverColor={hoverColor}
            />
            <Icon
              icon="vi-ant-design:alipay-circle-filled"
              size={iconSize}
              color={iconColor}
              hoverColor={hoverColor}
              class="cursor-pointer ant-icon"
            />
            <Icon
              icon="vi-ant-design:weibo-circle-filled"
              size={iconSize}
              color={iconColor}
              hoverColor={hoverColor}
              class="cursor-pointer ant-icon"
            />
          </div>
        )
      }
    }
  }
])

// 图标大小常量
const iconSize = 30
// 图标默认颜色
const iconColor = '#999'
// 图标悬停颜色（使用 Element Plus 主题色 CSS 变量）
const hoverColor = 'var(--el-color-primary)'

// ---- 记住我 & 登录信息恢复 ----
// 从 userStore 读取是否勾选了"记住我"
const remember = ref(userStore.getRememberMe)

// 登录失败时的错误消息（显示在表单上方的 ElAlert 中）
const errorMessage = ref('')

// 初始化：如果勾选了"记住我"，自动填入上次保存的用户名
const initLoginInfo = () => {
  const savedUsername = userStore.getLoginInfo
  if (savedUsername && unref(remember)) {
    setValues({ username: savedUsername }) // 设置表单字段值
  }
}
onMounted(() => {
  initLoginInfo() // 组件挂载后执行
})

// ---- 表单注册 ----
// useForm 返回表单注册方法和操作方法
const { formRegister, formMethods } = useForm()
// 解构出：获取表单数据、获取 Element Plus 表单实例、设置字段值
const { getFormData, getElFormExpose, setValues } = formMethods

// 登录请求的 loading 状态
const loading = ref(false)

// 登录成功后的重定向路径（从 URL query 参数 ?redirect=xxx 获取）
const redirect = ref<string>('')

// ---- 监听路由变化，获取 redirect 参数 ----
// 例如访问 /login?redirect=/dashboard，登录后跳转到 /dashboard
watch(
  () => currentRoute.value,
  (route: RouteLocationNormalizedLoaded) => {
    redirect.value = route?.query?.redirect as string
  },
  { immediate: true } // 立即执行一次
)

// ---- 监听"记住我"状态变化 ----
// 取消勾选时清除已保存的登录信息
watch(
  () => remember.value,
  (newVal) => {
    userStore.setRememberMe(newVal)
    if (!newVal) {
      userStore.setLoginInfo(undefined) // 清除保存的用户名
    }
  }
)

// ---- 登录逻辑 ----
const signIn = async () => {
  // 获取 Element Plus 表单实例（el-form 的引用）
  const formRef = await getElFormExpose()
  // 调用 validate() 执行表单校验
  await formRef?.validate(async (isValid) => {
    if (isValid) {
      loading.value = true // 显示 loading
      errorMessage.value = '' // 清空错误消息
      const formData = await getFormData<UserType>() // 获取表单输入数据

      try {
        // 调用后端登录 API
        const res = await loginApi(formData)

        if (res) {
          // 记住我：只保存用户名，不保存密码
          if (unref(remember)) {
            userStore.setLoginInfo(formData.username)
          } else {
            userStore.setLoginInfo(undefined)
          }
          userStore.setRememberMe(unref(remember))
          userStore.setUserInfo(res.data) // 保存用户信息到 Store

          // 判断是否使用动态路由
          if (appStore.getDynamicRouter) {
            getRole() // 动态路由模式：先获取角色/权限再生成路由
          } else {
            // 静态路由模式：基于本地配置生成路由表
            await permissionStore.generateRoutes('static').catch(() => {})
            // 将生成的可访问路由动态添加到 Vue Router
            permissionStore.getAddRouters.forEach((route) => {
              addRoute(route as RouteRecordRaw)
            })
            permissionStore.setIsAddRouters(true)
            // 跳转到 redirect 指向的页面，或第一个可访问路由
            push({ path: redirect.value || permissionStore.addRouters[0].path })
          }
        }
      } catch (error: any) {
        // 捕获登录异常，显示后端返回的错误消息
        errorMessage.value = error?.message || '登录失败，请检查用户名和密码'
      } finally {
        loading.value = false // 无论成功或失败都结束 loading
      }
    }
  })
}

// ---- 获取角色信息（动态路由模式） ----
const getRole = async () => {
  const formData = await getFormData<UserType>()
  const params = { roleName: formData.username }

  // 根据配置选择调用 admin 角色 API 还是 test 角色 API
  const res =
    appStore.getDynamicRouter && appStore.getServerDynamicRouter
      ? await getAdminRoleApi(params)
      : await getTestRoleApi(params)

  if (res) {
    const routers = res.data || []
    userStore.setRoleRouters(routers) // 保存角色路由数据

    // 从服务端生成路由（server）或前端根据角色过滤（frontEnd）
    appStore.getDynamicRouter && appStore.getServerDynamicRouter
      ? await permissionStore.generateRoutes('server', routers).catch(() => {})
      : await permissionStore.generateRoutes('frontEnd', routers).catch(() => {})

    // 动态添加可访问路由
    permissionStore.getAddRouters.forEach((route) => {
      addRoute(route as RouteRecordRaw)
    })
    permissionStore.setIsAddRouters(true)
    push({ path: redirect.value || permissionStore.addRouters[0].path })
  }
}

// ---- 切换到注册页 ----
const toRegister = () => {
  emit('to-register') // 通知父组件切换显示注册表单
}
</script>

<template>
  <!--
    Form 通用表单组件
    - :schema: 表单字段定义数组
    - :rules: 校验规则
    - label-position="top": 标签在输入框上方
    - hide-required-asterisk: 隐藏必填项的红色星号（有自定义校验提示）
    - size="large": 大尺寸表单组件
    - @register: 组件挂载时注册表单实例到 useForm
  -->
  <Form
    :schema="schema"
    :rules="rules"
    label-position="top"
    hide-required-asterisk
    size="large"
    class="dark:(border-1 border-[var(--el-border-color)] border-solid)"
    @register="formRegister"
  />
</template>
