审查了 `design/plate-catalogue` 相对 `main` 的 D1–D8 改动，发现需要合并前修正的问题，主要涉及佛坛方位误导、导航联动和无障碍。

## 高

1. **「在哪儿见」把待核的侧位画成确定排位。** 观音页的娑婆三圣小佛坛按 `members` 原顺序画成「观音在观者左、地藏在观者右」，而条目只确认释迦居中。同一处还漏传 `illustration_half`，东方三圣的小佛坛会在两侧各画一次完整的日月光双人图。建议按 `order`、`center` 和无排位分别生成小佛坛，并传递半图字段。 [神像页数据](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/pages/deities/[id].astro:111) · [方位标签](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/components/deity/WhereFoundSection.astro:73) · [娑婆三圣数据](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/content/groups/suopo-sansheng.yaml:15)

2. **三官页默认插画和排位牌左右相反。** 打开默认的上海城隍庙排法，牌位是观者左地官、右水官，上方固定插画却是观者左水官、右地官。切换排法只移动牌位。建议在固定插画下标明它自身的排位，并把图注和当前实例的排位标尺分开。 [佛坛舞台](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/components/groups/AltarStage.tsx:211) · [上海排位](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/content/groups/sanguan.yaml:17) · [插画核对记录](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/content/deities/sanguan.yaml:122)

3. **寺观页同步殿名时会带动整页滚动。** 手机端首次打开短视口页面，或点平面图跳到另一座殿，`setActive()` 会对殿名条里的链接调用 `scrollIntoView()`。这个调用也会滚动外层页面，因此在殿名条尚未进入视口时可造成首屏跳动，或干扰刚发起的殿卡跳转。建议只调整殿名条自身的横向滚动。 [寺观联动](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/components/temples/temple-scroll.ts:45)

4. **三个吸顶导航在常见宽屏上失去预期的垂直探测区。** `IntersectionObserver.rootMargin` 的百分比按根元素**宽度**计算。以 1920×1080 为例，寺观页上下各缩进 `12%` 和 `55%`，合计约 1286px，超过整个视口高度。图鉴和神像细读章节也用了同样的写法，滚动时高亮可能滞留或错过当前节。建议按视口高度换算成像素，并在尺寸变化后更新观察区域。 [寺观联动](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/components/temples/temple-scroll.ts:113) · [图鉴联动](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/pages/deities/index.astro:180) · [章节联动](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/pages/deities/[id].astro:466)

5. **出处弹层打开后焦点仍停在角标上。** 在观音页「知 → 冷知识」用 Enter 打开出处，原生 `popover` 内没有 `autofocus`，打开后的脚本也只定位。该处还把 `<div>` 和 `<p>` 放进正文 `<p>`，浏览器解析时会提前闭合正文段落。建议改用可内联的弹层标记或把弹层移出段落，并把焦点送进来源链接，关闭后回到角标。 [出处组件](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/components/deity/SourceCite.astro:18) · [冷知识调用处](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/components/deity/ChapterZhi.astro:118)

6. **减弱动效下，快速核对抽屉仍滑入，搜索和图廊仍播放弹层过渡。** 开启系统「减少动态效果」再打开这些弹层，调用方没有覆盖弹层和遮罩的进出动画。建议在使用方或全局主题层按 `prefers-reduced-motion` 禁用这些过渡，保留桌面弹层的最终定位。 [快速核对](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/components/finder/QuickCheckSheet.tsx:65) · [搜索](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/components/search/SiteSearch.tsx:225) · [图廊](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/components/deity/PhotoGallery.tsx:82)

7. **首页长卷有未铺纸色的插画层叠上下文。** 每尊外层 `<li>` 的 `z-index` 建立层叠上下文，指向某尊时，相邻图片的链接又因 `opacity: 0.35` 建立一层。两处均没有纸底，现有代码依赖最外层再做一次 `darken`，违反指定的铺底规则。建议把命名过渡和透明度应用到有纸底的画幅包装层，再检查淡出及翻页快照。实际方框是否可见待浏览器验证。 [长卷画幅](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/components/home/HomeScroll.astro:366) · [聚焦淡出](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/components/home/HomeScroll.astro:558)

8. **部分实际渲染的颜色和字号绕过主题 token。** 关闭 WebGL 会用到长卷降级雾的 `#cdbea8`，选中文字会用到全站 `::selection` 的 `#e6cdb2`，寺观平面图标签也直接使用 9.5–11.5 的字号。全局标题默认规则另设了三个字号。建议把颜色归入主题，并让 SVG 标签和标题默认值引用现有六级字号。 [长卷降级雾](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/components/home/HomeScroll.astro:240) · [全局样式](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/styles/global.css:147) · [平面图标签](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/components/temples/TemplePlan.astro:68)

## 中

1. **手机端会运行看不见的 WebGL 雾。** 窄屏用 CSS 隐藏画布，但只要首页长卷在视口内，脚本仍会建立 WebGL 上下文并逐帧绘制。桌面运行中发生 `webglcontextlost` 时也没有切换静态雾的路径。建议只在雾实际显示时初始化，在尺寸切换或上下文丢失时停帧并切换到适用的静态显示。 [初始化](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/scripts/home-scroll.ts:83) · [画布显示条件](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/components/home/HomeScroll.astro:229) · [渲染循环](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/scripts/mist.ts:260)

2. **慢网下滚动长卷会反复给同一图片注册监听。** 未加载的图片会保持 `pending`。进入横向检测范围后，每次滚动都可能再注册一组 `load` 和 `error`，同时穿插布局写入与 `getBoundingClientRect()` 读取。建议为每张图记录一次待加载状态，把显影触发交给观察器，或在回退路径中复用已测坐标。 [显影监听](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/scripts/home-scroll.ts:91) · [滚动更新](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/scripts/home-scroll.ts:256)

3. **反查在过渡提交前可丢失一次选择，并会删除其他查询参数。** 两个切换在第一个过渡回调执行前触发时，都基于旧 `selected` 计算，后一次会覆盖前一次。打开 `/find/?f=…&search=观音` 再改筛选，也会删掉 `search`。建议用最新选择计算下一状态，在同一次提交中同步结果和 URL，并只替换 `f`。 [URL 同步](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/components/finder/FeatureFinder.tsx:61) · [选择和过渡](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/components/finder/FeatureFinder.tsx:92)

4. **神像页的口诀选中态会残留在其他锚点下。** 直接访问有标注的 `#tell-1`，再点「细读」或「跳到正文」，URL 已换成新的锚点，插画仍保持原缩放和选中圈号。建议在 hash 变化时始终用解析结果更新 `activeTell`，空值也同步。 [口诀锚点同步](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/components/deity/DeityScene.tsx:134)

5. **搜索按钮在水合前点击无响应。** 页眉和手机工具条上的按钮在 HTML 到达时已可见，但点击监听和快捷键要等 `client:idle` 水合后才注册。慢网中第一次点击会丢失。建议把触发器做成有图鉴回退地址的链接，水合后拦截；也可以提早绑定触发器。 [搜索入口](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/layouts/SiteLayout.astro:228) · [监听注册](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/components/search/SiteSearch.tsx:140)

6. **首屏主动请求了多张用户还看不到的插画。** 本命佛初始没有选中生肖，却对 12 个生肖面板里的插画全部标记 `eager`；寺观页也对所有殿卡小像如此处理。建议未选中的生肖图和首屏以下殿卡用 `lazy`，只为实际首屏图保留 `eager`。 [生肖插画](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/pages/benmingfo.astro:116) · [殿卡插画](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/components/temples/TempleHallCard.astro:83)

7. **合法的寺观数据可生成被裁断的配殿。** 用一段中轴、五座配殿调用 `computeTemplePlanLayout`，实测返回的 `viewBoxHeight` 是 104，最下方配殿底边是 140。现行 schema 接受该输入，现有测试没有覆盖此情形。建议按中轴和配殿的最下边界共同计算画布高度，并补一个回归用例。 [布局计算](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/lib/temple-plan.ts:232) · [现有布局测试](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/lib/temple-plan.test.ts:88)

## 低

- **长卷布局有两套，测试较多的那套没有生产调用方。** `computeScrollLayout` 自行推导画幅宽、间距和段起点，页面实际由 CSS 排版后读取 DOM。改 `.scroll-track` 的间距时，这组纯函数测试仍会通过。建议删掉未使用的完整布局推导，保留页面实际调用的计算及对应测试。 [未使用的布局推导](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/lib/scroll-layout.ts:76) · [实际测量](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/scripts/home-scroll.ts:320)

## 待确认

- **寺观 SVG 的殿名链接是否出现在读屏导航中。** 外层 SVG 声明 `role="img"`，内部同时有可聚焦的殿名链接。用 VoiceOver 和 Chromium 无障碍树检查链接列表、Tab 顺序和激活行为。 [寺观平面图](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/review-d/src/components/temples/TemplePlan.astro:19)

## 检查结果

| 命令 | 结果 |
| --- | --- |
| `rtk pnpm test` | pnpm 无法打开存储锁。直接用本地 Vitest 切到线程池并禁用磁盘缓存，**15 个测试文件、99 个用例全部通过**。 |
| `rtk pnpm typecheck` | 同样被 pnpm 存储锁拦截。直接运行 `astro check` 也因只读权限无法创建同步缓存。`--noSync` 缺少生成的内容类型，完整类型检查未验证。 |
| `rtk pnpm lint` | 同样被 pnpm 存储锁拦截。直接运行本地 `biome check .`，**86 个文件通过**。 |

另外用 Astro 编译器在内存中解析了 31 个模板，未报告语法诊断。未运行构建或预览，未联网，工作树保持干净。
---

## 统筹方核实（2026-12-06）

审查方：Codex `gpt-6.2-sol high`，只读，审 `design/plate-catalogue` 相对 `main`（`45f3307`）。逐条对照代码和浏览器实测后：

| 条目 | 结论 | 依据 |
| :-- | :-- | :-- |
| 高 1 微缩佛坛把待核侧位画成确定排位、漏传半图 | 属实，D9 修 | `suopo-sansheng` 只有 `center` 排法，神像页仍按 `members` 顺序标"观者左／右"；同一规则在三处各写一遍 |
| 高 2 三官插画与默认排法左右相反 | 属实，D9 加说明 | 插画核对记录是"左水官、右地官"，默认排法是上海城隍庙"左地官、右水官" |
| 高 3 殿名条 `scrollIntoView` 带动整页 | 属实，D9 修 | `block: "nearest"` 在殿名条不可见时会滚页面 |
| 高 4 `rootMargin` 百分比按宽度计算 | **不成立** | 浏览器实测：视口 1278×806、`-40%` 上边距得到 322px，按高度计算 |
| 高 5 出处弹层在 `<p>` 里放 `<div>`/`<p>` | 嵌套属实，D9 修；焦点部分不改 | 弹层紧跟按钮，Tab 自然进入 |
| 高 6 减弱动效时弹层仍有动画 | 属实，D9 加全局规则 | `global.css` 只有零散的 reduce 规则 |
| 高 7 长卷层叠上下文没铺底 | **不构成可见问题** | `<li>` 自身 `darken` 混合；指向变淡时取像素，图内外都是 245,236,222 |
| 高 8 绕过 token 的颜色和字号 | 部分修 | `::selection`、雾降级色改用变量；SVG 坐标字号随图缩放，不改；全局标题默认字号本轮不动 |
| 中 1 手机上跑看不见的 WebGL | 属实，D9 修 | 循环只看 `stage` 是否在视口 |
| 中 2 慢网重复挂显影监听 | 属实，D9 修 | 未加载的图没有 pending 标记 |
| 中 3 反查连点丢选择、删掉其他参数 | 属实，D9 修 | 闭包里的旧 `selected`；`syncUrlWithChoices` 重写整段查询串 |
| 中 4 口诀选中态残留 | 属实，D9 修 | hash 换成非口诀锚点时不清空 |
| 中 5 搜索水合前点击无响应 | 有意取舍，不改 | 首页不为搜索提前加载 React |
| 中 6 未显示的插画设成 eager | 属实，D9 修 | 本命佛 12 个面板、殿卡小像 |
| 中 7 平面图配殿多时被裁 | 属实，D9 修并补测试 | 画布高度只按中轴算 |
| 低 未用的 `computeScrollLayout` | 属实，D9 删 | 无生产调用方 |
| 待确认 SVG `role="img"` 内的链接 | 属实，D9 改 `role="group"` | `role="img"` 让子元素对读屏不可见 |

## D9 验收（2026-12-06）

- 14 项按单完成，`pnpm verify` 在沙盒外重跑通过（103 条测试，77 页）。
- 浏览器实测：390 宽首页不创建 WebGL 上下文，桌面雾照常初始化；逛寺观页手机初开不跳、点殿名条落到对应殿卡；减弱动效下搜索弹层打开、关闭后从 DOM 卸载；东方三圣小佛坛两侧各显示自己那半张插画；娑婆三圣标"中尊居中，两侧左右待核"。
- 验收中另发现：真浏览器（DPR 2）里插画边缘一像素比衬底亮 1–4 级，构成一圈细框（headless 截图里没有）。`plate-img` 加 `clip-path: inset(1px)` 后，抽查四页插画边缘像素无亮线。
