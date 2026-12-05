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
