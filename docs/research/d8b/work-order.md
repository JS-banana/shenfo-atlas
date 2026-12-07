你负责开源中文网站「神佛图鉴」的界面切片 **D8b：专题文章页、本命佛查询页、图鉴列表页改版**。你写界面代码，不做产品和视觉方向的决策；本单没写明的取舍选最克制、最小的做法，并在报告里说明。视觉方向由统筹方定，规格在下面和 `docs/design/visual-direction.md`，请严格照做。

## 工作区
- 工作树 `/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8b-pages`，分支 `design/d8b-pages`，基于 `46e3240`。依赖已装好。只在这个目录里改动。
- 另一个 Agent 在别的工作树改全站外框（`src/layouts/SiteLayout.astro`、页脚、搜索、`src/pages/about.astro`、`src/pages/404.astro`、`src/pages/search-index.json.ts`、`src/lib/search-index.ts`、`public/`），这些你**不要碰**。首页、神像页、认一尊、组合、逛寺观也不在本单范围。
- 停预览服务用 `pnpm exec astro preview stop`，**不要用 `pkill -f`**（会误杀其他进程）。
- 不推送、不碰 CLI 配置、不全局安装、不新增 npm 依赖、不再转派。

## 先读
1. `AGENTS.md`（内容规则：观者视角、民俗说法要标明）。
2. `docs/design/visual-direction.md` 全文，重点是"材质""主题系统""内容表达规则""不要做的"。
3. `src/styles/global.css`（token、`plate-img`、`apparatus`）。
4. 要改的页面：`src/pages/topics/[id].astro`、`src/pages/benmingfo.astro`、`src/pages/deities/index.astro`、`src/components/DeityCard.astro`（只被后两页用）。保留其中的构建时校验（如 `requireDeity`、本命佛缺对照表时报错）。
5. 数据：`src/content/topics/*.md`（8 篇，正文以对照表为主，来源是行内外链）、`src/content.config.ts` 的 `topics` schema（`benmingfo` 带 `zodiac` 对照表）、`src/lib/catalog.ts`（`catalogSequence`、`groupDeities`、`traditionNames`）。
6. 可复用的已完成写法：
   - 首页专题卡 `src/components/home/HomeTopics.astro`（体系章、"民俗说法"小章的样式）和 `src/pages/index.astro` 里各专题的封面配置；
   - `src/components/home/TempleAxisSvg.astro`（`buddhist-mini`、`taoist-mini` 中轴示意）；
   - `src/components/MiniAltar.astro`（微缩佛坛：几尊小像站在一条基线上）；
   - 认一尊结果卡（`src/components/finder/FeatureFinder.tsx` 里 `bg-card` 的结果网格）和快速核对抽屉 `QuickCheckSheet.tsx`；
   - 神像页节标题（1px 墨色短线起头）和题跋折叠 `src/components/deity/ChapterTiba.astro`。

## 背景（已核实）
- 承载插画的表面每个通道都要比 `#F8F0E2` 暗 4 级以上：插画只能放在 `bg-background` 或 `bg-card` 上，不能放在 `bg-popover` 上；插画加 `plate-img`。插画的祖先元素如有 `transform`、`opacity`、`filter`、`mask`，要铺 `bg-background` 或 `bg-card`。
- `view-transition-name: plate-<id>` 在同一页里不能重名，重名会让整次翻页过渡作废。图鉴列表页每尊只出现一次，保留；本命佛页同一尊会对应多个生肖，不要加。
- 作者原话：现在的页面"一眼望去全是大小的文字"，要有 UI 设计的辅助；能用画面表达的优先画面；来源出处可以有，但不主动展示，可以折起来或者不显眼。

## 要做的事

### 1. 专题文章页 `/topics/<id>/`
全部改用 Tailwind，删掉 scoped CSS（markdown 渲染出的元素可以用 `[&_table]:` 这类任意变体，或在页面里留一小段 `:global` 样式，取更少代码的那种）。

**页首**
- 一行 `apparatus` 路径："专题 · 佛教"（"专题"链接到 `/#topics`，不加箭头）。
- `h1`（`font-serif text-title`，桌面可用 `text-display`，选一个并说明）、`summary`（`font-serif text-lead text-muted-foreground`）。
- 本命佛专题：标题旁放"民俗说法"小章（同首页专题卡那枚），下面一个墨色按钮"按生肖查本命佛"（shadcn `Button`，链接到 `/benmingfo/`）。
- **页首示意**（专题的"画面"）：
  - 有相关神像的专题：一排小像站在一条 1px 坛基线上，下面横排名字（`text-caption`），每尊链接到神像页。用 `MiniAltar` 或同等写法，桌面高约 9rem，手机横滑。
  - 相关神像写在专题 frontmatter 新加的可选字段 `figures`（神像 id 数组，最多 8 个，按文中首次出现的顺序）里：在 `src/content.config.ts` 的 `topics` schema 加这个字段，在页面构建时用 `requireDeity` 校验。你读每篇正文，把文中主要讲到、且图鉴里有条目的神像填进去；群像插画的条目（`illustration_entry` 那类）不放。在报告里列出每篇填了哪些。
  - `buddhist-temple-layout`、`taoist-temple-layout`：页首示意用 `TempleAxisSvg` 的 mini 版，旁边一个文字链接"在平面图上走一遍"到 `/temples/buddhist/` 或 `/temples/taoist/`。
  - `temple-types`：竖排四个大字"寺 观 宫 庙"（`font-serif`，墨色，字距 0.3em，同首页专题封面）。
**正文**
- 行宽 `--measure`（38rem），居中或左对齐于页首，选一个并说明。正文 `font-sans text-body`，行高宽松；`h2`/`h3` 用 `font-serif`，`h2` 前 1px 墨色短线（同神像页节标题）。
- **对照表**是专题的主体，要做成真正设计过的表：
  - 桌面（≥ 48rem）：表可以比正文宽（最多到页面内容宽度）；表头 `text-label text-muted-foreground`，下边 1px `foreground`；行之间 1px `border`；第一列（被比较的那一项）`font-serif`，加粗部分保留；单元格上下留足内边距；不要斑马纹、不要竖线、不要整张底色。
  - 手机（< 48rem）：每一行变成一块（行间 1px `border` 分隔），第一列作块标题（`font-serif text-body` 加粗），其余各列前面用 `text-caption text-muted-foreground` 写出对应的表头名。表头名要在构建时写进单元格（例如写一个小的 rehype 插件给 `td` 加 `data-label`，纯函数放 `src/lib/`，配 Vitest 测试；或者用你认为更简单可靠的办法，说明理由）。不要横向滚动表格。
- **来源外链不主动抢眼**：正文里指向站外的链接（来源）用 `text-caption text-muted-foreground`，下划线用 `border` 色；站内链接保持正文样式。
- 页尾：一行 `text-label` 链接"回到专题"指向 `/#topics`；如果有 `figures`，再列一次"文中的神像"小链接也可以不做，选更克制的。

### 2. 本命佛查询 `/benmingfo/`
保留现在"不需要 JavaScript 就能用"的做法（单选按钮加 CSS `:checked`），不要改成 React。
- 页首：`h1`"本命佛查询"（`font-serif text-title`）旁边"民俗说法"小章；一句话说明（`text-label text-muted-foreground`）："民间按出生年的生肖配八尊佛菩萨，各地说法不尽相同。"
- **十二生肖做成一个圆盘**：
  - 十二个选项按子、丑、寅……亥顺时针排成一圈（子在正上方），每项是一个约 3.25rem 的圆形按钮：上面生肖字（`font-serif text-body`），下面地支（`text-caption text-muted-foreground`）。位置在构建时算好写进内联样式，不用运行时脚本。
  - 选项之间画一个 1px `border` 的细圆环作底。
  - 选中项：2px `seal` 圆边、生肖字 `text-seal`。焦点环用 `ring`。
  - 圆盘中央放选中生肖对应的尊像插画（`plate-img`，高约 14rem，圆盘区域底色 `bg-background` 或 `bg-card`）和名字（`font-serif text-title`）。没选时中央写"选一个生肖"（`text-label text-muted-foreground`）。
  - 手机上圆盘缩小到放得下（直径不超过视口宽减页边距），选项按钮不小于 44px；放不下就改成 4×3 网格，选一种并说明。
- **结果**（圆盘下方或桌面右侧）：
  - 名字、"生肖 鼠 · 子"（`apparatus`）、该尊的一句话身份（`font-serif`）；
  - "鼠"那一项保留现在的说明（插画画的是杨柳观音，条目也收录了千手观音造像），写成 `text-caption text-muted-foreground`；
  - 一个墨色按钮"看这尊的图版"链接到神像页。
  - 同一尊对应两个生肖（如牛、虎都是虚空藏）时，结果里写"同配：牛、虎"。
- 页尾一句："这套配对从何而来？读本命佛与十二生肖专题"，链接到 `/topics/benmingfo/`。
- 不要金光、吉祥话标题、开运字样。

### 3. 图鉴列表 `/deities/`
- 全部改用 Tailwind，删掉 scoped CSS；`DeityCard.astro` 一并改成 Tailwind，外观与认一尊的结果卡一致：`bg-card`、方角、无阴影，插画（`plate-img`）在上，下面名字（`font-serif font-semibold`）和类别（`apparatus`）。保留图版号（`apparatus`，如"图 01"，放卡片左上角或名字前，选一个）。没有插画的条目保持现有降级。
- 页首：`apparatus`"图录"、`h1`"神像图鉴"（`font-serif text-title`）、一句话"寺观里最常见的 49 尊，按佛教、道教、民间与跨教排列。"（数字取实际数量）。**删掉**"识别插画均为 AI 生成……"那行（移到关于页了，神像页的 ⓘ 里也有）。
- 体系切换：页首下面一条吸顶的分段条（"佛教 22 · 道教 13 · 民间与跨教 14"，`text-label`，当前段 `text-seal` 加下方 2px `seal` 短线，同逛寺观页的切换），点了滚到对应段；滚动时用 IntersectionObserver 的小脚本更新当前段，不要 React。吸顶要在站点页眉之下，不遮挡内容。
- 段标题：`font-serif text-title` 加 1px 墨色短线起头，旁边 `apparatus`"22 尊"；每段前可以加一个对应体系的小记号（`ochre` 佛、`azure` 道、`sage` 民间，一个小圆点或短线，不铺大面积）。
- 网格：手机 2 列、平板 3 列、桌面 4–5 列，与现在相同的断点即可。
- 保留每张插画的 `view-transition-name: plate-<id>`（进入神像页时插画从原位展开）。

## 视觉要求（验收时逐条看）
- 只用主题 token。字号只用 `text-caption` 到 `text-display` 六级（专题页的竖排大字除外），颜色只用 `foreground`、`muted-foreground`、`background`、`card`、`popover`、`border`、`seal`，体系小记号可用 `ochre`、`azure`、`sage`。不写十六进制色值。
- 朱色只用在：民俗说法小章、生肖选中项、当前分段、焦点环。
- 不要渐变、emoji、彩色胶囊、卡片投影、hover 位移或放大、装饰性箭头。
- 任何插画周围不能露出方框：专题页首小像、本命佛圆盘中央、图鉴卡片都要截图检查。

## 交付与验收
- `pnpm verify` 通过。跑出的失败如实写出，不绕过检查。
- 截图自检：
  1. 先 `pnpm build && pnpm exec astro preview --port 4470`。
  2. 用 `pnpm dlx playwright@1.64.0 screenshot --browser chromium --viewport-size=<宽>,<高> --wait-for-timeout=3000 <url> <文件>` 截图，存到 `.scratch/d8b/`。
  3. 截 1280×860 和 390×844 下的 `/topics/buddha-groups/`、`/topics/caishen/`、`/topics/buddhist-temple-layout/`、`/topics/temple-types/`、`/topics/benmingfo/`、`/benmingfo/`、`/deities/`；再截 `/topics/buddha-groups/` 1280 下对照表那一段和 390 下对照表那一段（可以用更高的视口代替整页，整页截图里懒加载的图会是空白）。
  4. 本命佛选中的状态：可以临时支持 `?z=鼠` 查询参数预选（一小段脚本），用来截图，在报告里说明。
- 本地提交，Conventional Commits，中文描述，一个提交只做一件事，不推送。
- 报告（中文）包括：
  - 改动文件；
  - 实现说明（含每篇专题填的 `figures`）；
  - 偏离本单之处和理由；
  - `pnpm verify` 摘要；
  - 截图清单；
  - 你觉得还不够好的地方。
