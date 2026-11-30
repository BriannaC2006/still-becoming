# GitHub Pages 发布

站点仓库：<https://github.com/BriannaC2006/still-becoming>  
Pages 地址：<https://briannac2006.github.io/still-becoming/>

## 发布范围

首次发布仅包含现有网站结构与品牌。所有未审核的项目、开发记录、灵感与参考图片继续留在本地；不要为了填满线上页面而修改草稿的审核标志。

生产构建只读取 published/content 与 published/media。src/content、content-media、private、archive、dist、node_modules 与本机环境变量不提交。Git hooks、Actions 和生产产物检查继续保护这一边界。

## 以后更新内容

1. 继续按 [日常指南](DAILY-WRITING.md) 在本地写作和预览。
2. 亲自审核后，用现有 approve 命令生成一份 published 副本。该命令自身不会上线。
3. 运行 `npm run check && npm test`。确认 Git 暂存区只有需要公开的文件。
4. 提交并推送到 main。Publish to GitHub Pages 工作流会重新检查、构建并更新站点。失败时线上仍保留先前成功版本。

临时关闭自动部署时，将仓库 Actions 变量 ENABLE_PAGES_DEPLOY 设为 false；重新启用后可从 Actions 手动运行 Pages 工作流。草稿保护与这个开关独立，打开部署开关不会审核任何内容。

## 地址与本地预览

GitHub Pages 的发布来源使用 GitHub Actions。工作流通过 configure-pages 读取真实 origin 与 base_path，用于 Astro 链接、RSS、canonical 与 sitemap。

本地运行 `npm run dev` 仍使用 <http://127.0.0.1:4321/>。若要在本地检查 Pages 的生产子路径，可以运行：

```sh
SITE_URL=https://briannac2006.github.io BASE_PATH=/still-becoming npm run build
npm run verify:build
```

不要上传整个工作目录或镜像推送 Git 的内部引用。只推送命名分支；本地稿与原图另做私人备份。
