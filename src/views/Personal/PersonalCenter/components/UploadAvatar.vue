<script setup lang="ts">
// ─── 子组件：头像上传/裁剪 ───
// 演示 defineExpose 模式：父组件通过 ref 调用子组件暴露的方法

import { ImageCropping } from '@/components/ImageCropping'
import { ref, unref } from 'vue'

// defineProps 的纯简写形式（不指定 default 时）：
// 等价于 defineProps({ url: { type: String, default: '' } })
defineProps({
  url: {
    type: String,
    default: ''
  }
})

const fileUrl = ref('')

const CropperRef = ref<ComponentRef<typeof ImageCropping>>()
// ComponentRef<typeof ImageCropping>
//   → 拿到 ImageCropping 组件的"公开接口类型"
//   → 只能访问该组件 defineExpose 暴露的内容

const getBase64 = () => {
  // ── 链式调用的安全模式 ──
  // unref(CropperRef) ⇒ CropperRef.value（解包 ref）
  // ?.cropperExpose ⇒ 可选链，确保组件已挂载
  // ?.getCroppedCanvas() ⇒ cropper.js 的方法，返回 canvas
  // ?.toDataURL() ⇒ canvas 转 base64 字符串
  // ?? '' ⇒ 全链返回 undefined 时兜底为空字符串
  const base64 = unref(CropperRef)?.cropperExpose?.getCroppedCanvas()?.toDataURL() ?? ''
  return base64
}

// ─── defineExpose：暴露给父组件 ───
// 默认情况下，父组件通过 ref="uploadAvatarRef" 获取到的
// 组件实例只包含 HTML 元素对象（el）
// defineExpose 可以额外暴露方法和属性
defineExpose({
  getBase64 // 父组件可通过 uploadAvatarRef.getBase64() 调用
})
// 配合父组件：
//   const uploadAvatarRef = ref<ComponentRef<typeof UploadAvatar>>()
//   unref(uploadAvatarRef)?.getBase64()
</script>

<template>
  <div>
    <!--
    ref="CropperRef"
    获取子组件 ImageCropping 的实例引用，赋值给脚本中的 CropperRef 变量
    ⚠️ ref 在模板中不带冒号：ref="CropperRef" 是字符串字面量
       而 :ref="CropperRef" 是动态绑定（几乎不用）
    -->
    <ImageCropping ref="CropperRef" :image-url="fileUrl || url" />
    <!--
    :image-url="fileUrl || url"
    || 逻辑或：fileUrl 有值时用它，否则用 props.url
    技巧：先尝试用户新选的文件，没有则显示默认头像
    -->
  </div>
</template>
