# 交接（2026-12-06，D 质感打磨 D1–D8 完成）

新会话从这里开始。先读 `AGENTS.md`（会自动加载）、`docs/PLAN.md`（任务看板、决策记录）、`docs/design/visual-direction.md`（视觉规范 v2「展卷」，改页面必须照它）、`docs/agents/dispatch.md`（派活和验收方法），再按下面的"下一步"推进。

## 当前状态

- 阶段：M0–M4 完成；D 质感打磨 D1–D8 全部验收合并，都在 `design/plate-catalogue` 分支（本地提交，未推送），等作者看过再合进 `main`。`pnpm verify` 通过（lint、typecheck、Vitest、build）。
- 三层体验已成形：
  - 远观：首页长卷（滚动展卷、WebGL 雾、显影）、三扇门、专题封面。
  - 近看：神像页插画舞台（口诀圈号推近、白描/实拍切换）、认一尊（特征小圆图、候选带、快速核对抽屉）、组合佛坛（观者视角、"标出怎么分"、排法换位）、逛寺观中轴平面图。
  - 细读：神像页三章与题跋、专题文章（页首示意、对照表手机上拆成块）、本命佛十二生肖圆盘、图鉴列表。
- 全站外框：页眉、手机底部工具条（"现场认一尊"是全站唯一的朱色主按钮）、⌘K 名称搜索（支持别称）、极简页脚、`/about/`（承接原页脚声明）、404、站点图标。
- 样式：Tailwind v4 加 `src/styles/global.css` 的主题 token，组件用 shadcn/ui（Base UI），交互部分是 React island。
- 换模型家族的只读代码审查（Codex sol）已完成，结论和统筹方逐条核实见 `docs/research/review-d.md`；确认的问题在 D9 修完并合并。
- 插画边缘：真浏览器里插画落在小数像素位置时，边缘一像素不走 darken，会留一圈细亮线；`plate-img` 已用 `clip-path: inset(1px)` 处理。headless 截图看不出这个问题，要用 ego-browser 截图取像素。

## 已知遗留

- 共用半张插画的两尊（如东方三圣的日光、月光），组合页"标出怎么分"显示同一个标签：数据层只有一个 label。
- 首页定位尺圆点与段落有约 3–4% 偏差；手机上专题封面偏小。
- 认一尊：特征提示（`featureHints`）在触屏上看不到；候选带里长名字会截断。
- favicon 32px 下四字印文偏糊；搜索岛用 `client:idle`，页面刚打开的一瞬间 ⌘K 还没接管。
- 专题页桌面右侧留白较大，以后可以放吸顶的相关神像或目录。
- P1 实拍多为 400–640px 小图，准提主实拍有厂商水印。

## 下一步

1. 作者在浏览器里看 D 阶段效果，认可后把 `design/plate-catalogue` 合进 `main`。
2. M5 上线与开源：部署、LICENSE、README、文章回链，上线前再走查一轮。
3. 可后补：暗殿模式（暗色下插画要另加装裱框）、PWA 离线、殿内方位小图（需要结构化数据）、共用插画按半边分标签。

## 经验（详见 `docs/agents/dispatch.md`）

- 视觉切片派 Neon（`gemini-4-neon-high`），派活单直接给样式规格和截图清单；逻辑切片派 Codex（`gpt-6.2-sol high`），Codex 沙盒写不了 `.git`，由统筹方提交。
- 承载插画的表面每个通道要比插画纸底 `#F8F0E2` 暗 4 级以上（卡片用 `#EEE5D5`，不能用 popover 色）；插画祖先如有 `transform`、`opacity`、`filter`、`mask` 要铺底色。
- 停预览服务用 `pnpm exec astro preview stop` 或按端口杀，不要 `pkill -f`（会误杀派出去的 Agent）。
- 截图用 Playwright CLI 加 `--wait-for-timeout`，多张时串行跑（并行跑 `pnpm dlx` 会静默失败）；要点击就用 ego-browser。整页截图里懒加载的图片会是空白，看局部用视口截图。
- 作者常开着 `pnpm dev`（4321 端口），切分支会直接反映到作者的预览里。

## 等作者决定的事

- D 阶段效果是否认可（认可后合并 `design/plate-catalogue`）。
- 部署平台（候选 Vercel / Cloudflare Pages / GitHub Pages）。
- 内容许可（代码已定 MIT）。实拍里有不少"授权未标明"的馆藏和网络图片，选内容许可时要把图片和文字分开考虑；关于页暂不写授权条款。
- 文章《逛寺庙与中国人不养闲神》的 C3《引路菩萨图》说法要不要调整（依据见 `docs/research/review-m0.md` A2 一节）。
