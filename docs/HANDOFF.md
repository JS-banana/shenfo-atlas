# 交接（2026-12-05）

新会话从这里开始。先读 `AGENTS.md`（会自动加载）、`docs/PLAN.md`（任务看板、决策记录）、`docs/agents/dispatch.md`（派活和验收方法），再按下面的"下一步"推进。

## 当前状态

- 阶段：M0 资料研究已完成；M1 复核基本完成（只剩 F2）；M2-A 站点骨架已合并（`8d9387c`），`pnpm dev` 即可本地预览。
- 仓库：`main` 分支，本地提交，未推送。
- 内容：49 个条目（P0 31、P1 18）、8 篇专题，**以 `src/content/` 为准**（`docs/research/` 只是研究记录，不再改其中的条目）。已经过 GLM 复核和 F1 修订；31 个 P0 有实拍图（`src/assets/photos/`）。
- 画风：识别插画用 A 白描淡彩，封面图用 L2 国风 Q 版。画风规范 `docs/design/art-style.md`；10 尊试画在 `docs/research/style-trial/`（看两张 `contact-*.jpg` 总览）。

## 进行中的任务

无。M0、M1-R1/F1/S1、M2-A 都已验收入库，看板见 `docs/PLAN.md`。

## 下一步

1. **请作者确认 S1 试画的一致性**（`docs/research/style-trial/contact-*.jpg`），确认后可派 M4 批量。
2. **M1-F2**：在 `src/content/` 上修东方三圣的主次（依据见 `docs/research/review-m1.md`），并处理 F1 报告"剩余问题"一节。
3. **M2 代码复审**：换模型家族做一轮只读审查（GLM-5.4，或额度允许时用 Gemini / Opus）。M2-A 的 3 个遗留问题见 `docs/research/review-m2.md`。
4. **M3 规划**：特征反查、组合排位图、寺观动线、本命佛。先写派活单，再开发。
5. **M4 批量出图**：S1 规范定稿后，批量剩余 39 尊的识别插画和封面图，逐张核对。

## 等作者决定的事

- 部署平台（候选 Vercel / Cloudflare Pages / GitHub Pages），上线前定。
- 内容许可（代码已定 MIT），上线前定。
- 文章《逛寺庙与中国人不养闲神》的 C3《引路菩萨图》说法要不要调整（依据见 `docs/research/review-m0.md` A2 一节）。
