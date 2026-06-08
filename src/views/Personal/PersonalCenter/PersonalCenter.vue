<script setup lang="ts">
// ─── 它是 Vue 3 的组合式 API 编译宏 ───
// setup       → 顶层变量/函数自动暴露给模板，无需 return {}
// lang="ts"   → 使用 TypeScript
// ──────────────────────────────────────────

// 项目中封装的面包屑+卡片布局容器
import { ContentWrap } from '@/components/ContentWrap'

// ref → 包装一个响应式值，模板自动解包(.value)，JS 中要 .value 读写
// unref → 安全解包：isRef(v) ? v.value : v，不用自己判断
import { ref, unref } from 'vue'

// Element Plus 组件，按需引入
import { ElDivider, ElImage, ElTag, ElTabPane, ElTabs, ElButton, ElMessage } from 'element-plus'

// 静态资源：Vite 下 import 图片返回解析后的 URL 字符串
import defaultAvatar from '@/assets/imgs/avatar.jpg'

// 子组件，使用相对路径导入
import UploadAvatar from './components/UploadAvatar.vue'
import { Dialog } from '@/components/Dialog'
import EditInfo from './components/EditInfo.vue'
import EditPassword from './components/EditPassword.vue'

// ─── 响应式数据 ───

// ref() 无初始值时类型推断为 Ref<undefined>
// 赋值后 userInfo.value = {...}，类型自动拓宽
const userInfo = ref()

const fetchDetailUserApi = async () => {
  // async 函数返回 Promise，await 等待异步结果
  const data = {
    id: 1,
    username: 'admin',
    realName: 'admin',
    phoneNumber: '18888888888',
    email: '502431556@qq.com',
    avatarUrl: '',
    roleList: ['超级管理员']
  }
  userInfo.value = data // 给 ref 赋值，触发模板重新渲染
}
fetchDetailUserApi() // 立即执行（相当于 onMounted）

// 字符串初始值 → 类型自动推断为 Ref<string>
const activeName = ref('first')

// 控制弹窗的开关
const dialogVisible = ref(false)

// ─── 类型体操：ComponentRef<T> ───
// 拿到子组件 UploadAvatar 的组件实例，用于调用其 defineExpose 暴露的方法
// typeof UploadAvatar 获取组件的类型
// ref<ComponentRef<...>>() 声明 ref 的泛型参数
const uploadAvatarRef = ref<ComponentRef<typeof UploadAvatar>>()

const avatarLoading = ref(false)

const saveAvatar = async () => {
  try {
    avatarLoading.value = true
    // unref(uploadAvatarRef) 等价于 uploadAvatarRef.value
    // ?. 可选链：如果 uploadAvatarRef.value 为 null/undefined，不继续调用 getBase64
    // getBase64() 是 UploadAvatar 通过 defineExpose 暴露的方法
    const base64 = unref(uploadAvatarRef)?.getBase64()
    console.log(base64)
    // 这里可以调用修改头像接口
    fetchDetailUserApi()
    ElMessage.success('修改成功')
    dialogVisible.value = false // 关闭弹窗
  } catch (error) {
    console.log(error)
  } finally {
    avatarLoading.value = false
  }
}
</script>

<template>
  <!--
  ────────────────────────────────────────────────────────────────
  模板中的符号速查
  ────────────────────────────────────────────────────────────────
    {{ expr }}    文本插值，显示 JS 表达式的结果
    :attr="expr"  v-bind:attr 的缩写，动态绑定属性/Props
    @event="fn"   v-on:event 的缩写，监听 DOM 事件或组件 emit（下文 ⭐ 详细说明）
    #name         v-slot:name 的缩写，填充具名插槽
    v-if/v-else   条件渲染（真正销毁/重建 DOM）
    v-show        条件显示（只是 display:none，DOM 保留）
    v-for         列表渲染，需要 :key
    ref="xxx"     获取 DOM 元素或子组件实例引用
  ────────────────────────────────────────────────────────────────

  ⭐ @event 详解（以下全部来自本文件中的实际用法）
  ────────────────────────────────────────────────────────────────

  1. @click        → 单击事件（原生 DOM click）
  2. @register     → 自定义事件，子组件 emit('register', ...) 触发
  3. 内联语句       → @click="dialogVisible = true"        （直接赋值）
  4. 方法名         → @click="saveAvatar"                   （函数引用）
  5. 传参           → @click="saveAvatar"                   （默认传 event）
                     @click="(e) => saveAvatar(id, e)"      （箭头函数传参）

  事件修饰符（可链式拼接）：
    @click.stop        → 调用 event.stopPropagation()
    @click.prevent     → 调用 event.preventDefault()
    @click.once        → 只触发一次
    @keyup.enter       → 只有按回车时触发
    @click.stop.prevent→ 修饰符可串联

  原生 vs 自定义：
    @click / @keyup / @input / @change  → 原生 DOM 事件
    @register / @to-register            → 子组件 defineEmits 声明的自定义事件
                                          父组件用 kebab-case（连字符）监听
                                          emit 时用 camelCase（小驼峰）
  ────────────────────────────────────────────────────────────────
  -->

  <div class="flex w-100% h-100%">
    <ContentWrap title="个人信息" class="w-400px">
      <div class="flex justify-center items-center">
        <!--
          移动端浏览器 click 有 300ms 延迟，
          现代浏览器已消除，不需额外处理
        -->
        <div
          class="avatar w-[150px] h-[150px] relative cursor-pointer"
          @click="dialogVisible = true"
        >
          <!--
          :src="userInfo?.avatarUrl || defaultAvatar"
          v-bind:src 缩写，动态绑定属性值。
          不加冒号：src="..." 是字符串字面量（显示文字 "defaultAvatar"）
          加了冒号：:src="..." 是 JS 表达式（显示变量 defaultAvatar 的值）
          -->
          <ElImage
            class="w-[150px] h-[150px] rounded-full"
            :src="userInfo?.avatarUrl || defaultAvatar"
            fit="fill"
          />
        </div>
      </div>
      <ElDivider />
      <div class="flex justify-between items-center">
        <div>账号：</div>
        <div>{{ userInfo?.username }}</div>
        <!--
        {{ }} 文本插值
        双花括号里放 JS 表达式，结果转字符串显示。
        userInfo?.username 中的 ?. 是可选链操作符（TS/ES2020）：
          如果 userInfo 是 null/undefined，不报错，返回 undefined
        -->
      </div>
      <ElDivider />
      <div class="flex justify-between items-center">
        <div>昵称：</div>
        <div>{{ userInfo?.realName }}</div>
      </div>
      <ElDivider />
      <div class="flex justify-between items-center">
        <div>手机号码：</div>
        <div>{{ userInfo?.phoneNumber ?? '-' }}</div>
        <!--
        ?? 空值合并操作符：
          phoneNumber 为 null/undefined 时显示 '-'
          注意和 || 区别：?? 只处理 null/undefined
          || 还处理空字符串 ''、0、false
        -->
      </div>
      <ElDivider />
      <div class="flex justify-between items-center">
        <div>用户邮箱：</div>
        <div>{{ userInfo?.email ?? '-' }}</div>
      </div>
      <ElDivider />
      <div class="flex justify-between items-center">
        <div>所属角色：</div>
        <div>
          <template v-if="userInfo?.roleList?.length">
            <!--
            v-if="userInfo?.roleList?.length"
            等价于 if (userInfo && userInfo.roleList && userInfo.roleList.length > 0)
            可选链让深层判断更简洁
            -->
            <ElTag v-for="item in userInfo?.roleList || []" :key="item" class="ml-2 mb-w"
              >{{ item }}
            </ElTag>
            <!--
            v-for="item in list"  遍历数组，每次渲染一个 ElTag
            :key="item"           必须绑定唯一 key，Vue 靠它做 DOM 复用/重排优化
            每个 item 用 {{ item }} 显示
            -->
          </template>
          <template v-else>-</template>
          <!-- v-else 和 v-if 配对，条件不成立时显示 -->
        </div>
      </div>
      <ElDivider />
    </ContentWrap>
    <ContentWrap title="基本资料" class="flex-[3] ml-20px">
      <ElTabs v-model="activeName">
        <!--
        v-model="activeName"
        双向绑定：Tabs 的选中值 ←→ activeName 变量
        等价于 :modelValue="activeName" @update:modelValue="activeName = $event"
        -->
        <ElTabPane label="基本信息" name="first">
          <EditInfo :user-info="userInfo" />
          <!--
          :user-info="userInfo"
          向子组件 EditInfo 传递 prop，prop 名 userInfo
          Vue 模板中 prop 名推荐 kebab-case（连字符）
          子组件中 defineProps 用 camelCase（小驼峰）：defineProps({ userInfo: ... })
          -->
        </ElTabPane>
        <ElTabPane label="修改密码" name="second">
          <EditPassword />
        </ElTabPane>
      </ElTabs>
    </ContentWrap>
  </div>

  <Dialog v-model="dialogVisible" title="修改头像" width="800px">
    <UploadAvatar ref="uploadAvatarRef" :url="userInfo?.avatarUrl || defaultAvatar" />

    <template #footer>
      <!--
      #footer     v-slot:footer 的缩写
      填充 Dialog 组件的 "footer" 插槽
      插槽内容会渲染到 Dialog 内部 <slot name="footer" /> 的位置
      -->
      <ElButton type="primary" :loading="avatarLoading" @click="saveAvatar"> 保存 </ElButton>
      <!--
      @click="saveAvatar"
      点击按钮 → 调用脚本中的 saveAvatar() 函数
      "saveAvatar" 是函数引用，Vue 会生成 (e) => saveAvatar(e)
      如果 saveAvatar 不需要 event 参数，直接写方法名即可
      -->
      <ElButton @click="dialogVisible = false">关闭</ElButton>
      <!--
      @click="dialogVisible = false"
      内联语句：点击时直接把 dialogVisible 设为 false
      小括号、赋值、三目运算都算有效表达式
      -->
    </template>
  </Dialog>
</template>

<style lang="less" scoped>
.avatar {
  position: relative;

  &::after {
    position: absolute;
    top: 0;
    left: 0;
    display: flex;
    width: 100%;
    height: 100%;
    font-size: 50px;
    color: #fff;
    background-color: rgb(0 0 0 / 40%);
    border-radius: 50%;
    content: '+';
    opacity: 0;
    justify-content: center;
    align-items: center;
  }

  &:hover {
    &::after {
      opacity: 1;
    }
  }
}
</style>
