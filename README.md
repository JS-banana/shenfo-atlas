# 神佛图鉴

一部给寺观游客用的中国造像图鉴。可以按体系浏览神像，打开条目看实拍图、三条识别口诀和易混对比，也可以从首页读寺观专题。

## 本地开发

使用 Node.js 22.23.4 或更新版本，以及 `package.json` 指定的 pnpm 10.34.9。安装依赖后启动本地开发服务器。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

提交前运行 `pnpm verify`，依次执行 Biome 检查、Astro 类型检查、Vitest 和静态构建。需要格式化工程文件时运行 `pnpm format`。运行 `pnpm preview` 可以在本机查看上一次构建的 `dist/`。安装依赖时 lefthook 会安装 Git 钩子，提交格式如 `content: 补充药师佛实拍图`。

## 内容维护

- 每个神像对应 `src/content/deities/<id>.yaml`，文件名与拼音 `id` 一致。填写三条可在现场核对的 `recognition.key_tells`，给来源注明 URL 和 A/B/C 等级。易混对象有独立条目时，给原有名称补上 `with_id`。
- 将实拍图放入 `src/assets/photos/<id>/`，长边最多 2000 px。条目的 `images.main`、`images.detail` 和 `images.history` 分别记录主图、局部图和文物图。图片路径相对 YAML 文件，例如 `../../assets/photos/amituo/main.jpg`。一并记录来源页、署名、许可、地点或藏品、画面位置与核对特征。
- 专题用 `src/content/topics/<id>.md`，在 frontmatter 填写 `title`、`summary` 和 `tradition`，正文从段落或二级标题开始。站内链接使用页面路径，例如 `/deities/amituo/`。
- 字段与枚举以 [内容 schema](src/content.config.ts) 为准，事实核对参照 [资料核查规范](docs/research/protocol.md)。研究目录保留历史版本，后续内容修订写入 `src/content/`。

## 目录

```text
src/
  assets/photos/      寺观实拍和馆藏图
  content/deities/    神像条目
  content/topics/     专题 Markdown
  content.config.ts   内容集合与字段校验
  components/         神像卡片、实拍图、参考来源等展示组件
  layouts/            全站导航与页面框架
  lib/                图鉴分区、排序、引用校验及单元测试
  pages/              首页、图鉴列表和两类详情页
  styles/             颜色、系统字体与全站基础样式
docs/research/        研究过程与历史材料
dist/                 构建出的静态站点
```
