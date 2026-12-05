# 交接（2026-12-05，第二次）

新会话从这里开始。先读 `AGENTS.md`（会自动加载）、`docs/PLAN.md`（任务看板、决策记录）、`docs/agents/dispatch.md`（派活和验收方法），再按下面的"下一步"推进。

## 当前状态

- 阶段：M0 完成；M1 只剩 F2（进行中）；M2 骨架和代码复审完成；M4 已入库 31 张 P0 识别插画并接入站点（`ff42465`），剩 18 个 P1；M3 拆成 A/B/C 三片，A 进行中。
- 仓库：`main` 分支，本地提交，未推送。`pnpm dev` 即可本地预览。
- 内容：49 个条目、8 篇专题，**以 `src/content/` 为准**。31 个 P0 都有实拍图和识别插画；18 个 P1 两样都没有。
- 画风：**只用 A 白描淡彩识别插画**，神像页主图和列表卡片共用；Q 版封面图已取消（作者 2026-12-05 决定）。规范 `docs/design/art-style.md`。

## 进行中的任务

| 任务 | 执行 | 位置 | 输出 |
| --- | --- | --- | --- |
| M1-F2 东方三圣复核 + F1 待证项 | Codex sol xhigh（联网） | `.worktrees/m1-f2`，不提交 | `/tmp/temple-research/out/m1-f2.result.md` |
| M3-A 特征反查 | Codex astra xhigh | `.worktrees/m3-a`，不提交 | `/tmp/temple-research/out/m3-a.result.md` |

两者都在 Claude Code 后台运行（`run-agent.sh`）。会话断了的话，进程可能还在：`ps aux | grep "codex exec"` 确认；已结束就直接读输出文件验收。

## 下一步

1. **验收 F2**：读报告 `docs/research/review-m1-f2.md`（在 F2 worktree 里），抽查东方三圣的来源。合并前在 main 的新 schema 下重跑 `pnpm verify`（M4-I 收紧了校验：文本字段不能有 Markdown 链接，trivia/disputes 的来源必须在本条 sources 里），不过就写返工单续接同一会话。
   - **追加给 F2 的返工**：一佛二弟子的左右。`buddha-groups.md` 和 `jiaye-anan` 按慈山寺导览换算写"迦叶 → 释迦 → 阿难"（观者视角），但条目里两张实拍（长沙洪山寺、上博北宋像）都是观者左阿难、右迦叶。见 `docs/research/review-m4.md` 问题 2。若结论是迦叶在观者左为通例，`jiaye-anan` 插画要重画。
2. **验收 M3-A**：重点逐条核对特征标注表（每个标注都要能在条目 recognition 里找到依据），截图在沙盒外补跑（Playwright 1.64.0，见 `review-m4.md` 的 M4-I 一节）。F2 和 M3-A 都改条目 YAML，后合并的那个可能要解冲突。
3. **M4-B**：18 个 P1 识别插画。F2 合并后派。先联网补每尊 1–3 张参考实拍图（记录来源），再按规范出图。`docs/research/illustrations-p0/README.md` 末尾有 P1 风险清单（准提、斗姆、太乙的臂数首数最高风险）。派活单照 `docs/tasks/m4-a-illustrations-p0.md` 改写。
4. **M3-B → M3-C**：派活单已写（`docs/tasks/m3-b-*.md`、`m3-c-*.md`），按顺序在前一片合并后派，派前填工作区路径和 sha，并改成"不提交、列出提交拆分"。
5. M2-R1 转来的 404 页和 favicon 放到 M5。

## 等作者决定的事

- 部署平台（候选 Vercel / Cloudflare Pages / GitHub Pages），上线前定。
- 内容许可（代码已定 MIT），上线前定。
- 文章《逛寺庙与中国人不养闲神》的 C3《引路菩萨图》说法要不要调整（依据见 `docs/research/review-m0.md` A2 一节）。
