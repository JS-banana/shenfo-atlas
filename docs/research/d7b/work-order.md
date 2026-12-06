你负责开源中文网站「神佛图鉴」的界面切片 **D7b：组合页做成"佛坛"，逛寺观做成"中轴平面图"**。你写界面代码，不做产品和视觉方向的决策；本单没写明的取舍选最克制、最小的做法，并在报告里说明。视觉方向由统筹方定，规格在下面和 `docs/design/visual-direction.md`，请严格照做。

## 工作区
- 工作树 `/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7b-altars-plans`，分支 `design/d7b-altars-plans`，基于 `d5b97f6`。依赖已装好。只在这个目录里改动。
- 另一个 Agent 在别的工作树改"认一尊"（`src/pages/find.astro`、`src/components/finder/`、`src/components/deity/ChapterRen.astro`、`src/pages/deities/[id].astro`、`src/lib/plate-marks.ts`），这些文件你**不要碰**。首页、`SiteLayout.astro` 也不在本单范围。
- 不推送、不碰 CLI 配置、不全局安装、不新增 npm 依赖、不再转派。

## 先读
1. `AGENTS.md`。
2. `docs/design/visual-direction.md` 全文，重点是"材质""主题系统""组合""逛寺观"。
3. `src/styles/global.css`（token、`plate-img`、`apparatus`）。
4. 现有页面和组件：`src/pages/groups/index.astro`、`src/pages/groups/[id].astro`、`src/pages/temples/[id].astro`、`src/components/GroupRow.astro`、`GroupMember.astro`、`TempleHall.astro`、`GuideSources.astro`、`IllustrationFigure.astro`。保留其中的构建时校验（如 `requireDeity`）和左右"观者视角"的说明。
5. 可复用：
   - `src/components/MiniAltar.astro`（微缩佛坛）；
   - `src/components/home/TempleAxisSvg.astro`（首页用的静态中轴示意，可参考画法）；
   - `src/lib/plate-marks.ts`（`boxToPercentRect`、`boundingPercentRect`，只读调用，不要修改这个文件）。
   - D5 神像页的写法：`src/components/deity/DeityScene.tsx` 里圈号和椭圆的画法；`src/components/deity/ChapterTiba.astro` 的折叠样式。
6. 数据：
   - `src/content/groups/*.yaml`（`members`、`arrangements`。排法有两种：`order` 是明确的左中右；`center` 是只知中尊、两侧待核。另有 `illustration_entry`：整组共用一张群像插画；`illustration_half`：两尊共用一张插画的左半或右半）；
   - `src/content/temples/*.yaml`（`axis` 是从山门往里的若干段，每段可有同栋、上下层的几座殿；`side_halls` 是配殿与专殿）；
   - `src/content.config.ts` 里两个集合的 schema；
   - 条目插画的 `illustration.marks`（口诀在插画上的框）。

## 背景（已核实）
- 承载插画的表面每个通道都要比 `#F8F0E2` 暗 4 级以上，卡片用衬纸色 `bg-card #EEE5D5`；插画加 `plate-img`。祖先元素如果有 `transform`、`opacity`、`filter`、`mask`，要铺 `bg-background` 或 `bg-card`。
- 本站所有左右一律按**观者视角**（面向神像时观者的左右），页面上要明示。
- 作者要求：能用画面表达的优先画面；组合页"放着 49 张好插画不用"、动线页"该画平面图却做成折叠列表"，这两处要改。

## 要做的事

### 1. 组合列表 `/groups/`
- 按佛教、道教分两段，段标题前用 1px 墨色短线起头（同神像页节标题样式）。
- 每组一张卡（`bg-card`，方角，无阴影），桌面 3 列、手机 1 列。卡片内容：
  - 一座微缩佛坛：用 `MiniAltar`，成员按第一种 `order` 排法，没有就按 `members` 顺序，全部保持原色，坛基线下竖排名字；
  - 组名（`font-serif text-title`）；
  - 所在殿（`text-label text-muted-foreground`）；
  - `recognition` 的第一句（`text-label`，最多两行）。
- 整张卡是链接。共用群像插画的组（`illustration_entry`，如四大天王、三官）在卡里直接放那张群像插画，不排坛。

### 2. 组合详情 `/groups/<id>/`：观者视角佛坛舞台
**首屏是一座佛坛**
- 顶部标尺：`观者左侧 ｜ 居中 ｜ 观者右侧`（三尊时；其他人数写"观者视角，从左到右"），`text-label text-muted-foreground`。
- 成员插画站在同一条 1px 墨色坛基线上，等大（桌面高约 20rem，手机约 9rem），间距均匀，不叠压。
- 坛基线下每尊竖排名字（`font-serif`），再下面一行该成员的 `tell`（`text-caption text-muted-foreground`，居中，最多两行）。
- 坛前（舞台最下方居中）一个 `seal` 色小三角朝上，旁边写"你站在这里"（`text-caption`），表示观者位置。
- 两尊共用一张插画的成员（`illustration_half: left/right`）：用同一张插画只显示左半或右半（容器宽度取半，图片宽 200%，右半再平移 -50%），让两尊各站各的位置。

**"标出怎么分"开关**
- 舞台右上角一个开关（shadcn `Toggle` 或 `Switch`，`text-label`）。
- 打开后，每尊插画上画出它条目里第一条口诀标注（`illustration.marks` 中 `tell` 最小的那项）：朱色 1.5px 细椭圆圈出各个框，旁边一个 `text-caption` 小标签写该标注的 `label`。画法同 D5 神像页的选中态，但不推近、不压暗。
- 共用半张插画的成员：只画落在自己那一半里的框（框中心在左半还是右半）。
- 条目没有标注就不画。

**几种排法**
- 有多种 `arrangements` 时，舞台上方一个分段切换（`ToggleGroup`），每项写排法标题（如"北京大觉寺、美浓雷音禅寺"）。
- 切换时成员在原位滑动换位：同文档 View Transitions API，每个成员容器带 `view-transition-name`，300ms，`ease-ink`。不支持或减弱动效时直接切换。
- 每种排法的出处放在切换下方的折叠里（`<details>`，样式同 `ChapterTiba`）。

**`center` 型排法**（只知中尊、两侧待核）
- 中尊在坛中央，两侧成员用浅虚线框围起来，框上写"两侧左右待核"（`text-caption`）。
- 不要硬排左右。

**`arrangements` 为空的组**（如四大天王）
- 舞台放整张群像插画（大，`plate-img`）。
- 下面每位成员一行：名字加 `tell`。
- "标出怎么分"打开时，在群像上画每位成员对应条目的第一条标注（四大天王条目的 `marks` 里已经按人标了框，画全部框即可）。

**舞台以下**
- "常见位置"（`hall`）。
- "现场怎么认"（`recognition`），`font-serif text-lead`，行宽 38rem。
- 每位成员的去处链接：横排一排小插画（`MiniAltar` 的 `sm` 尺寸，或同等的小插画加名字），点进神像页。
- 来源：折叠。

舞台交互写成一个 React island（`src/components/groups/AltarStage.tsx`，`client:load`），`.astro` 在构建时准备图片（`getImage`）和数据，不把整份 YAML 传给浏览器。

### 3. 逛寺观 `/temples/<id>/`：中轴平面图
**顶部**
- 一个"佛寺 / 道观"两段切换（两个链接，当前项 `text-seal` 加下方 2px `seal` 短线）。
- 标题（`font-serif text-title`）和 `summary`。

**平面图**（新组件 `src/components/temples/TemplePlan.astro`，数据驱动的内联 SVG，墨色 1.25px 线）
- 山门在最下，往上依次是 `axis` 的各段。
  - 每段画一个矩形殿；
  - 同一段有几座殿（同栋或上下层）时，画成一个矩形里用细线分成几格；
  - 主殿（名字含"大雄宝殿"或"三清殿"的段）矩形最大。
- 一条细竖线贯穿中轴。
- `side_halls` 依次交替排在中轴两侧（左一、右一……），画成较小的矩形。图上标注"配殿与专殿，位置因寺而异"（`text-caption`）。
- 每个殿矩形里写殿名（字太长时只写第一个名称，如"山门／山门殿"写"山门"）。
- 山门下方一个 `seal` 色小三角，旁注"由此入"。
- 每个殿是链接，指向下方对应的殿卡锚点。

**桌面（≥ 64rem）**
- 平面图在左栏，约 40%，吸顶；右栏是殿卡，按中轴顺序，再接配殿。
- 滚动右栏时，平面图高亮当前殿：矩形描边 `seal`，底 `bg-card`；用 IntersectionObserver 的小脚本，不要 React。
- 点平面图的殿，平滑滚到对应殿卡。

**手机**
- 平面图缩小放在标题下（高不超过约 18rem）。
- 下面一条吸顶的横滑殿名条（中轴各殿加"配殿"），点了滚到对应殿卡，当前项高亮（`text-seal`）。

**殿卡**（每座殿一张）
- 序号（中轴殿写"一、二、三"，用 `font-serif`；配殿不编号）、殿名（`font-serif text-title`）、`position`（正文）、"现场确认"加 `check`（`text-label`，前面一个小 `apparatus` 标签"现场确认"）。
- 殿内常见神像：横排小插画（高约 7rem，`plate-img`）加名字（`member` 有值时写 member 名，并注"见××条目"），点进神像页。
- 本殿来源：折叠。
- 殿卡之间用留白和 1px `border` 分开，不要整张卡片底色堆叠。

### 4. 清理
- 不再使用的旧组件（如 `GroupRow.astro`、`GroupMember.astro`、`TempleHall.astro`、`IllustrationFigure.astro`）确认没有引用后删除；仍有引用的保留。
- 单个文件超过约 300 行时按区块拆，读一个区块应是一段连续代码。

## 视觉要求（验收时逐条看）
- 只用主题 token。字号只用 `text-caption` 到 `text-display` 六级，颜色只用 `foreground`、`muted-foreground`、`background`、`card`、`popover`、`border`、`seal`。
- 朱色只用在：圈出的椭圆和标签、"你站在这里"三角、"由此入"三角、平面图当前殿、切换当前项、焦点环。
- 不要渐变、emoji、彩色胶囊、卡片投影、hover 位移或放大、装饰性箭头（标尺上表示左右的文字不加箭头）。
- 任何插画周围不能露出方框：半张插画、开关打开时、换位动画中都要截图检查。

## 交付与验收
- `pnpm verify` 通过。跑出的失败如实写出，不绕过检查。
- 截图自检：
  1. 先 `pnpm build && pnpm exec astro preview --port 4450`。停预览用 `pnpm exec astro preview stop`，**不要用 `pkill -f`**。
  2. 用 `pnpm dlx playwright@1.64.0 screenshot --browser chromium --viewport-size=<宽>,<高> --wait-for-timeout=3000 <url> <文件>` 截图，存到 `.scratch/d7b/`。
  3. 截 1280×860 和 390×844 下的 `/groups/`、`/groups/xifang-sansheng/`、`/groups/dongfang-sansheng/`（半张插画）、`/groups/sanqing/`（多种排法）、`/groups/sidatianwang/`（群像）、`/temples/buddhist/`、`/temples/taoist/`；再加 `/temples/buddhist/` 1280 整页。
  4. "标出怎么分"打开的状态，可以临时支持 `?marks=1` 查询参数来截图，在报告里说明。
- 本地提交，Conventional Commits，中文描述，一个提交只做一件事，不推送。
- 报告（中文）包括：
  - 改动文件；
  - 实现说明；
  - 偏离本单之处和理由；
  - `pnpm verify` 摘要；
  - 截图清单；
  - 你觉得还不够好的地方。
