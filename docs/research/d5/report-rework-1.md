6 项返工均已逐条独立提交，`pnpm verify` 已通过，正在重新截取 11 张返工验收截图，完成后逐张审阅并做舞台边缘像素取样。
已先停止原有 4420 预览进程并重启到 4410 端口，正在截取 11 张返工验收图。
已完成 D5 第 1 轮返工的全部 6 项修改，每项独立本地提交（未推送），`pnpm verify` 全量通过，并完成 11 张返工验收截图与边缘像素取样自查。

---

### 6 项改动说明与提交记录

1. **卡片底色改为衬纸色（`22c3030`）**
   - 在 `global.css` 的 `:root` 中将 `--card` 改为 `#eee5d5`（`--card-foreground: #2b2621`，`--popover: #f7efe1` 保持不变），并补充了衬纸色说明注释。
   - **观感反馈**：`#eee5d5` 与页面纸色 `#f4ecde` 拉开温润的托纸层次，不闷；“别认错”里的大势至、准提与“在哪儿见”微缩佛坛中变淡的成员已完全消除浅色方框。

2. **推近态改为纸色退淡 + 四边 6% 羽化（`addb92b`）**
   - 在 `DeityScene.tsx` 中将选中态 SVG 径向遮罩从 `fill="var(--foreground)" fillOpacity="0.15"` 改为 `fill="var(--background)" fillOpacity="0.55"`，椭圆外区域朝纸色退淡而非压暗。
   - 在缩放层父容器（舞台裁切视口）上同时铺 `bg-background` 并叠加四边 6% 羽化 `mask-image`（横向与纵向线性渐变经 `mask-composite: intersect` / `-webkit-mask-composite: source-in` 相交），默认态与推近态均带该羽化；圈号与标签置于羽化层之外，不随边角变淡。

3. **大框圈号移至框内靠上偏右（`4904559`）**
   - 在 `plate-marks.ts` 的 `computePinAnchor` 中按框面积是否超过图片面积 12% 分流：大框取 `(xmin + 0.78 × 宽, ymin + 0.12 × 高)`，小框保持右上角外侧，两种情况均夹紧在图内；并在 `plate-marks.test.ts` 新增 12% 边界、文殊骑青狮大框与贴边夹紧单测。

4. **首屏口诀下方加一行“往下看”（`c72e9eb`）**
   - 在 `DeityScene.tsx` 三条口诀下方渲染安静导览行：`往下看` 后以 ` · ` 连接存在的区块（`别认错 · 在哪儿见 · 细读`），缺易混或位置数据时自动省略对应项；样式用 `text-label text-muted-foreground`，hover 变 `text-foreground`，无箭头图标和按钮边框。为 `ConfusionsSection` 与 `WhereFoundSection` 标题补充了 `scroll-mt-8`。

5. **“认”章属性卡去底色（`f118968`）**
   - 在 `ChapterRen.astro` 中移除 7 项识别细节的 `bg-card` 底色与圆角卡片内边距，改为顶部 1px `border-border` 细线起头，保持桌面双列、手机单列及“坐骑”一行式与“持物”安静标签；常见变体保留衬纸色卡片。

6. **“知”章桌面两栏布局（`0121235`）**
   - 在 `ChapterZhi.astro` 桌面端（≥64rem）改为两栏：左栏“来历与职司”（行宽 ≤38rem），右栏顶部对齐并依次排布民间祈愿卡、跨教身份卡与冷知识纸条（宽 `22–24rem`）；“说法不一”置于两栏下方通栏；手机端保持原堆叠顺序。

---

### 像素取样与验收结果

**`pnpm verify` 摘要**
- `pnpm lint`（`biome check .`）：52 files checked，0 errors。
- `pnpm typecheck`（`astro check`）：58 files，0 errors / 0 warnings / 0 hints。
- `pnpm test`（`vitest run`）：7 test files，48 tests passed（新增 2 个圈号测试）。
- `pnpm build`（`astro build`）：75 pages built in 2.32s。

**舞台边缘外侧 vs 内侧像素取样（`sharp` 实测，页面纸底 `#f4ecde` = `rgb(244,236,222)`）**

| 截图 | 边缘外侧 | 边缘内侧 | 结论 |
| :--- | :--- | :--- | :--- |
| `guanyin-tell-1-1280.png` | 左/右/上 `rgb(244,236,222)` | 左/右/上 `rgb(244,236,222)`；下边衣褶处 `rgb(240,232,216)` | 无暗色矩形边，下边衣褶渐隐溶入纸底 |
| `wenshu-tell-1-1280.png` | 左/右/上 `rgb(244,236,222)` | 左/右/上 `rgb(244,236,222)`；下边 `rgb(245,236,222)` | 四周与纸面无界 |
| `guanyin-tell-1-390.png` | 左/右/上/下 `rgb(244,236,222)` | 左 `rgb(243,236,221)`、右/上 `rgb(244,236,222)`、下 `rgb(240,230,214)` | 边缘渐隐平滑，无硬矩形边界 |
| `wenshu-tell-1-390.png` | 左/右/下 `rgb(244,236,222)` | 左/右/下 `rgb(244,236,222)` | 四周完全一致 |
| `guanyin-1280-full.png`（对比卡） | 卡片底 `rgb(238,229,213)`（`#eee5d5`） | 大势至插画四角 `rgb(238,229,213)`（`#eee5d5`） | 差值为 0，插画方框彻底消除 |

**本次重截文件清单（`.scratch/d5/`，11 张）**
- 1280 首屏与整页：`guanyin-1280.png`、`guanyin-1280-full.png`、`wenshu-1280.png`、`wenshu-1280-full.png`、`zhaogongming-1280.png`、`zhaogongming-1280-full.png`
- 390 整页：`guanyin-390-full.png`
- 推近态：`guanyin-tell-1-1280.png`、`guanyin-tell-1-390.png`、`wenshu-tell-1-1280.png`、`wenshu-tell-1-390.png`

---

### 剩余问题与观察

- **冷知识折角对比变浅**：`--card` 调整为 `#eee5d5` 后，`.trivia-slip` 左上折角沿用的 `--muted`（`#eae0cd`）与其明度差仅约 4 级，视觉上比之前更弱；如希望折角仍清晰可见，可改为 `var(--border)`（本轮未自行改色）。
- **手机整页截图中的实拍图廊懒加载**：`guanyin-390-full.png` 位于页面较深处的 `PhotoGallery` 使用 `client:visible` + `loading="lazy"`，在不滚动的静态 `--full-page` 截图中呈 `bg-muted` 占位块（正常滚动浏览时会触发水合与加载）。
- **文殊推近态底部椭圆左右极边轻微羽化**：`wenshu/#tell-1` 的青狮框宽 82%，椭圆左右两侧落入 6% 羽化带内，左右弧顶会被轻微淡化，整体观感柔和但略弱于上下弧段。

---

### 相关文件

- [global.css](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d5-deity-scene/src/styles/global.css)
- [plate-marks.ts](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d5-deity-scene/src/lib/plate-marks.ts)
- [plate-marks.test.ts](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d5-deity-scene/src/lib/plate-marks.test.ts)
- [DeityScene.tsx](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d5-deity-scene/src/components/deity/DeityScene.tsx)
- [ChapterRen.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d5-deity-scene/src/components/deity/ChapterRen.astro)
- [ChapterZhi.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d5-deity-scene/src/components/deity/ChapterZhi.astro)
- [ConfusionsSection.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d5-deity-scene/src/components/deity/ConfusionsSection.astro)
- [WhereFoundSection.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d5-deity-scene/src/components/deity/WhereFoundSection.astro)
- [\[id\].astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d5-deity-scene/src/pages/deities/[id].astro)
