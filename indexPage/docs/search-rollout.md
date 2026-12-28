# 网站图标、SEO 与 GEO

公开站点：https://xiranya.cn/ 。本次覆盖主站、工具与项目详情页、`/myblogs/`、`/csandbox/`、`/promptup/` 和 `/contenthub/`。

## 图标

`public/favicon.svg` 为 Xiran 品牌标记，ICO 含 16 / 32 / 48 / 64 / 128 / 256 像素，另有 Apple Touch Icon、192 / 512 PNG、manifest 和 1200×630 分享图片。整个域名使用统一图标。

可在 Windows + Pillow 环境运行 `python scripts/generate-brand-assets.py` 重新生成素材。

## SEO

- 构建生成各页独立标题、描述、canonical、Open Graph、Twitter Card 和 JSON-LD。
- 首页与目录页含可直接读取的正文、导航与工具链接；详情页的嵌套 HTML 使用显式标记替换。
- 主 sitemap 当前包含 16 条公开入口与详情页；博客 `/myblogs/sitemap.xml` 当前含 33 条文章、分类和标签页。robots 声明两份地图。
- 未完成教程、账户页面及私人日记、纪念页、云盘、监控不加入公开检索索引。
- sitemap 的更新时间取真实内容日期，不用每次构建时间伪装内容更新。
- Bing 验证标签必须保留在首页 head 中。

博客源码为 `Xiranwuxianxi/Mysimpleblog`，本次本地工作副本在 `E:/InPageAllproject/.site-work/Mysimpleblog`。

独立静态工具在生产服务器上的入口不由本仓库构建，可用 `.github/deploy/subsite-seo.py` 维护图标、canonical、描述与 JSON-LD。执行时必须提供站点根路径与备份路径，先不带 `--apply` 检查，再带 `--apply` 更新。脚本不改应用 JS/CSS。

## GEO

- `/llms.txt`：主站公开内容和规范链接索引。
- `/llms-full.txt`：工具与项目信息及博客索引入口。
- `/myblogs/llms.txt`：已公开文章的标题、摘要和原文链接。
- `/myblogs/llms-full.txt`：非草稿文章正文，保留作者、发布日期和原文地址。
- 主站目录使用 CollectionPage / ItemList，博客使用 BlogPosting，工具详情使用 SoftwareApplication。
- `llms.txt` 仅是机器可读的辅助索引；AI 平台是否发现或引用内容不能由该文件保证。基础可抓取性、真实内容和准确来源仍是重点。

官方资料：[Google AI 搜索优化](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)、[OpenAI 爬虫说明](https://developers.openai.com/api/docs/bots)、[IndexNow](https://www.indexnow.org/documentation)。

## 提交

Google Search Console、Bing Webmaster Tools 与 Yandex Webmaster 已验证主站；2026-12-28 分别提交了主站和博客两份 sitemap。后台处理和最终收录有延迟。Yandex 的根目录验证文件必须保留。

运行 `npm run submit:indexnow` 前需先构建与上线。脚本检查线上所有权文件后，合并主站和博客地图的公开 URL，向官方 IndexNow 端点提交；200 / 202 仅表示接收，不代表收录。

2026-12-28 已向 IndexNow 官方端点提交去重后的 48 条公开 URL，返回 HTTP 202（接收并等待处理）。

百度已验证，但当前 sitemap 配额为 0；手动链接提交遇到安全验证码。360 和神马的 Gmail 注册表单已准备，仍需用户设置密码、完成验证并确认协议。搜狗当前注册页仅提供手机号与短信验证，Gmail 不能直接注册。不能把已打开页面视为提交完成。

## 验证

`npm run test:seo`、`npx eslint scripts/`、`npm run build`。生产内容构建需设置 `PRERENDER_API_BASE` 为可访问的公开 API 源。

博客使用 `ASTRO_TELEMETRY_DISABLED=1 npx astro check` 和 `npm run build` 检查；所有 sitemap URL 应有对应静态 HTML。

纯前端发布的提交消息可加 `[frontend-only]`，以跳过部署时的后端重启；CI 中后端测试和镜像检查仍执行。
