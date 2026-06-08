const toUpperCase = (str) => str.charAt(0).toUpperCase() + str.slice(1)

module.exports = {
  description: 'Create vue view',
  prompts: [
    {
      type: 'input',
      name: 'path',
      message: '请输入路径（Please enter a path）',
      default: 'views'
    },
    {
      type: 'input',
      name: 'name',
      message: '请输入模块名称（Please enter module name）'
    }
  ],
  actions: (data) => {
    const { name, path } = data
    const upperFirstName = toUpperCase(name)

    const actions = []
    if (name) {
      actions.push({
        type: 'add',
        path: `./src/${path}/${upperFirstName}.vue`,
        templateFile: './plop/view/view.hbs',
        data: {
          name,
          upperFirstName
        }
      })
    }

    return actions
  }
}
//项目用了 plop 代码生成器，配置在 plopfile.cjs。跑一下 pnpm p 即可交互式生成。
//
//   使用方式：
//
//   pnpm p
//
//   然后选择生成类型：
//
//   1. 生成组件（component）
//
//   选择 Create vue component → 输入组件名（如 MyTable）→ 自动创建：
//
//   src/components/MyTable/
//   ├── src/MyTable.vue    # 组件模板
//   └── index.ts           # 导出文件
//
//   2. 生成页面（view）
//
//   选择 Create vue view → 输入路径（默认 views）→ 输入模块名（如 MyPage）→ 创建：
//
//   src/views/MyPage.vue
//
//   或者输入路径 views/Example，模块名 TestPage，则生成 src/views/Example/TestPage.vue。
//
//   ---
//   本质上就是通过 Handlebars 模板（.hbs 文件）预定义了组件/页面的基础结构，省去手动建目录和写样板代码。生成的代码很基础（就是个空壳），拿到后按需往里填业务逻辑。
