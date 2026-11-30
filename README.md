# 未完. / Still Becoming

一个以阅读和写作为中心的个人网站。页面结构已确定，继续使用 Astro、TypeScript、Tailwind CSS 和 Markdown / MDX。公开站点通过 GitHub Pages 构建发布；本地工作稿保持私有。

日常只需按 [简短使用指南](docs/DAILY-WRITING.md) 导入、写作、预览和审核。本阶段功能开发已收尾。

## 开始写

```sh
npm ci
npm run dev
```

打开 [本地预览](http://127.0.0.1:4321/)。推荐 Node 24，项目内已提供开发运行时。

```sh
npm run new -- devlog my-note --title "今天想留下的记录"
```

将 `devlog` 换成 `thought`、`retrospective` 或 `learning`，分别创建个人随想、项目复盘与学习记录。直接编辑生成的 Markdown；没有默认日期，也没有自动撰写个人感受。

## 只记住两个区域

- `src/content/`、`content-media/`、`private/`：本地工作稿、原始图片与补充资料，全部被 Git 忽略。
- `published/`：经过本人审核、明确导出的公开副本；生产构建只读取这里。

本地稿即使被误改成 approved，也不会自动进入生产构建或 Git。审核导出后继续编辑本地稿，也不会静默改动已审核副本。

在新电脑上运行 `npm run dev` 会从公开副本补齐缺少的本地文件，不覆盖已有工作稿。Git 不备份被忽略的本地稿，请将这些目录保存在自己的私人备份中。

## 审核一次，再导出

在浏览器读完正文，核对日期、事实、图片和公开范围，删除未填写标记后：

```sh
npm run approve -- article my-note-zh --reviewed
npm run build
npm run preview
```

该命令只导出一份审核副本，不部署、不提交 Git、不修改原稿。文章需要真实发表日期；有未填写章节或尚未审核的关联项目时会停止。项目可用 `project`，独立节点可用 `moment`。

项目档案按六段故事展开，截图、重要节点和相关文章分别归入对应章节。完整方法见 [写作与审核指南](docs/CONTENT-GUIDE.md)。跨项目素材按 [统一日志格式](docs/CROSS-PROJECT-LOGS.md) 写入 Markdown，运行 `npm run import:logs -- /path/to/logs --dry-run` 查看导入计划，再去掉 `--dry-run` 导入。重复版本跳过，人工写过的稿件不会被覆盖；全部等待本人审核。本机的项目资料清单位于 `private/notes/CONTENT-INBOX.md`，事实来源位于 `private/notes/SOURCES-LOCAL.md`；这两份本地笔记不会进入公开仓库。

## 灵感留在 Lab

Idea Garden 使用现有 Lab 与 Markdown，每个念头有一份笔记；来源、构想、期望体验与后续思考按需补写。使用 `npm run new -- idea my-idea --title "原始名称"`，五类、五阶段与参考资料字段见 [灵感花园使用方法](docs/IDEA-GARDEN.md)。没有截止日期或完成率，空白字段自动隐藏，新稿继续等待人工审核。

## Timeline 不需要重复维护

Journal 的真实发表日期、Dev Log 的真实发生日期、项目的开始时间和 `milestones` 会自动进入 Timeline。项目的重要节点只在项目 Markdown 中写一次，同时出现在项目页与全站时间线。只知道年份或年月时保留该精度，不自动填今天。

## 检查

```sh
npm run check
npm test
npm run build
npm run verify:build
npm run verify:repo
```

- 类型、内容、日期、关联和截图文件检查。
- 独立临时构建验证生产输出、RSS、子路径和隐私边界。
- Git 提交前检查暂存内容，推送前检查历史；强制加入被忽略的草稿也会被拦截。
- 安装依赖时自动启用本仓库 `.githooks`；已有自定义 hooks 会保留并提示合并。

不能绕过 hooks 或强制上传整个工作目录；公开仓库只使用此审核流程生成的内容。检查发现历史中已有私密文件时应停止推送，删除当前文件不能清除旧 Git 历史。

## 运行与部署

`npm run dev` 只监听本机；终端保持运行即可预览，手动运行时用 Ctrl+C 结束。

GitHub Actions 在 main 更新或手动触发时检查、构建，并通过 Pages 发布。发布任务须启用仓库变量 `ENABLE_PAGES_DEPLOY=true`；域名与子路径从 GitHub Pages 配置读取，不必重复维护。只有 `published/` 中的审核副本会进入线上页面。

站点配置与更新方法见 [GitHub Pages 发布说明](docs/GITHUB-PAGES.md)。本地预览继续使用根路径，不受 Pages 的仓库子路径影响。
