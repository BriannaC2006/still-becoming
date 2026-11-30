# 日常写作：写、读、审核

日常步骤见 [简短使用指南](DAILY-WRITING.md)。Dev Log 记录事实与过程，Journal 记录个人观察与观点；用 format: devlog 区分，在现有手记页按类型浏览。

网站结构已经固定。平时只需要编辑 Markdown，不必维护任务面板或数据库。

## 写一份本地稿

```sh
npm run new -- devlog my-note --title "一段真实的开发记录"
```

四份模板共用写作目录，在页面上按记录类型区分：

| 模板 | 内容 |
| --- | --- |
| devlog | 开发日志：实际变动、问题、取舍与下一步 |
| thought | 个人随想：由自己写感受，不要求结论 |
| retrospective | 项目复盘：区分事实、当时判断与今天的看法 |
| learning | 学习记录：问题、来源、理解与仍待验证之处 |

文件在 `src/content/journal/`。它是 Git 忽略的本地稿。`--project my-project-zh` 可以关联一个现有项目，不需要时省略。英文稿使用 `--lang en`，并亲自填写译文。

所有新稿默认待审核，不填写虚构日期。`templates/` 也保留普通 article、project、moment 和 idea 模板供直接复制。模板中的 TODO 注释帮助识别未写完的内容，完成后删除。

## 在现有项目档案里继续写

项目保存在 `src/content/projects/`。正文按六个二级标题写：故事的起点、从想法到现实、一路上的选择、我学到了什么、现在的样子、故事还在继续。英文标题及新稿结构见 `templates/project.md` / `src/lib/project-story.mjs`。章节内用三级标题；不要把六个章节标题放进引用、代码或组件内部。开始时间不确定时留空，状态不确定时用 unknown。

截图自动放在「现在的样子」，重要节点自动放在「一路上的选择」，相关文章自动放在「故事还在继续」。文字只需写一次。已确认的公开入口可填 `links: [{label: 项目网站, url: https://example.org}]`；私人工作区地址不要填写。

本地空章会显示写作提示，生产页面不显示提示、空章或未知状态。暂不公开的章节可以删掉（包括 TODO），不必为了凑齐结构编造经历。个人动机与反思保留给本人；事实记录不能替代个人感受。Markdown 与 MDX 都通过 Astro 渲染，已有自由正文仍可阅读。

一个重要节点只写一次：

```yaml
milestones:
  - id: a-real-turning-point
    title: 这次真实发生的变化
    date: null
    kind: milestone
    summary: 自己填写真实摘要。
```

`date` 可为真实的 `"YYYY"`、`"YYYY-MM"` 或 `"YYYY-MM-DD"`，不确定时保持 null。`kind` 可为 milestone、decision 或 growth。项目页与 Timeline 会读取同一段数据，无须另建一条相同事件。

开发日志用 `occurred` 保留阶段真实发生日期，`date` 单独表示发表日期；个人手记按发表日期。二者在审核导出后分别按这些时间自动进入生产 Timeline。不属于单个项目的重要记录仍可使用 moment；不要再复制已经在项目或文章中记录的同一节点。

## 真实图片

将原图放在 Git 忽略的 `content-media/projects/<project>/`，在对应项目中引用：

```yaml
screenshots:
  - src: /media/projects/my-project/actual-screen.jpg
    alt: 描述真实画面中的内容
    width: 1280
    height: 900
    caption: 说明真实版本、样本数据和使用范围。
```

首页与项目页会使用同一张图片。没有可靠归属的截图就留白，不用其他作品或生成图代替。

待审核图片不要放进 `public/`。公开使用前核对画面里的个人信息、第三方素材和许可范围。素材是否可公开不能只靠项目能够运行来判断。

## 读一遍本地预览

```sh
npm run dev
```

本地预览包含 `localPreview: true` 的工作稿。检查文字、链接、手机布局和图片，再补上真实日期。个人动机、感受与反思应由本人填写。

本机补充资料在 `private/notes/CONTENT-INBOX.md`，来源在 `private/notes/SOURCES-LOCAL.md`。这些是私人编辑资料，不会进入 Git 或生产页面。

## 明确审核后导出

```sh
npm run approve -- article my-note-zh --reviewed
```

这表示本人已经核对该稿的事实、日期、正文、图片和公开范围。命令将审核内容复制到 `published/content/`，图片复制到 `published/media/`；去除私人元数据和 HTML 编辑注释。原稿不变，不会自动部署或提交。

项目用 `project`，独立节点用 `moment`。关联目标需要先有审核副本，避免把私人项目名称通过关系泄露。没有写完的 TODO、占位文字或无日期文章会被拒绝。

只有 `published/` 会被生产构建读取。修改本地稿不会更新公开副本，直到下一次显式审核导出。换一张已审核图片时使用新文件名，保留版本可辨认性。

然后检查正式结果：

```sh
npm run build
npm run verify:build
npm run preview
```

此时预览的是正式输出，只包含审核副本。RSS、Timeline、详情和关联均来自这些副本；不会从本地稿取内容。

## 将开发记录扩写为个人文章

`npm run expand:log -- <日志文件ID> <新文章slug> --title "标题"` 会创建独立的个人草稿，保留事实底稿，并把个人观点的空间留给本人。原日志不改动；新文章不随之后的来源更新而变化。二者各自审核，未审核来源的联系只保留在本地，不进入公开副本。

## 来自其他项目的阶段素材

按 [跨项目日志约定](CROSS-PROJECT-LOGS.md) 生成普通 Markdown，再运行 `npm run import:logs -- /path/to/logs --dry-run` 预览与去掉 `--dry-run` 导入。导入只生成本地待审核 Journal 草稿；重复版本跳过，人工改过的稿件保留，新版本作为私人候选等待合并。来源与原文保存在 Git 忽略的 `private/imports/`。不得直接导入原始会话或内部验收报告。

## Git 边界

本地稿、原始图片、编辑笔记、第一阶段存档和 dist 都被 Git 忽略。提交前检查真实暂存内容，推送前检查 Git 历史；即使用 `git add -f` 加入草稿也会被阻止。`npm run verify:repo` 可手动检查。

不要绕过 hooks。若历史中已出现私密文件，停止推送并单独处理历史；删除当前版本不足以清除历史。公开仓库只保存经过检查的实现、模板与审核副本。

在新电脑运行 dev / check 前会恢复缺少的已审核工作副本，不覆盖已有草稿。Git 不保存本地稿，请另做私人备份。整个流程不需要新的页面、后台、数据库或付费服务。
