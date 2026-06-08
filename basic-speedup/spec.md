从项目配置看，这套格式化规范栈：

    Prettier（代码美化）
    - 包里有 lint:format: prettier --write "src/**/*.{js,ts,json,tsx,css,less,vue,html,md}"
    - 所有支持的类型都走 Prettier 格式化
    - 你之前看到文件多行变单行，就是 Prettier 在提交时或写入时自动修正的

    ESLint（代码质量）
    - lint:eslint: eslint . --fix "src/**/*.{js,ts,tsx,vue,html}"
    - 负责检查 JS/TS 语法规范问题

    StyleLint（样式规范）
    - lint:style: stylelint --fix "**/*.{vue,less,postcss,css,scss}"
    - 检查 CSS/Less 写法规范

    Husky + lint-staged（提交前自动检查）
    - prepare: husky install
    - 提交时自动跑 lint-staged，只检查本次改动的文件，不会全量扫描

    实际影响：
    - 你改完文件保存时，Prettier 会自动调整格式（缩进、换行、引号等）
    - 提交时 lint-staged 会拦截不规范的代码
    - 如果想跳过某些文件的格式化检查，可以在 .prettierignore 或 .eslintignore 里配置排除项
