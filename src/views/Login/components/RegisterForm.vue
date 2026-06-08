<!--
  RegisterForm.vue — 注册表单组件
  功能：提供用户注册所需的表单字段：用户名、密码、确认密码、验证码、同意协议勾选。
  注意：使用 `lang="tsx"`，script 内部通过 JSX 渲染自定义插槽。
  数据流：表单校验通过后，目前演示为直接切换回登录页（实际应调用注册 API）。
-->
<script setup lang="tsx">
// ---- 组件导入 ----
import { Form, FormSchema } from '@/components/Form' // 通用表单组件 + Schema 类型
import { reactive, ref, unref } from 'vue' // Vue 响应式 API
import { useI18n } from '@/hooks/web/useI18n' // 国际化 Hook
import { useForm } from '@/hooks/web/useForm' // 表单操作 Hook
import { ElInput, FormRules } from 'element-plus' // Element Plus 输入框 + 表单规则类型
import { useValidator } from '@/hooks/web/useValidator' // 表单校验规则生成 Hook
import { BaseButton } from '@/components/Button' // 通用按钮组件
import { IAgree } from '@/components/IAgree' // 用户协议勾选组件

// ---- 事件定义 ----
// 向父组件发送事件，通知切换回登录页面
const emit = defineEmits(['to-login'])

// ---- 国际化 ----
const { t } = useI18n()

// ---- 校验规则 ----
// required: 必填项校验，check: 自定义校验（例如勾选状态必须为 true）
const { required, check } = useValidator()

// ---- 验证码倒计时逻辑 ----
const getCodeTime = ref(60) // 倒计时秒数（初始 60s）
const getCodeLoading = ref(false) // 是否正在倒计时

// 点击获取验证码：启动一个每秒减 1 的定时器
const getCode = () => {
  getCodeLoading.value = true
  const timer = setInterval(() => {
    getCodeTime.value--
    if (getCodeTime.value <= 0) {
      clearInterval(timer) // 倒计时结束清除定时器
      getCodeTime.value = 60 // 重置倒计时
      getCodeLoading.value = false // 按钮恢复可点击
    }
  }, 1000)
}

// ---- 表单 Schema 定义 ----
// schema: 配置表单包含的所有字段及其布局、组件、校验、自定义插槽
const schema = reactive<FormSchema[]>([
  // 标题行：显示"注册"标题（JSX 渲染 h2）
  {
    field: 'title',
    colProps: { span: 24 },
    formItemProps: {
      slots: {
        default: () => (
          <h2 class="text-2xl font-bold text-center w-[100%]">{t('login.register')}</h2>
        )
      }
    }
  },
  // 用户名字段：Input 输入框
  {
    field: 'username',
    label: t('login.username'),
    value: '', // 初始值为空字符串
    component: 'Input',
    colProps: { span: 24 },
    componentProps: {
      placeholder: t('login.usernamePlaceholder')
    }
  },
  // 密码字段：InputPassword 密码输入框（带显示/隐藏切换 + 密码强度指示器）
  {
    field: 'password',
    label: t('login.password'),
    value: '',
    component: 'InputPassword',
    colProps: { span: 24 },
    componentProps: {
      style: { width: '100%' },
      strength: true, // 显示密码强度条
      placeholder: t('login.passwordPlaceholder')
    }
  },
  // 确认密码字段：同样使用 InputPassword
  {
    field: 'check_password',
    label: t('login.checkPassword'),
    value: '',
    component: 'InputPassword',
    colProps: { span: 24 },
    componentProps: {
      style: { width: '100%' },
      strength: true,
      placeholder: t('login.passwordPlaceholder')
    }
  },
  // 验证码字段：左侧输入框 + 右侧"获取验证码"按钮（JSX 自定义布局）
  {
    field: 'code',
    label: t('login.code'),
    colProps: { span: 24 },
    formItemProps: {
      slots: {
        default: (formData) => (
          <div class="w-[100%] flex">
            <ElInput v-model={formData.code} placeholder={t('login.codePlaceholder')} />
            <BaseButton
              type="primary"
              disabled={unref(getCodeLoading)} // 倒计时中禁用
              class="ml-10px"
              onClick={getCode}
            >
              {t('login.getCode')}
              {unref(getCodeLoading) ? `(${unref(getCodeTime)})` : ''} {/* 倒计时显示剩余秒数 */}
            </BaseButton>
          </div>
        )
      }
    }
  },
  // 用户协议勾选框：使用 IAgree 组件
  {
    field: 'iAgree',
    colProps: { span: 24 },
    formItemProps: {
      slots: {
        default: (formData: any) => (
          <IAgree
            v-model={formData.iAgree} // 双向绑定勾选状态
            text="我同意《用户协议》"
            link={[
              { text: '《用户协议》', url: 'https://element-plus.org/' } // 可点击的协议链接
            ]}
          />
        )
      }
    }
  },
  // 操作按钮行：注册按钮 + 返回登录按钮
  {
    field: 'register',
    colProps: { span: 24 },
    formItemProps: {
      slots: {
        default: () => (
          <>
            <div class="w-[100%]">
              <BaseButton
                type="primary"
                class="w-[100%]"
                loading={loading.value} // 提交中显示 loading
                onClick={loginRegister}
              >
                {t('login.register')}
              </BaseButton>
            </div>
            <div class="w-[100%] mt-15px">
              <BaseButton class="w-[100%]" onClick={toLogin}>
                {t('login.hasUser')} // "已有账号？去登录"
              </BaseButton>
            </div>
          </>
        )
      }
    }
  }
])

// ---- 表单校验规则 ----
// 所有字段均为必填，iAgree 额外需要 check() 校验（true 值）
const rules: FormRules = {
  username: [required()],
  password: [required()],
  check_password: [required()],
  code: [required()],
  iAgree: [required(), check()]
}

// ---- 表单注册 ----
const { formRegister, formMethods } = useForm()
const { getElFormExpose } = formMethods // 获取 Element Plus 表单实例的方法

// 提交按钮的 loading 状态
const loading = ref(false)

// ---- 注册提交 ----
const loginRegister = async () => {
  const formRef = await getElFormExpose()
  formRef?.validate(async (valid) => {
    if (valid) {
      try {
        loading.value = true
        // 演示：注册成功后跳转回登录页
        // 实际项目中应在此处调用注册 API，成功后 toLogin()
        toLogin()
      } finally {
        loading.value = false
      }
    }
  })
}

// ---- 切换到登录页 ----
const toLogin = () => {
  emit('to-login')
}
</script>

<template>
  <!--
    Form 通用表单组件
    - :schema: 表单字段配置
    - :rules: Element Plus 表单校验规则
    - label-position="top": 标签在上方
    - hide-required-asterisk: 隐藏必填星号
    - size="large": 大尺寸
    - @register: 挂载时注册表单到 useForm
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
