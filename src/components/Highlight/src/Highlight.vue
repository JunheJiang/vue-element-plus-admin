<!--
  文本高亮组件 Highlight.vue
  功能：在文本中匹配指定的关键词（keys），将其渲染为可点击的高亮样式
  使用 TSX + h 函数创建虚拟节点，将插槽中的文本按关键词切分后重组
-->
<script lang="tsx">
// defineComponent 组件定义、PropType 类型推导、computed 计算属性、h 创建虚拟节点、unref 解包
import { defineComponent, PropType, computed, h, unref } from 'vue'
// propTypes：类型安全的 props 定义
import { propTypes } from '@/utils/propTypes'

export default defineComponent({
  name: 'Highlight',
  props: {
    tag: propTypes.string.def('span'), // 包裹文本的 HTML 标签，默认 span
    keys: {
      type: Array as PropType<string[]>, // 需要高亮的关键词数组
      default: () => []
    },
    color: propTypes.string.def('var(--el-color-primary)') // 高亮颜色，默认主题色
  },
  emits: ['click'], // 点击高亮文本时触发，传递被点击的关键词
  setup(props, { emit, slots }) {
    // keyNodes：计算属性，将 keys 数组中的每个关键词转为带样式的 VNode
    const keyNodes = computed(() => {
      return props.keys.map((key) => {
        return h(
          'span', // 每个关键词用一个 span 包裹
          {
            onClick: () => {
              emit('click', key) // 点击时发射 click 事件，参数为当前关键词
            },
            style: {
              color: props.color, // 高亮颜色
              cursor: 'pointer' // 鼠标指针
            }
          },
          key // 子节点为关键词文本
        )
      })
    })

    /**
     * parseText：将原始文本按关键词切分
     * 把每个关键词替换为 {{index}} 占位符，然后按 {{ 和 }} 拆数组
     * 结果数组中，纯数字字符串表示关键词位置，其他为普通文本
     */
    const parseText = (text: string) => {
      props.keys.forEach((key, index) => {
        const regexp = new RegExp(key, 'g')
        text = text.replace(regexp, `{{${index}}}`)
      })
      return text.split(/{{|}}/)
    }

    /**
     * renderText：渲染最终的高亮文本
     * 1. 获取插槽中默认内容的文本
     * 2. 用 parseText 切分
     * 3. 将纯数字片段替换为对应的高亮 VNode
     * 4. 用 h(props.tag, nodes) 包裹结果
     */
    const renderText = () => {
      if (!slots?.default) return null
      const node = slots?.default()[0].children // 获取插槽默认内容的子文本

      if (!node) {
        return slots?.default()[0] // 如果没有文本内容，直接返回原始 VNode
      }

      const textArray = parseText(node as string)
      const regexp = /^[0-9]*$/ // 判断是否为纯数字（即关键词占位符）
      const nodes = textArray.map((t) => {
        if (regexp.test(t)) {
          return unref(keyNodes)[t] || t // 数字索引对应 keyNodes 中的 VNode
        }
        return t // 普通文本直接返回
      })
      return h(props.tag, nodes) // 用指定的 tag 标签包裹全部节点
    }

    // 返回渲染函数
    return () => renderText()
  }
})
</script>
