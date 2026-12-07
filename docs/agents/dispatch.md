# 派活与验收方法

统筹方（Claude）不写产品代码，把任务派给其他 Agent，再逐条验收。分工见 `docs/PLAN.md`"分工"一节。本文记录实际跑通的命令和踩过的坑。

## 派活脚本

用 agent-dispatch skill 自带的脚本，阻塞到 Agent 退出；在 Claude Code 里用 Bash 的 `run_in_background` 跑，等完成通知，不轮询。

```bash
/Users/sunss/.claude/skills/agent-dispatch/scripts/run-agent.sh <codex|pi> <工作目录> <派活单.md> <输出前缀> [模型] [档位] -- [透传参数]
```

产物是 `<输出前缀>.result.md`（最终答复）和 `<输出前缀>.log`。派活单统一存进 `docs/tasks/<里程碑>-<编号>-<主题>.md`。

## 各路线的实测参数

| 用途 | 命令要点 |
| :-- | :-- |
| 资料研究（Codex） | `codex gpt-6.2-sol xhigh -- -c 'web_search="live"' -c 'sandbox_workspace_write.network_access=true' --sandbox workspace-write`。工作目录用 `/tmp/temple-research/<任务>/`，验收后再拷进仓库 |
| 生图（Codex） | 同上，不需要联网。生成的图默认落在 `~/.codex/generated_images/…`，派活单里要求它复制到工作目录并写出原始路径 |
| 开发（Codex） | 先 `git worktree add -b <分支> .worktrees/<名> main`。参数在研究参数基础上加 `--add-dir ~/Library/pnpm --add-dir ~/Library/Caches`（pnpm store、浏览器缓存）。**沙盒里提交不了、浏览器也起不来**（见下方"踩过的坑"），派活单里让它把提交导出成 git bundle（`git bundle create .scratch/<名>.bundle main..HEAD`），截图交给统筹方在沙盒外跑 |
| 中文复核（GLM） | `pi … zai-coding-cn/glm-5.4 high`。pi 没有沙盒：把材料复制到单独目录，派活单写明只读 |
| 中文联网补证（DeepSeek） | `POST https://api.deepseek.com/v1/tools/search`，请求体 `{"query": "...", "count": 8}`，Key 在环境变量 `DEEPSEEK_API_KEY`。每次约 0.005 元，只用在有争议的点上 |

`gpt-6.2-astra` 用在难度高的切片（信息架构、视觉设计）；其他默认 `gpt-6.2-sol`。Gemini 额度紧，暂不用。

## 验收步骤

1. 读 `<输出前缀>.result.md`，逐条对照派活单。
2. 结构检查：YAML 能解析、必填字段齐全、来源编号无断链、id 和文件名一致（用 `python3 -I` 跑一段校验脚本）。
3. 抽查：事实抽 2–3 条核原文；图片缩小后亲眼看（`sips -Z 560 -s format jpeg`），核对持物、坐骑、冠饰、左右。
4. Agent 要直接改仓库内容时，先给相关目录做快照，改完用 `diff -rq` 看范围；开发切片看 `git diff --stat` 和关键 diff，重跑 `pnpm verify`。
5. 结论写进 `docs/research/review-m*.md`，更新 `docs/PLAN.md` 任务看板和决策记录，本地提交。

## 踩过的坑

- **Codex 沙盒禁止写 `.git`**：加了 `--add-dir <仓库>/.git` 也一样，`git add` 报 `index.lock: Operation not permitted`。处理：让它导出 git bundle，统筹方执行 `git fetch <bundle> <分支>:refs/heads/<临时分支>`，确认和工作区一致后 `git reset --mixed` 对齐，再合并。
- **Codex 沙盒里浏览器起不来**（Chromium 报 `MachPortRendezvousServer: Permission denied`）：截图由统筹方在沙盒外执行。
- **lefthook 钩子**：clone 或新 worktree 后要在主检出上 `pnpm install` 一次，钩子才会装进 `.git/hooks`。
- **zsh 不会拆分 `$VAR`**：`for id in $IDS` 只循环一次。用数组：`ids=(a b c); for id in "${ids[@]}"`。
- **文献里的左右**：多以主尊自身为参照，Agent 经常直接当成观者视角。规则见 `docs/research/protocol.md` 第 4 条；验收组合排位时专门检查。
- **图片标题不可靠**：Commons 等网站的文件名可能写错，核图必须看画面特征。
- **手动续接 Codex 会话**要加 `--skip-git-repo-check`：`codex exec resume --skip-git-repo-check <session id> - < 返工单.md`，在非 git 目录里不加会直接退出。session id 在日志开头。`resume` 不接受 `--sandbox`/`--add-dir`，沙盒、联网和额外可写目录要用 `-c` 传：`-c 'sandbox_mode="workspace-write"' -c 'sandbox_workspace_write.network_access=true' -c 'web_search="live"' -c 'sandbox_workspace_write.writable_roots=["<绝对路径>"]'`，模型和档位也要重新给（`-m`、`-c model_reasoning_effort=...`）。
- **内容和接入类切片可以不让 Codex 提交**：派活单写明改动留在工作区、报告列出提交拆分，统筹方验收后提交，省掉 bundle 往返。
- **产品层面的取舍要写死在派活单里**：M3-A 的反查词表让执行方从原则推导，来回返工三轮（太宽→太严→又太宽），最后由统筹方直接给定词表才收口。词表、排位取舍、展示规则这类决定，派活单直接给结果或给可执行的判断规则。
- **截图**：沙盒外用 `pnpm dlx playwright@1.64.0 screenshot --browser chromium --viewport-size=390,844 --wait-for-timeout=1500 <url> <文件>`（与本机缓存的 chromium-1248 匹配）；不加等待可能截到图片还没加载的空白。`astro preview` 是单例，换端口前先 `pnpm exec astro preview stop`。要点击交互用 ego-browser。
- **不要用 `pkill -f <关键词>` 停预览服务**：agy 的派活单整份在命令行参数里，单里写过 `astro preview` 的派活会被一起杀掉（D7a 就这样丢了一轮）。停预览用 `pnpm exec astro preview stop`，或按端口找进程：`lsof -ti tcp:<端口> | xargs kill`。
- **Codex 沙盒里 Vitest 报 `EPERM … mkdir '…/T/…/ssr'`**：系统临时目录不可写，派活单里让它把本次运行的 `TMPDIR` 指到工作树内（如 `.scratch/tmp`）再跑 `pnpm verify`。
- `/tmp` 下的工作目录重启会丢，验收通过的产出要及时拷进仓库并提交。
