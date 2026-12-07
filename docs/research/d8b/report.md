正在跑 `pnpm verify`（lint、typecheck、Vitest 单测已通过，正在完成静态构建），构建完成后开始启动预览并逐张截图核查。
已修复截图中发现的 4 处细节（按钮前景色被 `tailwind-merge` 误吞、本命佛圆盘内框圆角避免遮断细环、桌面表首列最小宽防换行、佛寺示意小图移动端宽度），正在重新跑 `pnpm verify`，通过后重截对比图确认。
> **结论**：D8b 三个界面切片（专题文章页、本命佛查询页、图鉴列表页与 `DeityCard`）已全部完成改版，通过 `pnpm verify` 与桌面/手机 19 张截图逐张复查，并在 `design/d8b-pages` 分支按单职责拆分完成 3 个本地提交（未推送）。

---

### 改动文件

**专题文章页与内容模型**（commit `2e3abcd`）
- 新增 `table-labels.ts`、`table-labels.test.ts`：构建期为 Markdown 渲染表格的每个 `td` 注入对应表头 `data-label`。
- 修改 `content.config.ts`：为 `topics` schema 新增可选 `figures`（最多 8 个不重复神像 id）。
- 修改 5 篇专题 frontmatter：`buddha-vs-bodhisattva.md`、`buddha-groups.md`、`caishen.md`、`syncretism.md`、`benmingfo.md`。
- 改版 `topics/[id].astro`：迁移至 Tailwind 与主题 token，补齐三类页首示意、响应式对照表、外链弱化。

**本命佛查询页**（commit `d59ebf3`）
- 新增 `zodiac-dial.ts`、`zodiac-dial.test.ts`：构建期计算十二地支顺时针圆盘坐标、中央短标题与同配生肖汇总。
- 改版 `benmingfo.astro`：保留无 JS 单选 + CSS `:checked`/`:has()` 切换，改版为十二生肖圆盘与侧/下结果栏。

**图鉴列表页与神像卡片**（commit `3c8208d`）
- 改版 `DeityCard.astro`：删去 scoped CSS，统一为 `bg-card` 方角无阴影卡片，左上角保留 `图 01` 样式图版号，将 `view-transition-name: plate-<id>` 挂在 `bg-card` 容器上。
- 改版 `deities/index.astro`：删去 AI 生成说明行与 scoped CSS，新增吸顶体系分段条（含 IntersectionObserver 原生脚本）、三系小圆点（`ochre`/`azure`/`sage`）与 1px 墨色短线起头。

---

### 实现说明

**专题文章页 `/topics/<id>/`**
- **字级与对齐取舍**：`h1` 全端采用 `font-serif text-title`，与逛寺观、本命佛、图鉴列表页保持统一克制体量，也让较长标题（如 16 字的造像辨认专题）在桌面端不显得笨重；页首与 `--measure`（38rem）正文统一左对齐于 `.wrap`，与全站其余页面一致，桌面端对照表可在同一左边界向右展开至 `60rem`。
- **页首示意与 `figures` 填充**：构建时通过 `requireDeity` 校验并剔除群像条目（`luohan`、`sidatianwang`、`jingang-lishi`、`jiaye-anan`、`riguang-yueguang`、`sanguan` 等），各篇如下：
  - `buddha-vs-bodhisattva`：`shijiamouni`、`guanyin`、`wenshu`、`puxian`、`dizang`、`weituo`、`qielan`、`budongmingwang`（按首现顺序取 8 尊，覆盖佛/菩萨/护法/明王，略过仅一笔带过的 `piluzhena` 以纳入明王代表 `budongmingwang`）。
  - `buddha-groups`：`amituo`、`shijiamouni`、`yaoshi`、`randeng`、`mile`、`piluzhena`、`puxian`、`wenshu`（按对照表首现顺序取前 8 尊单尊像）。
  - `caishen`：`wencaishen`、`zhaogongming`、`guangong`（对应表格三类财神）。
  - `syncretism`：`guangong`、`qielan`、`guanyin`、`kongzi`、`shijiamouni`、`daode`（覆盖"关公和慈航真人"与"三尊同殿/三脸同图"两节主要神像）。
  - `benmingfo`：`guanyin`、`xukongzang`、`wenshu`、`puxian`、`dashizhi`、`piluzhena`、`budongmingwang`、`amituo`（十二生肖表对应的完整 8 尊）。
  - `buddhist-temple-layout`、`taoist-temple-layout`：未填 `figures`，使用 `TempleAxisSvg`（`buddhist-mini` / `taoist-mini`，`surface="background"`）配文字链接"在平面图上走一遍"。
  - `temple-types`：未填 `figures`，竖排大字"寺观宫庙"（`font-serif tracking-[0.3em]`，手机 `text-title`、桌面 `text-display`）。
- **对照表与外链**：桌面（≥ 48rem）采用无斑马纹、无竖线、无底色的横线表，`th` 下 1px `foreground`、行间 1px `border`，首列宋体且最小宽 `7.5em`；手机（< 48rem）用 `display: block` 将每行转为块级条目，首列作加粗宋体标题，其余列由 `td::before` 读取 `data-label` 显示 `text-caption text-muted-foreground` 表头名。站外链接（`a[href^="http"]`）退为 `text-caption text-muted-foreground` 配 `border` 下划线，站内链接保持正文样式。页尾仅留一行"回到专题"，不重复列神像。

**本命佛查询 `/benmingfo/`**
- **圆盘与移动端取舍**：构建期通过 `dialPointPercent` 沿半径 `42.5%` 计算 12 个顺时针坐标（子鼠正上），内嵌 1px `border` 细环贯穿按钮中心。经几何核算，手机端 `390px` 视口下圆盘宽 `min(100%, 21.5rem)`、按钮 `48px`（≥ 44px）相邻间距约 `27px`，仍可容纳中央 `9rem` 插画与名称，因此**移动端保留圆盘方案**，未退回 4×3 网格；桌面端圆盘宽 `27rem`、按钮 `3.25rem`、中央插画 `14rem`，右侧分栏展示结果。
- **圆盘中央长名与融合**：中央为"大日如来（毗卢遮那佛）"去掉括注显示"大日如来"，右侧结果栏保留完整名称；中央容器为正圆 `rounded-full bg-background` 且无 `transform`/`opacity`，避免遮断细环并确保 `plate-img` 与纸底完全融合。不加 `view-transition-name`。
- **渐进增强参数**：附带 10 行客户端脚本支持 `?z=鼠` 等查询参数预选对应单选框（用于截图验证与链接直达），无 JS 时表单切换照常生效。

**图鉴列表 `/deities/` 与 `DeityCard`**
- 图版号格式化为 `图 01`（两位数等宽），置于卡片左上角图片上方，避免与群像或高冠插画重叠；卡片样式与认一尊结果卡一致（`bg-card`、方角、无阴影、插画 `plate-img` 在上、宋体名称与 `apparatus` 类别在下）。
- 吸顶分段条使用 `sticky top-0 z-20`（当前全站页眉为静态定位，与神像页/逛寺观页吸顶约定一致），点击平滑滚至对应段，滚动时由原生 `IntersectionObserver` 同步 `data-active` 与 `aria-current="location"`。

---

### 偏离本单之处与理由

1. **表格 `data-label` 注入未采用 rehype 插件，改用构建期 HTML 纯函数 `addTableLabels`**
   - 原因：仓库使用 Astro 7.4.14，默认 Markdown 处理器已切换为 Sätteri，未安装 `@astrojs/markdown-remark`，在 `astro.config.mjs` 配置 `markdown.rehypePlugins` 会直接报错要求安装新依赖（违反不新增 npm 依赖的约束）。改在 `topics/[id].astro` 中对 `topic.rendered.html` 调用纯函数 `addTableLabels` 并配 Vitest 单测，同样在构建期完成、零新增依赖且不改 `astro.config.mjs`。
2. **墨色按钮未直接挂载 React `<Button>`，改用 `buttonVariants` 施加于原生 `<a>`**
   - 原因：shadcn 的 `Button` 是基于 `@base-ui/react/button` 的 React 组件，在 `.astro` 模板中无法直接通过 `render={<a />}` 传递 JSX 节点；直接复用 `src/components/ui/button.tsx` 导出的 `buttonVariants`，同时绕开 `tailwind-merge` 将自定义 `text-label` 误判为颜色而覆盖 `text-primary-foreground` 的冲突（首次截图复查时发现并已修复），既保持 shadcn 按钮外观又输出零水合原生链接。

---

### `pnpm verify` 摘要

- `pnpm lint`（Biome）：83 个文件检查通过，0 错误。
- `pnpm typecheck`（`astro check`）：89 个文件，0 errors / 0 warnings / 0 hints。
- `pnpm test`（Vitest）：15 个测试文件、98 条用例全部通过（含新增 `table-labels.test.ts`、`zodiac-dial.test.ts`）。
- `pnpm build`（Astro static）：75 个静态页面构建完成，无报错。

---

### 截图清单（`.scratch/d8b/`，已逐张目视核查）

- 专题页：`topic-buddha-groups-1280.png`、`topic-buddha-groups-390.png`、`topic-buddha-groups-table-1280.png`（1280×1800）、`topic-buddha-groups-table-390.png`（390×1800）、`topic-caishen-1280.png`、`topic-caishen-390.png`、`topic-buddhist-layout-1280.png`、`topic-buddhist-layout-390.png`、`topic-temple-types-1280.png`、`topic-temple-types-390.png`、`topic-benmingfo-1280.png`、`topic-benmingfo-390.png`
- 本命佛页：`benmingfo-1280.png`、`benmingfo-390.png`、`benmingfo-shu-1280.png`（`?z=鼠`）、`benmingfo-shu-390.png`（`?z=鼠`）、`benmingfo-niu-1280.png`（`?z=牛`，核对"同配：牛、虎"）
- 图鉴列表页：`deities-1280.png`、`deities-390.png`
- 核查结果：专题页首小像、本命佛圆盘中央、图鉴卡片均无纸底色差方框；预览服务已通过 `pnpm exec astro preview stop` 关闭。

---

### 还不够好的地方

- **极窄屏幕（< 340px）的本命佛圆盘**：390px 手机下圆盘与 48px 按钮间距充裕，但在 320px 级别的极窄屏下圆盘直径会缩至约 280px，中央插画与按钮距离会偏紧；若后续要兼容 320px，可在 `max-[22rem]` 下把圆盘切换为网格。
- **佛寺/道观布局专题在 390px 下的示意块高度**：`TempleAxisSvg.astro` 内部自带 `w-auto`，在 Tailwind 样式顺序下覆盖了传入的 `w-36`，导致 390px 上中轴示意图相对偏大且将"在平面图上走一遍"折到下一行；视觉上仍整齐，但如需在手机上并排更紧凑，需要微调 `TempleAxisSvg.astro`（本单未改动共享首页组件）。
- **与 D8a 吸顶页眉的衔接**：图鉴列表页的分段条目前用 `sticky top-0 z-20`（匹配当前静态页眉）；若 D8a 将站点页眉改为吸顶，合并时需把图鉴页分段条的 `top-0` 对齐为页眉高度变量。

---

### 相关文件

- [table-labels.ts](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8b-pages/src/lib/table-labels.ts)
- [table-labels.test.ts](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8b-pages/src/lib/table-labels.test.ts)
- [zodiac-dial.ts](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8b-pages/src/lib/zodiac-dial.ts)
- [zodiac-dial.test.ts](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8b-pages/src/lib/zodiac-dial.test.ts)
- [content.config.ts](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8b-pages/src/content.config.ts)
- [topics/[id].astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8b-pages/src/pages/topics/[id].astro)
- [benmingfo.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8b-pages/src/pages/benmingfo.astro)
- [DeityCard.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8b-pages/src/components/DeityCard.astro)
- [deities/index.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8b-pages/src/pages/deities/index.astro)
- 专题内容（5 篇新增 `figures`）：[benmingfo.md](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8b-pages/src/content/topics/benmingfo.md)、[buddha-groups.md](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8b-pages/src/content/topics/buddha-groups.md)、[buddha-vs-bodhisattva.md](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8b-pages/src/content/topics/buddha-vs-bodhisattva.md)、[caishen.md](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8b-pages/src/content/topics/caishen.md)、[syncretism.md](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d8b-pages/src/content/topics/syncretism.md)
