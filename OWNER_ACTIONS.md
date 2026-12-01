# 仅需网站所有者处理的事项

本次有两项一次性核对。两项都不阻塞 GEO 代码审阅、构建或日常发文。

| 优先级 | 事项与原因 | 完成标准 | 后续自动化 |
|---|---|---|---|
| P0 | 核对 Cloudflare 是否拦截真实 AI 搜索爬虫。现有凭证查询本站 Zone 得到 HTTP 403，查询 Web Analytics 得到 HTTP 401。公开探针只能给出特定出口的结果。 | 留下选定时间窗、主机、爬虫身份依据、路径和响应；如命中防护，记下规则及动作。看不到记录时写“该窗口未取得可验证样本”。 | 现有探针可继续自动检查公开规则。只有后续确有可读取的已验证活动数据，才接入真实流量统计。 |
| P0 | 确认训练抓取偏好。公开文件的通配规则放行，译文涉及第三方权利，本次未找到所有者针对训练的明确指示。 | 记录本人作品和第三方作品分别适用的范围，以及依据不足时的处理方式。可以明确选择暂不调整技术配置。 | 有书面决定后可按批准的路径和代理增加回归样例，配置变更单独审阅。 |

### 在 Cloudflare 核对访问记录

1. 登录 Cloudflare → 选择账户与 **reasonforhim.com** → **AI Crawl Control → Overview**。记下 Managed robots.txt 状态。在 **Crawlers** 查看 OAI-SearchBot、Claude-SearchBot、PerplexityBot 的当前动作与活动；在 **Metrics** 按主机和最近七天查看成功、失败及状态码。记录套餐实际显示的字段。[AI Crawl Control 指引](https://developers.cloudflare.com/ai-crawl-control/features/analyze-ai-traffic/)
2. 同一区域打开 **Security → Analytics → Events**，按时间、Host 和 Ray ID 定位事件。对照 **Security → Security rules** 的相关 WAF、速率规则及 **Security → Settings** 的机器人防护设置。使用平台的已验证身份信号或服务商提供的验证资料区分真假请求。此前 #26 的挑战 Ray 可在其 Actions 日志中找到。只需核对当前状态；如确认误拦，把事件和规则编号交给维护者，具体更改另行审阅。[Security Events](https://developers.cloudflare.com/waf/analytics/security-events/) · [安全设置](https://developers.cloudflare.com/security/settings/) · [#26 的探针记录](https://github.com/cloudzyx123/reasonforhim/actions/runs/46548418812)

### 确认训练抓取意向

在本次 GEO PR 的讨论区记录决定，或在维护聊天中用中文说明。分别考虑 **GPTBot、ClaudeBot、Google-Extended**；Google-Extended 同时影响部分检索增强用途。以第三方原刊或授权人实际许可为准。完成后由维护者对照批准范围检查配置、正式 robots 和代表性 URL。无需向维护者发送任何密钥，也无需重复站点验证。[各服务的用途与核验记录](docs/baidu-seo.md)
