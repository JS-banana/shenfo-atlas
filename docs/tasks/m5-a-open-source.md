你负责神佛图鉴（shenfo-atlas）的切片 **M5-A：开源与上线的仓库侧准备**——重写 README，补 LICENSE、Cloudflare Pages 的 `_headers` 和 GitHub Actions 部署工作流。你只写文件，不做产品决策；没写明的取舍，选最保守、最小的做法，并在报告里说明。

## 工作区

- 工作树 `/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/m5a`，分支 `m5/open-source`，基于 `bed3493`。只在这里改动。依赖已装好。
- 沙盒写不了 `.git`：**不要提交**，改动留在工作区，报告里给出建议的提交拆分（Conventional Commits，描述用中文）。
- 不推送、不建 GitHub 仓库、不碰 Cloudflare；这些由统筹方在沙盒外做。

## 先读

- `AGENTS.md`（项目规则，尤其"工程约定"）、`docs/PLAN.md` 开头和"决策"一节、`CONTEXT.md`。
- 现有 `README.md`（要重写的对象）。
- README 写法技能：`/Users/sunss/my-code/skills/skills/write-readme/SKILL.md`，以及它要求的 `references/method.md`、`references/presentation.md`、`references/review-rubric.md`（徽章用不上，不必读 `badges.md`）。**按这个技能的方法写和自查**，包括跑它的静态检查脚本：`python3 /Users/sunss/my-code/skills/skills/write-readme/scripts/validate.py --readme <README 路径>`。
- `src/pages/about.astro`：站上对非盈利、AI 插画、图片来源的现有表述，README 的说法要和它一致、不矛盾。
- `package.json`、`pnpm-workspace.yaml`、`lefthook.yml`、`astro.config.mjs`：命令和工具链以这些文件为准。

## 背景（统筹方已定的事实）

- 网站地址：`https://shenfo.laifuyou.com`（Cloudflare Pages 项目名 `shenfo-atlas`，本轮由统筹方上线；你在沙盒里访问不到也正常，不用验证）。
- 仓库地址：`https://github.com/JS-banana/shenfo-atlas`（公开，本轮由统筹方创建）。
- 部署方式：推到 `main` 时，GitHub Actions 先跑 `pnpm verify`，通过后用 wrangler 把 `dist/` 发布到 Cloudflare Pages 项目 `shenfo-atlas` 的 `main` 分支（生产环境）。PR 只跑 `pnpm verify`，不部署。仓库 Secrets 由统筹方设置，名字固定为 `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`。
- 不做 GitHub Pages：同域名只能指向一处，且 github.io 项目页要加路径前缀，站内 `/deities/...` 这类根路径链接会全断。
- 许可：**代码 MIT**；文字、插画、图片**不另立正式许可**，只在 README 底部放一段不显眼的说明（见下）。
- 网站构建产物约 88MB、1187 个文件，`pnpm build` 本地约几秒（图片缓存命中时）；CI 上首次会更久。
- 统筹方已在 `.scratch/readme-shots/` 放了 5 张真实界面截图（首页桌面、观音页桌面与手机、认一尊手机、组合列表桌面），是当前 `main` 的构建截的，可直接选用。

## 要做的事

1. **重写 `README.md`（中文）。**
   - 主要读者：第一次点进仓库的人（想知道这是什么、去哪看网站）；次要读者：想改内容或跑起来的贡献者。按技能方法规划阅读路径，不要求保留现有结构。
   - 开头讲清这是什么、给谁用，第一屏就能点到网站地址。
   - 截图：从 `.scratch/readme-shots/` 里选，**最多 2 张**，按技能 `presentation.md` 的建议决定放法；入库前压缩（可用 `sips`，转 JPEG 或缩宽），每张不超过约 300KB，放在 `docs/images/` 下，文件名用英文。不选也可以，但要在报告里说明理由。
   - 本地开发、内容维护的说明要准确：命令以 `package.json` 为准，内容规则以 `AGENTS.md` 和 `src/content.config.ts` 为准；能链接到已有文档的就链接，不在 README 里重复整段规则。现有 README 里"目录"一节已过时（组件结构变了），要么按现状更新，要么删掉改为链接，选对读者更有用的。
   - 不编造：没有的徽章、发布状态、社区渠道、统计数字都不写。
   - **底部一段不显眼的说明**（小标题即可，比如"说明"，几行话，不做成法律文本），要点：
     - 非盈利、学习用途的文化科普，不宣扬也不贬低信仰；
     - 代码按 MIT 发布（链接 `LICENSE`）；
     - 文字和识别插画（AI 生成，已对照真实造像核对，页面上有标注）供学习交流，转载请注明出处并附原页链接；
     - 实拍和馆藏图片的版权归原作者或收藏机构，出处记录在各条目和页面上；权利人如有异议，请开 issue，会尽快处理或撤下。
2. **新增 `LICENSE`**：标准 MIT 全文，`Copyright (c) 2026 JS-banana`。
3. **新增 `public/_headers`**：给 Astro 带哈希的构建产物 `/_astro/*` 设长期缓存（`public, max-age=31536000, immutable`）。其他路径保持 Cloudflare Pages 默认，不加别的头。先查 Cloudflare Pages `_headers` 的当前文档确认语法（可用 Context7 或联网搜索），报告里写出依据链接。构建后确认 `dist/_headers` 存在且内容正确。
4. **新增 `.github/workflows/deploy.yml`**：
   - 触发：`push` 到 `main`、`pull_request`、`workflow_dispatch`。
   - 一个 job：checkout → 安装 pnpm（版本读 `package.json` 的 `packageManager`，不要在 workflow 里再写死一个版本）→ setup-node（Node 22，开 pnpm 缓存）→ `pnpm install --frozen-lockfile` → `pnpm verify` → 仅在 `push` 到 `main` 或 `workflow_dispatch` 在 `main` 上时，部署：`pages deploy dist --project-name=shenfo-atlas --branch=main`。
   - 部署用 `cloudflare/wrangler-action`，或直接 `pnpm dlx wrangler@<固定版本>`，二选一，选更简单可靠的，并固定 wrangler 版本。
   - `permissions` 最小化（`contents: read`；如所选 action 需要别的权限，写明理由）；加 `concurrency`，同一分支的新推送取消旧的部署排队，但不要中途取消正在跑的生产部署（想清楚 `cancel-in-progress` 怎么设，报告里说明）。
   - 所有 action 的大版本以**联网查到的当前最新稳定版**为准，报告里列出查证来源；不要凭记忆写版本号。
   - 安装依赖时 lefthook 会尝试装 Git 钩子，确认它在 CI 里不会让安装失败（查 lefthook 文档或看 `lefthook.yml`/安装脚本行为；必要时设环境变量 `LEFTHOOK=0`）。
5. **同步 `AGENTS.md`**："工程约定 → 运行形态"一条补一句部署方式（Cloudflare Pages、域名、推 main 由 GitHub Actions 校验后发布）。不改 `docs/PLAN.md`、`docs/HANDOFF.md`，统筹方验收后自己更新。

## 不做

- 不改 `src/` 下任何文件，不改页面视觉；不加 `astro.config` 的 `site`（目前没有代码用到）；不加 sitemap、robots、统计脚本。
- 不加 GitHub Pages、Issue 模板、CONTRIBUTING、CODE_OF_CONDUCT 等额外文件。
- 不推送、不开 PR、不全局安装软件、不碰任何 CLI 配置；不写工作树以外的位置（构建缓存、临时目录除外）。
- 不再把任务转派给其他 Agent。

## 交付与验收

- 交付物：上述文件的改动（留在工作区）+ 报告。
- 必跑：`pnpm verify`（Biome 若对 workflow YAML 或 `_headers` 有意见，按项目配置处理；不要为了通过而改 `biome.json` 的检查范围，除非理由充分并在报告里写明）。
- 必跑：write-readme 的 `validate.py`，贴出输出。
- 自查：README 里每个命令、路径、链接都在仓库里存在（站外链接只有网站和仓库地址两条，按上面给的写）。
- 检查跑出的失败是要报告的结果：如实写出命令和输出，能修的修，修不了的说明原因。

## 报告（中文，写进最终答复）

1. 每个交付物的结论与关键取舍（README 的阅读路径设计、删了什么、搬到了哪里；截图选了哪几张及理由）。
2. 联网查证的依据链接（`_headers` 语法、各 action 版本、wrangler 版本、lefthook CI 行为）。
3. 改动文件清单、`pnpm verify` 和 `validate.py` 的结果。
4. 建议的提交拆分（每个提交包含哪些文件、提交信息）。
5. 剩余风险或需要统筹方在沙盒外确认的事（例如 workflow 只能推上去后才验证）。
