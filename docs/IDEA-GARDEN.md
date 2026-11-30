# 在 Lab 里养一份灵感集

Idea Garden 是现有 Lab 的一部分。每个念头是一份 `src/content/lab/<slug>-zh.md`，这里是 Git 忽略的本地稿，不要求变成项目，也没有截止日期或完成率。

## 留下与补写

```sh
npm run new -- idea my-idea --title "保留我原本的名字"
```

只想留下名字时，其他字段保持空白即可。正文的四个二级标题分别留给「灵感来源」「初步构想」「希望实现的体验」「后续思考记录」；空章自动隐藏。后续思考直接续写在同一文件，可以用三级标题保留不同阶段的文字，只在确实知道时注明日期。

## 五类与五个阶段

`categories` 可填写一个或多个分类，初步归类允许随时调整；留空会放入未归类的章节。

| 值 | 分类 |
| --- | --- |
| art-digital | 艺术与数字体验 |
| music-sensory | 音乐与感官交互 |
| emotional-spaces | 情绪与精神空间 |
| education-knowledge | 教育与知识 |
| personal-tools | 个人效率与工具 |

`stage` 只表达现在的状态，不代表承诺：seed（灵感）、exploring（探索）、prototype（原型）、project（正式项目）、shelved（暂时搁置）。改成 project 不会自动建项目，也不会生成执行计划。

## 图片、资料和连接

原始参考图片放进 Git 忽略的 `content-media/ideas/<slug>/`。不要把未审核素材放进 public。示例格式仅说明字段，填写自己的真实资料：

```yaml
images:
  - src: /media/ideas/my-idea/reference.jpg
    alt: 对真实参考画面的描述
    width: 1200
    height: 800
    caption: 自己核实的作者、出处与使用范围
references:
  - label: 一份真实参考资料的名称
    url: https://example.org/reference
relatedIdeas: []
relatedProjects: []
relatedPosts: []
```

三个关联数组填写本站对应内容的文件 ID，不含 `.md`。相关灵感只在一侧填写即可，在另一份笔记里也能看到连接。相关项目不会自动猜测；较长的后续思考可写成 Journal，再填入 relatedPosts。没有真实资料或尚不清楚关联时保留空数组。

只使用自己有权公开的参考图片，图注保留来源。外部资料链接须为公开 HTTPS 地址，不包含私人链接、账号或密钥。

## 预览与审核

`npm run dev` 后打开 Lab。原始名称保持不变；尚无英文稿时，英文 Lab 可以读原语言的名称与笔记，不自动编造译文。

全部新稿默认 `draft: true` / `reviewStatus: pending` / `localPreview: true`。本地可展开补写清单；生产页面只显示已经填写并审核的内容。

准备公开某一页时，完整阅读文字、参考资料、图片和连接，删除 `<!-- TODO: idea-review -->`，再运行：

```sh
npm run approve -- idea my-idea-zh --reviewed
npm run build
npm run verify:build
```

关联的灵感、项目和文章须先有审核副本。首次建立一组连接时，可以先不填关联，逐页审核后再补充连接并审核导出。审核图片只复制已引用的部分，原稿保持私有；此命令不提交、不部署。只留下名称的灵感也可以继续保留草稿，无需为公开填满所有栏目。
