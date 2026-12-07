你负责开源中文网站「神佛图鉴」的逻辑切片 **D7-L：特征小圆图数据入库、反查页 URL 状态、名称搜索索引**。你只写数据接入、纯函数逻辑和测试，**不改任何页面的界面和样式**（界面由另一个切片做）。没写明的取舍选最保守、最小的做法，并在报告里说明。

## 工作区
- 工作树 `/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7-logic`，分支 `feat/d7-logic`，基于 `84a1da3`。依赖已装好。只在这个目录里改动。
- 沙盒里写不了 `.git`：**不要提交**，改动留在工作区；报告里列出建议的提交拆分（Conventional Commits，中文描述），统筹方验收后提交。
- 不推送、不碰 CLI 配置、不全局安装、不新增 npm 依赖、不再转派。

## 先读
- `AGENTS.md`（工程约定、按职责拆分、`src/lib/` 用 Vitest 覆盖、注释写"为什么"）。
- `src/content.config.ts`：现有集合和 schema 写法，特别是 `deities` 的 `features`、`illustration.marks` 的框格式（`[ymin, xmin, ymax, xmax]`，0–1000 整数）。
- `src/lib/feature-terms.ts`、`src/lib/feature-finder.ts` 及其测试、`src/pages/find.astro`（现有反查逻辑和页内脚本）。
- `src/lib/catalog.ts`。
- `docs/research/d7-feature-crops/crops.json`（87 项，66 项有框）和同目录的 `report.md`。

## 要做的事

### 1. 特征小圆图数据入库
- 把 `crops.json` 里 `box` 不为 `null` 的 66 项转成 `src/content/feature-crops.yaml`：
  - 每项字段 `group`、`term`、`deity_id`、`box`、`caption`；
  - 顺序同原文件；
  - 文件开头一行注释，说明来源是 `docs/research/d7-feature-crops/`，以及坐标格式。
- 在 `src/content.config.ts` 新增集合 `featureCrops`（用 `astro/loaders` 的 `file()` 加载这个 YAML 数组）。schema：
  - `group` 是五个特征分组之一；
  - `term` 必须在 `featureTerms[group]` 里；
  - `deity_id` 是 slug；
  - `box` 复用与 `marks` 相同的 0–1000 四元组校验（`ymin < ymax`、`xmin < xmax`）；
  - `caption` 非空文本；
  - 同一个 `group` + `term` 只能出现一次。
  - 如果 `file()` 加载数组需要 id，用 `${group}-${term}` 之类稳定的 id。
- 跨集合校验写成纯函数 `validateFeatureCrops(crops, deities)`（放 `src/lib/feature-crops.ts`），检查：
  - `deity_id` 指向存在的条目；
  - 该条目的 `features[group]` 里确实有这个 `term`；
  - 该条目有插画。
  - 报错信息写清是哪一项、哪条规则（风格参考 `catalog.ts` 的 `validateConfusionLinks`）。
- 再写一个查询函数 `featureCropFor(crops, group, term)`，供页面取图。
- 在 `src/pages/find.astro` 的 frontmatter 里调用一次 `validateFeatureCrops`，让坏数据在构建时失败；**只加这一个调用，不改页面的任何标记和样式**。
- 测试覆盖：正常、指向不存在的条目、条目没有该特征、条目没有插画、重复项。

### 2. 反查页 URL 状态
新建 `src/lib/finder-url.ts`：
- `serializeChoices(choices)`：把已选特征 `{ group, value }[]` 编码成查询参数值。格式 `group:term` 用逗号连接，例如 `?f=mount:狮子,attributes:剑`；按 `featureGroups` 顺序和 `featureTerms` 顺序排序，同一组选择得到同一个字符串。
- `parseChoices(search)`：从 `location.search` 字符串解析出选择。不认识的分组或词条、重复项一律丢弃，不报错（URL 可能是用户手改或过期链接）。
- 测试覆盖：往返一致、顺序稳定、中文和逗号的转义、未知项被丢弃、空值。
- **不接到页面上**（界面切片会接），只提供函数和测试。

### 3. 名称搜索索引
新建 `src/lib/search-index.ts`：
- `buildSearchIndex(entries)`：从条目生成精简索引 `{ id, name, aliases, category, tradition }[]`。
- `searchDeities(index, query)`：返回排好序的结果，最多 8 条。
  - 匹配规则：先去掉首尾空白和中间空格，忽略大小写；名字完全相同 > 名字前缀 > 别名完全相同 > 别名前缀 > 名字包含 > 别名包含。同档按 `catalogSequence` 的顺序。
  - 结果里注明命中的是名字还是哪个别名（界面要显示"南海观音 → 观音菩萨"）。
  - 空查询返回空数组。
- 新建静态端点 `src/pages/search-index.json.ts`：构建时输出 `buildSearchIndex` 的 JSON（Astro 静态端点 `GET` 返回 `Response`）。
- 测试覆盖：
  - 各档排序；
  - 别名命中，例如"南海观音"找到观音、"关帝"或条目里实际存在的关公别名能找到关公（以条目数据为准，测试用构造的小数据）；
  - 空格和大小写；
  - 上限 8 条。

## 交付与验收
- `pnpm verify`（lint + typecheck + test + build）必须通过；确认 `dist/search-index.json` 生成且是合法 JSON。跑出的失败如实写出命令和输出，能修的修，不绕过检查。
- 报告（中文）包括：
  - 改动文件清单；
  - 每一节的实现说明和设计取舍；
  - 测试清单；
  - `pnpm verify` 输出摘要；
  - 建议的提交拆分（每个提交包含哪些文件、提交信息）；
  - 剩余风险。
