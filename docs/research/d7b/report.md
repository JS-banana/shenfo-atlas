正在执行 `pnpm verify`（lint、typecheck、88 个测试均已通过，等待 `astro build` 完成）。
正在重新构建并执行 `pnpm verify`（lint、typecheck 与 88 个测试均已通过，等待静态构建完成以进行复检截图）。
正在重新截取微调后的页面截图，等待完成后复检。
D7b（组合页"佛坛"与逛寺观页"中轴平面图"）已在分支 `design/d7b-altars-plans` 完成实现、截图自检和本地分主题提交（共 3 个提交，未推送）。

---

### 改动文件

**新增**
- 组合舞台逻辑与测试：`altar-stage.ts`、`altar-stage.test.ts`（第一句提取、主标注选取、半幅框过滤、椭圆与标签定位）
- 组合舞台与详情区块：`AltarStage.tsx`、`AltarFigure.tsx`、`AltarLayouts.tsx`、`GroupNotes.astro`
- 寺观平面图逻辑与测试：`temple-plan.ts`、`temple-plan.test.ts`（简称提取、主殿判定、中轴与配殿几何布局）
- 寺观平面图与殿卡：`TemplePlan.astro`、`TempleHallCard.astro`、`temple-scroll.ts`

**修改**
- `src/components/MiniAltar.astro`：新增可选字段 `illustrationHalf?: "left" | "right"`（完全向后兼容既有调用方），使东方三圣、一佛二弟子在列表微缩佛坛里也能裁切显示各半幅
- `src/components/GuideSources.astro`：改用主题 token 排版
- `src/pages/groups/index.astro`、`src/pages/groups/[id].astro`、`src/pages/temples/[id].astro`

**删除（确认零引用后清理）**
- `src/components/GroupRow.astro`、`src/components/GroupMember.astro`、`src/components/TempleHall.astro`、`src/components/IllustrationFigure.astro`

未触碰 `find.astro`、`finder/`、`ChapterRen.astro`、`deities/[id].astro`、`plate-marks.ts`、首页、`SiteLayout.astro` 及任何依赖或 CLI 配置。

---

### 实现说明

**组合列表 `/groups/`**
- 按佛教、道教分两段，段标题前加 1px 墨色短线；卡片统一 `bg-card`、方角、无阴影，桌面 3 列、手机 1 列，整卡可点击，保留 `requireDeity` 构建时校验。
- 常规组使用 `MiniAltar`（优先按第一种 `order` 排法，否则按 `members` 顺序），全员原色、坛基线下竖排名字；共用群像的组（四大天王、三官）在卡内直接放整张群像插画。

**组合详情 `/groups/<id>/`**
- 首屏观者视角佛坛舞台（`AltarStage.tsx` React island，`client:load`），由 `.astro` 构建时用 `getImage` 预处理图片与最小数据结构，不向浏览器传递完整 YAML。
- 成员插画等高立于 1px 墨色坛基线，半张插画以 `(W/2):H` 容器铺 `bg-background`、图片宽 `200%` 并对右半平移 `-50%`，配合 `plate-img` 融于纸面；每个带 `view-transition-name` 的成员容器同步铺 `bg-background`，确保换位动画和静态下都不露纸底方框。
- 右上角"标出怎么分"（shadcn `Toggle`）打开后叠加朱色 1.5px 细椭圆与 `text-caption` 标签（不推近、不压暗）；半张插画仅绘制中心落在自己半幅内的框；群像（四大天王、三官）绘制条目全部标注框。
- 多排法切换采用 shadcn `ToggleGroup` + 同文档 View Transitions API（300ms、`var(--ease-ink)`，减弱动效或不支持时直接切换），每种排法出处收在切换下方 `<details>` 折叠里；`center` 型（三身佛、娑婆三圣）将中尊居中、两位待核侧尊统一收进"两侧左右待核"浅虚线框内，不硬排左右。
- 舞台以下依次呈现常见位置、现场怎么认（`font-serif text-lead`、`max-w-[38rem]`）、成员去神像页的小插画横排链接、另有排法与实例（含 `order` 的用 `MiniAltar` 画出）以及资料来源折叠。

**逛寺观 `/temples/<id>/`**
- 顶部"佛寺 / 道观"两段链接切换（当前项 `text-seal` + 2px `seal` 下短线），下接标题与 `summary`。
- `TemplePlan.astro` 由 `axis` 与 `side_halls` 数据直接生成内联 SVG 平面图：山门在最下、逐段向上、主殿（大雄宝殿／三清殿）矩形最大、同段多殿同框分格、中轴竖线贯穿、配殿左右交替排列，山门下方标注朱色三角"由此入"。
- 桌面（`≥ 64rem`）左 40% 平面图吸顶、右 60% 展开殿卡，通过原生 `IntersectionObserver`（`temple-scroll.ts`）双向联动高亮当前殿（描边 `seal`、底 `bg-card`）与平滑跳转；手机端平面图收在标题下（高 `≤ 18rem`），下方紧跟吸顶横滑殿名条（中轴各殿 + "配殿"）。
- 殿卡取消旧版折叠列表，直接以留白与 1px `border` 分隔；中轴按段标中文序号（同段并列殿注明"同段并列"），配殿不编号；殿内常见神像横排 7rem 小插画（带 `member` 时显示成员名并注"见××条目"），本殿来源折叠。

---

### 偏离本单之处和理由

- **临时支持 `?marks=1` 查询参数**：在 `AltarStage.tsx` 中读取 URL `?marks=1` 自动打开"标出怎么分"，按本单建议用于 Playwright 静态截图自检，不影响默认打开状态。
- **三官（既有群像又有多排法）的舞台处理**：三官同时具备 `illustration_entry: sanguan` 和 2 种 `arrangements`；详情页上方展示三官群像插画（支持"标出怎么分"），下方排坛用紧凑神位牌承载两种排位并支持 View Transitions 左右换位，避免浪费群像又完整保留两种实证排法。
- **单排法组不在舞台上方重复折叠出处**：仅当 `arrangements.length > 1` 时在切换器下方展示"这组排位的出处"折叠，单排法出处归入文末统一的"资料来源"折叠；这样可以省出首屏垂直空间，让 1280×860 视口完整囊括整座佛坛与"你站在这里"标记。
- **单尊无独立插画成员（如三身佛中的卢舍那佛）**：用 `bg-card` 竖排神位牌占位，保证坛面结构与 `MiniAltar` 视觉一致；在"去神像页细看"中标注"暂无独立条目"且不渲染无效链接。
- **殿卡小插画改用 `loading="eager"`**：实测 `--full-page` 整页截图时，页面下部的 `loading="lazy"` 殿卡小图不会触发加载而留空；单张小插画 webp 仅数 KB，改为 eager 后全页与快速滚动均无缺图。
- **面包屑去掉箭头字符**：旧版 `← 组合` 改为 `组合 / 组名`，遵守视觉要求中"不用装饰性箭头"。

---

### `pnpm verify` 摘要

| 检查项 | 结果 | 摘要 |
| :-- | :-- | :-- |
| `pnpm lint` | `[已验证]` 通过 | Biome 检查 75 个文件，0 errors / 0 warnings |
| `pnpm typecheck` | `[已验证]` 通过 | `astro check` 81 个文件，0 errors / 0 warnings / 0 hints |
| `pnpm test` | `[已验证]` 通过 | Vitest 13 个测试文件 / 88 个用例全部通过（含新增 16 个单测） |
| `pnpm build` | `[已验证]` 通过 | 75 个静态页面构建完成，内容 schema 与 `requireDeity` 校验全过 |

---

### 截图清单（`.scratch/d7b/`）

全部使用 `pnpm dlx playwright@1.64.0 screenshot --browser chromium --wait-for-timeout=3000` 在 `http://localhost:4450` 截取并逐张复核（预览服务已用 `pnpm exec astro preview stop` 关闭）：

- `/groups/`：`groups-1280.png`、`groups-390.png`
- `/groups/xifang-sansheng/`：`xifang-1280.png`、`xifang-390.png`、`xifang-marks-1280.png`（`?marks=1`）
- `/groups/dongfang-sansheng/`：`dongfang-1280.png`、`dongfang-390.png`、`dongfang-marks-1280.png`（`?marks=1`）
- `/groups/sanqing/`：`sanqing-1280.png`、`sanqing-390.png`
- `/groups/sidatianwang/`：`sidatianwang-1280.png`、`sidatianwang-390.png`、`sidatianwang-marks-1280.png`（`?marks=1`）
- 补充核对：`sanshen-1280.png`（`center` 型 + 无插画成员）、`sanguan-1280.png`（群像 + 多排法）
- `/temples/buddhist/`：`temples-buddhist-1280.png`、`temples-buddhist-390.png`、`temples-buddhist-full-1280.png`（1280 整页）
- `/temples/taoist/`：`temples-taoist-1280.png`、`temples-taoist-390.png`

---

### 还不够好的地方

- **半张插画标注标签文案沿用双尊合并词**：`riguang-yueguang.yaml` 的 `marks` 标签写的是"日轮与月轮"、`jiaye-anan.yaml` 写的是"老少面相"，开启"标出怎么分"时左右半幅各自圈出了正确的月轮/日轮或阿难/迦叶面相，但两边的文字标签仍都显示条目原 `label`（如两边都写"日轮与月轮"）；在不改动内容 schema 的前提下未拆字硬切，后续若允许在数据层给单框配独立标签会更精准。
- **View Transitions 换位动画与滚动联动未做交互式录制校验**：代码层面已按标准接入 `document.startViewTransition` + `flushSync` + `bg-background` 铺底，以及 `IntersectionObserver` 滚动监听，但本次自检使用的是单帧静态截图，未在 headless 浏览器里模拟点击切换与中途截帧或长页面滚动录屏验证动画中间态。
- **手机端三清超长口诀截断**：390px 视口下三尊并排单列宽度约 110px，三清中"居中，可托宝珠或作虚捧手势。"等较长 `tell` 在 2 行 `line-clamp-2` 处会出现省略号；要完整阅读需结合下方"现场怎么认"或点进神像页。

### 相关文件
- [index.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7b-altars-plans/src/pages/groups/index.astro)
- [[id].astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7b-altars-plans/src/pages/groups/[id].astro)
- [AltarStage.tsx](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7b-altars-plans/src/components/groups/AltarStage.tsx)
- [AltarFigure.tsx](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7b-altars-plans/src/components/groups/AltarFigure.tsx)
- [AltarLayouts.tsx](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7b-altars-plans/src/components/groups/AltarLayouts.tsx)
- [GroupNotes.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7b-altars-plans/src/components/groups/GroupNotes.astro)
- [[id].astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7b-altars-plans/src/pages/temples/[id].astro)
- [TemplePlan.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7b-altars-plans/src/components/temples/TemplePlan.astro)
- [TempleHallCard.astro](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7b-altars-plans/src/components/temples/TempleHallCard.astro)
- [temple-scroll.ts](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7b-altars-plans/src/components/temples/temple-scroll.ts)
- [altar-stage.ts](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7b-altars-plans/src/lib/altar-stage.ts)
- [temple-plan.ts](file:///Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7b-altars-plans/src/lib/temple-plan.ts)
