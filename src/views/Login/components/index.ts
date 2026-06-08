// ---- 登录模块组件统一导出 ----
// 从当前目录导入两个表单组件，再统一导出，方便外部通过 `import { LoginForm, RegisterForm } from './components'` 的方式引入
import LoginForm from './LoginForm.vue'
import RegisterForm from './RegisterForm.vue'

export { LoginForm, RegisterForm }
