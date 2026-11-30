# 日常只做这几步

**Dev Log 保存发生过的事实；Journal 写自己的观察与观点。** 两者仍用 Markdown，放在同一个写作目录，在现有手记页按类型查看。本站功能开发到此结束，之后以记录和写作为主。

1. **带回素材。** 所有项目使用同一份 `templates/cross-project-devlog.md`。同一阶段保持相同 origin / id，修订沿用，别复制原始会话或内部验收报告。

   ```sh
   npm run import:logs -- /path/to/private-logs --dry-run
   npm run import:logs -- /path/to/private-logs
   ```

   重复版本跳过；新版本只更新未被编辑的导入稿。你改过的稿件会保留，候选路径由命令给出，按需人工合并。

2. **读记录，再写观点。** 运行 `npm run dev`，在手记页选择「开发日志」。正文下方有本地思考问题和原始来源。只回答想写的问题，不必凑齐答案。原文、证据、版本和问题保存在 Git 忽略的 `private/`。

3. **想写成文章时，另起一稿。** 将下面的日志 ID 换成导入结果的文件名（去掉 `.md`）：

   ```sh
   npm run expand:log -- import-my-project-stage-zh my-article --title "我想写的主题"
   ```

   新稿是 Journal；原 Dev Log 不变。事实底稿已带入，个人起因、观点与回看由你亲自写。后续导入不会改动这篇文章。也可直接用 `npm run new -- thought my-note --title "随想"` 从空白开始。

4. **审核后才导出。** 调整标题与摘要，写完或删去空章、TODO，核对事实、图片和公开范围。`occurred` 是真实开发日期（可只知年月）；`date` 是你确认的发表日期，二者不要互相替代。未填字段会隐藏。

   ```sh
   npm run approve -- article my-article-zh --reviewed
   npm run build
   npm run verify:build
   ```

   Dev Log 与 Journal 都用这套审核命令。关联项目须先审核；来源日志可以保持私有，公开文章不会链接未审核的来源。导出只生成公开副本，不提交或部署。

本地稿、原图和 `private/` 不进 Git，请一起做私人备份。每次正式交付前可运行 `npm run check && npm test && npm run verify:repo`。详细格式与冲突处理见 [统一日志协议](CROSS-PROJECT-LOGS.md)，平时不用改网站代码。
