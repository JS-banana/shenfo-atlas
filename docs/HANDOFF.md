# 交接（2026-12-05）

新会话从这里开始。先读 `AGENTS.md`（会自动加载）、`docs/PLAN.md`（任务看板、决策记录）、`docs/agents/dispatch.md`（派活和验收方法），再按下面的"下一步"推进。

## 当前状态

- 阶段：M0 资料研究已完成；M1 复核大部分完成；M2-A 站点骨架开发中。
- 仓库：`main` 分支，本地提交，未推送。
- 内容：49 个条目（P0 31、P1 18）、8 篇专题，在 `docs/research/buddhist/`、`docs/research/taoist-folk/`，已经过 GLM 复核和 F1 修订。31 个 P0 有实拍图（`docs/research/photos/`）。
- 画风：识别插画用 A 白描淡彩，封面图用 L2 国风 Q 版（样张在 `docs/research/style-exploration/`、`cover-exploration/`）。

## 进行中的任务

| 任务 | 产出位置 | 完成后怎么验收 |
| :-- | :-- | :-- |
| M1-S1 画风规范 + 10 尊试画 | 工作目录 `/tmp/temple-research/s1/`（`art-style.md`、`images/`、`contact-*.jpg`、`README.md`），答复 `/tmp/wo/temple/out-s1.result.md` | 看两张总览图和规范；逐张核对识别特征（报告里的自查要复核，不能全信）；通过后 `art-style.md` 放到 `docs/design/art-style.md`，JPEG 试画图放到 `docs/research/style-trial/`；请作者确认一致性，再派 M4 批量 |
| M2-A 站点骨架 | worktree `.worktrees/m2-skeleton`（分支 `feat/m2-skeleton`），答复 `/tmp/wo/temple/out-m2a.result.md` | 看 `git log` 和 `git diff --stat main`；在 worktree 里重跑 `pnpm install && pnpm verify`；看 `.scratch/screenshots/` 的截图（390px、1280px）；对照派活单 `docs/tasks/m2-a-site-skeleton.md` 逐条检查；通过后合并到 `main`，删掉 worktree |

如果 `/tmp` 下的文件已经不在（比如重启过），在仓库里看任务看板的状态，必要时按派活单重派。

## 下一步

1. 验收上面两个任务（如果交接时还没验收）。
2. **M1-F2**：M2-A 合并后，在 `src/content/` 上修东方三圣的主次（依据见 `docs/research/review-m1.md`），并处理 F1 报告"剩余问题"一节。
3. **M2 代码复审**：换模型家族做一轮只读审查（GLM-5.4，或额度允许时用 Gemini / Opus）。
4. **M3 规划**：特征反查、组合排位图、寺观动线、本命佛。先写派活单，再开发。
5. **M4 批量出图**：S1 规范定稿后，批量剩余 39 尊的识别插画和封面图，逐张核对。

## 等作者决定的事

- 部署平台（候选 Vercel / Cloudflare Pages / GitHub Pages），上线前定。
- 内容许可（代码已定 MIT），上线前定。
- 文章《逛寺庙与中国人不养闲神》的 C3《引路菩萨图》说法要不要调整（依据见 `docs/research/review-m0.md` A2 一节）。
