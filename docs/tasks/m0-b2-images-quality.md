# 任务 B2：神像主图补图（质量优先）

## 背景

我们在做一个非盈利、学习用途的开源网站《神佛图鉴》：帮普通游客认出中国寺观里的佛、菩萨、道教神仙和民间神祇，以图为主。上一轮（B）只收开放授权图片，找到的多是游客照、低分辨率图。作者已经决定：**图片来源不限，以质量为先，但每张都要记录来源**。

## 先读（都在当前目录）

- `prev/image-candidates.yaml`、`prev/README.md`：上一轮的候选和缺口。质量够的可以复用，去下载更高分辨率的版本。
- `entities/buddhist/*.yaml`、`entities/taoist-folk/*.yaml`：每尊的 `recognition`（识别特征），**核图以它为准**。

## 要做的事

为下面 31 个 P0 条目各选出：
- `main`：1 张主图（必须有）
- `detail`：0–2 张局部图，能看清关键识别特征（持物、坐骑、冠饰、手印）
- `history`：0–1 张历史文物图（可选）

条目：shijiamouni、amituo、yaoshi、mile（天冠弥勒和大肚弥勒都要有）、piluzhena、guanyin（含千手千眼观音）、wenshu、puxian、dizang、dashizhi、xukongzang、weituo、qielan、sidatianwang（四位都要能看清）、budongmingwang、luohan、jiaye-anan、yuanshi、lingbao、daode、yuhuang、wanglingguan、zhenwu、sanguan、guangong、zhaogongming、wencaishen、chenghuang、tudi、mazu、zaojun。

**主图标准**：今天中国大陆或台湾汉传寺观里常见的造像，优先大陆；正面或接近正面；清晰、没有强反光、不被遮挡；识别特征完整可见；长边 ≥ 1200px。找不到达标的，选最接近的一张，并写清差在哪里。

**来源不限**：Wikimedia Commons、寺观官网、中国佛教协会、中国道教协会、各地文旅和文物部门、博物馆网站、新闻图片（新华网、人民网、中新网、澎湃等）、百科配图、Flickr、旅游网站都可以。不要登录任何网站，不要绕过付费墙或验证码。

**核图（硬要求）**：
- 不能只信标题、文件名或分类。下载后亲眼看：头部（螺发肉髻 / 宝冠 / 头巾 / 冠中化佛）、手里拿什么、坐骑、在组合里的位置，逐项对照条目的 `recognition`。
- 重新判定上一轮的存疑项：`prev/thumbs/amituo/01.jpg`（标题写阿弥陀佛，画面却像披头巾的白衣观音）；zhaogongming、wencaishen 里没确认单尊身份的合照和供龛照。
- 多尊同框时，写清目标是画面里的哪一尊（观者视角，即面向神像时观者的左右）。

## 文件

- 下载到 `files/<id>/`，命名 `main.jpg`、`detail-1.jpg`、`history-1.jpg`。长边超过 2000px 的用 `sips -Z 2000` 缩小；单张超过 1.5MB 的降低 JPEG 质量。
- 只在当前目录内写文件；不要执行任何下载下来的文件；不改 CLI 配置，不全局安装软件。

## 交付物

1. `image-picks.yaml`：

```yaml
amituo:
  main:
    file: files/amituo/main.jpg
    page_url: 来源页
    image_url: 图片直链
    credit: 作者或机构
    source: 来源网站名
    license: 已知就写，不知道写 unknown
    location_or_object: 某寺某殿 / 藏品名、年代
    target_in_frame: 多尊同框时目标是哪一尊（观者视角）；单尊写"单尊"
    size: [宽, 高]
    verified_features: [实际看到并对上的识别特征]
    notes: 不足之处
  detail: []    # 同上字段
  history: []   # 同上字段
```

2. `README.md`：每个条目主图是否达标的总表；仍然缺的清单；上一轮存疑项的判定结论；发现的"标题和画面不符"案例。

最终答复用中文，概述完成情况、达标率、仍缺什么、存疑项结论。
