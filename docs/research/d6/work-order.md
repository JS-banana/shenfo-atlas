你负责开源中文网站「神佛图鉴」的界面切片 **D6：首页做成"长卷"（远观）**。你写界面代码和必要的纯函数测试，不做产品和视觉方向的决策；本单没写明的取舍，选最克制、最小的做法，并在报告里说明。视觉方向由统筹方定，规格写在下面和 `docs/design/visual-direction.md`，请严格照做。

## 工作区
- 工作树 `/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d6-home-scroll`，分支 `design/d6-home-scroll`，基于 `bb40249`。依赖已装好。只在这个目录里改动。
- 没有密钥。不推送、不开 PR、不碰任何 CLI 配置、不全局安装软件、不新增 npm 依赖（WebGL 用原生 API 写），不再把任务转派给其他 Agent。

## 先读
1. `AGENTS.md`。
2. `docs/design/visual-direction.md` 全文，重点是"材质""主题系统""动效语言""首页：长卷"四节。
3. `src/styles/global.css`：主题 token 和 `plate-img`、`apparatus` 工具类。
4. `src/pages/index.astro`：现在的首页，本单整页重做。保留里面"长卷只放单尊、不放群像插画"的筛选规则。
5. `src/lib/catalog.ts`（`catalogSequence`、`groupDeities`）、`src/lib/plate-marks.ts`（`boxToPercentRect`、`boundingPercentRect`：框转百分比矩形，三扇门的局部圆图要用）、`src/components/deity/WhereFoundSection.astro`（微缩佛坛的写法；如果首页也要用，把佛坛抽成 `src/components/MiniAltar.astro`，两处共用）。
6. 数据：`src/content/deities/*.yaml`（`illustration.marks`）、`src/content/groups/xifang-sansheng.yaml`、`src/content/temples/buddhist.yaml`、`src/content/topics/*.md`。

## 背景（已核实）
- 全站是一张纸：页面底色 `#F4ECDE`，插画纸底 `#F8F0E2`，插画加 `plate-img`（darken 叠色）后纸底消失。插画下面的任何表面（画布、卡片）每个通道都要比 `#F8F0E2` 暗 4 级以上，卡片用衬纸色 `bg-card #EEE5D5`。插画的祖先元素如果建立了层叠上下文（`transform`、`opacity`、`filter`、`mask`），要铺 `bg-background` 或 `bg-card`。
- 插画的 `view-transition-name: plate-<id>` 在同一页里不能重名，重名会让整次翻页过渡作废。首页里只给长卷里的插画加；三扇门、专题封面里的插画不要加。
- 作者原话：第一眼看到众多内容的总体预览，这一层可以偏画面，可以有动效甚至 WebGL，不求花哨，为的是呈现和表达，生动、有趣味，最好有艺术感。

## 要做的事

### 1. 长卷（桌面 ≥ 64rem：纵向滚动驱动横移）
**结构**
- 首屏一个"固定一屏"的区块：外层高度等于长卷横向长度换算出的滚动距离加一屏，内层 `position: sticky; top: 0; height: 100svh`。
- 页面纵向滚动时，长卷按滚动进度横向平移，滚完后自然离开。不要用滚轮事件改写滚动行为，只读 `scrollY` 计算位移。

**左上角题头**（叠在长卷上，宽约 24rem）
- `apparatus` 小字"中国寺观造像图录 · 49 尊"；
- `h1`"这尊是谁？"（`font-serif text-title`，不要做成巨型标题）；
- 一句话"站在殿里，抬头看见一尊像。从冠饰、持物、手印和坐骑认出它。"（`text-label text-muted-foreground`）。

**长卷内容**按佛教、道教、民间与跨教三段排：
- 每段之前一块"引首"：竖排大字段名（"佛""道""民间"，`font-serif`，约 5rem，字距 0.2em），下面竖排 `apparatus` 小字写"22 尊"。引首宽约 12rem。
- 段与段之间留出约 8rem 的空白，给雾。

**人像**
- 插画高 `H = clamp(16rem, 54svh, 30rem)`，宽 `0.75H`。
- 相邻两张的左边缘相距 `0.5H`（比现在稀一点，莲座不要糊在一起）。
- 偶数位的人像做一点前后层次：`scale(0.92)`、上移 `3%`、层级在下。不要用不同大小暗示地位，所有人像同一规则交替。
- 底边对齐在视口高度约 80% 处。
- 每尊脚下竖排榜题（名字，`text-caption text-muted-foreground`，`writing-mode: vertical-rl`）。

**指向与聚焦**
- 指向或聚焦一尊时，其他人像透明度降到 0.35（240ms）。
- 这一尊上方浮出一张说明笺：`bg-popover`、`shadow-float`、方角，内容是名字（`font-serif font-semibold`）、类别（`apparatus`）、第一条口诀（`font-serif text-label`）。
- 离开后恢复。

**定位尺**（长卷底部一条）
- 1px `border` 横线，按三段人数比例分成三截，下面写"佛教 22 · 道教 13 · 民间与跨教 14"。
- 一个 `seal` 色圆点随进度移动。点某一截，页面平滑滚到该段开头。

**其他**
- 首屏右下角 `apparatus` 小字"向下滚动，展开长卷"，开始滚动后淡出。
- 键盘：长卷里每尊是 `<a>`，在 `<ul>` 列表里。Tab 聚焦到某尊时，把页面滚到让它进入视口的位置。长卷前放一个"跳过长卷"的跳转链接（平时隐藏，聚焦时显示）。

### 2. 长卷（手机 < 64rem：原生横滑）
- 不固定、不劫持纵向滚动。
- 题头在上，下面一排三个分段按钮（"佛教 22""道教 13""民间与跨教 14"，`text-label`，方角，1px `border`，当前段用 `border-seal text-seal`），点了把长卷横向滚到该段。
- 长卷原生 `overflow-x: auto`，`scroll-snap-type: x proximity`，`H = clamp(14rem, 44svh, 18rem)`，排法同桌面（无引首大字，改成段首一个竖排小段名）。
- 没有指向浮层，点人像直接进神像页。

### 3. 雾（WebGL，原生 API，一个画布）
- 在长卷背后放一张铺满固定区块的 `<canvas>`（层级在人像之下），用一个全屏片元着色器画缓慢流动的雾：
  - fbm 噪声 4 个八度；
  - 颜色在纸色 `#F4ECDE` 和暖灰 `#CDBEA8` 之间，最深处也只到纸色加深约 10%；
  - 雾在段与段之间的空白处最浓（把各段空白的位置作为 uniform 传入，用高斯形状加浓），底部 15% 高度有一层贴地薄雾；
  - 随时间缓慢漂移（周期约 40 秒）；
  - 横向位移是长卷位移的 0.35 倍（视差）。
- 人像用 darken 叠在雾上，所以雾会透过插画的纸底，人像像站在雾里。不要让雾盖到人像的墨线上面。
- 性能：
  - 以 0.5 倍设备像素比渲染；
  - 区块不在视口内、页面隐藏时暂停 `requestAnimationFrame`；
  - `prefers-reduced-motion: reduce` 时只画一帧静态雾。
- WebGL 不可用时隐藏画布，改用一层 CSS 径向渐变的静态薄雾。
- 着色器和渲染循环写在 `src/scripts/mist.ts`。可单测的纯计算（滚动进度到横移量、各段位置、各段空白的中心与宽度）写在 `src/lib/scroll-layout.ts`，配 Vitest 测试。

### 4. 显影（CSS）
- 人像初次进入视口时先显墨线、再晕开淡彩：
  - 起始 `opacity: 0; filter: grayscale(1) contrast(1.35) brightness(1.06)`；
  - 到 40% 时 `opacity: 1`、仍是灰阶；
  - 到 100% 时 `filter: none`；
  - 总长 1400ms，`ease-ink`。
- 首屏可见的前约 8 尊依次间隔 70ms；其余在进入视口时（IntersectionObserver）各自显影。
- 显影期间名字榜题已经可读，不跟着动画。`prefers-reduced-motion: reduce` 时直接显示。

### 5. 三扇门（长卷之后）
三栏（手机堆叠），栏间 1px `border` 竖线。每栏是一张小示意图（固定高约 11rem，居中），下面是标题（`font-serif text-title`）和一句话（`text-label text-muted-foreground`）。整栏是链接。

**认一尊** → `/find/`
- 三个直径约 5.5rem 的圆形局部图，用插画的 `marks` 框裁出：文殊第 1 条口诀（骑青狮）、观音第 1 条（冠中化佛）、赵公明第 1 条（黑脸虬髯骑黑虎，取它第一个框）。
- 用 `background-image` 加按框计算的 `background-size` 和 `background-position` 实现，图片用 `getImage` 生成。圆形 1px `border`、`bg-card`。
- 一句话："看到狮子、宝冠、黑虎？点下看到的特征，筛出可能是谁。"

**看组合** → `/groups/`
- 西方三圣的微缩佛坛（三尊站在一条坛基线上，标"观者左 ｜ 中 ｜ 观者右"），复用 `MiniAltar`。
- 一句话："三尊并排分不清？按观者视角看排位。"

**逛寺观** → `/temples/buddhist/`
- 一张 SVG 中轴示意，1.25px 墨线：底部山门，往上天王殿、大雄宝殿、法堂，四座是叠在一条竖线上的矩形，大雄宝殿最大；两侧各两块小矩形作配殿；山门下方一个 `seal` 色小三角，旁注"由此入"。
- 一句话："从山门往里走，每座殿里通常供着谁。"

### 6. 专题（三扇门之后）
- 卡片网格：桌面 4 列，手机单列横排（封面在左 7rem、文字在右）。
- 卡片 `bg-card`、方角、无阴影。
- 封面区 4:3（手机为方形）。
- 下面是体系小章（同神像页的类别章样式）、标题（`font-serif font-semibold`）、摘要（`text-label text-muted-foreground`，最多两行）。
- 封面内容按专题 id 固定，由统筹方指定：
  - `benmingfo`：文殊、普贤、虚空藏三尊小像站在一条基线上；
  - `buddha-groups`：药师、释迦牟尼、阿弥陀三尊（横三世佛顺序，观者左到右）；
  - `buddha-vs-bodhisattva`：释迦牟尼、观音、韦陀；
  - `caishen`：赵公明、文财神、关公；
  - `syncretism`：关公、伽蓝两尊（同一人物在不同殿里）；
  - `buddhist-temple-layout`、`taoist-temple-layout`：上面那种中轴示意 SVG 的缩小版；
  - `temple-types`：不放图，竖排四个大字"寺 观 宫 庙"（`font-serif`，墨色，字距 0.3em）。
- 封面插画都加 `plate-img`，不加 `view-transition-name`。
- 专题顺序：`buddha-vs-bodhisattva`、`buddha-groups`、`buddhist-temple-layout`、`taoist-temple-layout`、`caishen`、`syncretism`、`temple-types`、`benmingfo`。
- 本命佛那张卡的体系小章旁加"民俗说法"小章。

### 7. 清理
- 首页旧的题头、长卷、三栏和专题目录整段替换。
- 页面文件超过约 300 行时，按区块拆到 `src/components/home/`。
- 不改其他页面，不改站点页眉页脚（`SiteLayout.astro`），它们由后续切片改。

## 视觉要求（验收时逐条看）
- 只用主题 token：颜色只用 `foreground`、`muted-foreground`、`background`、`card`、`popover`、`border`、`seal`；字号只用 `text-caption` 到 `text-display` 六级，引首大字可以用任意值（约 5rem）。
- 不用渐变（雾的 CSS 降级除外）、emoji、彩色胶囊、卡片投影（浮层 `shadow-float` 除外）、hover 位移或放大、装饰性箭头。
- 任何插画周围不能露出方框。显影过程中、指向变淡时、雾上，都要截图检查。
- 雾要淡到"第一眼注意到的是人像，再看才发现背景在动"。拿不准就再淡一点。

## 无障碍与性能
- 首页不加 React island（长卷、雾、显影都用原生脚本）。
- 首屏可见的插画 `loading="eager"`，其余 `lazy`。
- `prefers-reduced-motion: reduce` 时：不固定长卷，改成手机那种原生横滑；不显影；雾只画一帧。

## 交付与验收
- `pnpm verify` 通过。跑出的失败如实写出命令和输出，能修的修，不绕过检查。
- 截图自检：
  1. 先 `pnpm build && pnpm exec astro preview --port 4430`。
  2. 用 `pnpm dlx playwright@1.64.0 screenshot --browser chromium --viewport-size=<宽>,<高> --wait-for-timeout=3000 <url> <文件>` 截图，存到 `.scratch/d6/`。
  3. 截首页 1280×860 和 390×844 首屏，以及两种宽度的整页。
  4. 想截滚动到中段的样子，可以临时支持 `?p=0.5` 这种查询参数，直接把长卷放到对应进度，验收后保留也可以，在报告里说明。
- 自己看截图对照上面的视觉要求修正后再交。

## 提交与报告
- 本地提交，Conventional Commits，中文描述，一个提交只做一件事，不推送。
- 报告（中文）包括：
  - 改动文件；
  - 每节的实现说明；
  - 偏离本单之处和理由；
  - 新增 token；
  - `pnpm verify` 摘要；
  - 截图清单；
  - 雾在低端设备上的帧耗估计；
  - 你觉得还不够好的地方。
