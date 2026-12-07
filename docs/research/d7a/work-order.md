你负责开源中文网站「神佛图鉴」的界面切片 **D7a：把"认一尊"（特征反查页 `/find/`）做成现场好用、以画面为主的工具**。你写界面代码，不做产品和视觉方向的决策；本单没写明的取舍选最克制、最小的做法，并在报告里说明。视觉方向由统筹方定，规格在下面和 `docs/design/visual-direction.md`，请严格照做。

## 工作区
- 工作树 `/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7a-finder`，分支 `design/d7a-finder`，基于 `d5b97f6`。依赖已装好。只在这个目录里改动。
- 首页（`src/pages/index.astro`、`src/components/home/`）和 `SiteLayout.astro` 不在本单范围，不要改。微缩佛坛已抽成共用组件 `src/components/MiniAltar.astro`。
- 另一个 Agent 正在别的工作树改组合页和逛寺观（`src/pages/groups/`、`src/pages/temples/`、`src/components/groups/`、`src/components/temples/` 及旧的 `GroupRow`、`GroupMember`、`TempleHall`、`IllustrationFigure` 组件），你不要碰。
- 停预览服务用 `pnpm exec astro preview stop`，**不要用 `pkill -f`**（会误杀其他进程）。
- 不推送、不碰 CLI 配置、不全局安装、不新增 npm 依赖、不再转派。

## 先读
1. `AGENTS.md`。
2. `docs/design/visual-direction.md` 全文，重点是"材质""主题系统""认一尊"。
3. `src/styles/global.css`（token、`plate-img`、`apparatus`）。
4. 现有反查页 `src/pages/find.astro`（逻辑、无脚本降级、无障碍做法），以及 `src/lib/feature-finder.ts`、`src/lib/feature-terms.ts`（`featureLabels`、`featureHints`）。
5. 已经写好、你要用的逻辑：
   - `src/lib/finder-url.ts`：URL 状态编解码，`?f=mount:狮子,attributes:剑`。
   - `src/lib/feature-crops.ts` 和 `src/content/feature-crops.yaml`：87 个特征里 66 个有"小圆图"，即从某张插画裁出的特征局部，框格式 `[ymin, xmin, ymax, xmax]`，0–1000。
   - `src/lib/plate-marks.ts`：`boxToPercentRect`。
6. 参考 D5 做好的神像页组件写法：`src/components/deity/DeityScene.tsx`（React island 写法、`getImage` 传图、shadcn 用法）和 `src/components/deity/ChapterRen.astro`。

## 背景（已核实）
- 承载插画的表面每个通道都要比 `#F8F0E2` 暗 4 级以上，卡片用衬纸色 `bg-card #EEE5D5`；插画加 `plate-img`。插画的祖先如有 `transform`、`opacity`、`filter`、`mask`，要铺 `bg-background` 或 `bg-card`。
- 用户场景：游客站在大殿里，单手拿手机，看见神像骑着狮子、手里拿剑，想几秒内知道是谁。现在的页面是 87 个纯文字小方框，手机上第一屏看不到任何结果。

## 要做的事
整页改成一个 React island `src/components/finder/FeatureFinder.tsx`（`client:load`），`find.astro` 负责在构建时准备数据（条目精简索引、插画小图的 `src`、小圆图的图片和框），不要把整份条目 YAML 传给浏览器。保留无脚本降级：没有 JS 时列出全部神像（现在的做法）。

### 1. 结构
**手机（< 64rem）从上到下**
1. **候选带**（吸顶，在站点页眉下方）：一行横滑的小插画（高约 5.5rem，`plate-img`，下面是名字，`text-caption`），左边写"符合 49 尊"，选了以后实时变成"符合 4 尊"。点小插画打开快速核对抽屉。
2. **已选**：一排可删的已选特征（印章式：1px `border-seal`、`text-seal`、方角、`text-label`，带 `×`），末尾"清空"。没选时不显示这一行。
3. **一眼线索**：一行 8 个最显眼的特征，固定为 `mount:虎`、`mount:狮子`、`mount:白象`、`face_body:黑脸`、`face_body:红脸`、`face_body:大肚笑相`、`face_body:多臂`、`attributes:瓶`。每个是一个圆形小图（直径约 3.5rem）加下面的词，手机上横滑。
4. **看哪儿**：五个分组的切换（shadcn `ToggleGroup` 或 `Tabs`），标签改成看的位置：
   - "脚下身旁"（mount）
   - "手里"（attributes）
   - "头上"（head）
   - "脸与身"（face_body）
   - "手势"（hands）
   
   下面是该组全部特征：
   - **特征按钮**：左边圆形小图（直径 2.75rem），右边是词和剩余数量（`text-caption text-muted-foreground`），两列网格。
   - **没有小图的特征**：圆形位置用一个 1px `border` 的空圆，里面写这个词的第一个字（`font-serif text-muted-foreground`），不要用别的图代替。
   - **有提示文字的特征**（`featureHints`）：把提示放在按钮的 `title` 和无障碍描述里。
   - **选中**：圆加 2px `seal` 边，词变 `text-seal`。
   - **选了会得零结果的特征**：变淡（`opacity-40`）且不可点，保留现在"已选的永远可点"的规则。
   - 组内按剩余数量排序，和现在一样。
5. **结果网格**：两列，每张是插画（`plate-img`）加名字（`font-serif font-semibold`）加类别（`apparatus`）。选了特征时，再加一行"命中：狮子 · 剑"（`text-caption text-seal`）。

**桌面（≥ 64rem）**
- 左栏约 26rem，吸顶，放"已选""一眼线索""看哪儿"和特征网格。
- 右栏放结果网格（3–4 列）。
- 不需要候选带，右栏顶部写"符合 N 尊"（`font-serif text-title`）。

### 2. 交互
- **状态**：已选特征同步到 URL（`finder-url.ts`，用 `history.replaceState`）。打开带 `?f=` 的链接时恢复选择。
- **结果重排**：用同文档的 View Transitions API（`document.startViewTransition`，配合 React `flushSync`），每张结果卡的插画带 `view-transition-name: plate-<id>`，筛选时卡片平滑移位或淡出，240ms，`ease-ink`。浏览器不支持或 `prefers-reduced-motion: reduce` 时直接更新。
- **快速核对抽屉**：点候选带的小插画或结果卡打开（shadcn `Sheet`：手机从底部，桌面从右侧，宽约 28rem）。内容：
  - 插画（高约 18rem，`plate-img`，抽屉底色用 `bg-card`）；
  - 名字（`font-serif text-title`）、类别章（同神像页）、一句话身份（`font-serif`）；
  - 三条识别口诀，带圈号，样式同神像页：没有画上标注的口诀圈号空心；
  - 底部"看完整图版 →"链接到 `/deities/<id>/`，以及"不是这尊"按钮关闭抽屉。
  - 筛选状态在抽屉开关前后保持不变。
- **键盘与读屏**：特征按钮 `aria-pressed`；结果数量变化用 `aria-live="polite"` 读出；抽屉打开时焦点进入、关闭时回到触发处。

### 3. 神像页里加"按特征再找"
- 在 `src/components/deity/ChapterRen.astro` 的识别细节下面加一小节"按特征再找"：把该条目 `features` 里的全部特征词列成小链接（同上面的特征按钮外观但更小：圆图 2rem，没有数量），每个链接到 `/find/?f=<group>:<term>`（用 `serializeChoices` 生成）。
- 页面数据从 `[id].astro` 传入；小圆图用 `feature-crops`。

### 4. 小圆图的画法
- 写一个共用组件 `src/components/finder/CropCircle.tsx`（也给 `.astro` 用；需要的话另写一个同逻辑的 `.astro` 版本，但两者都调用同一个纯函数）。
- 用 `background-image` 显示插画，`background-size` 和 `background-position` 由框计算，让框正好填满圆形。
- 计算写成纯函数，放 `src/lib/plate-marks.ts`（如 `cropBackground(box)` 返回 size 和 position 的百分比），并补 Vitest 测试。
- 圆形 1px `border`，底色 `bg-card`。图片用 `getImage` 生成一个约 480px 宽的版本，所有小圆图共用每张插画的同一个 URL，不要为每个特征另出图。

## 视觉要求（验收时逐条看）
- 只用主题 token。字号只用 `text-caption` 到 `text-display` 六级，颜色只用 `foreground`、`muted-foreground`、`background`、`card`、`popover`、`border`、`seal`。
- 不要彩色胶囊标签：特征按钮是"圆图加词"，不是胶囊。
- 不要渐变、emoji、卡片投影（抽屉和浮层用 `shadow-float`）、hover 位移或放大。
- 任何插画周围不能露出方框：结果卡、候选带、抽屉、圆图都要截图检查。
- 手机 390×844 首屏里要同时看到：候选带、一眼线索、至少一部分特征网格。

## 交付与验收
- `pnpm verify` 通过。跑出的失败如实写出，不绕过检查。
- 截图自检：
  1. 先 `pnpm build && pnpm exec astro preview --port 4440`。
  2. 用 `pnpm dlx playwright@1.64.0 screenshot --browser chromium --viewport-size=<宽>,<高> --wait-for-timeout=3000 <url> <文件>` 截图，存到 `.scratch/d7a/`。
  3. 截 1280×860 和 390×844 下的 `/find/`、`/find/?f=mount:狮子`、`/find/?f=attributes:剑,face_body:红脸`，以及 1280 下 `/deities/wenshu/` 的"按特征再找"那一段。
  4. 抽屉打开的状态可以不截。
- 本地提交，Conventional Commits，中文描述，一个提交只做一件事，不推送。
- 报告（中文）包括：
  - 改动文件；
  - 实现说明；
  - 偏离本单之处和理由；
  - `pnpm verify` 摘要；
  - 截图清单；
  - 你觉得还不够好的地方。
