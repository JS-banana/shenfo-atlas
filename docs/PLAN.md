# 神佛图鉴 · 项目规划

英文名：Shenfo Atlas — A Field Guide to Chinese Temple Deities（仓库名 `shenfo-atlas`）

> 当前阶段：**M0–M4、D 质感打磨已完成，M5 已上线**（2026-12-07）：49 个条目全部有识别插画，认一尊、组合、逛寺观、本命佛四个入口上线；D 阶段按 v2「展卷」（`design/visual-direction.md`）改版后合入 `main`。网站部署在 Cloudflare Pages（https://shenfo.laifuyou.com），仓库公开在 GitHub（`JS-banana/shenfo-atlas`），推送 `main` 由 GitHub Actions 校验后自动发布。M5 只剩文章回链（等文章发布）。条目以 `src/content/` 为准。本文件由统筹方维护，规划、任务或决策一有变化就同步更新，并同步检查 `AGENTS.md`、`CONTEXT.md` 是否需要跟着改。

**上线后改版（2026-12-14）**：发布 E1「对照」、E1-R 与 E2 导览和多图。首页先教人区分两尊，长卷改为可选的 `/scroll/`；现场从局部图、殿名或组合进入。详见 `design/visual-direction.md`。

## 定位

**站在大殿里，抬头看着一尊像，10 秒内知道"这是谁、管什么、怎么认出来、为什么在这儿"。**

- 以图为主、文字为辅，覆盖汉传佛教、道教、民间信仰，重点是今天在中国大陆/台湾寺观里最常见的造像。
- 文化科普立场：不宣扬也不贬低信仰，不做开运导购；民俗说法标成"民俗说法"。
- 非盈利、学习用途。纯静态站点，没有后端和数据库；内容和图片维护在仓库里，已在 GitHub 公开（`JS-banana/shenfo-atlas`）。
- 和文章《逛寺庙与中国人不养闲神》相互导流：文章讲"为什么混着供"，网站讲"这尊是谁"。

## 用户的三个时刻 → 三个入口

| 时刻 | 用户在想什么 | 入口 |
| :-- | :-- | :-- |
| 现场 | "这尊是谁？""三尊佛并排，分不清" | **认一尊**：按看得到的特征反查（持物、坐骑、冠饰、手印、身色）；**组合**：横三世佛、西方三圣等排位图 |
| 逛前/逛中 | "这座庙先看什么，每个殿供谁" | **逛一座**：佛寺、道观典型动线，点一个殿看里面通常供谁 |
| 好奇 | "我的本命佛是谁？""财神到底有几位？""寺、观、庙有什么区别？" | **专题**：本命佛、财神谱系、寺观庙之分、佛道混祀 |

## MVP 页面

1. **神像页**（核心）：识别插画 + 实拍图；一句话身份；识别口诀（热点标注叠加在图上）；常见位置；易混对比；来历；冷知识；来源与图片出处。
2. **图鉴列表**：按体系（佛/道/民间）和类别筛选的卡片网格，卡片用识别插画。
3. **特征反查**：多选筛选，用 Astro 的 island 组件实现。
4. **组合页**：每个组合一张排位示意图（观者视角）。
5. **寺观动线**：佛寺、道观各一张典型布局示意图，殿可点击。
6. **专题页**：本命佛（选生肖 → 守护佛卡片）、财神、寺观庙之分、佛道混祀。

首批条目约 50 个：P0 31 个（佛教 17、道教与民间 14）、P1 18 个。名单见 `tasks/m0-a1-buddhist.md`、`tasks/m0-a2-taoist-folk.md`。

## 内容与图片

- **内容模型**：研究阶段的条目 YAML（`research/entity-schema.md`）直接演进为 Astro Content Collections 的 schema；构建时用 zod 校验，**条目缺识别特征、缺来源，图片缺出处，就构建失败**。
- **核查**：按 `research/protocol.md`，关键结论至少 2 个独立来源、其中 1 个 A 级；有争议就并列，不替读者挑。
- **三类图片**，各有分工：
  1. **识别插画**（AI 生成，A 白描淡彩，成人自然比例）：神像页主图，同时是列表卡片的图，把识别特征画清楚。必须对照实拍图人工核对，页面上标明 AI 生成；图上不放文字，标注用网页热点叠加；
  2. **实拍图**（寺观造像照片、博物馆文物）：呈现真实样貌和历史演变；
  3. **作者实拍**：最真实，直接入库。
- **图片来源不限**，但每张都记录来源，方便追溯，被投诉时也能按来源快速下架；同等质量优先开放授权。
- **授权方案**：代码 MIT（`LICENSE`）；文字、插画、图片不另立正式许可，只在 README 底部说明：文字和识别插画供学习交流、转载注明出处，实拍和馆藏图片版权归原作者或收藏机构，权利人有异议开 issue 处理或撤下。

## 技术形态

- Astro 静态输出（`output: 'static'`，默认值）。Node 只在本地开发和构建时用，线上没有 Node 运行时，`dist/` 可放到任意静态托管或 CDN。
- 数据：YAML/Markdown 放在 `src/content/`，构建时用 zod 校验并编译进 HTML。
- 图片：放在 `src/` 下，构建时由 sharp 自动转 WebP/AVIF、出多种尺寸；入库前把原图压到长边 ≤ 2000px。按约 50 条、每条 3–5 张图估算，仓库里的图片约 100–200MB，Git 能承受；超过约 1GB 再考虑 Git LFS 或对象存储。
- 交互（特征反查、本命佛查询）：构建时生成 JSON，浏览器端小组件筛选，不需要服务端。
- 工程约定见 `AGENTS.md`。

## 分工

| 角色 | 负责 | 说明 |
| :-- | :-- | :-- |
| 作者 | 方向拍板、画风选择、实拍照片、终审 | |
| Claude（统筹） | 拆任务、写派活单、验收、抽检关键事实、维护本文件；视觉设计 | 审美由 Claude 把握（作者 2026-12-06 决定）：视觉基础和样板页由 Claude 亲自写，其余开发照规范派出 |
| Codex `gpt-6.2-sol` | 资料采集、内容整理；D 阶段起负责逻辑代码（schema、数据处理、脚本、筛选逻辑、测试） | 常规 high，复杂切片 xhigh；作者评价视觉一般，不派界面 |
| Codex `gpt-6.2-astra` | 难度高的切片：信息架构、视觉设计、疑难事实裁决 | 按需使用 |
| Codex 生图 | 识别插画批量生成 | 画风由作者定 |
| GLM-5.4（经 pi） | 中文内容独立复核（挑疑点）、文案润色 | 订阅额度 |
| DeepSeek（API + 联网搜索） | 有争议或缺 A 级来源的条目，补充中文来源 | 按量付费，只用在疑点上 |
| Gemini Neon（经 agy） | 设计参考与独立方案、界面开发（页面、组件、动效、WebGL）、看图标注 | `gemini-4-neon-high`；按 Claude 给的视觉规格做，审美由 Claude 定 |

## 任务流程

具体命令、参数和踩过的坑见 `agents/dispatch.md`；会话交接见 `HANDOFF.md`。

1. 统筹方把派活单写进 `tasks/<里程碑>-<编号>-<主题>.md`，连同 `research/protocol.md`、`research/entity-schema.md` 发给执行方。
2. 执行方在隔离目录里完成（开发用 git worktree），交付报告。
3. 统筹方逐条对照派活单验收，抽检关键事实和关键代码；需要返工就写返工单，沿用同一会话。
4. 验收通过后，产出进入 `research/` 或代码，**同时更新下面的任务看板和决策记录**。

## 任务看板

| 编号 | 任务 | 执行 | 状态 | 派活单 | 产出 |
| :-- | :-- | :-- | :-- | :-- | :-- |
| M0-A1 | 佛教 22 条目 + 4 篇专题（佛寺布局、佛像组合、佛菩萨区分、本命佛） | Codex sol xhigh | ✅ 完成，已验收（5 个问题转 M1，见 `research/review-m0.md`） | `tasks/m0-a1-buddhist.md` | `research/buddhist/` |
| M0-A2 | 道教与民间 27 条目 + 4 篇专题（寺观庙之分、道观布局、财神、佛道混祀） | Codex sol xhigh | ✅ 完成，已验收（4 个问题转 M1） | `tasks/m0-a2-taoist-folk.md` | `research/taoist-folk/` |
| M0-B | P0 神像候选图片 + 各来源条款调研 | Codex sol high | ✅ 完成，已验收（数量够、主图质量偏弱，转 B2） | `tasks/m0-b-images.md` | `research/images/` |
| M0-B2 | 放宽来源后补图：31 个 P0 各选主图、局部图、文物图，以质量为准 | Codex sol high | ✅ 完成，已验收（24/31 主图达标，缺口转 M4） | `tasks/m0-b2-images-quality.md` | `research/photos/` |
| M0-C | 识别插画画风探索（3 种风格 × 2 主题） | Codex sol medium | ✅ 完成，作者选 A | `tasks/m0-c-illustration-style.md` | `research/style-exploration/` |
| M0-D | 封面图卡通程度探索（3 种程度 × 3 主题） | Codex sol medium | ✅ 完成，作者选 L2 国风 Q 版 | `tasks/m0-d-cover-style.md` | `research/cover-exploration/` |
| M1-R1 | 49 个条目 + 8 篇专题的独立复核（只读，挑错） | GLM-5.4 high（经 pi） | ✅ 完成，15 条问题已裁定（12 采纳、2 核实后改、1 存疑待核原文） | `tasks/m1-r1-glm-review.md` | `research/review-m1-glm.md` |
| M1-F1 | 资料修订：左右口径全量统一、验收与复核问题逐条处理、漏项补入、口诀补齐、来源 URL 全量检查 | Codex sol xhigh | ✅ 完成，已验收（东方三圣主次待复核，转 F2，见 `research/review-m1.md`） | `tasks/m1-f1-content-fixes.md` | `research/review-m1-fixes.md` |
| M1-F2 | 东方三圣复核 + F1 剩余待证项 | Codex sol xhigh | ✅ 完成，已验收合并（东方三圣 `94978ae`；一佛二弟子改为阿难—释迦—迦叶） | `tasks/m1-f2-content-fixes.md` | `src/content/`、`research/review-m1-f2.md` |
| M1-S1 | 画风规范 + 10 尊试画（识别插画、封面图各 10 张） | Codex sol high | ✅ 完成，作者确认 A 识别插画，L2 封面不用 | `tasks/m1-s1-art-style-trial.md` | `design/art-style.md`、`research/style-trial/` |
| M2-A | 站点骨架：工程化、内容迁移到 `src/content/`、schema 构建校验、神像页、图鉴列表、专题页 | Codex astra xhigh | ✅ 完成，已验收并合并（`8d9387c`），3 个遗留问题见 `research/review-m2.md` | `tasks/m2-a-site-skeleton.md` | `src/`、`README.md` |
| M2-R1 | 站点骨架代码复审（只读，换模型家族） | GLM-5.4 high（经 pi） | ✅ 完成，11 条已裁定（8 采纳转 M4-I，2 不改，1 转 M5） | `tasks/m2-r1-code-review.md` | `research/review-m2.md`、`research/review-m2-glm.md` |
| M4-A | 21 尊 P0 识别插画 | Codex sol high | ✅ 完成，已验收（伽蓝脸色返工；迦叶阿难左右转 F2 复核） | `tasks/m4-a-illustrations-p0.md` | `src/assets/illustrations/`、`research/illustrations-p0/`、`research/review-m4.md` |
| M4-I | 插画接入：S1 与 M4-A 的识别插画进 `src/content/`，神像页主图和列表卡片改用插画，删 schema 的 `cover`；顺带修 M2 遗留 2、3 和 R1 采纳的问题 | Codex sol high | ✅ 完成，已验收并合并（`ff42465`） | `tasks/m4-i-illustration-wiring.md` | `src/`、`research/review-m4.md` |
| M4-B | 18 尊 P1 识别插画（先补参考实拍图） | Codex sol high（联网） | ✅ 完成，已验收（18 张入库，待接入 YAML；34 张参考实拍待按画质选入） | `tasks/m4-b-illustrations-p1.md` | `src/assets/illustrations/`、`research/illustrations-p1/` |
| M4-C | P1 插画接入条目、按画质选入参考实拍、补漏标的反查特征 | Codex sol high | ✅ 完成，已验收合并（32 张实拍入选；P1 实拍偏小，待补高清） | `tasks/m4-c-p1-visuals.md` | `src/content/`、`src/assets/photos/`、`research/review-m4.md` |
| M3-A | 特征反查：受控特征词表 + 49 条标注 + `/find/` | Codex astra xhigh | ✅ 完成，三轮返工后验收并合并（`d106159`），87 词 | `tasks/m3-a-feature-finder.md` | `src/`、`research/review-m3.md` |
| M3-B | 组合排位页 + 佛寺/道观动线页 | Codex astra xhigh | ✅ 完成，一轮小返工后验收合并（`6ceb755`） | `tasks/m3-b-groups-layouts.md` | `src/`、`research/review-m3.md` |
| M3-C | 本命佛查询页 | Codex sol high | ✅ 完成，一次验收通过并合并（`2ab9108`） | `tasks/m3-c-benmingfo.md` | `src/`、`research/review-m3.md` |
| D1 | 视觉基础：纸色与插画纸底统一、宋体、印章页眉页脚；首页神像长卷、图鉴列表改图版目录、神像页改图版版式 | Claude | ✅ 完成（`design/plate-catalogue` 分支）；作者评价"还行"，要求改成渐进式三层 | — | `design/visual-direction.md`、`src/` |
| D2 | 主题系统：React、Tailwind v4、shadcn/ui（Base UI），纸墨朱映射到语义变量 | Claude | ✅ 完成（同分支） | — | `src/styles/global.css`、`src/components/ui/` |
| D3 | 口诀标注：49 尊 × 3 条口诀在插画上的区域框 | Neon high | ✅ 完成，叠图逐张核过：147 条里 75 条可在画上指出（119 个框），72 条讲题签、配祀或别的图式，不标 | `research/d3-marks/work-order.md` | `illustration.marks`、`research/d3-marks/report.md` |
| D4 | 设计独立方案（盲评），用来和 v2 草案对照 | Neon high | ✅ 完成，取舍并入 v2（见 `design/visual-direction.md`"对照"一节） | `research/d4-design-consult-pack.md` | `research/d4-design-consult-neon.md` |
| D5 | 神像页场景：插画舞台加口诀圈号推近、白描/实拍切换、别认错、在哪儿见（微缩佛坛），细读三章（认、知、题跋） | Neon high | ✅ 一轮返工后验收合并：卡片改衬纸色消除插画方框、推近改退淡加羽化、大框圈号内移、"知"章两栏；交互（实拍切换、ⓘ、出处角标、图廊大图）在浏览器里实点通过 | `research/d5/work-order.md`、`rework-1.md` | `src/components/deity/`、`research/d5/report*.md` |
| D6 | 首页长卷：显影、雾、滚动展卷、三扇门、专题封面 | Neon high | ✅ 验收合并；统筹方补三处小改（专题体系章改墨色、竖排数字直立、题头去掉总数）；抽出共用 `MiniAltar` | `research/d6/work-order.md` | `src/components/home/`、`src/scripts/{mist,home-scroll}.ts`、`src/lib/scroll-layout.ts` |
| D7-C | 特征小圆图标注：87 个特征词各选一张最清楚的插画框出部位 | Neon high | ✅ 完成，裁成圆图逐张核过：66 条有图，21 条插画没画出（如谛听、九尾狐、火焰背光） | `research/d7-feature-crops/work-order.md` | `research/d7-feature-crops/crops.json` |
| D7-L | 小圆图数据入库与校验、反查页 URL 状态、名称搜索索引 | Codex sol high | ✅ 验收合并；统筹方把重复 id 拦截从自定义加载器改成全站 `prerenderConflictBehavior: "error"` | `research/d7-logic/work-order.md` | `src/content/feature-crops.yaml`、`src/lib/{feature-crops,finder-url,search-index}.ts`、`/search-index.json` |
| D7a | 认一尊：小圆图特征、一眼线索、候选带、快速核对抽屉、URL 状态；神像页加"按特征再找" | Neon high | ✅ 验收合并（第一轮被统筹方误杀后重派，一次通过） | `research/d7a/work-order.md` | `src/components/finder/`、`research/d7a/report.md` |
| D7b | 组合列表和详情做成佛坛（观者视角舞台、"标出怎么分"、排法换位），逛寺观做成中轴平面图（吸顶联动） | Neon high | ✅ 验收合并，一次通过；遗留：共用半张插画的两尊标注标签相同（数据层只有一个 label） | `research/d7b/work-order.md` | `src/components/{groups,temples}/`、`src/lib/temple-plan.ts`、`research/d7b/report.md` |
| D8a | 全站外框：页眉、手机底部工具条（"现场认一尊"主按钮）、名称搜索（⌘K，带别名命中）、极简页脚、关于页（承接页脚声明）、404、站点图标 | Neon high | ✅ 验收合并，一次通过；统筹方补专题页的导航当前态。搜索键盘流程、⌘K、回到触发处在浏览器里实点通过；favicon 只出 PNG（SVG 里的印文字体不可靠） | `research/d8a/work-order.md` | `src/layouts/SiteLayout.astro`、`src/components/search/`、`src/pages/{about,404}.astro`、`public/`、`research/d8a/report.md` |
| D8b | 专题文章页（页首示意、设计过的对照表、来源外链弱化）、本命佛十二生肖圆盘、图鉴列表改 Tailwind 加吸顶体系切换 | Neon high | ✅ 验收合并，一次通过；专题 frontmatter 新增 `figures`（5 篇填写）；表格 `data-label` 用构建期纯函数注入（Astro 7 默认 Markdown 处理器不接 rehype 插件） | `research/d8b/work-order.md` | `src/pages/{topics/[id],benmingfo,deities/index}.astro`、`src/lib/{table-labels,zodiac-dial}.ts`、`research/d8b/report.md` |
| D9 | 处理 D 阶段代码审查确认的问题：佛坛排位规则统一（`center` 型不再标左右）、三官插画说明、殿名条不带动整页、出处弹层嵌套、减弱动效、手机不跑 WebGL、平面图裁切与读屏、反查连点 | Codex sol high | ✅ 验收合并，14 项拆成 14 个提交；统筹方浏览器实测：手机首页不建 WebGL、殿名条不带动整页、减弱动效下搜索弹层正常卸载、半张插画各归其位。统筹方另补：`plate-img` 加 `clip-path: inset(1px)` 消除 Chromium 合成时插画边缘的细亮线 | `research/review-d.md` | `src/lib/altar-layout.ts` 等 |
| M5-A | 开源与上线的仓库侧准备：按 write-readme 方法重写 README（底部放许可与图片说明）、MIT `LICENSE`、`public/_headers`、GitHub Actions 校验并部署 | Codex sol high | ✅ 验收合并；统筹方把 README 的"说明"由三级标题改为二级，并在沙盒外完成 Pages 项目、自定义域名、DNS、CI 专用 Token 与仓库 Secrets、首次部署 | `tasks/m5-a-open-source.md` | `research/m5a/report.md`、`README.md`、`.github/workflows/deploy.yml` |
| E1 | 首页三组局部对照、特征直达、独立长卷；反查区分线索、分区类别筛选、条目首屏和章节；组合目录、全站搜索、专题出处与读者版文字 | Codex | ✅ 2026-12-14 发布 | — | `src/`、`design/visual-direction.md` |
| E1-R | 复核跨教标题；快捷线索重选、抽屉按需看实拍、易混卡复用三组局部对照；六座殿卡关联九个组合 | Neon 独立评审、Codex 实现 | ✅ 2026-12-14 发布 | — | `src/`、`design/visual-direction.md` |
| E2 | 佛寺与道观导览改版；补 34 张实拍与馆藏图，条目首屏和快速核对都能逐张翻看 | Codex | ✅ 2026-12-14 发布 | — | `src/components/temples/`、`src/components/deity/PhotoViewer.tsx`、`src/assets/photos/`、`src/content/` |

## 里程碑

- **M0 资料研究**（✅ 完成）：见任务看板。
- **M1 复核定稿**（✅ 完成）：处理 `research/review-m0.md` 里的验收问题 → GLM 独立复核 → 疑点交给 DeepSeek/Codex 补证 → 统筹抽检 → 作者定封面图卡通程度 → 写出插画与封面图的画风规范，试画约 10 尊检验一致性。
- **M2 站点骨架**（✅ 完成，含 R1 代码复审）：Astro 初始化、工程化（pnpm、Biome、lefthook、`pnpm verify`）、content schema 与构建校验、神像页、图鉴列表。
- **M3 核心体验**（✅ 完成）：特征反查、组合排位图、寺观动线、本命佛。拆成 A（特征反查）、B（组合与动线）、C（本命佛）三片，都要改 schema、首页和导航，所以在 M4-I 之后依次串行。
- **M4 图片入库**（✅ 完成；P1 实拍偏小、准提主实拍有水印，后续换高清图）：按 `design/art-style.md` 批量生成剩余 39 尊的识别插画并人工核对（先 21 个 P0，再 18 个 P1），把 S1 的 10 张识别插画接进 `src/content/`，卡片改用识别插画；补齐缺口实拍图。
- **D 质感打磨**（✅ 完成，2026-12-07 合入 main）：按 `design/visual-direction.md` v2「展卷」逐页改版，远观（首页长卷）、近看（神像场景）、细读（结构化档案）三层。D1–D8 完成并走查（390 与 1280）；换模型家族的代码审查完成（`research/review-d.md`），D9 修复已合并，作者认可后合入 main。Claude 定视觉规格并验收截图，Neon 做界面，Codex 做逻辑。
- **M5 上线与开源**（✅ 上线，剩文章回链）：Cloudflare Pages 加自定义域名 `shenfo.laifuyou.com`，GitHub Actions 在推送 `main` 时跑 `pnpm verify` 后用 wrangler 发布，PR 只校验；GitHub 公开仓库 `JS-banana/shenfo-atlas`，主页填网站地址；README 重写、MIT `LICENSE`、`/_astro/*` 长期缓存（M5-A）。文章《逛寺庙与中国人不养闲神》发布后，网站和文章互相加链接。

## 决策记录

| 日期 | 决策 | 理由 |
| :-- | :-- | :-- |
| 2026-12-05 | 中文名"神佛图鉴"，仓库名 `shenfo-atlas`，英文副标题 "A Field Guide to Chinese Temple Deities" | 作者选定；field guide 是"现场辨认用图鉴"的对应英文 |
| 2026-12-05 | 技术栈 Astro 静态输出 | 纯内容站；构建时校验内容；作者的 myblog 也是 Astro |
| 2026-12-05 | 识别插画用 A 白描淡彩，B 工笔淡彩备选，C 现代扁平否决 | 作者选定：干净清晰 |
| 2026-12-05 | 图片来源不限，以数据和质量为先，但每张记录来源 | 作者决定：非盈利学习站 |
| 2026-12-05 | ~~增加偏卡通的封面图，作为卡片的第一印象~~（已被下方决定取代） | 作者提出 |
| 2026-12-05 | ~~封面图用 L2 国风 Q 版（白描墨线、淡彩、头身比约 1:3），L1 和识别插画太像、L3 半身丢坐骑~~（已被下方决定取代） | 作者选定 |
| 2026-12-05 | 项目纳入 git（`main` 分支），开发切片用 `.worktrees/` 下的 worktree 隔离，只在本地提交 | 作者要求按提交规范开发 |
| 2026-12-05 | M2-A 合并后，条目以 `src/content/` 为唯一来源，`docs/research/` 转为研究过程记录 | 避免两处维护同一份内容 |
| 2026-12-05 | 工程化要求：pnpm、Biome、Conventional Commits + lefthook、`pnpm verify`、按职责拆分且不为拆而拆 | 作者提出，细则见 `AGENTS.md` |
| 2026-12-05 | 看过 S1 试画后，不再单独画 Q 版封面图；列表卡片和神像页都用 A 白描淡彩识别插画。M4 只画识别插画（39 张） | 作者选定：识别插画更真实，Q 版太卡通 |
| 2026-12-06 | 先做质感打磨再上线；视觉方向定为「图录」：一张纸、墨、朱，插画不装框，首页神像长卷、神像页做成图版 | 作者看过初版后认为 AI 模板味重、缺少美感；审美交给 Claude 把握 |
| 2026-12-06 | 插画纸底用 `scripts/normalize-paper.mjs` 统一到 `#F8F0E2`，页面用 `mix-blend-mode: darken` 叠在 `#F4ECDE` 纸色上 | 生成器纸底颜色各张漂几级，直接放在页面上会露出一块块色差方框 |
| 2026-12-06 | 视觉方向升级为 v2「展卷」：远观（画面、动效、WebGL）→ 近看（场景，插画上标注口诀、示意图）→ 细读（结构化档案，四章加题跋）；页脚声明、来源、图片出处默认折叠或弱化 | 作者要求能用画面表达的优先用画面，信息渐进展开，避免"一眼全是大小文字" |
| 2026-12-06 | 样式改用 Tailwind v4，组件用 shadcn/ui（Base UI，React islands），主题 token 集中在 `global.css` | 作者要求建立主题系统，不在页面里手写大段 CSS |
| 2026-12-06 | D 阶段分工：Claude 定视觉规格和验收，Neon 做界面与看图标注，Codex 做逻辑 | 作者评价 Neon 视觉能力可以、Codex 写逻辑可以但视觉一般 |
| 2026-12-06 | 正文和标题用思源宋体（`@fontsource-variable/noto-serif-sc`，按 unicode-range 分片加载），说明和导航用系统无衬线 | 系统宋体在 Windows 上会退化成 SimSun，各平台字形不一致 |
| 2026-12-07 | D 阶段效果认可，`design/plate-catalogue` 合入 `main` | 作者决定 |
| 2026-12-07 | 部署到 Cloudflare Pages，域名 `shenfo.laifuyou.com`；推送 `main` 由 GitHub Actions 跑 `pnpm verify` 后用 wrangler 直传发布，Token 只给 Pages 写权限 | 作者优先用 Cloudflare CDN、域名也在 Cloudflare；走 Actions 不用在控制台授权 GitHub App，还顺带有了 CI |
| 2026-12-07 | 暂不做 GitHub Pages 镜像，GitHub 仓库主页填网站地址 | 同一域名只能指向一处；github.io 项目页要加 `/shenfo-atlas/` 前缀，站内根路径链接会全断。以后要镜像就另开子域名 |
| 2026-12-07 | 内容不另立正式许可，README 底部放一段说明（见"内容与图片"） | 作者决定；实拍里有不少授权未标明的馆藏和网络图片 |
| 2026-12-07 | 文章 C3《引路菩萨图》改为保守说法：保留"唐代菩萨唇上常画细须"，不再说这幅"一般被认为是观音"，写明馆方只称引路菩萨、观音与地藏两说并存；面部特写须先核高清图 | 作者交由统筹方决定；依据 `research/review-m0.md` M0-A2 一节，馆方说明不认定观音、不提胡须 |
| 2026-12-12 | E1 本地方案：保留既有白描和长卷，不再把纵滚展卷放在首页必经路径；把特征、组合、殿名和专题纳入静态搜索，专题段尾文献按段展开 | 1280 × 800 走查时，原首页三种认法距离页首约 9,858px；识别入口应在首屏。保留每段与来源的对应关系，研究账本和编辑建议不进正文。 |
| 2026-12-12 | E1-R：八个快捷线索里五个为冠饰发型，部位表先给手持物；易混卡只复用逐对核准的对照；殿卡明确列出相关组合 | 按现有 49 条的特征标注取并集，首轮线索覆盖由 19 条增至 37 条。并集不是识别准确率。殿内同现不等于同坛，不从成员列表推断组合。 |
| 2026-12-14 | E2：寺观导览用屋脊线图配大像，详注与出处折叠；实拍切换显示数量，条目和快速核对共用翻图顺序 | 旧版殿卡标题和标签重复，图太小。原有 95 张参考图中只有 49 张能从首屏看到；补图后 49 条共 129 张（含文物图），每条 2–5 张。 |

## 暂不做（以及什么时候再加）

- **P2 条目**（待选，不计入现有 49 条）：建议优先卢舍那佛（三身佛缺一位）、达摩（祖师殿）、吕洞宾（吕祖殿只链八仙）、六十太岁（先作群像），再看魁星、二郎神、四御和十王。四御名单和二郎神身份须分传统核实。
- **全文搜索**：条目超过约 80 个、筛选不够用时再加（候选 Pagefind，纯静态）。
- **拍照识别**：需要视觉模型 API 和后端，和纯静态定位冲突；核心内容稳定、确实有需求时再评估。
- **具体寺庙数据库/地图**：先讲"典型布局"，不收录具体某座寺。
- **英文版、用户投稿、评论**：开源后看反馈再说。
