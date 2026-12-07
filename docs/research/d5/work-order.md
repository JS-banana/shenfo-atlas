你负责开源中文网站「神佛图鉴」的界面切片 **D5：把神像页做成"一尊"场景**。你写界面代码和必要的纯函数测试，不做产品和视觉方向的决策；本单没写明的取舍，选最克制、最小的做法，并在报告里说明。视觉方向由统筹方定，规格写在下面和 `docs/design/visual-direction.md`，请严格照做。

## 工作区
- 工作树 `/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d5-deity-scene`，分支 `design/d5-deity-scene`，基于 `f14e7c5`。依赖已装好（`pnpm install` 完成）。只在这个目录里改动。
- 没有密钥。不推送、不开 PR、不碰任何 CLI 配置、不全局安装软件、不再把任务转派给其他 Agent。

## 先读
1. `AGENTS.md`：内容规则、工程约定（Tailwind + shadcn 约定、按职责拆分、注释写"为什么"）。
2. `docs/design/visual-direction.md`：全文，重点是"材质""主题系统""动效语言""神像页"四节。
3. `src/styles/global.css`：主题 token（颜色 `seal`、`card`、`muted`……，字号 `text-caption/label/body/lead/title/display`，`ease-ink`，`shadow-float`，工具类 `plate-img`、`apparatus`）。
4. `src/content.config.ts`：条目 schema，特别是 `illustration.marks`（口诀在插画上的位置）。
5. `src/pages/deities/[id].astro`：现在的神像页，本单要整页重做；其中 `getStaticPaths` 里的校验（`validateConfusionLinks`、`parseTopicLinks` 报错带字段名）和前后翻页逻辑要保留。
6. `src/lib/catalog.ts`、`src/lib/guide-entries.ts`、`src/lib/topic-links.ts`、`src/lib/main-visual.ts`、`src/components/TopicLinks.astro`、`src/components/EntrySources.astro`、`src/components/PhotoFigure.astro`。
7. `src/components/ui/`：已装好的 shadcn 组件（Base UI 版），包括 button、badge、card、tabs、accordion、tooltip、popover、dialog、sheet、separator、toggle、toggle-group、collapsible。需要别的组件用 `pnpm dlx shadcn@latest add <名> -y < /dev/null` 加。
8. 样例数据：`src/content/deities/guanyin.yaml`（字段最全）、`zhaogongming.yaml`（有说法不一）、`sidatianwang.yaml`（群像）、`randeng.yaml`（没有任何口诀标注），以及 `src/content/groups/*.yaml`。

## 背景（已核实）
- 全站是一张纸：页面底色 `#F4ECDE`，插画纸底已对齐到 `#F8F0E2`，插画加 `plate-img`（`mix-blend-mode: darken`）后纸底消失。**承载插画的任何表面，颜色每个通道都不能比 `#F8F0E2` 亮**（`bg-card #F7EFE1` 可以）；插画的祖先元素若有 `transform`、`opacity`、`filter`、`mask`、`overflow` 裁切加缩放这类会建立层叠上下文的样式，必须给它铺 `bg-background` 或 `bg-card`，否则插画纸底会露出方框。推近动画给舞台容器加 transform 时尤其注意这一条。
- `illustration.marks`：每项是 `{ tell: 1|2|3, label, boxes }`。`boxes` 是 1–2 个框，每个框 `[ymin, xmin, ymax, xmax]`，按图片宽高归一化到 0–1000。75 条口诀有框，72 条没有（口诀讲题签、配祀或插画没画的图式）。`randeng` 一条都没有。
- 正文和界面默认是系统无衬线（`font-sans`）；名字、标题、口诀、一句话身份用 `font-serif`（思源宋体）。
- 作者对现状的批评：一眼望去全是大小不一的文字，没有 UI 设计的辅助；能用画面表达的要优先用画面；资料要有结构；来源、出处、声明默认折叠或弱化。

## 要做的事

### 1. 近看：首屏场景（React island，`client:load`）
新建 `src/components/deity/DeityScene.tsx`，负责插画舞台、圈号、三条口诀、"白描 / 实拍"切换和 ⓘ 说明。图片在 `.astro` 里用 `getImage`（`astro:assets`）生成优化后的 `src`/`srcset` 再作为 props 传入，不要把整份条目数据传给浏览器。

**布局**
- 桌面（≥ 64rem）：两栏，左栏舞台约 55%，右栏信息约 45%，顶部对齐。舞台里插画高度 `min(84svh, 54rem)`，宽度按 3:4 自适应，居中。
- 右栏从上到下：
  1. 类别章：`佛教 · 菩萨`，做成小印章式徽记（1px `seal` 细框、`text-seal`、`text-caption`、方角），不是彩色胶囊；
  2. 名字 `h1`：`font-serif text-display font-bold`，字距 0.08em；
  3. 别名：`又称 观世音 · 观自在 · …`，`text-label text-muted-foreground`；
  4. 一句话身份：`font-serif text-lead`；
  5. 小标题"怎么认"（`text-label` 加宽字距），下面是三条口诀。
- 手机（< 64rem）：
  - 顶栏压成一行，`text-caption`：`← 图鉴`、`图 8 / 49`、前后一尊；
  - 名字（`text-title`）和类别章同一行，一句话身份最多两行；
  - 舞台高度不超过 `50svh`；
  - 舞台下方一行放切换器和 ⓘ，再往下是三条口诀。
  - 目标：390×844 视口里能看到三条口诀的开头。

**口诀与圈号**
- 每条口诀一行：左边圆形圈号（数字 1/2/3，`font-sans`），右边口诀文字（`font-serif`，桌面约 1.2rem，`font-semibold`）。
  - 有框的口诀整行是 `<button>`，`aria-pressed` 表示选中。
  - 没有框的口诀是普通文本：圈号用空心、`border-border text-muted-foreground`，不可点。
- 插画上，每条有框的口诀画一个圈号：
  - 位置在该口诀**第一个框的右上角外侧**，不要压在部位正中，以免挡住要看的东西；
  - 视觉直径 24px，`bg-background border border-seal text-seal`；
  - 点击热区不小于 44×44px；
  - 是 `<button>`，`aria-label` 为"口诀 1：先看宝冠中央有没有化佛"。
- 双向联动：点口诀行或点圈号，进入该口诀的选中态；再点一次，或点舞台空白处，或按 Esc，回到全图。
- **选中态**：
  - 插画推近到这条口诀所有框的外接矩形：缩放使外接矩形约占舞台高度的 55%，缩放倍数限制在 1–2.6，并保证不推出图片边缘；420ms，`ease-ink`。
  - 外接矩形面积超过图片面积 40% 时不推近，只做圈出。
  - 每个框外画一个朱色细线椭圆（1.5px，`seal`）把部位圈起来；舞台其余部分用径向遮罩压暗约 15%。
  - 椭圆旁边用 `text-caption` 写该口诀的 `label`（如"冠中化佛"）。
  - 右栏对应口诀行的圈号变实心（`bg-seal text-background`），行底色 `bg-card`。
  - 不要左侧色条，不要投影。
- 支持 URL hash 直达：`#tell-1`、`#tell-2`、`#tell-3` 打开页面即为该口诀的选中态；选中时用 `history.replaceState` 同步 hash，回到全图时清掉。
- 手机上点口诀时，如果舞台不在视口内，先把舞台平滑滚入视口再推近。
- 页面首次出现时，圈号依次轻轻"晕开"一次（缩放 0.6→1、透明度 0→1，每个间隔 120ms）。之后不再动，不做循环呼吸。

**白描 / 实拍切换与 ⓘ**
- 舞台左下角一个两段切换（shadcn `ToggleGroup`，圆角胶囊，`text-caption`）："白描 / 实拍"。条目没有 `images` 时不显示。
- 切到实拍时，舞台显示 `images.main`：矩形照片，`object-fit: contain`，垫 `bg-muted`，圈号隐藏。照片下方一行 `text-caption`：`location_or_object · target_in_frame`。
- 舞台右下角一个 ⓘ 按钮（Popover）：
  - 白描状态下写"AI 生成的识别插画，已对照实物核对：…"，列出 `verified_features`；
  - 实拍状态下写 credit、来源链接、许可（`unknown` 显示为"许可未注明"）。
- 插画保留 `view-transition-name: plate-<id>`（和图鉴列表卡片同名，翻页时插画从卡片位置展开）。

**几何计算**写成纯函数 `src/lib/plate-marks.ts`，含 Vitest 测试 `src/lib/plate-marks.test.ts`：
- 框转百分比矩形；
- 多框外接矩形；
- 给定舞台宽高比，求推近用的缩放和平移（含夹紧、"大框不推近"规则）；
- 圈号锚点位置（贴边时往里收，不出图）。

### 2. 近看：往下两段示意（`.astro`，不需要 JS）
**别认错**（有 `confusions` 时出现）
- 每个有 `with_id` 的易混对象做一张对比卡（`bg-card`，方角，无阴影）：左右两张小插画（本尊和对方，高约 13rem，`plate-img`），下面写 `how_to_tell`，右下角一个"去看大势至菩萨"文字链接。
- 没有 `with_id` 的只显示名字加一句说明。
- 桌面两列，手机一列。

**在哪儿见**
- `where_found` 每条做成一行：左边一个很小的殿宇线描（内联 SVG：一条屋脊线加两条檐角，墨色 1.25px，约 28×20px，自己画，所有行共用），右边 `hall`（`font-serif font-semibold`）加 `position`（`text-label text-muted-foreground`）。
- 属于组合的（用 `groupsForDeity` 找到有 `id` 的组合），每个组合画一座**微缩佛坛**：
  - 按该组合第一种有 `order` 的排法（没有就按 `members` 顺序），把成员小插画（高约 8rem，`plate-img`）排在一条 1px 墨色坛基线上；
  - 本尊保持原色，其他成员 `opacity-45`；
  - 坛基线下面每尊写竖排小名字（`writing-mode: vertical-rl`、`text-caption`）；
  - 坛上方标"观者左 ｜ 中 ｜ 观者右"（三尊时）或"观者视角，从左到右"（其他人数）；
  - 整座坛是链接，指向 `/groups/<id>/`。
  - 成员没有插画时显示名字占位。
  - `illustration_half` 是说两尊共用一张插画（日光月光、迦叶阿难），这种成员直接用那张共用插画，不必切半。

### 3. 细读：三章（`.astro` 为主，少量 island）
章节条：
- 桌面吸顶（在站点页眉下方），手机横滑；三项"认 · 知 · 题跋"，点了跳到对应章节；
- 当前章节高亮：`text-seal` 加下方 2px `seal` 短线；
- 用 IntersectionObserver 的小脚本或一个很小的 island 实现。

**认**
- 识别细节 7 项（冠饰发型、面相身色、手势手印、持物、坐骑、姿态、服饰）做成属性卡网格：桌面两列，手机一列。
  - 每张卡：上面 `text-caption text-muted-foreground` 的标签，下面正文。
  - 正文超过约 60 个字默认收起成 3 行，带"展开"（Collapsible 或 `<details>`）。
  - "坐骑"为"无""常见无"开头的，卡片缩成一行小字。
- 持物（`recognition.attributes`）在属性卡里显示成一排安静的标签：方角、1px `border`、`text-label`，不用彩色。
- 常见变体：横向滑动卡片，桌面最多 3 列网格。每张卡是变体名（`font-serif font-semibold`）加说明（用 `TopicLinks` 渲染站内链接）。
- 实拍图廊：`images.main`、`detail`、`history` 排成横向缩略条（统一 4:3 裁切，`object-cover`，图注一行 `location_or_object`）。点击打开 shadcn `Dialog` 看大图，大图下写 `target_in_frame`、`notes`、credit、来源链接和许可。这里需要一个 island（`client:visible`）。

**知**
- 来历与职司：`roles` 作为一句加粗提要（`font-serif text-lead`），`identity` 是正文段落，行宽不超过 38rem。
- 民间祈愿（`folk_prayers`，有时）：
  - 一张 `bg-card` 卡片，左上角一个"民俗说法"小章（和类别章同款）；
  - 正文用 `TopicLinks` 渲染（沿用现在页面里去掉开头"民俗说法。"的处理）。
- 跨教身份（`cross_tradition`，有时）：
  - 一张卡，上面一行两个称呼并列，中间一个 `⟷`：左边是本条目体系加名字（如"佛教 · 观音菩萨"），右边写"道观与民间宫庙"；
  - 下面是 `cross_tradition` 原文。
  - 不要从原文里抽取名字，原文照样显示。
- 冷知识（`trivia`）：每条像一张夹在书里的纸条（`bg-card`，左上角折角用 CSS 画一个小三角，方角，无阴影），末尾一个出处角标。
- 说法不一（`disputes`，有时）：每个 `topic` 一组，`views` 并排成卡（桌面并排，手机堆叠），每张卡末尾一个出处角标。
- **出处角标**（冷知识和说法不一共用）：
  - 小号 `font-sans text-caption`，文字是出处编号（如 `s11`）；
  - 点开（Popover，或原生 `popover` 属性）显示文献标题和外链；
  - 不再用页内锚点跳到页尾。
  - 引用了不存在的出处时构建要失败（`src/lib/source-references.ts` 的 schema 已经校验，保持不破坏）。

**题跋**（默认全部折叠，用 shadcn `Accordion`，或样式统一的 `<details>`）
- "资料来源 · 19 条（A 级 16 · B 级 3）"：展开后按 A/B/C 级分组列出（沿用 `EntrySources.astro` 的分级说明文字），每条是文献标题外链。
- "图片出处 · 3 张"：沿用现在的图片出处内容（主图、局部图、文物图；credit、来源、许可、notes）。
- "关于这张插画"：AI 生成说明，加 `verified_features`。
- 收起时只占三行安静的标题栏，`text-label`，1px `border` 分隔。

**页尾**：保留前一尊、后一尊（小插画加名字）。

### 4. 清理
- `src/pages/deities/[id].astro` 整页按上面重写。页面文件超过约 300 行时，按职责拆出 `src/components/deity/` 下的组件：场景、易混、在哪儿见、细读各章、题跋。读一个区块应当是读一段连续的代码，不要拆成很多小碎片。
- 如果 `IllustrationFigure.astro`、`PhotoFigure.astro`、`EntrySources.astro` 不再被任何页面使用，删掉；仍被别的页面使用的保留，不要改它们。
- 不改其他页面，不改 `src/content/` 里的数据，不改 `src/content.config.ts`。确实需要改时停下来，在报告里说明。
- 需要新增主题 token 时，只能加在 `src/styles/global.css` 的 `@theme` 里，并在报告里列出。不要在组件里写十六进制颜色。

## 视觉要求（验收时逐条看）
- 只用主题 token：颜色 `foreground`、`muted-foreground`、`background`、`card`、`muted`、`border`、`seal`；字号只用 `text-caption`、`text-label`、`text-body`、`text-lead`、`text-title`、`text-display`。
- 圆角 `rounded-sm` 或 `rounded-md`；圈号、切换胶囊用 `rounded-full`。
- 不用阴影，浮层（Popover、Dialog）除外，用 `shadow-float`。
- **禁止**：
  - 渐变、emoji、彩色胶囊标签、灰底左侧色条提示框、卡片投影；
  - 装饰性箭头（"去看××"链接可以带一个 `→`）；
  - 每张卡片重复同一个标签；
  - 任何 hover 位移或放大。
- 朱色 `seal` 只出现在：类别章、民俗说法章、圈号与圈出椭圆、选中态、章节条当前项、焦点环。
- 节与节之间靠留白分开：桌面约 72px，手机约 48px。每节标题前用一条 1px 墨色短线（宽约 2rem）起头，不用整条粗分割线。
- 插画周围不能露出任何色差方框：截图时重点检查推近状态和切换状态。

## 无障碍与性能
- 圈号、口诀行、切换器、ⓘ、章节条、角标都能用键盘操作，焦点环可见。
- `prefers-reduced-motion: reduce` 时推近、晕开、滚动全部瞬间完成。
- 每页最多 4 个 island：场景（`client:load`）、图廊（`client:visible`），章节条和角标尽量不用 React。
- 不要把整份条目 YAML 序列化进页面。

## 交付与验收
- `pnpm verify`（lint + typecheck + test + build）必须通过。跑出的失败要如实写出命令和输出，能修的修；修不了的说明原因，不要为了"全绿"绕过检查。
- 截图自检：
  1. 先 `pnpm build && pnpm exec astro preview --port 4410`（换端口前先 `pnpm exec astro preview stop`）。
  2. 用 `pnpm dlx playwright@1.64.0 screenshot --browser chromium --viewport-size=<宽>,<高> --wait-for-timeout=2500 <url> <文件>` 截图，存到 `.scratch/d5/`（已在 `.gitignore` 里）。
  3. 页面：`guanyin`、`wenshu`、`zhaogongming`、`sidatianwang`、`randeng`，各截 1280×860 和 390×844 首屏，以及 1280 的整页（加 `--full-page`）。
  4. 再截 `guanyin/#tell-1`、`wenshu/#tell-1`、`sidatianwang/#tell-2` 的 1280 和 390 首屏（选中推近状态）。
  5. 自己看一遍截图，对照上面的"视觉要求"修正后再交。

## 提交与报告
- 本地提交，Conventional Commits，描述用中文，一个提交只做一件事。不推送。
- 报告（中文）写在最终答复里，包括：
  - 改动文件清单；
  - 每一节的实现说明；
  - 偏离本单的地方和理由；
  - 新增的 token 或组件；
  - `pnpm verify` 的输出摘要；
  - 截图文件清单；
  - 你自己觉得还不够好的地方。
