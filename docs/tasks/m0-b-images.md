> 派活时与 `docs/research/protocol.md`、`docs/research/entity-schema.md` 一起发给执行方。

> **2026-12-05 变更**：派出后作者决定图片来源不限、以质量为先。本单的授权限制已失效，产出照常使用；放宽来源后的补图见 B2。

# 任务 B：开放授权图片来源调研与候选采集

网站以图为主，而且准备开源，所以**图片授权是硬约束**：只能用公有领域、CC0、CC BY、CC BY-SA（或条款明确允许转载的）图片，每张都要能追溯到作者和许可证。

## 第一部分：来源与授权政策调研 → `image-sources-policy.md`

逐个核实下面这些来源的**官方授权条款**（必须打开对方的官方条款页确认，写出条款原文要点和 URL；查不到就写查不到）。每个来源写清：能否用在开源仓库和公开网站、署名要求、是否限制商用、是否允许修改/裁切、有没有分辨率限制、怎么批量检索（API 地址和关键参数）、中国神像相关馆藏大概有多少：

- Wikimedia Commons（逐张许可证不同，说明如何从 API 的 extmetadata 取许可证、作者、署名）
- 大都会艺术博物馆 Open Access
- 克利夫兰艺术博物馆 Open Access
- 芝加哥艺术博物馆（API 与公有领域图片）
- 史密森尼 Open Access（国立亚洲艺术博物馆）
- 大英博物馆藏品图片（注意是否带非商业限制）
- 台北故宫博物院 Open Data
- 故宫博物院数字文物库（北京）
- 国际敦煌项目 IDP
- 日本 ColBase（只用于对比参考）
- 百度图片、百度百科、小红书等国内平台：说明为什么只能作参考、不能入库

最后给出**建议的项目授权方案**：代码、文字内容、图片各用什么许可证（文字如果参考维基百科，和 CC BY-SA 的兼容关系要说清），以及仓库里应该怎样记录每张图的出处和署名（建议一个字段清单）。

## 第二部分：P0 神像的候选图片 → `image-candidates.yaml` + `thumbs/`

为下面每尊找 2–4 张候选图，优先级依次是：
1. 中国大陆/台湾寺观里的真实造像照片（Wikimedia Commons 为主）——这是游客现场真正会看到的样子；
2. 博物馆开放获取的中国文物（雕塑、绘画、壁画、版画），适合讲历史演变；
3. 实在没有合格图片的，标记为缺口。

名单：释迦牟尼佛 shijiamouni、阿弥陀佛 amituo、药师佛 yaoshi、弥勒 mile（天冠弥勒和大肚弥勒各至少一张）、毗卢遮那佛 piluzhena、观音菩萨 guanyin（含千手千眼观音）、文殊菩萨 wenshu、普贤菩萨 puxian、地藏菩萨 dizang、大势至菩萨 dashizhi、虚空藏菩萨 xukongzang、韦陀菩萨 weituo、伽蓝菩萨/关公 qielan、四大天王 sidatianwang、不动明王 budongmingwang、十八罗汉 luohan、迦叶与阿难 jiaye-anan、元始天尊 yuanshi、灵宝天尊 lingbao、道德天尊 daode、玉皇大帝 yuhuang、王灵官 wanglingguan、真武大帝 zhenwu、三官大帝 sanguan、关公 guangong、赵公明 zhaogongming、文财神 wencaishen、城隍 chenghuang、土地公 tudi、妈祖 mazu、灶君 zaojun。

**每张候选都必须核实它拍的确实是这尊**：既要看文件说明和分类，也要把缩略图下载到 `thumbs/<id>/` 后亲眼看一遍，核对识别特征（持物、坐骑、冠饰、组合位置）。说明里写的和画面对不上，就弃用或标注疑点。缩略图宽度不超过 800px，所有缩略图合计不超过 300MB；不要下载原图。

`image-candidates.yaml` 格式：

```yaml
amituo:
  - page_url: https://commons.wikimedia.org/wiki/File:...
    file_url: 原图直链
    thumb: thumbs/amituo/xxx.jpg
    license: CC BY-SA 4.0      # 照抄来源标注的许可证名称
    license_url: ...
    author: ...
    attribution: 可直接使用的署名文本
    source: wikimedia | met | cleveland | aic | smithsonian | npm | ...
    depicts_verified: true     # 是否已对照说明和画面核实
    location_or_object: 某寺某殿 / 藏品名、年代、藏品号
    style_era: 现代寺院造像 / 明代木雕 / 唐代绢画 ...
    visible_features: [看得到的识别特征]
    use: main | detail | history   # 适合做主图、细节图还是历史演变图
    quality: 分辨率和清晰度简评
    notes: 风险或疑点
  gaps: 缺什么（没有就省略）
```

## 交付物（都写在当前目录）

- `image-sources-policy.md`
- `image-candidates.yaml`、`thumbs/`
- `README.md`：每尊候选数量和质量概览；缺口清单（哪些神像找不到合格开放图片，后续需要 AI 插画或作者实拍）；你推荐的图片策略
