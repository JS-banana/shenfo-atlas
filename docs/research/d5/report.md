正在运行全量校验与静态构建（`biome check`、`astro check`、`vitest` 已全部通过，`astro build` 进行中），完成后立即启动预览并截图自检。
预览服务器已在 `http://localhost:4410` 启动，正在批量截取 21 张 Playwright 验收截图（5 个条目 × 1280/390/整页，及 3 个口诀推近态 × 1280/390），完成后逐张审阅并按需微调。
已根据首轮截图审阅结果修正 6 处视觉与交互细节（推近态椭圆线宽归一化、宽框椭圆边界夹紧、选中态圈号保底可见、切换胶囊圆角与底角对齐、页尾缩略图立即加载），正在重新运行 `pnpm verify` 并重启预览服务。
`pnpm verify` 已通过，正在重新截取全部 21 张验收图并自动关闭预览服务，随后复检修正项。
正在运行最后一次 `pnpm verify`，通过后按职责分步本地提交并汇总交付报告。
已完成 D5「把神像页做成“一尊”场景」的全部界面代码、几何纯函数单测、全量校验与 21 张 Playwright 截图自检，并在本地分支 `design/d5-deity-scene` 拆分为 3 个 Conventional Commits（未推送）。

---

### 改动文件清单

- **新增纯函数与测试**：`src/lib/plate-marks.ts`、`src/lib/plate-marks.test.ts`
- **新增神像页组件**：`src/components/deity/DeityScene.tsx`、`src/components/deity/ConfusionsSection.astro`、`src/components/deity/WhereFoundSection.astro`、`src/components/deity/PhotoGallery.tsx`、`src/components/deity/SourceCite.astro`、`src/components/deity/ChapterRen.astro`、`src/components/deity/ChapterZhi.astro`、`src/components/deity/ChapterTiba.astro`
- **重写与样式更新**：`src/pages/deities/[id].astro`、`src/styles/global.css`
- **删除无引用旧组件**：`src/components/PhotoFigure.astro`、`src/components/EntrySources.astro`（`IllustrationFigure.astro` 仍被 `groups/[id].astro` 引用，按要求原样保留）

---

### 各节实现说明

**1. 近看首屏与几何计算（`DeityScene.tsx` + `plate-marks.ts`）**
- 布局采用单份 DOM 的响应式网格：桌面（≥64rem）左舞台 55% 跨行对齐、右信息 45% 依次为印式类别章、`h1`、别名、一句话身份与“怎么认”三条口诀；手机（<64rem）顶栏压成一行，名字与类别章同行、舞台高度限制在 `42–46svh`，确保 390×844 视口内三条口诀完整露头。
- `plate-marks.ts` 实现框转百分比、多框外接矩形、推近缩放平移（外接面积 >40% 仅圈出不推近，缩放上限 2.6 且四边夹紧不推出图外，宽框同时按水平可用宽度约束）、圈号右上外侧锚点与贴边内收、以及推近后坐标投影与标签落点。
- 插画与缩放容器两层均铺 `bg-background` 防止 `transform`/`overflow` 层叠上下文导致 `plate-img` 露框；SVG 径向渐变 `<mask>` 压暗舞台其余部分约 15%，1.5px 朱色椭圆以 `strokeWidth={1.5 / zoom.scale}` 抵消父级 CSS 缩放，保持推近后仍为 1.5px 细线。
- 支持 `#tell-1`–`#tell-3` 直达、`history.replaceState` 同步、点击舞台空白或按 `Esc` 回全图、手机点口诀时将舞台滚入视口、以及首次挂载间隔 120ms 晕开一次（`prefers-reduced-motion: reduce` 关闭动效）；左下角 shadcn `ToggleGroup` 切换白描/实拍，右下角 `Popover` 展示 AI 核对特征或实拍出处；插画保留 `view-transition-name: plate-<id>`。

**2. 近看往下两段示意（`ConfusionsSection.astro` + `WhereFoundSection.astro`）**
- **别认错**：有 `with_id` 的条目并排展示本尊与对象小插画（`bg-card` 承载 `plate-img`）及“去看×× →”链接，无 `with_id` 的仅显示名字与辨别说明，桌面双列、手机单列。
- **在哪儿见**：每条 `where_found` 配共用 28×20px 墨色殿宇屋脊线描 SVG；`groupsForDeity` 命中有 `id` 的组合渲染微缩佛坛卡片（指向 `/groups/<id>/`），优先取首个带 `order` 的排法，非本尊成员用 `bg-card opacity-45` 降透明避免露框，整组共用插画（如 `sidatianwang`）与无单尊插画成员显示竖排名字占位。

**3. 细读三章与页尾（`ChapterRen` / `ChapterZhi` / `ChapterTiba` / `PhotoGallery` / `SourceCite`）**
- 吸顶章节条（“认 · 知 · 题跋”）与属性卡超 60 字 3 行收起/展开均以轻量原生脚本实现，全页仅挂载 2 个 React island（`DeityScene` `client:load` 与 `PhotoGallery` `client:visible`），不向浏览器序列化整份条目数据。
- **认**：7 项属性卡中“持物”为安静方角标签，“坐骑”以“无/常见无”开头时收为整行小字；常见变体手机横滑、桌面最多 3 列并保留 `TopicLinks`；实拍图廊统一 4:3 横条，点击打开 shadcn `Dialog` 看大图与完整出处（含前后切换）。
- **知**：`roles` 提要加 `identity` 正文限宽 `38rem`；民间祈愿带印式“民俗说法”章；跨教身份以 `体系 · 名字 ⟷ 道观与民间宫庙` 双栏抬头原样呈现原文；冷知识用纯 CSS 绘制左上折角纸条；说法不一按观点并排成卡；`SourceCite` 采用原生 HTML `popover="auto"` 加触发点定位脚本，不再跳页尾。
- **题跋与页尾**：资料来源（含分等级计数与 A/B/C 说明）、图片出处、关于这张插画三项均以默认折叠 `<details>` 呈现；页尾保留前后一尊小插画与名字，并保留原 `getStaticPaths` 全部校验与报错字段名。

---

### 偏离本单的地方与理由

- **细读“认”中“坐骑”简写卡片跨两列（`md:col-span-2`）**：7 项识别细节在桌面双列网格中为奇数项，将“坐骑：无/常见无”缩成一行后占满整行，既契合“缩成一行小字”的视觉弱化，也让其余 6 张卡片保持 3 组整齐双列，避免末尾空洞。
- **宽框缩放增加水平宽度上限（`MAX_WIDTH_RATIO = 0.9`）**：原规格按外接矩形占舞台高度 55% 缩放；对文殊“骑青狮”（宽 82%、高 43%）等宽框，仅按高度算会把左右裁掉，增加 90% 宽幅上限后既能推近又保持整狮入画。
- **整组共用插画组合（`illustration_entry`）在微缩佛坛改用名字占位**：参考既有 `groups/[id].astro` 的处理（如 `sidatianwang`、`sanguan`），避免把 4 尊群像图在坛基线上重复排 4 次；两尊共用图（`illustration_half`）则严格按本单直接复用共用插画、不切半。
- **题跋与长文收起使用原生 `<details>` 与原生 `popover`/按钮脚本**：在满足无障碍与样式克制的前提下，把全页 React island 压到 2 个（远低于上限 4 个）。

---

### 新增 Token 与组件

- **新增主题 Token（`src/styles/global.css` `@theme`）**：`--animate-pin-bloom: pin-bloom 360ms var(--ease-ink) both;`（配套 `@keyframes pin-bloom` 与 `prefers-reduced-motion: reduce` 禁用规则）。
- **新增组件**：`src/components/deity/` 下 8 个组件（见上方清单），未新增任何 shadcn 上游组件或第三方依赖。

---

### `pnpm verify` 验证摘要

- `pnpm lint` (`biome check .`)：Checked 52 files in 54ms，0 errors。
- `pnpm typecheck` (`astro check`)：Result (58 files): 0 errors, 0 warnings, 0 hints。
- `pnpm test` (`vitest run`)：7 test files passed，46 tests passed（含 `plate-marks.test.ts` 新增 13 个用例）。
- `pnpm build` (`astro build`)：75 page(s) built in 2.27s，0 errors。
- **未验证项**：Playwright 截图中重点校验了默认态、推近 hash 态与整页版式；实拍切换点击态、ⓘ 弹层、图廊 Dialog、出处角标 popover 与 `prefers-reduced-motion` 依赖代码与静态审查确认，未另行自动化点按录制。

---

### 截图文件清单（`.scratch/d5/`，共 21 张）

- 首屏 1280×860：`guanyin-1280.png`、`wenshu-1280.png`、`zhaogongming-1280.png`、`sidatianwang-1280.png`、`randeng-1280.png`
- 首屏 390×844：`guanyin-390.png`、`wenshu-390.png`、`zhaogongming-390.png`、`sidatianwang-390.png`、`randeng-390.png`
- 整页 1280：`guanyin-1280-full.png`、`wenshu-1280-full.png`、`zhaogongming-1280-full.png`、`sidatianwang-1280-full.png`、`randeng-1280-full.png`
- 推近选中态：`guanyin-tell-1-1280.png`、`guanyin-tell-1-390.png`、`wenshu-tell-1-1280.png`、`wenshu-tell-1-390.png`、`sidatianwang-tell-2-1280.png`、`sidatianwang-tell-2-390.png`

---

### 尚不够好的地方

- **推近态压暗矩形边感**：选中口诀时 15% 径向压暗遮罩铺在 3:4 舞台框内，与页面底色之间会形成一块柔和的 3:4 暗框（未选中时纸底完全融为一体，无框感）；若希望选中态四周也完全无矩形边界，后续可考虑在遮罩四边叠加极浅边缘羽化。
- **双框口诀的标签落点**：目前选中态标签固定贴在第一个框的椭圆附近（如四大天王“琵琶与宝伞”贴在琵琶下方），对相距很远的双框仅标注了一处位置。
- **`DeityScene.tsx` 体积略长**：目前约 610 行（含 JSX 排版折行），虽单一职责为首屏场景 island，但后续若叠加 WebGL 显影着色器，建议把舞台画布拆为独立子组件 `DeityStage.tsx`。

---

### 相关文件

- [plate-marks.ts](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d5-deity-scene/src/lib/plate-marks.ts)
- [plate-marks.test.ts](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d5-deity-scene/src/lib/plate-marks.test.ts)
- [DeityScene.tsx](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d5-deity-scene/src/components/deity/DeityScene.tsx)
- [ConfusionsSection.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d5-deity-scene/src/components/deity/ConfusionsSection.astro)
- [WhereFoundSection.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d5-deity-scene/src/components/deity/WhereFoundSection.astro)
- [PhotoGallery.tsx](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d5-deity-scene/src/components/deity/PhotoGallery.tsx)
- [SourceCite.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d5-deity-scene/src/components/deity/SourceCite.astro)
- [ChapterRen.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d5-deity-scene/src/components/deity/ChapterRen.astro)
- [ChapterZhi.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d5-deity-scene/src/components/deity/ChapterZhi.astro)
- [ChapterTiba.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d5-deity-scene/src/components/deity/ChapterTiba.astro)
- [\[id\].astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d5-deity-scene/src/pages/deities/[id].astro)
- [global.css](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d5-deity-scene/src/styles/global.css)
