# 神佛图鉴

一部给寺观游客用的中国造像图鉴，帮你认出殿里供奉的佛、菩萨、道教神仙和民间神祇。

[打开神佛图鉴](https://shenfo.laifuyou.com)

在现场，可以从「认一尊」按手里的法器、头上的冠饰或脚边的坐骑找神像。打开条目后，用识别插画、实拍照片和口诀核对。遇到几尊并排供奉的神像，可以去「组合」看排位。

![观音菩萨条目截图，左侧插画标出识别特征，右侧列出辨认口诀](docs/images/guanyin-desktop.jpg)

## 本地开发

需要 Node.js 22.23.4 或更新版本，pnpm 版本以 [package.json](package.json) 的 `packageManager` 字段为准。在仓库根目录运行以下命令，打开终端里显示的本地地址。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

提交前运行 `pnpm verify`，执行 Biome 检查、Astro 类型检查、Vitest 测试和静态构建。构建时也会校验内容。

## 内容维护

- [神像条目](src/content/deities/) 用 YAML，每个文件对应一尊神像或一组造像。
- [专题](src/content/topics/) 用 Markdown。

字段和必填项见 [内容 schema](src/content.config.ts)。写作和图片要求见 [项目约定](AGENTS.md)，查证资料按 [资料核查规范](docs/research/protocol.md) 执行。

## 说明

神佛图鉴是供学习使用的非盈利文化科普项目，不宣扬也不贬低信仰。代码采用 [MIT 许可](LICENSE)。

站内文字和识别插画供学习交流，转载请注明出处并附原页链接。识别插画由 AI 生成，已对照真实造像核对，页面上有标注。

实拍和馆藏图片的版权归原作者或收藏机构，出处记录在对应条目和页面上。权利人如有异议，请在 [项目仓库](https://github.com/JS-banana/shenfo-atlas) 提交 issue，我们会尽快处理或撤下相关图片。
