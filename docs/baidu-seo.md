# 百度收录与生产抓取监测

## 发文后的自动检查

Pages CMS 保存正式文章后，Astro 会从公开文章生成静态正文、馆藏链接、RSS、canonical 和 Sitemap。配对文章使用各自的 `translationId` 生成语言链接。草稿不会生成文章路由。文章日期取自编辑字段，当前 Sitemap 省略可选的 `lastmod`。实质修订文章时，作者可填写准确的 `updatedDate`，该日期会进入文章的结构化数据。

现有 CI 在每次 PR 和主分支更新时执行 `npm test`。SEO 回归对照 CMS 元数据和最终 HTML，检查草稿、Sitemap 成员、重复 URL、主要页面标题及描述、文章 H1、正文、文章日期、canonical、真实译文、首页到馆藏及馆藏到每篇文章的链接。构建原有的站内链接、图片、脚注和分享检查继续执行。Workers 静态响应头按主机名为该项目的 workers.dev 入口和版本预览设置 noindex。订阅结果页和中英文 404 使用页面级 noindex。

## 生产观测

进入仓库 Actions → **Production SEO health**，打开一次运行的 Summary。定时观察每天 03:43 UTC（北京时间 11:43），GitHub 队列可能延迟。手动选择 **Run workflow** 可重测；勾选 **full_audit** 增加两种爬虫 UA、全部公开中文文章、栏目入口、根域和 www 跳转、双语 RSS、订阅结果、DNS、TLS 和缺页对照。同仓库中修改监测脚本或工作流的 PR 也会执行完整观测，数据来自当时的正式站。站点的生产服务是 Cloudflare Workers 静态资产；现有仓库未验证能可靠报告其生产部署成功的 GitHub deployment 事件。文章热门榜另有独立的 GitHub Pages 发布流程。

探针分开读取 HTTP 状态、跳转链、内容类型、网页或 XML 正文。成功需符合预期页面、canonical 和索引规则。请求串行，间隔至少 600 毫秒，单跳超时 12 秒。日常检查对一般失败至多再试一次。收到 429 即停止余下请求。同类请求反复遇到 Cloudflare Challenge 时，余项记为未测。在 **Summary** 的 **Cloudflare challenges** 可查看受影响的路径、请求标记和对应 Ray ID，并在 Cloudflare Security Events 追查拦截原因。**Requests skipped** 列出未发出请求的路径及原因。读到正文或 XML 后发现的校验异常会列在 **Other check failures**。

站点监测只需要仓库读取权限。每日首次普通故障记入摘要，同一故障连续两次出现或发现关键索引指令异常时触发一次失败通知；持续故障和恢复状态列在摘要中。绿色作业图标也可能表示已完成观测或已报告既有故障，站点结论请读 Summary。上次故障和最近测得的文章数使用分支隔离的 Actions 缓存保存。缓存遭清理时重新建立基线。没有获取到 XML 时，数量显示为未测。PR 的观测不更新生产基线。监测独立于生产部署。

## 百度后台与可选主动推送

已验证站点并获得 Sitemap 权限的作者，可在「资源提交 → 普通收录 → Sitemap」添加一次扁平文件。平台显示文件已接受后，分别查看处理记录、抓取诊断和索引量。未决定是否实名认证时，可以继续使用全部仓库功能。[普通收录](https://ziyuan.baidu.com/linksubmit/index) · [可提交的扁平文件](https://reasonforhim.com/sitemap-0.xml) · [格式和配额说明](https://ziyuan.baidu.com/college/articleinfo?id=3076) · [索引量](https://ziyuan.baidu.com/indexs/)

本项目未接入百度推送 API。公开文档提供验证站点、token、当天剩余配额和错误类型。实际端点、站点授权和配额以账号内显示为准。当前只需维护同一份扁平 Sitemap。若作者今后取得授权并选择主动推送，实施时应满足以下条件。[百度普通收录手册](https://ziyuan.baidu.com/college/courseinfo?id=267&page=2)

- 开关默认关闭。只在显式启用且 GitHub Actions Secret 已配置时启动，日志中只记录结果和数量。首次全量提交须由作者单独手动触发，并按当日配额分批。
- 日常候选取自正式中文版，按正文及有意义的编辑字段计算修订标识。上线后读取正式 canonical 和正文，核对部署版本；部署延迟时排队等待下次检查。
- 每个 URL 单独确认受理，按 canonical 和内容修订保存持久账本。超额时停止，鉴权错误时暂停，网络或部分失败保留待处理；响应丢失单列为待核对。只有百度确认对应 URL 受理后才写成功记录。推送结果和百度索引量分别统计。

仓库未配置 Bing IndexNow。它可缩短参与引擎发现变更的时间。以本站更新频率，可待有单独的 Bing 时效需求时再接入。百度未列入当前参与引擎清单。[IndexNow 参与引擎](https://www.indexnow.org/searchengines.json)

## 核对 Cloudflare 拦截

打开 Cloudflare 并选择 reasonforhim.com，在 Security Events 按监测摘要的时间、Ray ID 查找操作、触发服务和规则。查百度时先按域名和 User Agent 筛候选，再用对方 IP 的反向 DNS 和正向回查，以及可用的 Verified Bot 标记核对身份。对照 Security Analytics 中处理成功的请求。Free 的事件视图只有采样日志。官方目前列出的 Security Events 保留期为 31 天，Analytics 保留期随套餐和数据集变化。[Cloudflare 控制台](https://dash.cloudflare.com/) · [事件与保留期限](https://developers.cloudflare.com/waf/analytics/security-events/) · [百度蜘蛛识别方法](https://help.baidu.com/question?class=476&id=3001&prod_id=99)

如证实某条规则误拦真实百度蜘蛛，保留事件时间、服务、规则 ID、路径和响应，向作者提交针对该规则的最小变更及回退方案。普通 Bot Fight Mode 不支持用 WAF Skip 规则创建例外。保留生产安全配置直至有证据且作者批准。[Cloudflare Bot Fight Mode](https://developers.cloudflare.com/bots/get-started/bot-fight-mode/)

## 停用与回退

Actions → Production SEO health → 右上菜单 → Disable workflow，可单独停用监测。若需撤回整项变更，在已合并 PR 上用 Revert 建立回退 PR，审阅后走正常部署流程。回退影响监测、SEO 测试、robots 的第二条 Sitemap 声明和新增的两处索引保护；文章、CMS 数据和现有 Sitemap 路径独立于本次变更。

## GEO 增量基线与维护（核验于 2026-12-01）

正式主分支为 `1c0265c`。百度 SEO [PR #26](https://github.com/cloudzyx123/reasonforhim/pull/26) 尚待审阅，本次从其 `583b3c6` 派生。主分支独有的后续插图提交涉及另外两篇诗页。#26 的日常工作流与本次增量都要进入默认分支后才会按计划运行。生产静态资产由 Cloudflare Workers 提供，仓库中的 GitHub Pages 工作流用于热门榜。[基础 SEO PR #2](https://github.com/cloudzyx123/reasonforhim/pull/2) · [#26 的 CI](https://github.com/cloudzyx123/reasonforhim/actions/runs/46548418854)

| 状态 / 功能 | 已有实现与证据 | GEO 需求及处理 |
|---|---|---|
| EXISTING — REUSE · 搜索发现、索引与语言 | `astro.config.mjs`、`public/robots.txt`、双语 RSS、`Layout.astro`、#2 和 #26 的 SEO 测试 | 保留 sitemap、canonical、hreflang、noindex 与草稿排除。原有 Googlebot、Bingbot、Baiduspider 检查继续覆盖公开路径。 |
| EXISTING — REUSE · 正文提取与运维 | `ArticleLayout.astro` 静态输出 H1、article、引文与脚注；`seo.test.mjs`、构建后链接及脚注检查、#26 生产探针 | 复用站内可达性、404、元数据和链接验证；性能及部署无 GEO 专项缺口。 |
| EXISTING — EXTEND · AI 搜索与检索偏好 | #26 的 `robotsAllows` 与 `seo-health.mjs` 原只检查通用搜索代理 | 复用现有请求，对同一份 robots 响应分代理检查公开路径。搜索抓取被拒时按已有机制告警；用户检索、训练及其他用途记录观测值。 |
| BLOCKED — OWNER ACTION · 边缘防护与训练取舍 | 线上通配放行；Zone 查询 HTTP 403，分析查询 HTTP 401；#26 留有针对不同请求来源的 Challenge 证据 | 真实身份、WAF 及训练意向待核对。见 [所有者事项](../OWNER_ACTIONS.md)。 |
| EXISTING — EXTEND · 归因与 CMS | 原有 `BlogPosting` 有发布者、标题、摘要、语言及日期。桑格和童话两篇正文已有署名、原作链接；`.pages.yml` 与 Collection 缺少对应输入 | 一个可选署名组提供个人原作者、个人译者、原作网址；模板一次读取，同时用于页首及标准 JSON-LD。两个样本只补元数据。 |
| EXISTING — REUSE · 日期、作品及版权 | 原题、原作日期和版权说明已可在相应正文阅读，例如桑格的“原文与延伸阅读”和科学与信仰访谈的“本文原载” | 本站日期继续取现有字段。原作日期、授权与角色复杂时保留编辑说明。没有证据的历史字段留空。 |
| EXISTING — REUSE · 主题发现 | `docs/content-navigation.md`、`src/lib/editorial.ts`、`ArticleLayout.astro` 已按栏目和标签推荐最多三篇，馆藏可查主题 | “科学与信仰”可串联伦诺克斯、理性背后的信心、五位学者访谈；文学栏目已有路易斯、托尔金、麦克唐纳。保留当前入口；未来专题导言须作者审阅。 |
| MISSING — IMPLEMENT · 月度引用基线 | #26 报告只观测 HTTP；`article-popularity.yml` 汇总 Web Analytics 页面加载量 | [基准问题及首轮抽样](geo-benchmark.md)列出 30 道自然问题、2 道品牌题、统一记录表和分母。沿用已有报告，不增设调度。 |
| UNNECESSARY — SKIP · 重新验证、提交与实验协议 | #26 已记录百度提交及未启用的 IndexNow；当前没有新的索引时效需求。Google 未要求 AI 专属文件 | 保留现有接入状态。跳过 llms.txt、全文导出、AI 专属 Markdown、第三方评分及重复专题页。 |

### 爬虫用途与证据

| 服务 | 搜索与索引 | 用户主动访问 | 训练或其他用途 |
|---|---|---|---|
| OpenAI | OAI-SearchBot | ChatGPT-User；提供方说明用户触发的请求可能不适用 robots 规则 | GPTBot |
| Anthropic | Claude-SearchBot | Claude-User；提供方说明这三种代理遵守 robots 偏好 | ClaudeBot |
| Perplexity | PerplexityBot | Perplexity-User；提供方说明用户触发的读取通常忽略 robots | 上述两个代理均未用于基础模型训练 |
| Google | Googlebot；搜索的 AI 功能沿用可索引且可展示摘要的基本条件 | — | Google-Extended 是控制标记，没有单独 HTTP UA，涉及部分其他系统的训练和 grounding |
| Microsoft、百度 | 复用已有 Bingbot、Baiduspider 检查 | — | 不从这些名称推断训练授权 |

用途及 robots 的适用范围按官方文档核对。署名一致性属于有依据的编辑及机器可读性改进。它对本站实际引用率的影响仍待按月观察。目前没有把任何第三方分数作为上线条件。[OpenAI](https://developers.openai.com/api/docs/bots) · [Anthropic](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) · [Perplexity](https://docs.perplexity.ai/docs/resources/perplexity-crawlers) · [Google Search Central](https://developers.google.com/search/docs/appearance/ai-features) · [Google 抓取标记](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers#google-extended) · [Schema.org 译者](https://schema.org/translator) · [作品来源](https://schema.org/isBasedOn)

**生产实测。** 本次普通请求读取到 `User-agent: *` 和 `Allow: /`，只有原有 Sitemap Index 声明。对童话译文分别使用上表六个 AI 搜索与用户访问名称，六次均返回 HTTP 200 且初始 HTML 包含正文，返回的 Ray 均以 SJC 结尾。OAI-SearchBot 样本 Ray 为 `a6319a71eecce16d-SJC`。#26 的 GitHub 出口则曾收到 HTML Challenge。两组观察可同时成立。身份验证、地区差异、边缘规则及第三方作品的训练许可不能从这些 GET 推导。[线上 robots](https://reasonforhim.com/robots.txt) · [样本译文](https://reasonforhim.com/zh/three-objections-to-fairy-tales-and-cs-lewiss-response/) · [#26 生产观测](https://github.com/cloudzyx123/reasonforhim/actions/runs/46548418812)

### 平时怎样查看和处理

- 正常文章继续按现有流程发布。原作者或译者个人姓名、原作链接确有依据时可选填一次；多人、机构、编译、校订及授权限制沿用正文说明。没有确认的信息可留空。桑格的校订方沿用正文署名，童话文的原作者是 Joe Rigney。旧稿无须逐篇补录。原作网址仅接受完整 HTTP(S) 地址。[Astro 内容集合](https://docs.astro.build/en/guides/content-collections/)
- 在 Actions → **Production SEO health** → 运行 → **Summary** 看每个标记允许的公开路径数；失败行给出首个受影响路径。监测重用普通请求取得的 robots，无新增外部 GET。检索或训练标记的结果可供核对政策；已确认搜索代理被误禁须检查 robots 的具体分组。普通文章缺少可选署名不产生错误。发现真实内容角色不一致时修正相应元数据。
- 上述 Summary 提供月度抽样入口。Cloudflare Web Analytics 的热门榜只有页面加载量；当前运行未获引荐分解或可验证爬虫记录。Google Search Console 的 Web 搜索表现含 Google AI 搜索流量；它不能给出本站跨平台引用率。Bing Webmaster Tools → **AI Performance** 如有可见数据，可按月记录引用次数和被引 URL。百度后台搜录数据沿用原有流程。当前会话没有这三个站长后台的相应私有报表，账号验证状态未推断。[Google 计量说明](https://developers.google.com/search/docs/appearance/ai-features) · [Bing AI Performance](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview) · [Cloudflare 指标](https://developers.cloudflare.com/ai-crawl-control/features/analyze-ai-traffic/)
- 可随时暂停月度抽样或留空新文章的署名组。要单独撤回 GEO 增量，在 **GEO PR** 上执行 Revert 并按原流程部署。若合并后已有新文章填过署名，保留其源文件里的信息供日后恢复。若只需停用整个生产探针，使用上文的 Disable workflow；这也会暂停原有 SEO 观测。
