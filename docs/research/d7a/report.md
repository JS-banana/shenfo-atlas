⏳ 正在运行 `pnpm verify`（`lint` 与 `typecheck` 已零错通过，`test` 与 `build` 执行中）。
⏳ 正在截取桌面（1280×860）与手机（390×844）的 7 张自检截图。
⏳ 正在重新运行 `pnpm verify` 验证微调后的构建产物。
⏳ 正在重截 7 张验收截图。
⏳ 正在运行 `pnpm verify` 验证样式权重修复后的构建。
⏳ 正在重截最终验收截图并自动关闭预览服务。
已完成 D7a 界面切片并在分支 `design/d7a-finder` 上本地提交（2 个提交，未推送）；`pnpm verify` 全项通过，7 张桌面与手机截图均完成视觉核查。

### 改动文件

- 新增：`CropCircle.tsx`、`CropCircle.astro`、`QuickCheckSheet.tsx`、`FeatureFinder.tsx`
- 修改：`plate-marks.ts`、`plate-marks.test.ts`、`find.astro`、`ChapterRen.astro`、`[id].astro`
- 本地提交：`feat: 重做认一尊反查页与局部特征小圆图（D7a）`、`feat: 神像页识别章新增按特征再找入口（D7a）`

---

### 实现说明

**小圆图裁剪与材质融合**
- 在 `plate-marks.ts` 新增 `cropBackground(box, imageAspect = 3 / 4)` 纯函数，按框短边填满圆框的缩放比例计算 `backgroundSize`（`${sizeX}% auto`）与中心对齐且边界夹紧的 `backgroundPosition`，在 `plate-marks.test.ts` 补齐 5 组 Vitest 单测。
- `CropCircle.tsx` 与 `CropCircle.astro` 共用同一纯函数；有局部框时在 `bg-card` 上叠加 `[background-blend-mode:darken]` 使插画纸底完全融进衬纸圆底；无小图时渲染 1px `border` 空圆并显示词首字（宋体）。
- `find.astro` 与 `[id].astro` 在构建时按神像去重调用一次 `getImage({ width: 480, format: "webp" })`，结果卡、候选带、快速核对抽屉与全部小圆图共用同一份 URL。

**认一尊交互与版式（`FeatureFinder.tsx`、`QuickCheckSheet.tsx`、`find.astro`）**
- 手机（`< 64rem`）：顶部全出血吸顶候选带（左计数、右横滑 `5.5rem` 小插画），下方依次为印章式已选行（无选中时不占高度）、8 项横向滚动的一眼线索、`看哪儿` 五组 `Tabs` + 两列特征网格、两列结果网格；390×844 首屏同时露出候选带、一眼线索与 5–6 行特征按钮。
- 桌面（`≥ 64rem`）：左侧 `26rem` 吸顶控制栏（已选、4×2 一眼线索、五组 `Tabs` 与两列特征），右侧 3–4 列结果网格与 `符合 N 尊` 标题。
- 状态与动效：通过 `finder-url.ts` 解析 `?f=` 并在筛选变化时用 `history.replaceState` 同步；筛选更新走同文档 `document.startViewTransition` + `flushSync`（240ms、`ease-ink`），不支持或 `prefers-reduced-motion: reduce` 时退回直更。结果卡把 `view-transition-name: plate-<id>` 挂在铺了 `bg-card` 的插画容器上，避免 `isolation` 隔断 `plate-img` 露出白框。
- 快速核对抽屉：基于 shadcn `Sheet`（手机底出、桌面右出 `28rem`），利用 `data-[slot=sheet-content]:` 权重前缀稳定覆盖默认 `bg-popover` / `shadow-lg` / `max-w-sm`（不改 `src/components/ui/` 原文件），内含 `18rem` 插画、类别章、名字、一句话身份、带实心/空心圈号区分的三条口诀，以及“不是这尊 / 看完整图版 →”按钮，关闭时通过 `finalFocus` 将焦点退回触发项，筛选状态不变。
- 无脚本降级：卡片与候选带均用 `<a href="/deities/<id>/">` 承载，无 JS 时 `<noscript>` 展示提示并隐藏 `[data-finder-controls]`，保留全部 49 尊可直达列表且不重复渲染两套网格。

**神像页“按特征再找”**
- 在 `ChapterRen.astro` 识别细节网格下方新增“按特征再找”小节，用 `CropCircle.astro`（`2rem`、无数量）列出该神像全部 `features`，链接由 `serializeChoices` 生成指向 `/find/?f=<group>:<term>`。

---

### 偏离本单之处和理由

- **带 `?f=` 打开时自动切到首个已选特征所在分组**：本单未规定初始 Tab 联动规则；用户从神像页“按特征再找”点击（如 `剑`）跳入 `/find/?f=attributes:剑` 时，自动切到 `手里` 组可直接看到已选高亮与同组剩余可选项。
- **看哪儿分组 Tab 旁显示该组已选数**：某分组已勾选特征时，在分组标签旁附极小的朱色数字（未选时不显示），方便切换分组后仍一眼看出其他部位已勾选的线索。
- **快速核对抽屉里“有标注”口诀圈号采用实心朱圆（`bg-seal text-background`）**：神像页首屏口诀有点击推近态（默认朱边白底、激活朱底白字），抽屉内无点按推近交互，用实心朱圆与无标注空心灰圆拉开层次，视觉区分更直觉。
- **组内特征按当前剩余数量动态排序**：未选时与初始数量排序完全一致；选中后已选项（剩余数等于当前命中总数）自动居顶，可选特征紧随其后，零结果变淡项沉到底部，减少在 35 项持物里翻越灰按钮的滚动成本。

---

### `pnpm verify` 摘要

- `pnpm lint`（`biome check .`）：72 files，0 errors，0 warnings
- `pnpm typecheck`（`astro check`）：78 files，0 errors，0 warnings，0 hints
- `pnpm test`（`vitest run`）：11 test files，77 tests passed（含新增 5 个 `cropBackground` 用例）
- `pnpm build`（`astro build`）：75 pages built，无错误

---

### 截图清单（`.scratch/d7a/`）

- `find-1280.png`（1280×860 `/find/`）：双栏布局、4×2 一眼线索、五组 Tab 与两列特征、4 列结果卡，插画与圆图无方框
- `find-lion-1280.png`（1280×860 `/find/?f=mount:狮子`）：已选印章、2px 朱圈选中态、零结果变淡、命中 2 尊与“命中：狮子”
- `find-sword-redface-1280.png`（1280×860 `/find/?f=attributes:剑,face_body:红脸`）：自动落到 `手里` 组、双已选印章、无小图空圆“塔”、命中 1 尊四大天王
- `find-390.png`（390×844 `/find/`）：首屏完整可见吸顶候选带、一眼线索、看哪儿 5 个 Tab 与 5–6 行两列特征
- `find-lion-390.png`（390×844 `/find/?f=mount:狮子`）：候选带实时缩到“符合 2 尊”，已选印章与一眼线索选中态清晰
- `find-sword-redface-390.png`（390×844 `/find/?f=attributes:剑,face_body:红脸`）：候选带缩到“符合 1 尊”，`手里 1`、`脸与身 1` 计数准确
- `wenshu-ren-1280.png`（1280×860 `/deities/wenshu/#chapter-ren`）：识别细节下方“按特征再找”展示 4 个小圆图特征 + 1 个空圆首字“五（五个发髻）”

---

### 还不够好的地方

- **抽屉未做交互式真实浏览器截图**：按本单未额外截抽屉展开图，虽已通过构建 CSS 规则核验 `data-[slot=sheet-content]:bg-card` 与 `shadow-float` 权重高于 `sheet.tsx` 默认类且插画容器铺了 `bg-card`，但手机底部抽屉展开后的高度、滚动手感及焦点回到触发处尚未经 Playwright 点击实测。
- **长神像名在手机候选带偶有截断**：6 字名称（如“太乙救苦天尊”）在 `4.5rem` 宽小像下会省略为“太乙救苦…”，再加宽会减少首屏候选带同时露出的尊数，目前按 4 尊半同屏优先做了折中。
- **特征词有 `featureHints` 时手机端无悬停**：按本单将提示放在 `title` 与 `sr-only` 的 `aria-describedby` 中，桌面鼠标悬停和读屏可读，触屏用户无法看到这句补充解释（后续如需可做成按需展开或轻提示）。

### 相关文件
- [plate-marks.ts](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7a-finder/src/lib/plate-marks.ts)
- [plate-marks.test.ts](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7a-finder/src/lib/plate-marks.test.ts)
- [CropCircle.tsx](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7a-finder/src/components/finder/CropCircle.tsx)
- [CropCircle.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7a-finder/src/components/finder/CropCircle.astro)
- [QuickCheckSheet.tsx](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7a-finder/src/components/finder/QuickCheckSheet.tsx)
- [FeatureFinder.tsx](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7a-finder/src/components/finder/FeatureFinder.tsx)
- [find.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7a-finder/src/pages/find.astro)
- [ChapterRen.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7a-finder/src/components/deity/ChapterRen.astro)
- [[id].astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7a-finder/src/pages/deities/[id].astro)
