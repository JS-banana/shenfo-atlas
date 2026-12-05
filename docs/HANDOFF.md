# 交接（2026-12-06）

新会话从这里开始。先读 `AGENTS.md`（会自动加载）、`docs/PLAN.md`（任务看板、决策记录）、`docs/agents/dispatch.md`（派活和验收方法），再按下面的"下一步"推进。

## 当前状态

- 阶段：M0、M1、M2 完成。M4：49 张识别插画全部入库，31 个 P0 已接入站点，18 个 P1 正在接入（M4-C）。M3：A 认一尊已上线（`/find/`），B 进行中，C 待派。
- 仓库：`main` 分支，本地提交，未推送。`pnpm dev` 即可本地预览。
- 画风：只用 A 白描淡彩识别插画，神像页和列表卡片共用（作者 2026-12-05 决定取消 Q 版封面）。
- 验收记录：`docs/research/review-m1.md`（含 F2）、`review-m2.md`、`review-m3.md`、`review-m4.md`。

## 进行中的任务

| 任务 | 执行 | 位置 | 输出 |
| --- | --- | --- | --- |
| M4-C P1 插画与实拍接入 | Codex sol high | `.worktrees/m4-c`，不提交 | `/tmp/temple-research/out/m4-c.result.md` |
| M3-B 组合排位与寺观动线 | Codex astra xhigh | `.worktrees/m3-b`，不提交，不改条目 YAML | `/tmp/temple-research/out/m3-b.result.md` |

都在 Claude Code 后台跑（`run-agent.sh`）。会话断了的话：`ps aux | grep "codex exec"` 看进程是否还在；已结束就读输出文件验收。

## 下一步

1. **验收 M4-C**：逐条看实拍选用表（选图按画质和定名依据，授权未标明不是排除理由），抽看几张照片；核对 18 条 `illustration` 和新增的 `features`。沙盒外重跑 `pnpm verify`，截图看 P1 神像页和列表。按报告的提交拆分提交、合并。
2. **验收 M3-B**：核对每个组合的排位和专题一致（观者视角）；示意图截图（Playwright 1.64.0 CLI，或 ego-browser 点击走查）。
3. **派 M3-C 本命佛**：派活单 `docs/tasks/m3-c-benmingfo.md`，派前填工作区和 sha，改成"不提交、列出提交拆分"。
4. **M5 准备**：404 页、favicon（M2-R1 转来）；部署平台和内容许可等作者定。

## 经验（详见 `docs/agents/dispatch.md`）

- Codex 沙盒写不了 `.git`：派活单写"不提交"，统筹方验收后按报告拆分提交。
- 手动续接 Codex 会话要加 `--skip-git-repo-check`，沙盒和联网用 `-c` 传。
- 产品层面的取舍（如反查词表、排位取舍规则）直接写进派活单，别让执行方从原则推导。

## 等作者决定的事

- 部署平台（候选 Vercel / Cloudflare Pages / GitHub Pages），上线前定。
- 内容许可（代码已定 MIT），上线前定。
- 文章《逛寺庙与中国人不养闲神》的 C3《引路菩萨图》说法要不要调整（依据见 `docs/research/review-m0.md` A2 一节）。
