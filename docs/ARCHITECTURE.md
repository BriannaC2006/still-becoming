# 固定结构与内容边界

页面保持 Home、Projects、Journal、Timeline、Lab、About 及其中英版本，不新增后台。

## 一份本地稿，一份公开副本

- `src/content/`：本地写作区，Git 忽略；dev 从这里读取。
- `content-media/`：原始截图，Git 忽略。
- `private/`：来源与待补清单，Git 忽略。
- `published/content/`、`published/media/`：显式审核导出的公开副本；生产构建只读取这里。

开发和生产使用相同的 Content Collections schema，但使用不同数据根目录。准备本地环境时，只从公开副本补齐缺少的文件，不覆盖已有稿件。这样无需合并复杂的稿件版本，也不会因误改 frontmatter 而发布本地稿。

审核副本必须明确为非草稿、已审核、非占位。导出过滤私人元数据和编辑注释，关联目标必须已审核；构建和 Git guard 再次校验。没有从本地稿自动同步到公开副本的后台任务。

## 阅读关系

文章与项目的关联可以在任一侧填写。项目 started、milestones、Journal 的 date 与 Dev Log 的 occurred 自动汇总为 Timeline；项目节点只维护一次。独立 moment 只用于尚未在项目或文章中记录的事件。时间保留原始精度，没有日期的记录单列。

写作模板统一进入 Journal，用四种 format 区分开发日志、随想、复盘与学习笔记，不新增栏目。

## Git 与资源

公开仓库保存实现代码、空白模板与审核副本，不保存本地写作资料。pre-commit 校验暂存字节，pre-push 校验历史；GitHub Actions 同时检查并构建。公开资源不能指向仓库外的符号链接。

public 仍只用于已经可公开的固定品牌资产。待审核图片放在 content-media，只有明确审核导出后才进入 published/media。

日常使用见 CONTENT-GUIDE.md；本地资料清单位于 private/notes/。不自动部署、不接入新服务。

## 项目叙事与阶段素材

项目正文保持六段普通 Markdown / MDX 二级标题。ProjectStory 接收 Astro 已渲染的正文后识别章节，加入同一项目元数据中的节点、截图与公开入口，以及双向关联的手记；不另存一套页面内容。旧自由正文仍可渲染。本地空章提示与待补清单不进入生产输出。

跨项目交换使用 `still-becoming/devlog-v1`。导入器只接受受限的 Markdown 结构，按稳定来源身份和内容指纹增量处理；只在原导入稿未被编辑时更新。人工改稿、新旧冲突及原始来源保存在本地，绝不写 published。导入注册表、版本原文、来源证据和接收时间位于 Git 忽略的 private/imports；发生日期不自动成为文章发表日期。

审核导出、公开快照检查、Git暂存/历史检查与正式产物检查均复用公开文本保护规则。常见占位、本机路径、内部备注与凭证格式会被阻止；个人信息、素材权限与事实含义仍依赖完整人工审核。

## 日常流程收尾

Dev Log 与 Journal 继续共用 journal collection，以 format 区分；现有目录、项目关联、详情、RSS 与 Timeline 明确标记类型，不新增页面。真实发生日期 occurred 与发表日期 date 各自保留。思考问题、输入路径和证据仅用于本地写作，不进入公开快照。

expand:log 生成独立个人草稿，以 basedOn 保留来源联系，原日志和来源快照不变。公开关联只指向已审核源稿；每份内容单独审核。功能开发在本阶段结束，交付入口为 DAILY-WRITING.md。

## Lab 内的 Idea Garden

不增加一级页面或后台。Lab collection 以 kind:idea 区分灵感笔记与已有实验，categories 组织阅读章节；stage 只记录灵感、探索、原型、正式项目、暂时搁置，不携带任务进度或时间要求。

来源、构想、体验与后续思考保留在 Markdown 正文。IdeaNotebook 通过 Astro 渲染后隐藏空章；images、references、relatedIdeas、relatedProjects、relatedPosts 保存真实素材与明确关联。相关灵感支持单侧记录、双侧阅读。无译文时英文目录沿用原始名称与笔记入口。

参考图片复用现有媒体端点与审核复制流程，原图在 content-media/ideas，审核图在 published/media/ideas。内容、图片、关联与 Git 边界继续只接受审核副本，初始灵感稿只存在本地。日常维护见 IDEA-GARDEN.md。
