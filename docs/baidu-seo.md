# 百度收录与生产抓取监测

## 发文后的自动检查

Pages CMS 保存正式文章后，Astro 会从公开文章生成静态正文、馆藏链接、RSS、canonical 和 Sitemap。配对文章使用各自的 `translationId` 生成语言链接。草稿不会生成文章路由。文章日期取自编辑字段，当前 Sitemap 省略可选的 `lastmod`。实质修订文章时，作者可填写准确的 `updatedDate`，该日期会进入文章的结构化数据。

现有 CI 在每次 PR 和主分支更新时执行 `npm test`。SEO 回归对照 CMS 元数据和最终 HTML，检查草稿、Sitemap 成员、重复 URL、主要页面标题及描述、文章 H1、正文、文章日期、canonical、真实译文、首页到馆藏及馆藏到每篇文章的链接。构建原有的站内链接、图片、脚注和分享检查继续执行。Workers 静态响应头按主机名为该项目的 workers.dev 入口和版本预览设置 noindex。订阅结果页和中英文 404 使用页面级 noindex。

## 生产观测

进入仓库 Actions → **Production SEO health**，打开一次运行的 Summary。定时观察每天 03:43 UTC（北京时间 11:43），GitHub 队列可能延迟。手动选择 **Run workflow** 可重测；勾选 **full_audit** 增加两种爬虫 UA、全部公开中文文章、栏目入口、根域和 www 跳转、双语 RSS、订阅结果、DNS、TLS 和缺页对照。同仓库中修改监测脚本或工作流的 PR 也会执行完整观测，数据来自当时的正式站。站点的生产服务是 Cloudflare Workers 静态资产；现有仓库未验证能可靠报告其生产部署成功的 GitHub deployment 事件。文章热门榜另有独立的 GitHub Pages 发布流程。

探针分开读取 HTTP 状态、跳转链、内容类型、网页或 XML 正文。成功需符合预期页面、canonical 和索引规则。请求串行，间隔至少 600 毫秒，单跳超时 12 秒；日常检查对一般失败至多再试一次。收到 429 即停止余下请求。同类请求反复遇到 Cloudflare Challenge 时，余项记为未测。结果中的 Ray ID 可用于查找安全事件。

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
