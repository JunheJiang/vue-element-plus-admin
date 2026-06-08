import path from 'path'
import fs from 'fs-extra'
import inquirer from 'inquirer'
import chalk from 'chalk'
import pkg from '../package.json'
import { ICON_PREFIX } from '../src/constants'

// interface Icon {
//   name: string
//   prefix: string
//   icons: string[]
// }

async function generateIcon() {
  const dir = path.resolve(process.cwd(), 'node_modules/@iconify/json')

  const raw = await fs.readJSON(path.join(dir, 'collections.json'))

  const collections = Object.entries(raw).map(([id, v]) => ({
    ...(v as any),
    id
  }))

  const choices = collections.map((item) => ({ key: item.id, value: item.id, name: item.name }))

  inquirer
    .prompt([
      // {
      //   type: 'list',
      //   name: 'useType',
      //   choices: [
      //     { key: 'local', value: 'local', name: 'Local' },
      //     { key: 'onLine', value: 'onLine', name: 'OnLine' }
      //   ],
      //   message: 'How to use icons?'
      // },
      {
        type: 'list',
        name: 'iconSet',
        choices: choices,
        message: 'Select the icon set that needs to be generated?'
      }
    ])
    // ↓命令行问答的答案
    .then(async (answers) => {
      const { iconSet } = answers
      // const isOnLine = useType === 'onLine'
      const outputDir = path.resolve(process.cwd(), 'src/components/IconPicker/src/data')
      fs.ensureDir(outputDir)
      const genCollections = collections.filter((item) => [iconSet].includes(item.id))
      const prefixSet: string[] = []
      for (const info of genCollections) {
        const data = await fs.readJSON(path.join(dir, 'json', `${info.id}.json`))
        if (data) {
          const { prefix } = data
          const prefixName = `${ICON_PREFIX}${prefix}`
          const icons = Object.keys(data.icons).map((item) => `${prefixName}:${item}`)

          await fs.writeFileSync(
            path.join('src/components/IconPicker/src/data', `icons.${prefix}.ts`),
            `export default ${JSON.stringify({ name: info.name, prefix: prefixName, icons })}`
          )
          // ↓分类处理完成，push类型名称
          prefixSet.push(prefix)
        }
      }
      console.log(
        `✨ ${chalk.cyan(`[${pkg.name}]`)}` + ' - Icon generated successfully:' + `[${prefixSet}]`
      )
    })
}

generateIcon()
//用于生成 IconPicker 组件 的图标数据源。
//
//   工作原理：
//
//   1. 从 node_modules/@iconify/json（Iconify 图标库）读取所有图标集合列表
//   2. 命令行交互让你选择一个图标集（如 Material Design Icons、FontAwesome 等）
//   3. 把选中的图标集解析成列表，写入 src/components/IconPicker/src/data/ 目录
//
//   生成的示例文件： src/components/IconPicker/src/data/icons.ic.json.ts
//
//   触发方式：
//
//   pnpm icon
//
//   为什么需要它：
//
//   IconPicker 组件（图标选择器）需要预先知道有哪些图标可供选择。如果图标数据文件不存在或过期，IconPicker 里就看不到图标列表。当你想增加新的图标库到选择器时，跑 pnpm icon 重新生成即可。
