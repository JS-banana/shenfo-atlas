# 「神佛图鉴」认一尊特征小圆图标注报告

## 一、标注统计

共处理 `terms.json` 中全部 **87** 个特征词：
- **已标框**：**66** 条
- **判为 `null`**：**21** 条

按分组统计：

| 分组 (`group`) | 总计 | 已标框 | 判为 `null` |
|---|---:|---:|---:|
| `mount`（动物） | 15 | 7 | 8 |
| `attributes`（持物） | 35 | 27 | 8 |
| `head`（冠饰发型） | 18 | 16 | 2 |
| `face_body`（面相身色） | 10 | 9 | 1 |
| `hands`（手印手势） | 9 | 7 | 2 |
| **合计** | **87** | **66** | **21** |

注：全部 49 张插画尺寸均为 `1080×1440`（宽高比 `3:4 = 0.75`）。为保证裁剪结果既满足归一化坐标宽高比在 `0.75–1.33` 之间，又在真实像素空间接近 `1:1` 正方形以便制作圆形小图，所有 66 个框的归一化宽高比均控制在 `1.07–1.32` 之间，对应真实像素宽高比在 `0.80–0.99` 之间。

---

## 二、判为 `null` 的特征及理由（共 21 项）

以下特征在 `terms.json` 对应候选神像的插画中均未绘出，逐条核对说明如下：

### `mount`（8 项）
1. **马**（候选：`guangong`、`menshen`、`qielan`、`wenchang`）：关公、门神为无坐骑立像，伽蓝、文昌帝君为坐椅像，四图均未画马。
2. **驴**（候选：`baxian`）：八仙群像中张果老仅怀抱渔鼓立姿，未画倒骑毛驴。
3. **猪**（候选：`doumu`）：斗姆元君立于莲座，未画猪车或野猪坐骑。
4. **鼠**（候选：`sidatianwang`）：四大天王中多闻天王仅持华伞，未画吐宝鼠（鼬）。
5. **狐狸**（候选：`xiwangmu`）：西王母独坐圈背椅、双手笼袖，座旁空白，未画九尾狐。
6. **兔子**（候选：`xiwangmu`）：西王母插画座旁空白，未画玉兔。
7. **三足鸟**（候选：`xiwangmu`）：西王母插画座旁空白，未画青鸟 / 三足鸟。
8. **座旁瑞兽（谛听）**（候选：`dizang`）：地藏菩萨独站莲座，左右为空白背景，未画谛听。

### `attributes`（8 项）
9. **印章**（候选：`chenghuang`、`guangong`、`qielan`）：城隍双手执笏，关公握刀抚髯，伽蓝抚髯扶腿，三图均未画官印。
10. **拂尘**（候选：`baxian`、`daode`、`xukongzang`）：八仙所执为剑、拐与葫芦、芭蕉扇、渔鼓、莲花、花篮、横笛、拍板；道德天尊执长柄宽扇；虚空藏执剑与莲花；均未画拂尘。
11. **太极图**（候选：`daode`、`lingbao`）：道德天尊与灵宝天尊衣袍、持物及背景均无太极图纹饰。
12. **塔**（候选：`sidatianwang`）：多闻天王采持伞图式，未画宝塔。
13. **桃符**（候选：`menshen`）：门神为秦琼执锏、尉迟恭执鞭立像，未画桃符。
14. **蟠桃**（候选：`xiwangmu`）：西王母双手收于袖中，未画蟠桃。
15. **善恶罐**（候选：`zaojun`）：灶君双手覆于腰带独坐，未画善恶罐。
16. **火焰背光**（候选：`budongmingwang`）：不动明王身后为纯素底色，未画火焰背光。

### `head`（2 项）
17. **五佛冠**（候选：`dizang`、`piluzhena`、`xukongzang`）：地藏为光头僧相；毗卢遮那佛为螺发肉髻无冠；虚空藏虽戴宝冠，但冠面仅饰莲瓣花纹与宝珠，未绘五佛或典型五叶五佛冠形制。
18. **五个发髻**（候选：`wenshu`）：文殊菩萨戴宝冠、长发披肩，未采五髻文殊图式。

### `face_body`（1 项）
19. **掌中有眼**（候选：`guanyin`）：观音为杨柳净瓶立像，双掌未绘眼目（非千手千眼图式）。

### `hands`（2 项）
20. **双手合放膝前**（候选：`amituo`、`mile`、`piluzhena`、`shijiamouni`）：阿弥陀佛立姿分掌；弥勒分握布袋与念珠；毗卢遮那佛胸前结智拳印；释迦牟尼佛左（观者左）手下垂触地、仅另一手仰置腿上，非双手叠放膝前的禅定印。
21. **抱婴孩**（候选：`guanyin`）：观音为持柳托净瓶像，非送子观音图式，未画婴孩。

---

## 三、拿不准或有局限的标注说明

### 1. 部位细小 / 对比度受限
- **`attributes` / 医针（`yaowang`）**：唯一候选。药王捏持的医针非常细短，已在保证手指与针尖完整入画的前提下尽量紧框（`173×195 px`），但在极小尺寸缩略图下针体仍较纤细。
- **`attributes` / 红线（`yuelao`）**：唯一候选。红线本身较细，选取了月老捏线的手及胸前垂落的红色弧线段，以手势加醒目红弧提高小图辨识度。

### 2. 别无选择而使用群像插画
- **`attributes` / 花篮（`baxian`）**：唯一候选，来自八人同框群像中的左下蓝采和，画面占比较小（`178×202 px`），但花篮与花卉轮廓仍清晰可辨。
- **`attributes` / 乐器（`sidatianwang`）**：两个候选均为群像（八仙、四大天王），四大天王中持国天王怀抱的琵琶更大、细节更清晰，故优先选用。
- **`attributes` / 伞（`sidatianwang`）**：唯一候选（四人同框），多闻天王华伞尺寸足够大且遮挡极少，小圆图效果较好。
- **`attributes` / 锏（`menshen`）**：唯一候选（二人同框），秦琼手握四棱金锏竖直清晰，无遮挡。
- **`hands` / 双手合掌（`jiaye-anan`）**：单尊候选（`dashizhi`、`guanyin`、`weituo`）均未做合掌手势，仅二人像 `jiaye-anan`（阿难）与十八人像 `luohan` 绘出合掌，故选用人物大且清晰的阿难。
- **`face_body` / 一张口一闭口（`jingang-lishi`）** 与 **`一老一少两僧`（`jiaye-anan`）**：均为双人对比特征且唯一候选，框需横向涵盖两位人物头部并纵向放方以保圆形不裁切，因此单张人脸在小圆图中占比相对较小。

### 3. 候选不理想或构图取舍
- **`head` / 僧帽（`jigong`）**：仅有两个候选，其中 `dizang` 为光头未戴帽，只能选用戴破僧帽的 `jigong`（与 `破僧帽` 复用同一区域）。作为通用“僧帽”示例，其破损形态不如规整僧帽典型，但确系库中唯一画出的僧帽。
- **`attributes` / 钵盂（`yaoshi`）**：单尊候选中 `shijiamouni` 空手、`taiyi` 托较小的白色开口水盂、`yaoshi` 托较大且对比鲜明的金色带盖药钵（`luohan` 为十八人群像过小）。选用 `yaoshi` 辨识度最高，但需注意该器物带盖，更偏“药钵”而非露口僧钵。
- **`mount` / 蛇（`zhenwu`）与 龟（`zhenwu`）**：按单尊优先原则，`蛇` 选用单尊真武足旁昂首盘蛇（而非四人像 `sidatianwang` 广目抓蛇），背景纯净无飘带干扰；因真武龟蛇缠绕，框蛇时下缘会带出部分龟甲，框龟时上缘会带出部分蛇身，但各自均已居中突出主体。
- **`attributes` / 日月轮（`doumu`）**：单尊斗姆左右上手同时托日轮与月轮，但两轮分居三面头冠两侧、横向跨度大，为让日轮与月轮同时落入圆形裁切区内，取景框较大（`[0, 175, 500, 815]`），两个圆轮在框内占比偏小。若站点希望单轮更醒目，也可退而采用 `riguang-yueguang` 单侧放大，但会损失“日月并见”的语义。
- **`hands` / 扶杵拄地（`weituo`）**：唯一候选。金刚杵从手握处到杵尖拄地跨越纵轴过半（`y≈390–895`），为同时展示“手扶”与“杵尖拄地”且满足方形比例，框需放宽至 `[350, 0, 945, 735]`，会带入部分甲胄衣摆。
- **`head` / 官帽（`chenghuang`）**：帽翅横向宽展，为满足宽高比并避免圆形裁切切掉两侧帽翅，框体向下包含脸部。

---

## 四、校验脚本与运行输出

### 校验脚本

```python
import json
import os
import numpy as np
from PIL import Image

terms = json.load(open('/tmp/wo/crops/terms.json', encoding='utf-8'))
crops = json.load(open('/tmp/wo/crops/crops.json', encoding='utf-8'))

errors = []
assert len(terms) == 87, f'Expected 87 terms, got {len(terms)}'
if len(crops) != len(terms):
    errors.append(f'Length mismatch: {len(crops)} != {len(terms)}')

boxed = 0
nulls = 0
by_group = {}
min_rn, max_rn = 999.0, 0.0
min_rp, max_rp = 999.0, 0.0
low_fg = []

for i, (t, c) in enumerate(zip(terms, crops)):
    g = t['group']
    by_group.setdefault(g, [0, 0])
    if set(c.keys()) != {'group', 'term', 'deity_id', 'box', 'caption'}:
        errors.append(f'[{i}] unexpected keys: {set(c.keys())}')
    if c['group'] != t['group'] or c['term'] != t['term']:
        errors.append(f'[{i}] order/name mismatch: {c} vs {t["group"]}/{t["term"]}')
    cand_map = {cand['id']: cand for cand in t['candidates']}
    if c['deity_id'] is None:
        nulls += 1
        by_group[g][1] += 1
        if c['box'] is not None or c['caption'] is not None:
            errors.append(f'[{i}] null deity_id must have null box & caption')
    else:
        boxed += 1
        by_group[g][0] += 1
        did = c['deity_id']
        if did not in cand_map:
            errors.append(f'[{i}] deity_id {did} not in candidates {list(cand_map.keys())}')
        box = c['box']
        if not (isinstance(box, list) and len(box) == 4 and all(isinstance(v, int) and not isinstance(v, bool) for v in box)):
            errors.append(f'[{i}] invalid box format: {box}')
            continue
        ymin, xmin, ymax, xmax = box
        if not (0 <= ymin < ymax <= 1000 and 0 <= xmin < xmax <= 1000):
            errors.append(f'[{i}] coords out of range: {box}')
        nw, nh = xmax - xmin, ymax - ymin
        rn = nw / nh
        img_path = os.path.join('/tmp/wo/crops', cand_map[did]['image'])
        with Image.open(img_path) as im:
            W, H = im.size
            rp = (nw * W / 1000.0) / (nh * H / 1000.0)
            arr = np.array(im.convert('RGB'), dtype=np.float32)
            bg = np.array([248.0, 244.0, 232.0])
            sub = arr[int(ymin*H/1000):int(ymax*H/1000), int(xmin*W/1000):int(xmax*W/1000)]
            fg_ratio = float((np.linalg.norm(sub - bg, axis=2) > 25.0).mean())
            if fg_ratio < 0.15:
                low_fg.append((i, t['term'], did, round(fg_ratio, 3)))
        min_rn, max_rn = min(min_rn, rn), max(max_rn, rn)
        min_rp, max_rp = min(min_rp, rp), max(max_rp, rp)
        if not (0.75 <= rn <= 1.33):
            errors.append(f'[{i}] {t["term"]} norm ratio {rn:.3f} out of [0.75, 1.33]')
        if not (0.75 <= rp <= 1.33):
            errors.append(f'[{i}] {t["term"]} pixel ratio {rp:.3f} out of [0.75, 1.33]')
        cap = c['caption']
        if not (isinstance(cap, str) and 2 <= len(cap) <= 6):
            errors.append(f'[{i}] {t["term"]} caption invalid (len={len(cap) if isinstance(cap, str) else None}): {cap}')

print(f'Total: {len(crops)} | Boxed: {boxed} | Null: {nulls}')
for g, (b, n) in by_group.items():
    print(f'  {g:12s}: boxed={b:2d}, null={n:2d}, total={b+n:2d}')
print(f'Norm aspect ratio (nw/nh):  min={min_rn:.3f}, max={max_rn:.3f}')
print(f'Pixel aspect ratio (pw/ph): min={min_rp:.3f}, max={max_rp:.3f}')
print(f'Low foreground (<15%) boxes: {low_fg}')
print(f'Errors ({len(errors)}):', errors)
```

### 运行输出

```text
Total: 87 | Boxed: 66 | Null: 21
  mount       : boxed= 7, null= 8, total=15
  attributes  : boxed=27, null= 8, total=35
  head        : boxed=16, null= 2, total=18
  face_body   : boxed= 9, null= 1, total=10
  hands       : boxed= 7, null= 2, total= 9
Norm aspect ratio (nw/nh):  min=1.072, max=1.321
Pixel aspect ratio (pw/ph): min=0.804, max=0.991
Low foreground (<15%) boxes: []
Errors (0): []
```
