// ============================================================
// useResize — 对话框拖拽调整大小 Hook
// 核心功能：通过鼠标拖拽对话框的 8 个边缘/角来调整大小
// 支持方向：left, right, top, bottom, top-left, top-right,
//          bottom-left, bottom-right
//
// 使用方式：
// const { setupDrag, maxHeight, minWidth } = useResize({
//   minHeightPx, minWidthPx, initHeight, initWidth
// })
// setupDrag(elDialog, elWrapper)
// ============================================================
import { ref } from 'vue'

export const useResize = (props?: {
  minHeightPx?: number // 最小高度限制（px）
  minWidthPx?: number // 最小宽度限制（px）
  initHeight?: number // 初始高度（px）
  initWidth?: number // 初始宽度（px）
}) => {
  // 解构参数，设置默认值
  const {
    minHeightPx = 400,
    minWidthPx = window.innerWidth / 2, // 默认最小宽度为屏幕一半
    initHeight = 400,
    initWidth = window.innerWidth / 2 // 默认初始宽度为屏幕一半
  } = props || {}

  // 响应式高度/宽度（字符串格式如 '400px'）
  const maxHeight = ref(initHeight + 'px')
  const minWidth = ref(initWidth + 'px')

  /**
   * setupDrag — 为对话框绑定鼠标拖拽调整大小的事件
   *
   * @param elDialog - .el-dialog 元素（尺寸变化的目标）
   * @param el       - 外层容器元素（用于计算定位）
   */
  const setupDrag = (elDialog: any, el: any) => {
    // 是否正在调整大小
    let isResizing = false
    // 当前鼠标所在的调整方向
    let currentResizeDirection = ''

    /**
     * handleMouseMove — 鼠标在对话框上移动时触发
     * 根据鼠标位置判断当前处于哪个边缘/角
     * 并设置对应的光标样式
     *
     * 判断逻辑：计算鼠标相对于对话框矩形的位置偏移量
     * 与内边距比较来确定是否在边缘区域
     */
    const handleMouseMove = (e: any) => {
      const rect = elDialog.getBoundingClientRect()
      const offsetX = e.clientX - rect.left // 距左侧偏移
      const offsetY = e.clientY - rect.top // 距顶部偏移
      const width = elDialog.clientWidth
      const height = elDialog.clientHeight

      // 获取内边距（边缘检测的敏感区域）
      const computedStyle = window.getComputedStyle(elDialog)
      const paddingLeft = parseFloat(computedStyle.paddingLeft)
      const paddingRight = parseFloat(computedStyle.paddingRight)
      const paddingBottom = parseFloat(computedStyle.paddingBottom)
      const paddingTop = parseFloat(computedStyle.paddingTop)

      if (!isResizing) {
        // 左边缘（垂直方向在 padding 区域内）
        if (offsetX < paddingLeft && offsetY > paddingTop && offsetY < height - paddingBottom) {
          elDialog.style.cursor = 'ew-resize' // ← 左右箭头
          currentResizeDirection = 'left'
        }
        // 右边缘
        else if (
          offsetX > width - paddingRight &&
          offsetY > paddingTop &&
          offsetY < height - paddingBottom
        ) {
          elDialog.style.cursor = 'ew-resize'
          currentResizeDirection = 'right'
        }
        // 上边缘
        else if (offsetY < paddingTop && offsetX > paddingLeft && offsetX < width - paddingRight) {
          elDialog.style.cursor = 'ns-resize' // ↑ 上下箭头
          currentResizeDirection = 'top'
        }
        // 下边缘
        else if (
          offsetY > height - paddingBottom &&
          offsetX > paddingLeft &&
          offsetX < width - paddingRight
        ) {
          elDialog.style.cursor = 'ns-resize'
          currentResizeDirection = 'bottom'
        }
        // 左上角
        else if (offsetX < paddingLeft && offsetY < paddingTop) {
          elDialog.style.cursor = 'nwse-resize' // ↖ 双向箭头
          currentResizeDirection = 'top-left'
        }
        // 右上角
        else if (offsetX > width - paddingRight && offsetY < paddingTop) {
          elDialog.style.cursor = 'nesw-resize' // ↗ 双向箭头
          currentResizeDirection = 'top-right'
        }
        // 左下角
        else if (offsetX < paddingLeft && offsetY > height - paddingBottom) {
          elDialog.style.cursor = 'nesw-resize' // ↙
          currentResizeDirection = 'bottom-left'
        }
        // 右下角
        else if (offsetX > width - paddingRight && offsetY > height - paddingBottom) {
          elDialog.style.cursor = 'nwse-resize' // ↘
          currentResizeDirection = 'bottom-right'
        } else {
          elDialog.style.cursor = 'default'
          currentResizeDirection = ''
        }
      }
    }

    /**
     * handleMouseDown — 鼠标按下时触发
     * 开始调整大小，记录初始位置和尺寸
     * 在 document 上监听 mousemove 和 mouseup
     */
    const handleMouseDown = (e) => {
      if (currentResizeDirection) {
        isResizing = true

        const initialX = e.clientX
        const initialY = e.clientY
        const initialWidth = elDialog.clientWidth
        const initialHeight = el.querySelector('.el-dialog__body').clientHeight

        /**
         * handleResizing — 鼠标拖拽移动时触发的核心逻辑
         * 根据拖拽方向，计算新的宽度/高度
         * 使用乘 2 因子让鼠标移动与尺寸变化的比例更自然
         * 确保不小于最小宽度/高度限制
         */
        const handleResizing = (e: any) => {
          if (!isResizing) return

          let newWidth = initialWidth
          let newHeight = initialHeight

          // 拖拽右边 -> 改变宽度
          if (currentResizeDirection.includes('right')) {
            newWidth = Math.max(minWidthPx, initialWidth + (e.clientX - initialX) * 2)
            minWidth.value = `${newWidth}px`
          }
          // 拖拽左边 -> 改变宽度（方向相反）
          if (currentResizeDirection.includes('left')) {
            newWidth = Math.max(minWidthPx, initialWidth - (e.clientX - initialX) * 2)
            minWidth.value = `${newWidth}px`
          }
          // 拖拽下边 -> 改变高度
          if (currentResizeDirection.includes('bottom')) {
            newHeight = Math.max(minHeightPx, initialHeight + (e.clientY - initialY) * 2 - 20)
            maxHeight.value = `${Math.min(newHeight, window.innerHeight - 165)}px`
          }
          // 拖拽上边 -> 改变高度（方向相反）
          if (currentResizeDirection.includes('top')) {
            newHeight = Math.max(minHeightPx, initialHeight - (e.clientY - initialY) * 2 - 20)
            maxHeight.value = `${Math.min(newHeight, window.innerHeight - 165)}px`
          }

          // 处理 4 个角（同时改变宽高）
          if (currentResizeDirection === 'top-left') {
            newWidth = Math.max(minWidthPx, initialWidth - (e.clientX - initialX) * 2)
            minWidth.value = `${newWidth}px`
            newHeight = Math.max(minHeightPx, initialHeight - (e.clientY - initialY) * 2 - 20)
            maxHeight.value = `${Math.min(newHeight, window.innerHeight - 165)}px`
          }
          if (currentResizeDirection === 'top-right') {
            newWidth = Math.max(minWidthPx, initialWidth + (e.clientX - initialX) * 2)
            minWidth.value = `${newWidth}px`
            newHeight = Math.max(minHeightPx, initialHeight - (e.clientY - initialY) * 2 - 20)
            maxHeight.value = `${Math.min(newHeight, window.innerHeight - 165)}px`
          }
          if (currentResizeDirection === 'bottom-left') {
            newWidth = Math.max(minWidthPx, initialWidth - (e.clientX - initialX) * 2)
            minWidth.value = `${newWidth}px`
            newHeight = Math.max(minHeightPx, initialHeight + (e.clientY - initialY) * 2 - 20)
            maxHeight.value = `${Math.min(newHeight, window.innerHeight - 165)}px`
          }
          if (currentResizeDirection === 'bottom-right') {
            newWidth = Math.max(minWidthPx, initialWidth + (e.clientX - initialX) * 2)
            minWidth.value = `${newWidth}px`
            newHeight = Math.max(minHeightPx, initialHeight + (e.clientY - initialY) * 2 - 20)
            maxHeight.value = `${Math.min(newHeight, window.innerHeight - 165)}px`
          }
        }

        // 停止调整大小：移除事件监听
        const stopResizing = () => {
          isResizing = false
          document.removeEventListener('mousemove', handleResizing)
          document.removeEventListener('mouseup', stopResizing)
        }

        // 全局监听鼠标移动和释放
        // 使用 document 而非元素本身，避免鼠标移出元素时丢失事件
        document.addEventListener('mousemove', handleResizing)
        document.addEventListener('mouseup', stopResizing)
      }
    }

    // 绑定事件到对话框元素
    elDialog.addEventListener('mousemove', handleMouseMove)
    elDialog.addEventListener('mousedown', handleMouseDown)
  }

  return {
    setupDrag, // 绑定拖拽事件的方法
    maxHeight, // 响应式高度（px 字符串）
    minWidth // 响应式宽度（px 字符串）
  }
}
