# 任务 M4-I：识别插画接入站点

你负责《神佛图鉴》（shenfo-atlas）的一个开发切片。这是一个开源、非盈利的中国寺观神像图鉴网站：帮站在大殿里的普通游客，10 秒内认出眼前这尊是谁。你只写代码、搬运已验收的图片和元数据，不做产品决策；派活单没写明的取舍，选最保守、最小的做法，并在报告里说明。

## 背景

作者已定：全站只用一种 AI 图，**A 白描淡彩识别插画**（竖幅 3:4，1080 × 1440 JPEG）。它既是神像页的主图，也是图鉴列表卡片上的图；原先计划的 Q 版封面图取消。规范见 `docs/design/art-style.md`。

已验收的 31 张插画**已经放在 `src/assets/illustrations/<id>.jpg`**，你不用搬图：
- M1-S1 的 10 张（`shijiamouni guanyin puxian dizang mile weituo sidatianwang yuanshi guangong mazu`），出图记录和逐张自查在 `docs/research/style-trial/README.md`；
- M4-A 的 21 张（其余 21 个 P0），出图记录在 `docs/research/illustrations-p0/README.md`。

剩下 18 个 P1 之后再画，由统筹方按你做好的结构补进来，所以接入方式要让"加一张插画"只需要放图片、填 YAML。

## 工作区

- 工作树 `.worktrees/m4-i`，分支 `feat/m4-illustrations`，基于 `main`。依赖已装好。只在这里改动。
- 并行：另一个 Agent 在 `.worktrees/m1-f2` 改 `src/content/` 的条目文字（东方三圣等），你只在条目 YAML 里**新增** `illustration` 字段、改 `cross_tradition`，不要动其他字段，减少合并冲突。
- 沙盒里写不了 `.git`：**不要提交**，改动留在工作区，报告里列出建议的提交拆分（每个提交只做一件事），由统筹方提交。
- 不推送；不写工作树以外的位置（构建缓存、pnpm store、临时目录除外）；不改 CLI 配置；不全局安装软件。不要再把任务转派给其他 Agent。

## 先读

- `AGENTS.md`（图片规则、工程约定）、`CONTEXT.md`（"识别插画"）
- `docs/research/review-m2.md`：M2-A 遗留问题和 M2-R1 代码复审的裁定表（采纳的问题都归本切片）；复审原文 `docs/research/review-m2-glm.md`（有行号和触发场景）
- 现有代码：`src/content.config.ts`（`illustration`、`cover` 字段）、`src/components/DeityCard.astro`、`src/components/PhotoFigure.astro`、`src/pages/deities/[id].astro`、`src/pages/deities/index.astro`、`src/lib/catalog.ts`

## 要做的事

### 1. 插画数据

- schema 的识别插画字段补齐可追溯信息，构建时校验：本地文件、`ai_generated: true`、生成工具、出图记录（指向仓库里该批出图报告的路径，如 `docs/research/style-trial/README.md`）、已对照实拍核对的识别特征（至少 1 条，从出图报告的逐张自查里摘，不新增）。
- **删掉 schema 里的 `cover` 字段**。
- 给这 31 个条目在 YAML 里填上该字段。

### 2. 神像页

- 主视觉的判断（插画 → 实拍主图 → 无）现在散在首页、卡片、神像页三处，收成 `src/lib/` 里一个函数，三处都用它，Vitest 覆盖。桌面双栏也按"有没有主视觉"判断，不再只看实拍图。
- 有插画时，首屏主图用插画，图下方或角上清楚标"AI 生成插画"；实拍主图紧接着放（标"实拍"并保留出处），不要藏进页面底部。没有插画时维持现在的实拍主图。
- alt 写名称加画面要点（姿态、持物、坐骑），不要只写"插画"。

### 3. 图鉴列表卡片

- 卡片优先用插画，没有就用实拍主图，再没有就用现有的无图样式。插画按 3:4 完整显示（不裁掉冠顶、足端和持物），纸色底；实拍图维持现在的裁切方式。混排时卡片高度要整齐。
- 卡片排序改为按类别层级，再按优先级（P0 在前），再按 id：
  - 佛教：佛 → 菩萨 → 明王 → 天王 → 护法 → 罗汉 → 弟子 → 祖师
  - 道教：天尊 → 帝君 → 元君 → 尊神 → 仙真
  - 民间与跨教：民间神 → 先贤（跨教条目按其类别排进去）
  - 排序逻辑在 `src/lib/catalog.ts`，Vitest 覆盖。

### 4. 顺手修

- Vitest 排除 `.worktrees/`（M2 遗留问题 3）。
- 图片限高（复审 1）：现在所有 figure 在手机上限高 `34svh`，竖图被压成窄条。插画和局部图、文物图都不要被压窄；主图的限高按"390px 宽手机上首屏还能看到识别口诀开头"来定，在报告里写出取值和理由。
- 来源引用校验（复审 2）：`sources[].id` 不可重复；`trivia[].source`、`disputes[].views[].source` 必须是本条 `sources[].id` 之一，否则构建失败。用 schema 层面的校验实现，并补测试。
- 行内链接（复审 4）：`TopicLinks` 的解析移到 `src/lib/`，Vitest 覆盖。文本里出现不认识的 Markdown 链接写法、或指向不存在的专题时，构建失败；不要预先支持内容里没有用到的写法。
- `cross_tradition`（复审 5）：改成和其他文本字段一样不允许空串，现有 10 条 `""` 改为 `null`。
- 读屏小项（复审 7）：导航在神像详情页也有当前态；返回链接里的箭头 `aria-hidden`；卡片图片不要和卡片标题重复读名称；"出处 s4"这类链接要让读屏听得出指向哪个来源。

## 不做

- 不生成、不修改图片；不改条目文字内容；不做热点标注叠加（之后的切片）。

## 交付与验收

- `pnpm verify` 通过。故意把某张插画的文件路径写错、删掉 `ai_generated` 时构建失败（验证后恢复），报告里贴出报错。
- 截图：图鉴列表、`shijiamouni`、`sidatianwang`、一个只有实拍图的条目、一个无图条目，390px 和 1280px 宽，存 `.scratch/screenshots/`。沙盒里浏览器起不来就跳过，在报告里说明，由统筹方补跑。
- 检查跑出的失败要如实报告：写出命令和输出，能修的修，修不了的说明原因。

## 报告

中文：逐条完成情况、schema 改动、排序规则和测试名、`pnpm verify` 摘要、改动文件清单、建议的提交拆分、取舍、剩余问题。
