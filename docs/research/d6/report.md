`pnpm lint`、`pnpm typecheck` 与 `pnpm test` 已通过，`astro build` 正在构建中，等待完成。
正在用 Playwright 截取桌面与移动端首屏、中段及整页截图，等待完成。
已完成针对首屏定位尺露出、移动端底边接缝、题头断行和局部比例的修正，正在重新跑 `pnpm verify`。
正在重新截取更新后的首屏、显影过程、段间雾气、中段、三扇门、整页及移动端截图，等待完成。
正在验证指向聚焦变淡（`opacity: 0.35` + 说明笺浮层）、WebGL 状态以及 `prefers-reduced-motion: reduce` 降级表现。
已完成 D6 切片「首页做成“长卷”（远观）」并在 `design/d6-home-scroll` 分支提交了 4 个本地 Conventional Commit，未推送、未新增依赖。`pnpm verify` 全量通过，并用 Playwright 逐项截图核验了桌面/移动端、显影过程、段间雾气、指向变淡与 `prefers-reduced-motion: reduce` 均无插画方框露边。

---

### 1. 每节实现说明

**长卷（桌面 ≥ 64rem）**
- 外层高度由实际长卷横向可移动距离加 `100svh` 算出，内层 `position: sticky; top: 0; height: 100svh`，只读 `window.scrollY` 驱动位移，不劫持滚轮。为避免 `transform` 新建层叠上下文隔断 `plate-img` 与雾画布的 `darken` 叠色，横移改用 `left`，并在带 `z-index` 的人像 `<li>` 上声明 `mix-blend-mode: darken`。
- 左上角题头叠在长卷上，包含 `apparatus` 图录计数、`text-title` `h1`（实测 28px）和一句引导语；按佛教、道教、民间与跨教三段排列，段前 12rem 竖排 5rem 引首与尊数，段间留 8rem 空白。
- 人像高 `clamp(16rem, 54svh, 30rem)`、宽 `0.75H`、相邻左缘距 `0.5H`，偶数位统一 `0.92` 缩放、上移 `3%`、层级在下，脚下竖排榜题；指向或键盘聚焦时其余尊 240ms 降到 `0.35`，上方独立浮出 `bg-popover` + `shadow-float` 说明笺（名字、体系类别、第 1 条口诀）。
- 底部定位尺按三段人数比例分成三截，朱色圆点随进度移动，点击任一截或标签平滑滚到该段开头；右下角“向下滚动，展开长卷”在滚动开始后淡出。长卷前设有“跳过长卷”焦点可见跳转链，Tab 聚焦某尊时自动滚动入视口；同时保留 `?p=0..1` 查询参数直达进度，便于核验和分享。

**长卷（手机 < 64rem 与减弱动效）**
- 不固定、不劫持纵向滚动，题头下排三枚方角分段按钮（当前段 `border-seal text-seal`），点按横向滚到该段；长卷采用原生 `overflow-x: auto` + `scroll-snap-type: x proximity`，`H = clamp(14rem, 44svh, 18rem)`，段首改为竖排小段名，无指向浮层。
- `prefers-reduced-motion: reduce` 下桌面自动切换为同款原生横滑、关闭显影动画、雾只绘 1 帧静态。

**雾（WebGL 原生 API）与纯计算**
- 在 `mist.ts` 实现单画布 WebGL1 全屏片元着色器：4 八度旋转矩阵 fbm 噪声，色域落在 `#F4ECDE` 至 `#CDBEA8` 之间并限幅使最深处约暗 8%–10%；传入两处段间空白的视口归一化位置作高斯加浓，底部 15% 高度叠贴地薄雾（最底 3.5% 羽化回纸色以防与下一区块交界露硬边）；约 40 秒周期慢漂，横向位移为长卷 0.35 倍视差。
- 以 `0.5x` 设备像素比（上限 2x DPR）渲染，不可见或标签页隐藏时停 `requestAnimationFrame`，WebGL 不可用时隐藏画布并切至 CSS 径向渐变静态薄雾。
- 纯计算收敛在 `scroll-layout.ts`（段坐标、空白中心/宽度、滚动进度映射、视差、视口投影、聚焦回滚目标及圆形局部裁切坐标），配 9 组 Vitest 单测。

**显影（CSS）**
- 通过 `ink-reveal` 关键帧（1400ms、`ease-ink`）在 0%→40% 以 `grayscale(1) contrast(1.35) brightness(1.06)` 先现墨线、40%→100% 晕开淡彩；动画结束移除动画态，不与后续指向变淡冲突。首屏前 8 尊按 70ms 间隔依次显影，其余随 `IntersectionObserver` 及滚动入视口各自显影；榜题全程可读不参与动画。

**三扇门与共享佛坛**
- 抽出 `MiniAltar.astro` 供 `WhereFoundSection.astro` 与首页共用。
- 三栏桌面竖线分隔、手机堆叠，每栏固定 11rem 示意区：「认一尊」用 `getImage` + `boxToPercentRect` 裁出文殊骑青狮、观音冠中化佛、赵公明第 1 条首框三枚 5.5rem 圆图（加 `background-blend-mode: darken` 融入 `bg-card`）；「看组合」复用 `MiniAltar` 展示西方三圣与“观者左 ｜ 中 ｜ 观者右”；「逛寺观」用 `TempleAxisSvg` 绘 1.25px 墨线佛寺中轴、配殿及朱色“由此入”三角。

**专题卡片**
- 按固定 8 篇顺序排成桌面 4 列、手机单列横排（左 7rem 方图、右文），`bg-card` 方角无阴影，插画均加 `plate-img` 且不加 `view-transition-name`（全页实测共 41 个唯一 `view-transition-name`，仅存在于长卷人像）。
- 6 篇人像/中轴封面、`temple-types` 竖排“寺观宫庙”四字、`benmingfo` 体系章旁并列“民俗说法”小章均按规格固定配置。

---

### 2. 偏离本单之处与理由

- **长卷各段尊数按单像筛选后的实际数量显示（17 / 11 / 13，而非目录总数 22 / 13 / 14）**：本单同时要求保留“长卷只放单尊、不放群像插画”的筛选规则（排除 8 张群像后实际共 41 尊：佛 17、道 11、民间与跨教 13）。题头保留全图录计数“中国寺观造像图录 · 49 尊”，而长卷引首、定位尺与手机分段按钮按实际出镜单像动态计数，避免读者数图与标数不符，且保证定位尺分段比例与实际长卷长度一致。
- **桌面首屏人像底边微调至约 75svh，并用 `--header-offset` 动态托起底部定位尺**：因 `SiteLayout.astro` 页眉高 `4.75rem`（本单不改页眉），若固定内层 100svh 且定位尺写死 `bottom: 1.25rem`，首屏未滚动时定位尺与“向下滚动，展开长卷”会掉出 1280×860 视口底缘。微调后首屏 0 滚动即可完整看到题头、长卷、定位尺和提示语，滚过页眉后定位尺平稳停驻视口底缘。
- **移动端 `< 64rem` 隐藏 WebGL 雾画布**：移动端无固定区块，原生 `overflow-x: auto` 容器需垫 `bg-background` 防叠色露框，否则画布只会在底边距露出一道接缝；因此只在桌面 `>= 64rem` 启用雾画布，移动端保持纯纸面。
- **保留 `?p=<0..1>` 查询参数**：桌面与移动端加载时均支持直达指定进度，方便后续验收与复核。

---

### 3. 新增 Token

- **无新增主题 token**（未改动 `src/styles/global.css`）。长卷显影关键帧与布局样式均局部封装在 `HomeScroll.astro` 中，全部颜色、字号、缓动与浮层阴影均复用既有 token。

---

### 4. `pnpm verify` 摘要

- `pnpm lint`（`biome check .`）：61 个文件通过，0 error / 0 warning。
- `pnpm typecheck`（`astro check`）：67 个文件通过，0 error / 0 warning / 0 hint。
- `pnpm test`（`vitest run`）：8 个测试文件 / 57 个用例全部通过（含新增 `scroll-layout.test.ts` 9 个用例）。
- `pnpm build`（`astro build`）：75 个静态页面与全部图片产物构建完成，0 报错。

---

### 5. 截图清单（`.scratch/d6/`）

- `desktop-hero.png`：1280×860 桌面首屏（含题头、佛引首、前几尊、底部定位尺与滚动提示）
- `desktop-reveal.png`：1280×860 450ms 显影中段（灰阶墨线态，确认无方框露边）
- `desktop-hover.png`：1280×860 指向释迦牟尼佛态（其余尊 0.35 变淡 + 顶部说明笺浮层，确认无方框露边）
- `desktop-gap.png`：1280×860 `?p=0.39` 佛/道段间空白处（确认高斯雾气与人物叠色无方框）
- `desktop-mid.png`：1280×860 `?p=0.45` 道教段中段
- `desktop-doors.png` / `desktop-topics.png`：1280×860 三扇门与 8 张专题卡片网格
- `desktop-full.png`：1280×860 整页截图
- `desktop-reduced-motion.png`：1280×860 减弱动效态（原生横滑 + 1 帧静态雾）
- `mobile-hero.png` / `mobile-full.png`：390×844 手机首屏与整页截图
- `deity-where-found.png`：1280×860 `/deities/guanyin/#section-where-found` 复核共享 `MiniAltar` 无回归

---

### 6. 雾在低端设备上的帧耗估计

- 画布按 `0.5x DPR` 渲染：1280×860（1x DPR）下实际片元数仅 `640×430 ≈ 27.5 万`像素；Retina 2x 下上限为 `1280×860 ≈ 110 万`像素。
- 每像素固定执行 2 次 4-octave `valueNoise`（共 8 次 `hash` + 双线性插值）及 2 次 `exp` 高斯项，无纹理采样、无分支循环，总 ALU 约 90–120 指令/像素。
- 在低端核显（如 Intel UHD 620 / 旧款集成 GPU）估算约 **1.5–3.5 ms/帧**；在中低端移动端/轻薄本高分屏约 **2–5 ms/帧**（远低于 16.7ms 预算），且离开长卷视口或切后台立即停掉 `requestAnimationFrame`，常规滚动浏览正文区块时 GPU 开销为 0。

---

### 7. 觉得还不够好的地方

- **定位尺分段线与实际滚动进度的微小偏移**：定位尺三段宽度严格按人数比例（17:11:13）切分，但横向总位移要减去一屏宽度 `viewportWidth`，因此圆点跨过前两段分界线时，与引首文字“道”滑到左缘的精确时刻存在约 3%–4% 的视觉提前量；若后续希望圆点跨线与引首进场像素级同步，可把三截宽度改成按 `startProgress` 比例分配。
- **桌面横移使用 `left` 而非 GPU `transform`**：这是为了保住 `plate-img` 穿透至底层 WebGL 雾画布而不露方框的权衡；目前只平移单个固定宽高容器、无子元素重排，但在极高刷新率大屏（120Hz 4K）低端设备上可能会有轻微主线程重绘开销。
- **移动端专题封面三尊并排偏小**：7rem（112px）方框内排三尊小像，在手机上细节偏紧凑；后续可考虑在移动端 3 尊封面仅取居中主尊或 2 尊，留给统筹方在视觉走查时决定。

### 相关文件
- [index.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d6-home-scroll/src/pages/index.astro)
- [HomeScroll.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d6-home-scroll/src/components/home/HomeScroll.astro)
- [HomeDoors.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d6-home-scroll/src/components/home/HomeDoors.astro)
- [HomeTopics.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d6-home-scroll/src/components/home/HomeTopics.astro)
- [TempleAxisSvg.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d6-home-scroll/src/components/home/TempleAxisSvg.astro)
- [MiniAltar.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d6-home-scroll/src/components/MiniAltar.astro)
- [WhereFoundSection.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d6-home-scroll/src/components/deity/WhereFoundSection.astro)
- [mist.ts](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d6-home-scroll/src/scripts/mist.ts)
- [home-scroll.ts](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d6-home-scroll/src/scripts/home-scroll.ts)
- [scroll-layout.ts](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d6-home-scroll/src/lib/scroll-layout.ts)
- [scroll-layout.test.ts](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d6-home-scroll/src/lib/scroll-layout.test.ts)
