<div align="center">
  <img src="public/apple-touch-icon.png" alt="神佛图鉴印章" width="56" height="56" />
  <h1>神佛图鉴</h1>
  <p>站在大殿里抬头看着一尊像，十秒内认出这是谁、怎么认、为什么供在这儿。</p>
  <p>
    <strong><a href="https://shenfo.laifuyou.com">打开神佛图鉴</a></strong>
    &nbsp;·&nbsp;
    <a href="README.en.md">English</a>
  </p>
</div>

![神佛图鉴多端实景预览：中间为首页文殊与普贤对照及八个局部线索，左上为佛寺中轴屋脊导览图，右侧手机屏为观音菩萨条目页与现场认一尊入口](docs/images/showcase.jpg)

## 站内有什么

| 入口 | 说明 |
| :-- | :-- |
| **认一尊** | 叫不出名字时，按持物、冠饰、手印或坐骑（87 个特征）筛选反查 |
| **图鉴 · 长卷** | 49 尊佛、道、民间常见造像，白描红圈标口诀，配 129 张实拍文物图 |
| **组合** | 11 组并排供奉排位（三世佛、西方三圣、三清等），一律按观者左右 |
| **逛寺观** | 佛寺与道观典型中轴屋脊图，点殿即可看里面通常供谁 |
| **专题 · 搜索** | 8 篇常见科普与十二生肖本命佛圆盘（标明民俗说法），全站支持 `⌘K` / `Ctrl+K` 检索 |

基于 Astro、React 与 Tailwind CSS v4 构建为纯静态网页，无后端、无数据库、无追踪。

## 本地开发

需要 Node.js ≥ 22.23.4 与 pnpm（版本见 [package.json](package.json)）：

```sh
pnpm install --frozen-lockfile
pnpm dev        # 本地预览
pnpm verify     # 提交前检查（lint、类型、测试、内容校验与构建）
```

条目与专题以 YAML / Markdown 维护在 [src/content/](src/content/)，字段规则见 [内容 schema](src/content.config.ts)，写作与查证规范见 [AGENTS.md](AGENTS.md) 与 [资料核查规范](docs/research/protocol.md)。

## 说明与许可

非盈利文化科普项目，不宣扬也不贬低信仰，不做开运导购；民间流传说法均在页内标出「民俗说法」。

- **代码**：[MIT 许可](LICENSE)。
- **文字与插画**：供学习交流，转载请注明出处并附原页链接；白描插画由 AI 生成，均已对照实物核对并在页内标注。
- **实拍与馆藏图**：版权归原作者或收藏机构，出处记于条目与页面 `ⓘ`；权利人如有异议，请在 [Issues](https://github.com/JS-banana/shenfo-atlas/issues) 告知，我们会尽快处理或撤下。
