# 任务 M2-A：站点骨架（工程化 + 内容模型 + 神像页 + 图鉴列表）

你负责《神佛图鉴》（shenfo-atlas）的第一个开发切片。这是一个开源、非盈利的中国寺观神像图鉴网站：帮站在大殿里的普通游客，10 秒内认出眼前这尊是谁。你只写代码、迁移内容，不做产品决策；派活单没写明的取舍，选最保守、最小的做法，并在报告里说明。

## 工作区

- 工作树 `.worktrees/m2-skeleton`，分支 `feat/m2-skeleton`，基于 `main`。只在这里改动。
- 不推送、不开 PR；不写工作树以外的位置（构建缓存、pnpm store、临时目录除外）；不改任何 CLI 配置；不全局安装软件。不要再把任务转派给其他 Agent。

## 先读

- `AGENTS.md`：内容规则、图片规则、**工程约定**（必须遵守，尤其是文件大小和拆分原则）
- `CONTEXT.md`：术语。代码里的命名尽量和术语一致
- `docs/PLAN.md`：定位、"三个入口"、"MVP 页面"、"技术形态"
- `docs/research/entity-schema.md`、`docs/research/protocol.md`：条目格式和核查规范
- 内容来源：`docs/research/buddhist/entities/*.yaml`（22 条）、`docs/research/taoist-folk/entities/*.yaml`（27 条）、两边的 `topics/*.md`（8 篇）、`docs/research/photos/image-picks.yaml` 和 `photos/files/`（31 个 P0 条目的实拍图）
- Astro 和各工具的用法：用 Context7 查当前稳定版文档，不要凭记忆写 API
- 界面设计可参考：`/Users/sunss/my-code/panion-works/.agents/skills/design-taste-frontend/SKILL.md`（只读）

## 要做的事

### 1. 工程化

- pnpm（`package.json` 写 `packageManager` 和 `engines.node >= 22`），Astro 当前稳定版，`output: 'static'`，TypeScript strict。
- Biome 负责格式化和 lint；lefthook：pre-commit 对暂存文件跑 Biome，commit-msg 用正则校验 Conventional Commits（类型含 `feat fix docs chore refactor test content style perf build ci`，描述可以是中文），不另装 commitlint。
- 脚本：`dev`、`build`、`preview`、`lint`、`format`、`typecheck`（`astro check`）、`test`（Vitest）、`verify`（lint + typecheck + test + build，任一失败即失败）。
- `README.md` 写清本地开发、内容维护方式和目录结构。

### 2. 内容迁移（从此以 `src/content/` 为唯一来源）

- 条目 → `src/content/deities/<id>.yaml`，49 条，字段和取值原样保留。
- 专题 → `src/content/topics/<id>.md`，补上 frontmatter（`title`、`summary`、`tradition`）。
- 实拍图 → `src/assets/photos/<id>/`；把 `image-picks.yaml` 里每张图的元数据并入对应条目 YAML 的 `images` 字段（`main`、`detail[]`、`history[]`，保留来源页、作者或机构、来源网站、许可、地点或藏品、目标在画面中的位置、已核对特征）。
- **易混对比加链接**：`confusions[].with` 能对应到现有条目的，补 `with_id`。
- 迁移用一次性脚本或手工完成都行，脚本不提交。`docs/research/` 保持不动，作为研究过程记录。
- 更新 `AGENTS.md` 的"内容规则"：条目以 `src/content/deities/` 为准，`docs/research/` 是历史记录、不再改其中的条目；条目格式以 `src/content.config.ts` 为准。

### 3. 内容 schema 与构建校验（`src/content.config.ts`，zod）

按 `entity-schema.md` 建 schema，下面这些违反时**构建必须失败**：

- 必填：`id`（与文件名一致）、`name`、`tradition`（枚举）、`category`（枚举，按 `CONTEXT.md` 的类别列表，含"祖师"）、`priority`、`summary`、`identity`、`recognition`（`key_tells` 正好 3 条）、`where_found`、`sources`（至少 1 条，每条有 `url` 和 `tier` 枚举 A/B/C）、`confidence`（枚举）。
- `images` 可选（P1 条目暂时没有图）；有的话每张都要有本地文件（用 Astro 的 `image()` 校验文件存在）、来源页 URL、作者或机构。
- `with_id` 必须指向存在的条目。
- 预留识别插画和封面图字段（`illustration`、`cover`，可选，带 `ai_generated: true` 标记）；本切片不生成图，也不展示占位图。

### 4. 页面

- `/`：一句话定位；进入图鉴列表的主入口；专题列表。不放还没做的入口（特征反查、组合、动线、本命佛是 M3）。
- `/deities/`：图鉴列表。按体系（佛教 / 道教 / 民间与跨教）分区的卡片网格；卡片显示主图、名称、类别、一句话。没有图的条目要有得体的无图卡片样式。
- `/deities/[id]/`：神像页。顺序按游客在现场的需要来排：名称、别称、体系和类别 → 主图 → 一句话 → **识别口诀**（最醒目）→ 识别细节（冠饰、面相、手、持物、坐骑、姿态、服饰）→ 常见位置与组合 → 易混对比（有 `with_id` 的链到对方页面）→ 来历 → 民间祈愿（标注"民俗说法"）→ 跨教身份 → 冷知识 → 说法不一 → 来源（按 A/B/C 分级）→ 图片出处。局部图、文物图放在相关段落附近。
- `/topics/[id]/`：专题页，渲染 Markdown。

### 5. 视觉与体验

- 方向：和已选定的白描淡彩插画同一气质。暖白宣纸底、墨色文字、克制的朱砂点缀，留白充足，不做花哨装饰，不像模板站。
- **移动端优先**：主要场景是游客在殿里单手用手机看。390px 宽下识别口诀要在首屏或滚动一下就看到。
- 字体只用系统字体栈（标题可用衬线），不引入网络字体。样式用 Astro 组件内的 scoped style + 一份全局设计变量，不引入 UI 框架或 CSS 框架。
- 可访问性基线：语义化 HTML、图片 alt（用名称加画面说明）、对比度达标、键盘焦点可见。
- 图片用 Astro 的图片组件输出响应式尺寸，列表页懒加载。

### 6. 代码组织

- 按 `AGENTS.md`：`src/content/`（数据）、`src/components/`（展示组件）、`src/lib/`（纯函数逻辑）、`src/layouts/`、`src/pages/`。
- 组件按页面区块的真实职责拆，不为缩短行数而拆；只用一次、十几行的片段不要单独抽组件。
- `src/lib/` 里的逻辑（比如分组、排序、来源分级统计）用 Vitest 覆盖。

## 不做

- 特征反查、组合页、寺观动线、本命佛、搜索、部署、AI 生成图片。
- 不改 `docs/research/` 下的任何文件。

## 交付与验收

- `pnpm verify` 全部通过。故意删掉某个条目的一条 `key_tells` 时构建失败（验证完再恢复），在报告里贴出报错。
- 截图：用 Playwright 截首页、图鉴列表、`amituo` 和 `sidatianwang` 两个神像页、一个专题页，各截 390px 和 1280px 宽，存到工作树的 `.scratch/screenshots/`（加进 `.gitignore`）。本机已缓存 Playwright 浏览器，用 `pnpm dlx playwright@<与缓存匹配的版本>`，不要把 Playwright 加进依赖。
- 检查跑出的失败要如实报告：写出命令和输出，能修的修，修不了的说明原因，不要为了"全绿"绕过检查。

## 提交与报告

按 Conventional Commits 本地提交，一个提交只做一件事（比如工程化、内容迁移、schema、页面、样式分开提交），不推送。报告用中文：逐条完成情况、目录结构、schema 关键规则、`pnpm verify` 输出摘要、截图路径、改动文件清单、你做的取舍、剩余问题。
