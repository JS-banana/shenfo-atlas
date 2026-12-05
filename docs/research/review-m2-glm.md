# M2-R1 站点骨架复审报告

**审查方式**：只读。通读了范围内全部代码和配置，用脚本核对了 49 条条目、8 篇专题与代码行为的关系（引用完整性、链接形式、图片尺寸与 CSS 的换算）；Zod 4.6.7、Astro 7.4.13 的 API 行为对照了本机 pnpm store 里的源码（lockfile 是 7.4.14，差一个补丁版）。没有 `node_modules`，未运行构建和测试，下面的结论来自读代码和数据推算。

## 已核对、没有问题的部分

- **空数组 / 空白字符串**：`where_found`、`sources`、`recognition.attributes`、`verified_features`、`disputes.views` 都 `.min(1)`，`key_tells` `.length(3)`。`text = z.string().trim().min(1)`：Zod 4 的 overwrite 类检查按定义顺序执行，trim 先于 min，`"   "` 会失败（现有 49 条 `identity` 块标量的末尾换行就是被它 trim 掉的）。
- **`with_id` 悬空**：构建失败（`validateConfusionLinks` 在 `getStaticPaths` 抛错，有单测）。`id` 与文件名不一致也在 `generateId` 里直接抛错。
- **`images`**：`main` 必填；`file` 先用 preprocess 限定为相对路径再交给 `image()`，文件不存在报错；`page_url / credit / source / license / location_or_object / target_in_frame / verified_features` 全部必填。`z.url({ protocol: /^https?$/ })` 用法正确。
- **字段缺省**：无图、无 `confusions / trivia / disputes / variants / groups / aliases / roles / folk_prayers / cross_tradition` 时都不渲染空标题或空列表（全部用 `length > 0` 或真值判断，避开了 `0` 被渲染的坑）。
- **链接路由**：`/deities/<id>/`、`/topics/<id>/`、`/#topics`、`#source-<id>` 目标都存在；专题 Markdown 里的 7 个站内链接全部有效；5 处 `../topics/benmingfo.md` 都能被 TopicLinks 解析。
- **排序分组**：三个分区覆盖全部 4 个 `tradition`；分区为空渲染"0 条"不报错；`.filter().sort()` 不改输入。
- **可访问性**：语义结构、标题层级、跳转链接、`:focus-visible`、alt 文案到位。对比度实算：muted/paper 6.1:1，cinnabar/paper 6.8:1，cinnabar/paper-deep 6.0:1，paper 字字/朱砂按钮 6.8:1，均达标。
- **工程约定**：运行时依赖只有 `astro`，页面零客户端 JS；最大文件 294 行；Biome `includes` 覆盖 ts/astro/css/json/mjs/yml，`useIgnoreFile` 使 `.worktrees/` 被忽略；`verify` 顺序含 build。Astro 7 会自动从 `getStaticPaths` 推断 `Astro.props` 类型，`[id].astro` 里的 `data` 不是 `any`。

## 1. 问题清单（按严重度排序）

| 严重度 | 文件:行号 | 问题 | 触发场景 | 建议修法 | 把握 |
|---|---|---|---|---|---|
| 中 | `src/components/PhotoFigure.astro:33,52` | `max-height: 31rem / 34svh` 对所有 figure（主图、局部图、文物图）生效，配合 `width:100% + object-fit:contain`，竖图被缩成窄条。按条目 `size` 换算（390px 宽、可视高 664px → 限高 226px、列宽 354px）：31 张主图 30 张触发限高，17 张竖幅主图只显示到 127–191px 宽——城隍 1126×2000 → 127px、王灵官 → 143px、药师佛 → 151px、真武 → 158px、普贤/文殊/妈祖/灶君 → 170px；局部图同理（道德天尊 detail 694×1197 → 131px），而局部图的用途恰恰是看清小特征 | 手机打开任何竖幅主图的神像页 | 限高只给主图（已有 `primary` prop，加 class 区分），局部图/文物图不限高；主图限高放宽到约 55–60svh，或去掉 contain 让竖图满宽。接 3:4 插画前必须改，否则每张插画都会缩到约 170px 宽 | 高 |
| 中 | `src/content.config.ts:96-104`（配合 `src/pages/deities/[id].astro:139,156`） | `trivia[].source`、`disputes[].views[].source` 只是 `text`，不校验是否等于本条 `sources[].id`，`sources[].id` 也不查重。冷知识写 `source: "s99"` 能过构建，页面渲染出死链 `#source-s99`——“缺来源就构建失败”在这两处可绕过 | 来源 id 改名或手误 | 条目对象上加 `superRefine`：收集 `sources.id` 并查重，要求 trivia/disputes 的 `source` 都在其中；用 `safeParse` 补 schema 级测试。当前 49 条数据没有悬空引用，属预防性缺口 | 高 |
| 中 | `src/content.config.ts:46-50,125-126` | `illustration` / `cover` 只有 `file + ai_generated: true`：没有来源或生成记录，没有“对照实拍核对”的记录（AGENTS.md 图片规则要求每张图记录来源、AI 图必须核对并在页面标明），也没有口诀↔图上位置的结构；`cover` 在 2026-12-05 决定后已是死字段 | M4 接入插画时发现没地方记核对结果，热点标注没有数据来源 | 删 `cover`；`illustration` 至少加 `source`（生成方式/提示词或画风规范版本）和 `verified_against`（对照的实拍出处或 URL）；热点坐标等 UI 方案定了再加 | 中 |
| 中 | `src/components/TopicLinks.astro:7-11` | 解析逻辑是“匹配不上就原样输出”：只认 `[x](../topics/<slug>.md)` 一种写法，`../deities/xxx.yaml`、带 `#锚点` 的链接会把 Markdown 源码直接渲染到页面；目标专题是否存在不校验（写错 slug → 404 链接）。只有 `variants.notes`、`folk_prayers` 经过它，其他字段写链接也会原样露出。纯函数放在组件里、无测试，与 AGENTS.md “纯函数放 `src/lib/` 并用 Vitest 覆盖”不符 | 内容作者换了链接写法或字段 | 抽到 `src/lib/links.ts`，Vitest 覆盖各种写法；扩展支持 `../deities/<id>.yaml → /deities/<id>/`；目标存在性校验并进 `validateConfusionLinks` 一类的函数（专题 Markdown 里的 `/deities/xxx/`、`/topics/xxx/` 内链目前也没人校验，可一并处理） | 高 |
| 低 | `src/content.config.ts:95` | `cross_tradition: z.string().nullish()` 不走 `text`，空串能过（现有 10 条就是 `""`：daode、lingbao、sanguan、tudi、wanglingguan、wencaishen、yuanshi、yuhuang、zhaogongming、zhenwu），和其他文本字段口径不一。目前无害（falsy → 不渲染该段） | — | 改 `text.nullish()`，顺手把这 10 条改成 `null` | 高 |
| 低 | `src/pages/deities/[id].astro:9-12`、`src/lib/catalog.ts:34-47` | `with_id` 悬空校验挂在神像页的 `getStaticPaths` 里，只在该页构建时执行；`astro check`、`vitest`、`astro sync` 都不会触发，以后加 JSON 端点等第二个消费者时容易绕过 | 只跑 typecheck，或新增不经该页的数据出口 | 包一层自定义 loader（glob 之后跑校验），或提供 `src/lib` 的 `loadDeities()` 统一入口，页面和端点都从它取数；现有单测保留 | 中 |
| 低 | `src/layouts/SiteLayout.astro:28`；`src/pages/deities/[id].astro:31`；`src/pages/topics/[id].astro:21`；`src/components/DeityCard.astro:18`；`src/components/EntrySources.astro` | a11y 小项：`aria-current="page"` 只在精确等于 `/deities/` 时设置，详情页导航无当前态；返回链接的"←"没有 `aria-hidden`（首页的"→"有），读屏会念“左箭头”；卡片 alt 已含名称、h3 又是名称，读屏重复；“出处 s4”链接文本没有信息量 | 读屏用户 | `page.startsWith("/deities/")`；箭头加 `aria-hidden="true"`；出处链接加 `title` 或视觉隐藏的来源标题 | 高 |
| 低 | `src/pages/index.astro:10-11` | 首页主图硬编码 `getEntry("deities", "amituo")`，并各自用 `data.images?.main` 判断是否有图（另两处：`DeityCard.astro:11`、`[id].astro:36-37`）。id 改名或换插画后要么静默消失，要么要改三处 | 接插画或改 id | 见第 5 点第 1 条：抽 `mainVisual(entry)` | 高 |
| 低 | `lefthook.yml:5-9` | commit-msg 正则不放过 merge commit（`Merge branch 'feat/…'`），`git merge` 进 `main` 会被钩子拒绝，只能 `--no-verify` | 合并切片分支 | 允许 `^Merge ` 开头，或约定一律 squash / rebase | 中 |
| 低 | `src/content.config.ts:42` | `size: [w,h]` 63 张图全填了，但代码没用、也没和实际文件尺寸比对；`image()` 已给出真实宽高，这个字段只会漂移 | — | 删掉，或在 `superRefine` 里和 `file.width/height` 对一下 | 高 |
| 低 | `src/pages/`（缺 `404.astro`）、缺 `public/favicon` | 错误的 `/deities/xxx/` 落到托管商默认 404；`/favicon.ico` 404 | M5 上线前 | 加一个用 `SiteLayout` 的 404 页和 favicon | 高 |

## 2. 对后续切片（插画接入、特征反查）的建议

1. **主视觉解析收口**：在 `src/lib/catalog.ts` 加 `mainVisual(entry)`（插画 → 主图 → 无），卡片、神像页、首页统一走它。现在三处各自判断 `data.images?.main`，且 `[id].astro:36` 用 `images` 决定桌面双栏——18 条无实拍的 P1 即使有了插画也不会进双栏。
2. **卡片比例**：`DeityCard` 写死 `aspect-ratio: 4/3 + object-fit: cover + center 38%`，3:4 全身插画放进 4:3 框会裁掉 44% 的高度（头冠或坐骑）。比例应跟视觉类型走，或卡片整体改 3:4。
3. **插画组件独立**：`PhotoFigure` 的 alt、caption 字段和限高都是为实拍设计的；插画需要自己的 figure（“AI 生成 · 对照 XX 核对”说明、满宽 3:4、`position: relative` 给热点叠层用）。
4. **schema 提前定形**：除问题表第 3 行的来源和核对外，`key_tells` 现在是 `string[]`，热点要挂到某一条口诀上——与其以后迁移 49 条，不如现在就定成 `{ text, hotspot?: { x, y } }` 或 `illustration.hotspots: [{ tell: 1..3, x, y }]`。
5. **反查词表**：`recognition.attributes / mount / hands` 是自由文本（“莲台（接引像可见）”、“通常无；足下可见…”），做多选只能靠脆弱的子串匹配。需要一个规范化的枚举字段（如 `features: ("lotus" | "sword" | "pipa" | "parasol" | "lion" | "elephant" | …)[]`，zod enum 校验，显示名放 `src/lib`），自由文本保留给展示。词表是内容决定，建议对照 `docs/design/art-style.md` 的类别画法来定。
6. **数据出口**：PLAN 说“构建时生成 JSON”。`output: 'static'` 下 `src/pages/deities/index.json.ts` 会预渲染成静态文件；或者更轻的做法是在卡片上输出 `data-tradition / data-category / data-features`，配一段原生 `<script>` 做显隐——不用引入 UI 框架，符合“无运行时依赖”。建议在动页面前先定这条路。
7. **列表结构**：`/deities/` 按分区分 `<section>`，数量是静态文本。跨分区筛选要么隐藏空分区并更新计数，要么拍平成一个网格。`divisions` 目前是模块私有，筛选和 JSON 都要复用它，需要导出。

## 3. 整体评价

骨架质量高于预期：schema 对必填、空数组、空白串、图片存在性的约束是实打实的，字段缺省时渲染干净，可访问性基线和纯静态形态都做到了。真正要补的是三件事：移动端图片限高把主图压成了缩略图；几处“引用不校验就静默出错”（trivia/disputes 来源、专题链接）；插画和反查所需的数据结构还没预留。建议在 M3/M4 大规模动内容之前先改 schema 和主视觉解析，否则 49 条内容要迁两次。
