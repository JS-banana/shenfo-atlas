# 神佛图鉴 · shenfo-atlas

开源的中国寺观神像图鉴网站（Shenfo Atlas — A Field Guide to Chinese Temple Deities）：帮游客认出寺观里的佛、菩萨、道教神仙和民间神祇。非盈利、学习用途。纯静态 Astro 站点，内容和图片都维护在仓库里，没有后端和数据库。

规划、分工、任务看板和决策记录见 `docs/PLAN.md`，派活单在 `docs/tasks/`，派活与验收方法见 `docs/agents/dispatch.md`，会话交接见 `docs/HANDOFF.md`，术语见 `CONTEXT.md`。

## 文档同步

规划、任务或约定一有变化，就在同一次改动里更新对应文档：任务状态和决策写进 `docs/PLAN.md`，工程和内容规则写进本文件，新术语或术语含义变化写进 `CONTEXT.md`。文档和实际不一致时，以作者最新决定为准，并顺手把文档改对。

## 内容规则（写内容、改内容都要遵守）

- 核查规范：`docs/research/protocol.md`。关键结论至少 2 个独立来源、其中 1 个 A 级；有冲突就并列写出；不编造来源。
- 神像条目维护在 `src/content/deities/`，专题维护在 `src/content/topics/`，格式以 `src/content.config.ts` 为准。`docs/research/` 保留研究过程记录，不再修改其中的条目和专题。
- 左右方位一律按**观者视角**（面向神像时观者的左/右），并注明。
- 用自己的话写。民俗说法明确标出"民俗说法"。
- 立场是文化科普：不宣扬也不贬低信仰，不写开运导购。

## 图片规则

- 以数据和质量为先，图片来源不限；但每张图都要记录来源页 URL、作者或机构、拍摄或藏品信息，用于追溯和核对。同等质量时优先选开放授权的。
- AI 图只有一种：识别插画，用 **A 白描淡彩**画风、成人自然比例（样张：`docs/research/style-trial/images/illustration/*.jpg`），B 工笔淡彩备选。神像页主图和图鉴列表卡片都用它，不再单独画 Q 版封面图。
- 画风规范（色值、比例、类别画法、提示词模板、自查清单）见 `docs/design/art-style.md`，批量出图必须按它来。
- 网站视觉（纸色、字体、版式、朱色用法、禁用的模板套路）见 `docs/design/visual-direction.md`，改页面必须按它来。
- AI 生成的图必须对照真实造像核对识别特征（持物、坐骑、冠饰、手印、哪只手），并在页面上标明 AI 生成；图上不放文字，标注用网页热点叠加。
- 入库前把原图压缩到长边 ≤ 2000px，不提交几 MB 的生成原图。
- 识别插画入库后跑 `node scripts/normalize-paper.mjs <文件>` 对齐纸底色，否则页面上会露出一块色差方框。

## 工程约定

- **运行形态**：Astro `output: 'static'`。Node 只在本地开发和构建时需要，产物 `dist/` 是纯静态文件，可部署到任意静态托管；不引入后端、数据库、运行时 API Key。站点托管在 Cloudflare Pages（`https://shenfo.laifuyou.com`），推送到 `main` 后由 GitHub Actions 运行 `pnpm verify`，通过后发布 `dist/`。
- **工具链**：Node ≥ 22，pnpm（在 `package.json` 写 `packageManager`），TypeScript strict，Biome 负责格式化和 lint。
- **样式与组件**：Tailwind v4 工具类加 `src/styles/global.css` 里的主题 token（颜色、字体、字号、缓动），不在页面里另起一套颜色和字号。通用交互组件用 shadcn/ui，放在 `src/components/ui/`，按上游原样保留、不参与 lint。需要在浏览器里交互的部分写成 React 组件，以 Astro island 挂载；纯展示用 `.astro`。
- **提交**：Conventional Commits（`feat:` `fix:` `docs:` `chore:` `refactor:` `test:` `content:` 等，描述可用中文）。用 lefthook 在 pre-commit 跑 Biome、在 commit-msg 校验格式。一个提交只做一件事。
- **检查**：提交前 `pnpm verify`（lint + typecheck + 内容校验 + build）必须通过。内容校验在构建时用 zod 做：缺识别特征、缺来源、图片缺出处的条目要让构建失败。
- **结构与拆分**：
  - 按职责组织：`src/content/`（数据）、`src/components/`（展示组件）、`src/lib/`（纯函数逻辑，如特征筛选、本命佛映射）、`src/pages/`（路由）。
  - 一个文件只承担一个职责，读一个用户路径应当是读一段连续的代码。组件超过约 300 行、任何代码文件超过 500 行，先看是否混了不同职责，有就按职责拆；没有就保持原样，不为缩短行数而拆。内容数据文件不受此限。
  - 只在有第二个真实使用者、或确实承载独立规则时才抽象；不写"以后可能用到"的配置项、工厂和扩展点。
  - 代码要让人 review 时读得懂：命名直白，注释写"为什么"，不写"做了什么"。
- **测试**：`src/lib/` 里的逻辑用 Vitest 覆盖；页面以 `pnpm build` 通过和人工走查为准。
