# 交接（2026-12-14，E1、E1-R、E2 发布）

新会话从这里开始。先读 `AGENTS.md`（会自动加载）、`docs/PLAN.md`（任务看板、决策记录）、`docs/design/visual-direction.md`（视觉规范 v3「对照」，改页面必须照它）、`docs/agents/dispatch.md`（派活和验收方法），再按下面的"下一步"推进。

## 当前状态

- 阶段：M0–M4、D 质感打磨完成并合入 `main`；M5 已上线，只剩文章回链。
- 线上：https://shenfo.laifuyou.com（Cloudflare Pages 项目 `shenfo-atlas`，DNS 是 `laifuyou.com` 下的 CNAME `shenfo` → `shenfo-atlas.pages.dev`，走代理）。
- 仓库：https://github.com/JS-banana/shenfo-atlas（公开，主页填网站地址，`origin` 用 SSH）。
- 发布：推送 `main` → GitHub Actions（`.github/workflows/deploy.yml`）跑 `pnpm verify` → `wrangler pages deploy dist --branch=main`。PR 只校验不部署。仓库 Secrets：`CLOUDFLARE_API_TOKEN`（用户级 Token，只有账号内 Pages 写权限，名为 "shenfo-atlas GitHub Actions Pages deploy"）、`CLOUDFLARE_ACCOUNT_ID`。
- 本地紧急发布：`pnpm build && wrangler pages deploy dist --project-name=shenfo-atlas --branch=main`（本机 wrangler 已用 OAuth 登录同一账号）。
- 缓存：`public/_headers` 让 `/_astro/*` 一年 immutable，HTML 走 Pages 默认（每次回源校验）。
- 许可：代码 MIT；内容只在 README 底部说明，不另立正式许可。
- E1、E1-R：先看首页全像与局部对照，长卷在 `/scroll/`；点「狮子」可核对文殊与太乙、切换实拍，⌘K 搜「天王殿」可从殿卡看四大天王排位。回归时检查图鉴筛选、手机条目首屏、易混特写和专题出处。
- E2：佛寺、道观中轴图与殿卡重排；补 34 张有署名和来源的实拍及馆藏图，合计 129 张，每条 2–5 张。可用观音页切到实拍滑图、在「认一尊」选狮子点文殊核对两地造像。

## 已知遗留

- 共用半张插画的两尊（如东方三圣的日光、月光），组合页"标出怎么分"显示同一个标签：数据层只有一个 label。
- 长卷定位尺圆点与段落有约 3–4% 偏差。
- 认一尊：特征提示（`featureHints`）在触屏上看不到；候选带里长名字会截断。
- favicon 32px 下四字印文偏糊；搜索岛改为 `client:load`，水合完成前 ⌘K 尚未接管。
- P1 实拍多为 400–640px 小图，准提主实拍有厂商水印。

## 下一步

1. 文章《逛寺庙与中国人不养闲神》发布后，网站（`/about/` 或相关专题）和文章互相加链接。文章 C3 已按保守说法改过草稿（`/Users/sunss/myself/posts/drafts/逛寺庙与中国人不养闲神/正文.md`），配面部特写前要用馆方高清图核对唇上是否为髭须。
2. 可后补：暗殿模式（暗色下插画要另加装裱框）、PWA 离线、殿内方位小图（需要结构化数据）、共用插画按半边分标签、站点 canonical/OG（要用时再在 `astro.config` 加 `site`）。

## 经验（详见 `docs/agents/dispatch.md`）

- 视觉切片派 Neon（`gemini-4-neon-high`），派活单直接给样式规格和截图清单；逻辑切片派 Codex（`gpt-6.2-sol high`），Codex 沙盒写不了 `.git`，由统筹方提交。
- 承载插画的表面每个通道要比插画纸底 `#F8F0E2` 暗 4 级以上（卡片用 `#EEE5D5`，不能用 popover 色）；插画祖先如有 `transform`、`opacity`、`filter`、`mask` 要铺底色。
- 停预览服务用 `pnpm exec astro preview stop` 或按端口杀，不要 `pkill -f`（会误杀派出去的 Agent）。
- 截图用 Playwright CLI 加 `--wait-for-timeout`，多张时串行跑（并行跑 `pnpm dlx` 会静默失败）；要点击就用 ego-browser。整页截图里懒加载的图片会是空白，看局部用视口截图。
- 作者常开着 `pnpm dev`（4321 端口），切分支会直接反映到作者的预览里。
- Cloudflare 操作用官方 `cf` CLI（先 `cf cli search "<要做的事>"` 找命令，查询里不写域名、账号等标识）；它的 OAuth 登录建不了账号级 Token（403），用户级 Token（`cf user tokens create`）可以。Token 值直接管道给 `gh secret set`，不打印。

## 等作者决定的事

- 暂无。GitHub Pages 镜像暂不做（原因见 `docs/PLAN.md` 决策记录），以后要做就另开子域名。
