你负责开源中文网站「神佛图鉴」的界面切片 **D8a：全站外框（页眉、手机底部工具条、名称搜索、页脚、关于页、404、站点图标）**。你写界面代码，不做产品和视觉方向的决策；本单没写明的取舍选最克制、最小的做法，并在报告里说明。视觉方向由统筹方定，规格在下面和 `docs/design/visual-direction.md`，请严格照做。

## 工作区
- 工作树 `/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8a-chrome`，分支 `design/d8a-chrome`，基于 `46e3240`。依赖已装好。只在这个目录里改动。
- 另一个 Agent 在别的工作树改专题页、本命佛查询页、图鉴列表（`src/pages/topics/`、`src/pages/benmingfo.astro`、`src/pages/deities/index.astro`、`src/components/DeityCard.astro`），这些文件你**不要碰**。首页、神像页、认一尊、组合、逛寺观的页面内容也不在本单范围。
- 停预览服务用 `pnpm exec astro preview stop`，**不要用 `pkill -f`**（会误杀其他进程）。
- 不推送、不碰 CLI 配置、不全局安装、不新增 npm 依赖、不再转派。

## 先读
1. `AGENTS.md`。
2. `docs/design/visual-direction.md` 全文，重点是"材质""主题系统""首页：长卷"里关于底部工具条和页脚的两条、"内容表达规则""不要做的"。
3. `src/styles/global.css`（token、`plate-img`、`apparatus`）。
4. `src/layouts/SiteLayout.astro`（现在的页眉、页脚，scoped CSS 写法，本单改成 Tailwind）和 `src/components/Seal.astro`（站名印）。
5. 名称搜索逻辑已写好：`src/lib/search-index.ts`（`buildSearchIndex`、`searchDeities`，结果里带命中的别名）和 `src/pages/search-index.json.ts`（构建时输出的静态索引）。
6. 参考已完成的 React island 写法：`src/components/finder/FeatureFinder.tsx`、`src/components/finder/QuickCheckSheet.tsx`（shadcn `Sheet`、焦点管理）、`src/components/deity/DeityScene.tsx`。现有 shadcn 组件在 `src/components/ui/`（有 `dialog`、`sheet`、`button`、`popover` 等）。
7. 关于页要用的规范原文：`docs/research/protocol.md`（来源 A/B/C 三级和交叉核对规则）、`docs/design/art-style.md`（插画怎么画、怎么核对）、`AGENTS.md` 的"内容规则""图片规则"。

## 背景（已核实）
- 承载插画的表面每个通道都要比 `#F8F0E2` 暗 4 级以上：插画只能放在 `bg-background` 或 `bg-card` 上，**不能放在 `bg-popover` 上**（会露出插画纸底的方框）；插画加 `plate-img`。插画的祖先元素如有 `transform`、`opacity`、`filter`、`mask`，要铺 `bg-background` 或 `bg-card`。
- 作者的要求：页脚里"非盈利文化科普，不宣扬也不贬低信仰 / 识别插画均为 AI 生成……"这类声明可以有，但不主动展示，收进关于页；页面要有设计感，不要一眼全是大小不一的文字。

## 要做的事

### 1. 页眉（`SiteLayout.astro`，改用 Tailwind，删掉 scoped CSS）
**桌面（≥ 48rem）**
- 左边站名印加"神佛图鉴"（保留现有写法：印 + `font-serif` 站名，字距宽）。
- 右边导航：认一尊、图鉴、组合、逛寺观、专题，`text-label`，当前栏目 `text-seal` 加字下一粒朱点（保留现有 `aria-current` 规则）。
- 导航最右一个搜索按钮：lucide `Search` 图标（线宽 1.35）加"搜索"，再加一个 `⌘K` 提示（`text-caption text-muted-foreground`，1px `border` 方框；非 Mac 写 `Ctrl K`，可以先渲染 `⌘K`、挂载后按平台改）。
**手机（< 48rem）**
- 页眉只留：左边站名印加站名（太窄时只留印，同现在），右边图鉴、组合、专题三个文字链接。
- 认一尊、逛寺观、搜索挪到底部工具条。

### 2. 手机底部工具条（< 48rem，全站常驻）
- 固定在底部，纸色实底 `bg-background`、上边 1px `border`、`shadow-float`，不要半透明磨砂。高约 3.75rem，加 `env(safe-area-inset-bottom)` 内边距。
- 三项，从左到右：
  - "逛寺观"：lucide 图标（如 `Map` 或 `Landmark`，挑一个最像平面图的）加 `text-caption` 字；
  - **"现场认一尊"**：全站唯一的朱色主按钮，居中、比两边宽，`bg-seal` 纸色字，`font-serif`，方角（`radius`），不要上浮出工具条、不要圆形 FAB；
  - "搜索"：`Search` 图标加字，点了打开搜索。
- 当前页是认一尊或逛寺观时，对应项标出当前态（`aria-current`，主按钮可加纸色细内框；逛寺观项 `text-seal`）。
- `<main>` 和页脚在手机上要留出工具条高度，不能被遮住。认一尊页顶部吸顶的候选带不受影响。
- 工具条是 `<nav aria-label="快捷操作">`，每项至少 44px 高。

### 3. 名称搜索（React island `src/components/search/SiteSearch.tsx`）
- 一个组件同时渲染页眉的搜索按钮（桌面）和工具条的搜索项（手机）可以，或者分两处挂载但共用一个对话框；以最少代码实现，在报告里说明。挂载用 `client:idle`。
- 快捷键：`⌘K` / `Ctrl+K` 打开；`Esc` 关闭（shadcn `Dialog` 自带）。
- 对话框（shadcn `Dialog`）：桌面在页面上方居中，宽约 36rem；手机贴顶全宽。底色 `bg-popover`、`shadow-float`。
- 顶部输入框：`text-lead`，无边框，下边 1px `border`，占位"名字或别称，如 南海观音、关帝"。
- 第一次打开时再 `fetch('/search-index.json')`，之后缓存在内存。
- 结果列表（最多 8 条，用 `searchDeities`）：每行
  - 左边一个小插画：放在 2.75rem 的 `bg-card` 方块里，`plate-img`（**不能直接放在 popover 底上**）；没有插画的条目方块里写名字第一个字（`font-serif text-muted-foreground`）。
  - 名字（`font-serif text-body`）；命中别名时下面一行"南海观音 → 观音菩萨"的说明（`text-caption text-muted-foreground`，用 `searchDeities` 给的命中信息）；
  - 右边类别（`apparatus`，同图鉴里的类别写法）。
  - 当前项底色 `bg-card`，整行是链接到 `/deities/<id>/`。
- 键盘：上下键移动当前项，回车进入；用 combobox + listbox 的 ARIA 写法（`aria-activedescendant`），结果数量变化用 `aria-live="polite"` 读出。
- 空输入时：一行提示"不知道名字？按看到的特征找"，链接到 `/find/`。
- 无结果时："没有找到「xx」。"加同一条去认一尊的链接。
- 索引要带小图：改 `src/pages/search-index.json.ts`，在端点里用 `getImage` 给有插画的条目生成约 112px 宽的小图，输出 `thumb` 字段；`src/lib/search-index.ts` 的类型相应加一个可选 `thumb`，现有测试保持通过。不要用 React 组件去引用图片模块。

### 4. 页脚（极简）
- 上边 1px `border`，居中：站名印、"神佛图鉴"（`font-serif`）、英文名"A Field Guide to Chinese Temple Deities"（`text-caption text-muted-foreground`，斜体）。
- 再一行 `text-caption text-muted-foreground` 的链接："关于本站 · 插画说明 · 来源与核查"，分别指向 `/about/`、`/about/#illustrations`、`/about/#sources`。
- 删掉原来两行声明文字。

### 5. 关于页 `/about/`（`src/pages/about.astro`）
不是一页纯文字：每节一句话标题、一张小示意，正文短。行宽 38rem，节标题前 1px 墨色短线（同神像页节标题），节与节之间大留白。
- 页首：站名印（大一号）、`h1`"关于本站"（`font-serif text-title`）、一句话"帮游客认出寺观里的佛、菩萨、道教神仙和民间神祇。非盈利，学习用途。"（`text-lead font-serif`）。
- **立场**（`#stance`）：文化科普，不宣扬也不贬低信仰；民俗说法在页面上用"民俗说法"小章标出（这里放一枚这个小章做示例，样式同本命佛专题卡上的那枚）；不写开运导购。
- **插画说明**（`#illustrations`）：
  - 示意：一张识别插画（建议观音），`plate-img`，放在 `bg-card` 上，旁边列出"已对照实物核对"的几处特征（取该条目 `illustration` 里已核对的特征，或 `marks` 的 `label`），用神像页的圈号样式。
  - 文字：识别插画全部由 AI 生成，白描淡彩；逐张对照真实造像核对冠饰、持物、手印、坐骑和哪只手；插画上不放文字，标注用网页叠加；实拍照片另行注明出处。
- **来源与核查**（`#sources`）：
  - 示意：A / B / C 三级做成三行的小表或三个并排小块，每级一句话说明哪些来源、能不能单独作依据（以 `docs/research/protocol.md` 为准，用自己的话写短）。
  - 文字：关键结论至少两个独立来源、其中一个 A 级；说法有冲突时并列写出；每个神像页底部"题跋"里能看到来源。
- **观者视角**（`#viewpoint`）：
  - 示意：复用 `src/components/MiniAltar.astro` 画一座三尊微缩佛坛（如西方三圣，取 `groups` 里 `xifang-sansheng` 的第一种排法），带"观者左 ｜ 中 ｜ 观者右"标尺，坛前一个 `seal` 小三角加"你站在这里"（同组合页的画法）。
  - 文字：全站的左右一律指面向神像时观者自己的左右。
- **图片来源**（`#images`）：实拍图逐张记录来源页、作者或机构、拍摄或藏品信息，在图片旁的 ⓘ 里可以看到。
- 不写授权条款（作者还没定）。

### 6. 404（`src/pages/404.astro`）
- 居中：站名印、`font-serif text-title`"这里没有供着这尊像"、一句`text-label text-muted-foreground`"地址可能写错了，或者这一页已经搬走。"
- 下面三个文字链接：回首页、现场认一尊、按名字搜索（打开搜索；没有 JS 时链接到 `/deities/`）。

### 7. 站点图标
- 用站名印做图标：朱底、纸色"神佛图鉴"四字白文方印（同 `Seal.astro` 的排法）。
- 产出 `public/favicon.svg`（字要转成路径或用能稳定显示的写法；如果做不到可靠的 SVG，就只用 PNG）、`public/favicon-32.png`、`public/apple-touch-icon.png`（180×180）。PNG 可以用 playwright 把一个临时页面里的印截图生成，用站点的思源宋体；临时页面和脚本不要提交。
- 在 `SiteLayout.astro` 的 `<head>` 里挂上，顺手加 `<meta name="theme-color" content="#F4ECDE">`。

## 视觉要求（验收时逐条看）
- 只用主题 token。字号只用 `text-caption` 到 `text-display` 六级，颜色只用 `foreground`、`muted-foreground`、`background`、`card`、`popover`、`border`、`seal`。不写十六进制色值和任意字号（印章自身的尺寸除外）。
- 朱色只用在：印、当前栏目、"现场认一尊"主按钮、搜索当前项之外的地方都不用朱。搜索当前项用 `bg-card`，不用朱。
- 不要渐变、emoji、彩色胶囊、卡片投影（对话框和底部工具条用 `shadow-float`）、hover 位移或放大、装饰性箭头（"南海观音 → 观音菩萨"里的箭头是内容，可以用）。
- 任何插画周围不能露出方框：搜索结果的小图、关于页的示意都要截图检查。
- 页眉、工具条在 390 宽下不换行、不挤压。

## 交付与验收
- `pnpm verify` 通过。跑出的失败如实写出，不绕过检查。
- 截图自检：
  1. 先 `pnpm build && pnpm exec astro preview --port 4460`。
  2. 用 `pnpm dlx playwright@1.64.0 screenshot --browser chromium --viewport-size=<宽>,<高> --wait-for-timeout=3000 <url> <文件>` 截图，存到 `.scratch/d8a/`。
  3. 截 1280×860 和 390×844 下的 `/`、`/deities/guanyin/`、`/find/`、`/about/`、`/404.html`；再截两种宽度的页脚（可以用 `/about/` 整页）。
  4. 搜索打开的状态：可以临时支持 `?search=南海` 查询参数，打开对话框并填入查询，用来截图（1280 和 390 各一张，含一条别名命中）；在报告里说明，验收后保留也可以。
- 本地提交，Conventional Commits，中文描述，一个提交只做一件事，不推送。
- 报告（中文）包括：
  - 改动文件；
  - 实现说明；
  - 偏离本单之处和理由；
  - `pnpm verify` 摘要；
  - 截图清单；
  - 你觉得还不够好的地方。
