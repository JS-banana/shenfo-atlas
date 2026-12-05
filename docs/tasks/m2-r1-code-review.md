# 任务 M2-R1：站点骨架代码复审（只读）

你是熟悉 Astro、TypeScript 和前端可访问性的代码审查人。当前目录的 `repo/` 是开源网站《神佛图鉴》（shenfo-atlas）`main` 分支的快照：一个纯静态 Astro 站点，帮站在寺观大殿里的游客用手机认出眼前的神像。代码由另一个模型写成，现在请你独立审一遍。

**规则**：只读。不要修改、创建或删除任何文件；不要联网；不要运行 `pnpm install`、构建或任何会写文件的命令（快照里没有 `node_modules`，`src/assets/photos/` 也已删掉以减小体积，条目 YAML 里引用的照片路径缺失属于正常，不用报）。所有结论写在最终答复里。

## 先读

- `repo/AGENTS.md`：工程约定（运行形态、工具链、按职责拆分、注释写"为什么"、`src/lib/` 用 Vitest 覆盖）
- `repo/CONTEXT.md`：术语
- `repo/docs/PLAN.md`："MVP 页面""技术形态"两节
- `repo/README.md`

## 审查范围

代码约 1260 行：`repo/src/content.config.ts`、`repo/src/pages/**`、`repo/src/components/*`、`repo/src/layouts/*`、`repo/src/lib/*`、`repo/src/styles/global.css`，以及 `repo/astro.config.mjs`、`biome.json`、`lefthook.yml`、`tsconfig.json`、`package.json`。条目内容（`src/content/`）只在判断代码行为时参考，不审内容。

## 重点

1. **构建校验是否真的兜得住**：`content.config.ts` 的 zod schema 承担"条目缺识别特征、缺来源、图片缺出处就构建失败"的规则。找出能漏过校验的写法（例如空数组、空白字符串、`with_id` 指向不存在条目时是否会失败、`images` 结构的漏洞）。
2. **正确性与边界**：页面在字段缺省（无图、无 `confusions`、无 `trivia` 等）时是否会渲染出空标题、空列表或报错；链接和路由是否正确；排序、分组逻辑（`src/lib/catalog.ts`）的边界。
3. **可访问性和移动端**：语义化结构、标题层级、图片 alt、焦点可见、对比度、390px 宽下的布局风险。
4. **与 `AGENTS.md` 工程约定的一致性**：纯静态、无运行时依赖；拆分是否合理（不为拆而拆，也不混职责）；`src/lib/` 的测试是否覆盖关键路径；lefthook 和 Biome 配置是否生效。
5. **后续切片的隐患**：下一步要在神像页和列表卡片上接入 AI 识别插画（条目里的 `illustration` 字段，3:4 竖图），并做特征反查（浏览器端多选筛选）。指出现有结构里会让这两件事变难的地方。

已知、不用再报的问题：
- 阿弥陀佛和大势至共用一张西方三圣照片，卡片看起来一样；
- 卡片按 id 拼音排序，而不是按类别层级；
- Vitest 没有排除 `.worktrees/`。

## 输出（最终答复，中文 Markdown）

1. 问题清单表格，按严重度排序：

| 严重度（高/中/低） | 文件:行号 | 问题 | 触发场景 | 建议修法 | 把握（高/中/低） |

2. 对第 5 点的建议（每条一两句）。
3. 整体评价（3 句以内）。

没有问题就明说。不要泛泛的风格建议，也不要把个人偏好当问题。
