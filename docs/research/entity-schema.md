# 神像条目格式（研究阶段版本，建站时以 src/content.config.ts 的 schema 为准）

```yaml
id: amituo                 # 拼音 slug，下面名单里已给定
name: 阿弥陀佛
aliases: [无量寿佛, 无量光佛, 接引佛]
tradition: buddhist        # buddhist | taoist | folk | syncretic
category: 佛               # 佛/菩萨/护法/天王/明王/罗汉/弟子/祖师；尊神/天尊/帝君/元君/仙真；民间神/先贤
priority: P0
summary: 一句话说清他是谁、管什么（40 字以内）
identity: |                # 身份与来历，3–6 句，用自己的话写
recognition:               # 一眼识别特征，只写汉传/中国常见造像，变体放到 variants
  head: 发型/冠饰
  face_body: 面相、身色、体态
  hands: 自身右手（观者左侧）……，自身左手（观者右侧）……
  attributes: [法器/持物]
  mount: 坐骑（没有就写 无）
  posture: 坐/立/骑/倚
  dress: 服饰
  key_tells: [最关键的 1–3 条识别口诀，让游客 10 秒内认出来]
variants:                  # 常见变体形象
  - name: 千手千眼观音
    notes: ...
where_found:               # 在寺观里通常出现在哪儿
  - hall: 大雄宝殿
    position: 西方三圣的中尊；横三世佛中位于……（观者视角）
groups: [西方三圣, 横三世佛] # 所属组合
roles: 在教义/神谱里的定位与职能
folk_prayers: 民间一般向他求什么（标注为民俗）
confusions:                # 最容易和谁认混，以及怎么分
  - with: 释迦牟尼佛
    how_to_tell: ...
cross_tradition: 跨教身份（比如观音在道观里被称为慈航真人）；没有就留空
trivia:                    # 冷知识，每条都要带来源 id
  - text: ...
    source: s2
disputes:                  # 说法不一的地方
  - topic: ...
    views: [{view: ..., source: s1}, {view: ..., source: s3}]
sources:
  - id: s1
    title: 来源标题
    url: https://...
    tier: A                # A | B | C
    supports: [identity, recognition.hands]
confidence: high           # high | medium | low
open_questions: []
```
