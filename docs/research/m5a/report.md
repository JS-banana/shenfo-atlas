M5-A 已完成，6 个文件留在 `m5/open-source` 工作树，未提交、未推送。`pnpm verify`、README 静态检查和工作流静态检查均通过。

### 交付

- [README.md](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/m5a/README.md) 首屏交代图鉴用途并直达网站，随后用现场辨认场景引出截图，再给贡献者提供本地开发和内容维护入口。删掉过时的目录树、格式化与预览命令细节。字段细节交给内容 schema，写作、图片和核查规则链接到已有文档。非盈利立场、代码许可、AI 插画和图片出处集中放在页底。
- [guanyin-desktop.jpg](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/m5a/docs/images/guanyin-desktop.jpg) 选用观音条目桌面截图，一张图就能看到识别插画、标注和辨认口诀。JPEG 为 1280 × 800、64,382 字节。`sips` 写系统临时目录时报 `Error 13`，改用仓库已有的 `sharp` 压缩。
- [LICENSE](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/m5a/LICENSE) 使用标准 MIT 全文，版权行为 `Copyright (c) 2026 JS-banana`，README 写明适用于代码。
- [public/_headers](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/m5a/public/_headers) 只给 `/_astro/*` 设置一年期不可变缓存。按官方语法使用路径通配符和缩进的响应头。 [Cloudflare Pages `_headers` 文档](https://developers.cloudflare.com/pages/configuration/headers/)
- [deploy.yml](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/m5a/.github/workflows/deploy.yml) 用单个 job 读取项目指定的 pnpm、启用 pnpm 缓存，并在满足仓库最低补丁版本的 Node 22 上安装和校验。仅在推送 `main` 或从 `main` 手动触发且校验通过时，直接用 `pnpm dlx wrangler@4.171.0` 发布 `dist/`，省去额外的部署 action。仓库权限为 `contents: read`，Cloudflare Secrets 只传入部署步骤。 [Wrangler 4.171.0 发布记录](https://github.com/cloudflare/workers-sdk/releases/tag/wrangler%404.171.0) · [Cloudflare Pages Direct Upload 文档](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/)
- [AGENTS.md](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/m5a/AGENTS.md) 的运行形态已补充 Cloudflare Pages、站点域名和 `main` 校验后发布的流程。

工作流使用查证时最新稳定版的大版本。`actions/checkout@v7` 对应 7.0.1，`pnpm/action-setup@v6` 对应 6.1.1，`actions/setup-node@v7` 对应 7.2.0。 [Checkout 发布记录](https://github.com/actions/checkout/releases/tag/v7.0.1) · [pnpm Action 发布记录](https://github.com/pnpm/action-setup/releases/tag/v6.1.1) · [Setup Node 发布记录](https://github.com/actions/setup-node/releases/tag/v7.2.0)

并发按工作流和 Git ref 分组。`cancel-in-progress: false` 让正在运行的任务继续，同组新任务替换排队中的旧任务。GitHub Actions 默认设置 `CI=true`，lefthook 2.3.1 的 postinstall 会跳过钩子安装，本地以 `CI=true` 执行该脚本也正常退出。 [GitHub Actions 并发文档](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency) · [GitHub Actions 默认变量](https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables) · [lefthook 2.3.1 CI 文档](https://github.com/evilmartians/lefthook/blob/v2.3.1/docs/usage/envs/CI.md)

### 验证

- `pnpm verify` 首次在 Vitest 遇到 `EPERM: operation not permitted, mkdir '…/T/…/ssr'`。使用仓库指定的 pnpm 10.34.9，并将本次运行的 `TMPDIR` 指到工作树内后重跑通过。Biome 通过，Astro 类型检查零错误、零警告，103 个测试通过，构建生成 77 个页面。`dist/_headers` 与源文件逐字节一致。
- `actionlint .github/workflows/deploy.yml` 和 `git diff --check` 均通过。README 的本地链接和命令已逐项核对，两条外链与派活单一致。
- write-readme 的 `validate.py --readme` 退出码为 `0`，原始输出如下。

  ```text
  PASS static checks only; rendering, factual accuracy, and external URLs are not verified
  ```

### 建议提交拆分

1. `docs: 添加代码的 MIT 许可` · `LICENSE`
2. `docs: 重写神佛图鉴仓库首页` · `README.md`、`docs/images/guanyin-desktop.jpg`
3. `ci: 配置 Cloudflare Pages 生产部署` · `.github/workflows/deploy.yml`、`public/_headers`、`AGENTS.md`

### 待统筹方确认

README 已检查本地生成的 HTML 和压缩后的截图。沙盒里 `ego-browser` 启动失败，Chromium 回退也报 `Permission denied (1100)`，GitHub 上的宽窄版视觉效果待仓库公开后确认。GitHub runner 上的首次安装、PR 仅校验、`main` 生产发布及线上缓存头，待配置 Cloudflare Pages 项目和两个 Secrets 后实测。