# Web Analytics 排除与验收

正站沿用 `reasonforhim.com` 的 Cloudflare Web Analytics 自动注入。Web Analytics 自带的规则只匹配域名和路径。Cloudflare **Configuration Rules** 可以读取请求里的偏好 Cookie，并用 **Disable Real User Monitoring (RUM)** 对匹配请求跳过自动注入。Cookie 只保存固定值 `1`，有效期由浏览器决定，最长一年。[Web Analytics 规则](https://developers.cloudflare.com/web-analytics/configuration-options/rules/) · [关闭 RUM 的配置规则](https://developers.cloudflare.com/rules/configuration-rules/settings/#disable-real-user-monitoring-rum) · [Cookie 字段](https://developers.cloudflare.com/ruleset-engine/rules-language/fields/reference/http.cookie/)

## 作者在电脑和手机上使用

发布并验证规则后，用平时阅读博客的浏览器打开 [访问统计设置](https://reasonforhim.com/zh/analytics-preferences/)，点击「启用排除」。看到「本浏览器已启用排除」后，关闭此前已打开的博客标签页，再继续浏览。随时打开同一地址确认状态，或点击「恢复统计」让之后打开的页面恢复常规统计。

手机可把设置页加入书签。Safari、Chrome、微信内置浏览器、无痕窗口和独立的桌面网页应用可能各自保存网站数据。需要排除的浏览器各设置一次。清理网站数据或 Cookie 过期后，重新启用。

## 上线顺序

1. 在 `reasonforhim.com` 的 Cloudflare 控制台进入 **Rules → Overview → Create rule → Configuration Rule**。规则名可用 `Exclude opted-out browsers from RUM`。打开表达式编辑器，粘贴以下表达式，选中 **Disable Real User Monitoring (RUM)**。API 操作使用 `http_config_settings` 阶段、`set_config` 动作和 `{"disable_rum":true}`，需要该区域的 `Config Settings Write`。若已有规则集，追加规则。[控制台操作](https://developers.cloudflare.com/rules/configuration-rules/create-dashboard/) · [API 操作](https://developers.cloudflare.com/rules/configuration-rules/create-api/)

   ```text
   (http.host eq "reasonforhim.com" and (
     http.request.uri.path in {"/zh/analytics-preferences" "/zh/analytics-preferences/"}
     or concat("; ", http.cookie, ";") contains "; rfh_analytics_exclude=1;"
     or http.cookie contains ";rfh_analytics_exclude=1;"
     or ends_with(http.cookie, ";rfh_analytics_exclude=1")
   ))
   ```

2. 保留现有自动注入与地区排除设置。先启用规则，再从当前会注入 RUM 的网络读取正站页面 HTML。无 Cookie 时应只有一份 beacon，带 `rfh_analytics_exclude=1` 时应为零。测试 Cookie 夹在其他 Cookie 之间；`rfh_analytics_exclude=0` 时应照常注入。只读取 HTML 可以在这一步避免生成访问记录。也可用 Cloudflare Trace 检查请求是否匹配该规则。
3. 确认上一步通过后，合并 PR。等待 Workers 的生产部署成功，确认 `/zh/analytics-preferences/` 返回设置页。
4. 完成下列生产浏览器验收并记录切换时间。若规则引发异常，先暂停刚添加的规则，确认合资格读者恢复原先的 beacon。若设置页已部署，回退本 PR 的变更，直至规则可用。

## 测试与生产验收

- `npm test` 检查构建产物无内嵌 beacon，以及设置页的 `noindex` 和 sitemap 排除。本地和 `workers.dev` 预览沿用无生产 beacon 的构建，托管预览上线前也应检查其 HTML。测试约定见 [AGENTS.md](../AGENTS.md)。
- 正站网络检查应在当前会注入 RUM 的网络执行。生产设置启用了 EEA、英国和瑞士地区排除，从这些地区看不到 beacon。使用全新浏览器上下文和开发者工具的 **Network**，保留请求日志并查看 `static.cloudflareinsights.com/beacon.min.js` 与 `/cdn-cgi/rum`（自动注入常用同源上报）或 `cloudflareinsights.com/cdn-cgi/rum`。切换标签页或离开页面，以覆盖延迟到页面隐藏时的上报。[地区排除](https://developers.cloudflare.com/speed/observatory/rum-beacon/#rum-excluding-eeagbch) · [上报时机和端点](https://developers.cloudflare.com/web-analytics/faq/)
- 普通读者先打开首页并确认 beacon 加载和 RUM POST 成功。再进设置页启用排除，清空此前的请求日志，打开首页、刷新、进入文章或馆藏，再切换标签页。设置页和此次排除后的页面应无 beacon 脚本和 RUM POST。回到设置页确认状态，恢复统计，重访刚才的页面并确认 RUM POST 恢复。保留正常浏览器缓存跑完这一轮，以覆盖重复访问。
- 自动化另用新上下文，按 AGENTS.md 在首次导航前设置 Cookie，打开首页和一篇文章并确认零上报。日常在规则验证前必须打开预览，或在浏览器上下文中拦截脚本及上报地址。
- 上线前或回退后，检查页面的 `Cache-Control`、canonical 和订阅入口，并验证此前打开过的页面重新导航时加载预期版本。

## 周报统计口径

| 项目 | 日期与状态 |
| --- | --- |
| 核查生产配置 | 2026-12-04（纽约时间）。自动注入与地区排除已开启，规则写入因权限不足返回 403。 |
| 启用生产规则 | 2026-12-04 21:55 EST（2026-12-05 02:55 UTC）。作者在控制台启用，API 已确认。 |
| 生产切换 | 待记录。规则、设置页及生产验收全部通过后，记录实际生效时间和验证结果。 |

周报以实际生效时间标注统计口径变化，跨切换的周标明涵盖两种口径。切换前的历史数据仍包含当时已计入的访问。
