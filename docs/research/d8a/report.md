I've finished implementing the layout shell (Tailwind header, minimal footer, mobile bottom toolbar), `SiteSearch` with thumbnail search index, `/about/`, and `404.astro`. Biome lint and `astro check` passed with zero issues; waiting for `vitest` and `astro build` to finish before generating the seal favicons and taking verification screenshots.
Seal favicons (`apple-touch-icon.png` and `favicon-32.png`) are generated and verified, the site is rebuilt, and Playwright is capturing the 1280×860 and 390×844 screenshot sets into `.scratch/d8a/`. I'll inspect every screenshot once both batches finish.
I reviewed all 13 initial screenshots and refined the `/about/` section headings so they don't wrap awkwardly on 390px mobile screens. Re-running `pnpm verify` and restarting the preview server to re-capture `/about/` and check multi-result / empty search states.
Capturing the updated `/about/` screenshots along with the multi-result, empty, and no-result search states, then stopping the preview server. I'll inspect the new screenshots once done.
> **D8a 全站外框已完成并本地提交（4 个原子提交，未推送）**：`pnpm verify` 全项通过，16 张桌面与手机截图已逐张核对，无插画方框露边与窄屏挤压。

### 改动文件

- **全站外框与站名印**：修改 `SiteLayout.astro`、`Seal.astro`（重写页眉与极简页脚为 Tailwind，新增手机底部工具条，挂接站点图标与 `theme-color`）。
- **名称搜索与缩略图索引**：新增 `SiteSearch.tsx`，修改 `search-index.ts`、`search-index.json.ts`、`search-index.test.ts`。
- **独立页面与站点图标**：新增 `about.astro`、`404.astro`、`favicon-32.png`、`apple-touch-icon.png`。
- **边界确认**：未改动任何禁止范围文件（专题、本命佛、图鉴列表、`DeityCard`、首页/神像/认一尊/组合/逛寺观页面内容及 `src/components/ui/`）。

---

### 实现说明

**页眉、手机底部工具条与极简页脚**
- `SiteLayout.astro` 移除全部 scoped CSS，统一改用主题 token 与 Tailwind 工具类；`Seal.astro` 新增 `sm` / `md` / `lg` 三档印章尺寸。
- 桌面（`>= 48rem`）保留站名印 + 站名、五项主导航（沿用原 `aria-current` 规则，当前项呈朱色并带字下朱点）及右侧搜索按钮（`Search` 线宽 `1.35` + `⌘K` 提示框，非 Mac 挂载后替换为 `Ctrl K`）。
- 手机（`< 48rem`）页眉精简为印章 + 站名（`< 22rem` 时仅留印）与「图鉴 / 组合 / 专题」；底部常驻 `3.75rem` 纸色实底工具条（`z-40`，配 `shadow-float` 与 `safe-area-inset-bottom`），居中朱色方角「现场认一尊」主按钮，左侧 `Map` 图标「逛寺观」、右侧 `Search` 图标「搜索」，页脚手机端留足底部内边距避免遮挡。

**全站名称搜索（单岛事件委托方案）**
- 仅在 `SiteLayout.astro` 挂载一处 `<SiteSearch client:idle />` 负责 shadcn `Dialog`；页眉搜索按钮、手机工具条搜索项、404「按名字搜索」统一渲染为静态 HTML（带 `data-open-search`），由 `SiteSearch` 委托点击并记录 `finalFocusRef`，减少水合体积并消除首屏抖动，同时支持 `⌘K` / `Ctrl+K` 与 `?search=` 参数直达。
- `search-index.json.ts` 构建时通过 `getImage` 为有插画条目生成 112px 宽 WebP 缩略图输出 `thumb`；`SiteSearch` 首次打开才 `fetch('/search-index.json')` 并内存缓存。
- 结果列表小图装在 `2.75rem` 的 `bg-card` 方块中再套 `plate-img`，避免在 `bg-popover` 上露出纸底方框；当前项仅用 `bg-card`（不用朱色），实现 combobox/listbox ARIA、中文输入法组合态防误触回车、`aria-live="polite"` 播报与无结果引导至 `/find/`。

**关于页、404 与站点图标**
- `about.astro` 控制 38rem 行宽、1px 墨色短线节标题与大留白，五节各有对应示意：立场（「民俗说法」小章示例）、插画说明（观音 `plate-img` 垫 `bg-card` + 圈号核对清单）、来源与核查（A/B/C 三级卡片）、观者视角（复用 `MiniAltar` 呈现西方三圣 + 标尺 + 朱色三角「你站在这里」）、图片来源（`ⓘ` 与三项留痕字段），不含授权条款。
- `404.astro` 居中呈现站名印、主副提示与三个跳转链接，「按名字搜索」无 JS 时直达 `/deities/`，有 JS 时呼出搜索框。
- 站点图标以站内思源宋体渲染 180×180 `apple-touch-icon.png` 并用 `sharp` 缩放产出 32×32 `favicon-32.png`（临时脚本已清理，未入库）。

---

### 偏离本单之处与理由

- **未产出 `public/favicon.svg`，仅提供 PNG 图标**：浏览器会阻止 `<link rel="icon">` SVG 加载外部 WebFont，直接写 `<text>` 会回退系统字或乱码，且当前环境无 `fontTools` 将思源宋体转路径；按本单「做不到可靠的 SVG 就只用 PNG」的约定，保留两张高可靠 PNG。
- **保留 `?search=` 查询参数支持**：用于截图验收，实现极轻量，留在 `SiteSearch.tsx` 中亦方便后续外链或验收复测。
- **关于页每节在 1px 短线与一句话 `h2` 之间加了一行 `apparatus` 节名**：初版将节名拼在 `h2` 里导致 390px 屏宽出现两字孤行换行，拆分后既与页脚锚点文案一致，又让五个 `h2` 在 390px 下均单行落齐。
- **手机端搜索输入框占位符使用 `placeholder:text-body md:placeholder:text-lead`**：避免 15 字占位文案在 390px 宽被截断，输入文字本体仍为 `text-lead`，且未引入六级字号外的新字号。

---

### `pnpm verify` 摘要

- **`pnpm lint`（Biome）**：82 个文件，0 errors。
- **`pnpm typecheck`（`astro check`）**：88 个文件，0 errors / 0 warnings / 0 hints。
- **`pnpm test`（Vitest）**：13 个测试文件、94 个用例全部通过（含新增的 `thumb` 透传单测）。
- **`pnpm build`（Astro static）**：77 个页面与静态端点全部构建成功（含 `/about/`、`/404.html`、`/search-index.json`）。

---

### 截图清单（`.scratch/d8a/`）

- **1280×860**：`home-desktop.png`、`guanyin-desktop.png`、`find-desktop.png`、`about-desktop-full.png`（含完整关于页与页脚）、`404-desktop.png`、`search-desktop.png`（`?search=南海`，别名命中）、`search-multi-desktop.png`（`?search=佛`，含 8 条混合状态）、`search-noresult-desktop.png`（`?search=不存在`）。
- **390×844**：`home-mobile.png`、`guanyin-mobile.png`、`find-mobile.png`（含吸顶候选带与主按钮当前态）、`temples-mobile.png`（含「逛寺观」当前态）、`about-mobile-full.png`（含完整关于页与手机页脚留白）、`404-mobile.png`、`search-mobile.png`（`?search=南海`）、`search-empty-mobile.png`（空输入态）。

---

### 觉得还不够好的地方

- **32×32 `favicon-32.png` 四字笔画较密**：白文四字方印在 32px 尺寸下「鉴」等繁笔字细节偏糊（180×180 很清晰），后续若做精细像素微调，可考虑 32px 版本适当放宽内框或减淡内边线以换取字芯面积。
- **`SiteSearch` 以 `client:idle` 挂载存在极短首屏空窗**：页面刚打开、浏览器尚未触发 `idle` 前点击页眉或底栏 `<button data-open-search>` 不会立即响应（404 链接则会回退跳 `/deities/`）；若后续觉得影响首屏直点体验，可改为内联轻脚本缓存点击事件或调整挂载时机。
- **桌面页眉 768px–840px 边缘区间略紧**：当前断点与 48rem 规格一致，实测 1280px 很舒展；若在极窄桌面窗（约 768px）下同时显示站名、五项导航与搜索框，间距偏紧凑，可后续按需要微调 `md:gap-5 lg:gap-7`。

### 相关文件
- [SiteLayout.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8a-chrome/src/layouts/SiteLayout.astro)
- [Seal.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8a-chrome/src/components/Seal.astro)
- [SiteSearch.tsx](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8a-chrome/src/components/search/SiteSearch.tsx)
- [search-index.ts](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8a-chrome/src/lib/search-index.ts)
- [search-index.json.ts](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8a-chrome/src/pages/search-index.json.ts)
- [search-index.test.ts](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8a-chrome/src/lib/search-index.test.ts)
- [about.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8a-chrome/src/pages/about.astro)
- [404.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8a-chrome/src/pages/404.astro)
- [favicon-32.png](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8a-chrome/public/favicon-32.png)
- [apple-touch-icon.png](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8a-chrome/public/apple-touch-icon.png)
