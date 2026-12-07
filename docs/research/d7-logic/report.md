D7-L 已完成，`pnpm verify` 全量通过。改动留在 `feat/d7-logic` 工作树，未提交、未推送。

### 实现与建议提交拆分

下列三组也是全部改动文件。

| 建议提交 | 文件 | 实现与取舍 |
|---|---|---|
| `feat: 导入特征小圆图并校验条目引用` | `src/content/feature-crops.yaml`、`src/content.config.ts`、`src/lib/feature-crops.ts`、`src/lib/feature-crops.test.ts`、`src/pages/find.astro` | 按原顺序和原值导入 66 项有框记录，21 项无框词条查图时返回 `undefined`。采用 `group-term` 作为稳定 ID，复用插画热点的坐标校验。重复项会在加载时失败，反查页 frontmatter 校验条目、特征和插画引用。页面标记、样式和交互脚本保持原样。 |
| `feat: 支持反查特征的 URL 状态编解码` | `src/lib/finder-url.ts`、`src/lib/finder-url.test.ts`、`src/lib/feature-finder.ts` | 复用反查选择类型，按分组和词表顺序生成 `f` 值。逐词转义，兼容 `URLSearchParams` 的外层编码，解析时跳过未知、重复或损坏的项。 |
| `feat: 生成神像名称搜索索引` | `src/lib/search-index.ts`、`src/lib/search-index.test.ts`、`src/pages/search-index.json.ts` | 构建时输出五字段 JSON，搜索按指定六档排序，同档沿用图鉴顺序，最多返回 8 条。返回命中的名称或原始别名，同一条目有多个同档别名命中时取条目中排在最前的别名。 |

### 测试与验收

- 新增 15 个测试。小圆图覆盖正常查询、查无结果、条目缺失、特征缺失、插画缺失和重复。URL 覆盖往返、稳定顺序、中文与逗号转义、无效项和空值。搜索覆盖索引字段、六档与同档排序、观音和关公别名、空白与大小写、空查询及 8 条上限。
- `pnpm verify` 返回 0。Biome 检查 59 个文件，Astro 类型检查 65 个文件且无诊断，Vitest **10 个文件、63 个测试全部通过**，静态构建完成 **75 页**。
- 逐项核对了 66 条 YAML 记录与原始数据的字段和顺序。另用 `pnpm build` 确认重复 ID、倒置坐标、错组词条、悬空条目引用都会使构建失败，随后还原数据并跑通全量验证。
- [dist/search-index.json](/Users/sunss/my-code/panion-works/shenfo-atlas/.worktrees/d7-logic/dist/search-index.json) 已生成，`JSON.parse` 通过。49 条记录、7,157 字节，字段和顺序均与图鉴条目核对一致。

首次生成 YAML 的 here-doc 被沙盒拒绝，改用 `node -e` 完成。首次 `corepack pnpm verify` 因子命令拾取 pnpm 12.21.0 报 `ERR_PNPM_BAD_PM_VERSION`。切换到项目锁定的 10.34.9 后，首轮测试报出系统临时目录 `EPERM` 和 4 处错误消息空格断言差异。将 `TMPDIR` 指向工作树内的 `.astro` 并修正断言后，全量验证通过。

### 剩余风险

URL 恢复、搜索交互和小圆图显示留待界面切片接入后走查。构建能校验坐标和引用，插画换图后裁框是否仍对准特征需要目视复核。