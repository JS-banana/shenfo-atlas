# M2 验收记录

## M2-A 站点骨架（2026-12-05 验收，已合并到 main）

派活单：`docs/tasks/m2-a-site-skeleton.md`。执行：Codex astra xhigh。合并提交 `8d9387c`。

**检查**：
- 统筹方在沙盒外重跑 `pnpm install --frozen-lockfile` 和 `pnpm verify`：Biome 0 问题，`astro check` 0 错误 0 警告，Vitest 3/3，构建 59 页。
- 构建校验负例：删一条 `key_tells`、id 与文件名不符、`with_id` 悬空、图片文件不存在、图片缺署名、来源为空，都会让构建失败（codex 实测并留了日志）。
- 内容迁移：49 条、8 篇专题、63 张照片，逐字段逐文件比对一致；补了 62 个 `with_id`。`docs/research/` 未改动。
- 代码规模：`src/` 共 1264 行，最大的 `src/pages/deities/[id].astro` 294 行；目录按 content / components / lib / layouts / pages / styles 划分，符合 `AGENTS.md`。
- 截图（统筹方在沙盒外补跑）：首页、图鉴列表、阿弥陀佛页、四大天王页、专题页，390px 和 1280px。视觉是暖白底、墨色、朱砂点缀，和白描插画同一气质；390px 下识别口诀在首屏下方，滚一下就到。
- 提交钩子：lefthook 装好后，不合规范的提交信息被拒绝。

**执行中的问题（已处理）**：
- Codex 沙盒禁止写 `.git`（加了 `--add-dir` 也不行），提交失败；它把 5 个提交导出成 git bundle，统筹方导回分支后合并。
- 沙盒里浏览器起不来，截图由统筹方补跑。
- lefthook 钩子没装进 `.git/hooks`，统筹方在 main 上 `pnpm install` 后装好。

**遗留问题**：
1. 图鉴列表里阿弥陀佛、大势至共用同一张西方三圣照片，卡片看起来一样。M4 封面图上线后由封面图替代。
2. 卡片按 id 拼音排序，改为按类别层级（佛 → 菩萨 → 护法……）再按名称排，放到 M3。
3. Vitest 没有排除 `.worktrees/`，worktree 存在时测试会重复跑（main 上曾跑出 6 个）。下一个开发切片顺手修。

## M2-R1 代码复审（2026-12-05，GLM-5.4 high 经 pi，只读）

派活单：`docs/tasks/m2-r1-code-review.md`。审查对象：`main` `8000bf6` 的快照（不含照片）。GLM 报告原文：`docs/research/review-m2-glm.md`。

统筹方抽查属实：`PhotoFigure` 对所有图一律限高 `34svh`（手机上竖图被压到约 130–190px 宽）；`TopicLinks` 只认 `../topics/<slug>.md` 一种写法，其余原样输出 Markdown；导航 `aria-current` 只精确匹配 `/deities/`；10 个条目 `cross_tradition: ""`。

| # | 问题 | 裁定 | 去向 |
| --- | --- | --- | --- |
| 1 | 图片限高对主图、局部图、文物图一律生效，竖图在手机上被压成窄条；接 3:4 插画前必须改 | 采纳 | M4-I |
| 2 | `trivia[].source`、`disputes[].views[].source` 不校验是否指向本条 `sources[].id`，`sources[].id` 不查重 | 采纳（"缺来源就构建失败"的缺口） | M4-I |
| 3 | `illustration` 没有生成记录和核对记录；`cover` 已是死字段 | 采纳 | M4-I（原本就在范围内） |
| 4 | `TopicLinks` 匹配不上的链接原样输出，目标专题不校验，逻辑在组件里且无测试 | 采纳：移到 `src/lib/` 加测试，**不认识的链接写法和不存在的专题都让构建失败**；不预先支持内容里没用到的写法 | M4-I |
| 5 | `cross_tradition` 允许空串 | 采纳（顺手） | M4-I |
| 6 | `with_id` 校验挂在神像页 `getStaticPaths`，不跑构建就不触发 | 不改：`pnpm verify` 必跑构建；出现第二个不经该页的数据出口时再收口 | — |
| 7 | 读屏小项：详情页导航无当前态、返回箭头没 `aria-hidden`、卡片 alt 与标题重复、"出处 s4"链接无信息量 | 采纳 | M4-I |
| 8 | 主视觉判断散在首页、卡片、神像页三处 | 采纳：插画接入正好是第二、三个使用者，收成一个函数 | M4-I |
| 9 | commit-msg 钩子拒绝默认的 merge 提交信息 | 不改：合并由统筹方用 Conventional 格式的提交信息执行 | — |
| 10 | 图片 `size` 字段代码没用 | 暂不改：只是冗余，不影响构建 | — |
| 11 | 缺 404 页和 favicon | 转 M5 上线前 | M5 |

对后续切片的建议里，"反查要用受控词表""卡片比例跟视觉类型走""插画单独的 figure"已在 M3-A、M4-I 派活单中；"热点坐标现在就定 schema"不采纳，等做热点标注时再加可选字段，不需要迁移现有条目。
