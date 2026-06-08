// ---- Dashboard 图表 ECharts 配置项 ----
// 本文件定义了分析页（Analysis.vue）和工作台（Workplace.vue）所需的 ECharts 图表配置。
// 所有图表的 label 使用 useI18n 的 t() 函数实现国际化。
// 注意：这些配置是静态的默认值，Analysis.vue 和 Workplace.vue 会通过 API 动态更新 data 和 label。

import { EChartsOption } from 'echarts'
// 注意：useI18n 在模块顶级导入并调用，这是因为此文件在模块加载时执行，
// 此时 Vue 应用已经初始化，i18n 实例可用。
import { useI18n } from '@/hooks/web/useI18n'

const { t } = useI18n()

// ---- 折线图配置：月销售总额（预估 vs 实际） ----
export const lineOptions: EChartsOption = {
  title: {
    text: t('analysis.monthlySales'), // 图表标题（国际化）
    left: 'center' // 标题居中
  },
  xAxis: {
    // X 轴：12 个月份
    data: [
      t('analysis.january'),
      t('analysis.february'),
      t('analysis.march'),
      t('analysis.april'),
      t('analysis.may'),
      t('analysis.june'),
      t('analysis.july'),
      t('analysis.august'),
      t('analysis.september'),
      t('analysis.october'),
      t('analysis.november'),
      t('analysis.december')
    ],
    boundaryGap: false, // 折线图从坐标轴起点开始，不留白
    axisTick: { show: false } // 隐藏刻度线
  },
  grid: {
    left: 20,
    right: 20,
    bottom: 20,
    top: 80,
    containLabel: true // grid 区域包含坐标轴标签文字
  },
  tooltip: {
    trigger: 'axis', // 坐标轴触发提示框
    axisPointer: { type: 'cross' }, // 十字准星指示器
    padding: [5, 10] // 提示框内边距
  },
  yAxis: {
    axisTick: { show: false }
  },
  legend: {
    data: [t('analysis.estimate'), t('analysis.actual')], // 图例：预估 / 实际
    top: 50 // 距离顶部 50px
  },
  series: [
    {
      name: t('analysis.estimate'),
      smooth: true, // 平滑曲线
      type: 'line',
      data: [100, 120, 161, 134, 105, 160, 165, 114, 163, 185, 118, 123],
      animationDuration: 2800, // 初始动画时长
      animationEasing: 'cubicInOut' // 动画缓动函数
    },
    {
      name: t('analysis.actual'),
      smooth: true,
      type: 'line',
      itemStyle: {},
      data: [120, 82, 91, 154, 162, 140, 145, 250, 134, 56, 99, 123],
      animationDuration: 2800,
      animationEasing: 'quadraticOut'
    }
  ]
}

// ---- 饼图配置：用户访问来源 ----
export const pieOptions: EChartsOption = {
  title: {
    text: t('analysis.userAccessSource'),
    left: 'center'
  },
  tooltip: {
    trigger: 'item', // 数据项触发
    formatter: '{a} <br/>{b} : {c} ({d}%)' // 显示：系列名 <br/> 数据名 : 数值 (百分比)
  },
  legend: {
    orient: 'vertical', // 垂直排列
    left: 'left', // 图例居左
    data: [
      t('analysis.directAccess'), // 直接访问
      t('analysis.mailMarketing'), // 邮件营销
      t('analysis.allianceAdvertising'), // 联盟广告
      t('analysis.videoAdvertising'), // 视频广告
      t('analysis.searchEngines') // 搜索引擎
    ]
  },
  series: [
    {
      name: t('analysis.userAccessSource'),
      type: 'pie',
      radius: '55%', // 饼图半径
      center: ['50%', '60%'], // 圆心位置
      data: [
        { value: 335, name: t('analysis.directAccess') },
        { value: 310, name: t('analysis.mailMarketing') },
        { value: 234, name: t('analysis.allianceAdvertising') },
        { value: 135, name: t('analysis.videoAdvertising') },
        { value: 1548, name: t('analysis.searchEngines') }
      ]
    }
  ]
}

// ---- 柱状图配置：周用户活跃量 ----
export const barOptions: EChartsOption = {
  title: {
    text: t('analysis.weeklyUserActivity'),
    left: 'center'
  },
  tooltip: {
    trigger: 'axis',
    axisPointer: { type: 'shadow' } // 阴影指示器
  },
  grid: {
    left: 50,
    right: 20,
    bottom: 20
  },
  xAxis: {
    type: 'category', // 类目轴
    data: [
      t('analysis.monday'),
      t('analysis.tuesday'),
      t('analysis.wednesday'),
      t('analysis.thursday'),
      t('analysis.friday'),
      t('analysis.saturday'),
      t('analysis.sunday')
    ],
    axisTick: { alignWithLabel: true } // 刻度线与标签对齐
  },
  yAxis: {
    type: 'value' // 数值轴
  },
  series: [
    {
      name: t('analysis.activeQuantity'),
      data: [13253, 34235, 26321, 12340, 24643, 1322, 1324],
      type: 'bar'
    }
  ]
}

// ---- 雷达图配置：工作台能力指数 ----
export const radarOption: EChartsOption = {
  legend: {
    data: [t('workplace.personal'), t('workplace.team')] // 个人 / 团队
  },
  radar: {
    // shape: 'circle',        // 可改为圆形雷达图（默认为多边形）
    indicator: [
      { name: t('workplace.quote'), max: 65 }, // 引用
      { name: t('workplace.contribution'), max: 160 }, // 贡献
      { name: t('workplace.hot'), max: 300 }, // 热度
      { name: t('workplace.yield'), max: 130 }, // 产出
      { name: t('workplace.follow'), max: 100 } // 关注
    ]
  },
  series: [
    {
      name: `xxx${t('workplace.index')}`,
      type: 'radar',
      data: [
        { value: [42, 30, 20, 35, 80], name: t('workplace.personal') },
        { value: [50, 140, 290, 100, 90], name: t('workplace.team') }
      ]
    }
  ]
}

// ---- 词云图配置（可选，本项目中暂未被使用） ----
export const wordOptions = {
  series: [
    {
      type: 'wordCloud', // 词云图类型
      gridSize: 2, // 网格大小（值越小排列越紧密）
      sizeRange: [12, 50], // 字号范围
      rotationRange: [-90, 90], // 旋转角度范围
      shape: 'pentagon', // 词云形状（五边形）
      width: 600,
      height: 400,
      drawOutOfBound: true, // 允许超出边界绘制
      textStyle: {
        // 随机生成文字颜色
        color: function () {
          return (
            'rgb(' +
            [
              Math.round(Math.random() * 160),
              Math.round(Math.random() * 160),
              Math.round(Math.random() * 160)
            ].join(',') +
            ')'
          )
        }
      },
      emphasis: {
        textStyle: {
          shadowBlur: 10,
          shadowColor: '#333'
        }
      },
      // 词云数据：名称 + 权重值（权重越大字号越大）
      data: [
        {
          name: 'Sam S Club',
          value: 10000,
          textStyle: { color: 'black' },
          emphasis: { textStyle: { color: 'red' } }
        },
        { name: 'Macys', value: 6181 },
        { name: 'Amy Schumer', value: 4386 },
        { name: 'Jurassic World', value: 4055 },
        { name: 'Charter Communications', value: 2467 },
        { name: 'Chick Fil A', value: 2244 },
        { name: 'Planet Fitness', value: 1898 },
        { name: 'Pitch Perfect', value: 1484 },
        { name: 'Express', value: 1112 },
        { name: 'Home', value: 965 },
        { name: 'Johnny Depp', value: 847 },
        { name: 'Lena Dunham', value: 582 },
        { name: 'Lewis Hamilton', value: 555 },
        { name: 'KXAN', value: 550 },
        { name: 'Mary Ellen Mark', value: 462 },
        { name: 'Farrah Abraham', value: 366 },
        { name: 'Rita Ora', value: 360 },
        { name: 'Serena Williams', value: 282 },
        { name: 'NCAA baseball tournament', value: 273 },
        { name: 'Point Break', value: 265 }
      ]
    }
  ]
}
