# 任务 M4-C：P1 识别插画与实拍接入

你负责《神佛图鉴》（shenfo-atlas）的一个内容接入切片。你只搬运已验收的图片和元数据，不做产品决策；派活单没写明的取舍，选最保守、最小的做法，并在报告里说明。

## 背景

- 18 个 P1 条目的识别插画已验收，放在 `src/assets/illustrations/<id>.jpg`，出图记录和逐张自查在 `docs/research/illustrations-p1/README.md`。
- 同一批还找了 34 张参考实拍，清单 `docs/research/illustrations-p1/photo-picks.yaml`（字段已对齐站点 schema），照片文件在工作树内的 `.scratch/m4-b-photos/<id>/`（已拷好，`.scratch/` 不入库）。
- 并行：另一个 Agent 在 `.worktrees/m1-f2` 改 `jiaye-anan.yaml` 和 `buddha-groups.md`，你不要碰这两个文件。
- 31 个 P0 的插画已经接好，照着它们的写法做：看 `src/content/deities/shijiamouni.yaml` 末尾的 `illustration`、`images` 和 `features`。

## 工作区

- 工作树 `.worktrees/m4-c`，分支 `content/m4-c-p1-visuals`，基于 `main` `7d787f2`。依赖已装好。只在这里改动。
- 沙盒里写不了 `.git`：**不要提交**，改动留在工作区，报告里列出建议的提交拆分。
- 不推送；不写工作树以外的位置（构建缓存、pnpm store、临时目录除外）；不改 CLI 配置；不全局安装软件。不要再把任务转派给其他 Agent。

## 先读

- `AGENTS.md`（图片规则）、`src/content.config.ts`（`illustration`、`images`、`features` 的校验规则）
- `docs/research/review-m4.md` 的 M4-B 一节（统筹方的验收结论）

## 要做的事

1. **插画**：给 18 个 P1 条目加 `illustration` 字段。`verified_features` 从出图报告该条的逐张自查里摘 2–4 条（游客看得见的特征：持物、动物、冠饰、手势、人数，左右写观者视角），不新增。
2. **实拍**：从 photo-picks 里给每个条目选站点实拍。作者的规则是"图片来源不限，以数据和质量为先，每张记录来源"，所以**授权未标明不是排除理由**；按画质、定名依据和是否看得清识别特征来选：
   - 每条最多 1 张 `main`，其余够格的放 `detail` 或 `history`（古画、文物、历史图式放 `history`）；画质差、定名不稳、和条目图式无关的不放，留在清单里。
   - 照片复制到 `src/assets/photos/<id>/`，长边已 ≤ 2000px 的原样复制；PNG 转成 JPEG（质量 88）。字段照清单填，`notes` 里的"仅作参考"之类的话改成如实的说明（比如"授权未标明"）。
   - 报告里列出每条选了哪几张、放在哪一栏、没选的和原因。
3. **反查标注**：这 18 条的 `features` 是在没有插画、照片时按条目文字标的。对照刚接入的插画和照片的 `verified_features`，**只补漏标**（比如插画里清楚画了而 `features` 没标的持物、动物），不删已有的；每处新增在报告里写依据。

## 不做

- 不改条目的文字内容、不改代码、不生成或修改图片。

## 交付与验收

- `pnpm verify` 通过。
- 报告（中文）：18 条的插画接入清单、实拍选用表、`features` 新增清单、`pnpm verify` 摘要、改动文件清单、建议的提交拆分。
