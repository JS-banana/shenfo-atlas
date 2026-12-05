# 中国寺观神像图鉴 · 图片来源与授权

核查日期为 2026-12-05。表述中的「可入库」指图片可以连同署名复制到公开仓库、随分发包转发，并发布在图鉴网站。采集要求允许商用和裁切。下文区分网站开放的图档尺寸与版权许可的适用范围。关键词命中量用于估计筛图工作量，可能包含重复、配件、文字资料及域外造像。

## Wikimedia Commons

官方复用指南强调各文件的署名、许可链接和改编条件各自适用。标为公有领域、CC0、CC BY 或 CC BY-SA，且权属链清楚的图可以进仓库、在网站公开，允许商用和裁切。CC BY 和 CC BY-SA 保留作者、约定的署名、来源、许可版本和链接，注明裁切等修改。发布 CC BY-SA 图片的改编版本继续用原版本允许的相同或兼容许可。原许可适用于授权文件，平台没有指定统一授权分辨率。现代立体造像要同时看拍摄者授权和被摄作品的权属信息。文件页如有双许可，记录实际选用的一项。 [Commons 复用指南](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia)

用 [Commons Action API](https://commons.wikimedia.org/w/api.php) 的 `generator=search&gsrnamespace=6&gsrsearch=...`，或 `generator=categorymembers&gcmtitle=Category:...&gcmtype=file`，通过 `continue` 翻页。加 `prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=500`。从 `imageinfo[0]` 读取 `url`、`descriptionurl`、`thumburl`，从 `extmetadata` 取 `LicenseShortName.value`、`LicenseUrl.value`、`Artist.value`、`Attribution.value`、`Credit.value`、`UsageTerms.value`、`Restrictions.value`、`ImageDescription.value`、`Categories.value`。作者和说明可能含 HTML。应核对文件页上的定制署名及多重授权，上传者字段只说明谁上传。批量接口有限流，文件页和分类页提供的现成缩略图可直接用于复核。分类快照中中国地藏造像分类有 25 个文件，中国普贤造像分类约 20 个文件，另有各寺院和题材分类。未查到中国神像总数，同一文件可以跨分类。 [MediaWiki Imageinfo](https://www.mediawiki.org/wiki/API:Imageinfo) · [地藏样本](https://commons.wikimedia.org/wiki/Category:Statues_of_Ksitigarbha_in_China) · [普贤样本](https://commons.wikimedia.org/wiki/Category:Statues_of_Samantabhadra_in_China)

## 大都会艺术博物馆 Open Access

官方政策用语是 “unrestricted use under Creative Commons Zero (CC0)”。可将单件页标 OA 的图片入库、上站、商用、修改或裁切。CC0 无强制署名，馆方建议保留馆名和条目 `Credit Line`。已发布 OA 图可使用所提供的大小。需要更高分辨率、额外图档或未开放图时，由 Art Resource 另行处理。馆方总入口称有超过 49.2 万幅公有领域作品影像，FAQ 仍列较早的 40.6 万幅。 [Open Access](https://www.metmuseum.org/hubs/open-access) · [图像 FAQ](https://www.metmuseum.org/policies/frequently-asked-questions-image-and-data-resources)

[官方 API 文档](https://metmuseum.github.io/)提供 `https://collectionapi.metmuseum.org/public/collection/v1.1/search`（本次已实测），用 `q`、`hasImages=true`、`departmentId=6`（亚洲艺术）、`geoLocation=China`、`limit`、`offset` 筛查。然后查 `/public/collection/v1/objects/{id}`，同时要求 `isPublicDomain=true` 和非空图像链接。原图为 `primaryImage`，缩略工作使用 `primaryImageSmall`。实测中国地理条件下 `Buddha` 273 条、`Daoist` 211 条，含图像搜索条件。逐条确认 OA 和题材后，合格数会下降。搜索结果出现无可用 OA 图的 20 世纪赵公明、灶君年画。 [赵公明年画条目](https://www.metmuseum.org/art/collection/search/63883) · [灶君年画条目](https://www.metmuseum.org/art/collection/search/63930)

## 克利夫兰艺术博物馆 Open Access

开放政策允许下载、共享与改编公有领域作品的高分辨率图和馆藏元数据，使用 CC0。CC0 图可入库、上站、商用及裁切，无须法定署名，建议保留馆名、藏品号和信用行。未查到 CC0 复用的像素上限。数据整体开放，图仍看单件 `share_license_status`。需要特殊格式、色卡或未标 CC0 的图另走图像服务。 [馆方 Open Access](https://www.clevelandart.org/open-access)

[API](https://openaccess-api.clevelandart.org/)的 `https://openaccess-api.clevelandart.org/api/artworks/` 支持 `q`、`department=Chinese Art`、`cc0`、`has_image=1`、`limit`、`skip`、`type`。检查 `images.web.url` 和 `images.print.url`；本次预览只取 web 派生图。实测中国艺术部门同时限制 CC0 和有图，`Buddha` 56 条、`Bodhisattva` 51 条、`Daoist` 94 条。三组有重叠，且道教词会命中非神像作品。 [西方三圣示例](https://www.clevelandart.org/art/1961.135)

## 芝加哥艺术博物馆

官方 Image Licensing 页给带 “CC0 Public Domain Designation” 的图开放使用，允许商用、修改、裁切、进仓库和网站。馆方请求在复用时写作者、题名、年代、馆名，建议保留藏品号。IIIF 开放尺寸与许可是两回事。文档列 112、200、400、600、800、843 像素宽等公开派生尺寸，较高分辨率以单件 `info.json`、藏品页下载项或图像服务为准。全馆 5 万余幅按此政策开放。 [Image Licensing](https://www.artic.edu/image-licensing) · [IIIF 与 API 文档](https://api.artic.edu/docs/#images)

`https://api.artic.edu/api/v1/artworks/search` 用 `q`、`fields=id,title,image_id,is_public_domain,place_of_origin,main_reference_number`、`limit`、`page`，可用 Elasticsearch 布尔查询同时限制题词、产地和图像授权。用参数 `query[bool][must][0][match][title]=Buddha`、`query[bool][must][1][term][is_public_domain]=true`、`query[bool][must][2][match_phrase][place_of_origin]=China` 实测得到 11 条中国佛相关题名记录，其中有节庆图像。逐条检查图片是否存在及标 CC0。用 `config.iiif_url/{image_id}/full/600,/0/default.jpg` 获取缩略派生图。已检到中国弥勒、真武等实例。中国神像总数未公布。 [真武馆藏示例](https://www.artic.edu/artworks/71479)

## 史密森尼 Open Access · 国立亚洲艺术博物馆

官方 FAQ 说 CC0 资源可以 “use, transform, and share”。单张媒体标 CC0 就可在仓库和网站复制、商用、修改和裁切。无强制署名，建议记馆名、作者、题名、藏品号。未见 CC0 的再使用尺寸上限；文件分辨率随记录。标 `Usage Conditions Apply` 的单张媒体需另核，目录数据带 CC0 与图像授权是两项证据。亚洲艺术博物馆称开放约 5,000 张本馆各国藏品图像，另称其中国藏品逾 13,000 件，均非中国神像数。 [史密森尼 Open Access FAQ](https://www.si.edu/openaccess/faq) · [亚洲艺术博物馆图片政策](https://asia.si.edu/research/research-resources/image-services-and-permissions/) · [中国收藏概况](https://asia.si.edu/explore-art-culture/collections/collections-areas/chinese/)

[开发者入口](https://www.si.edu/openaccess/devtools)指向 API 和公开数据快照。实测 `https://api.si.edu/openaccess/api/v1.0/search`，参数 `api_key`、`q`、`rows`、`start`。本次用 `q=unit_code:NMAA AND Buddha` 得到 122 条，含其他地区和无图条目。旧 `FSG` 代码仍见于旧网址或档案索引，本次关键词组合未返回记录。逐张检查 `content.descriptiveNonRepeating.online_media.media[]` 中每张的 `usage.access`、`content`、`thumbnail`。有历史图片线索可用藏品号回查。 [响堂山大势至头像](https://asia.si.edu/explore-art-culture/collections/search/edanmdm%3Afsg_F1916.346a-b/)

## 大英博物馆

官方版权页已尝试直接打开，返回人机验证 403，未取得可独立引用的官方正文。镜像及权利人指南显示馆藏网页图片常用 CC BY-NC-SA 4.0，署名通常使用 “© The Trustees of the British Museum”，商业使用需另走图像许可。NC-SA 许可允许在其条款下作非商用改编并同许可分发。行业指南举出部分非商业免费下载图最高 750×2500 像素；官方逐项上限、裁切附加条件和正式署名格式仍待复验。项目按默认限制处理，排除馆方常规图片；单张另获符合项目条件的开放授权才可收录。 [官方版权入口](https://www.britishmuseum.org/terms-use/copyright-and-permissions) · [英国艺术史协会权利人指南](https://forarthistory.org.uk/wp-content/uploads/2024/06/June-2024-Updated-Rights-holders-in-the-visual-arts-OA.pdf#page=3) · [馆方图像收费资料](https://www.bmimages.com/pdfs/fees-for-service.pdf#page=1)

官方 [Collection Online](https://www.britishmuseum.org/collection) 可作为检索入口，按关键词、产地和馆藏号找图。历史有语义数据项目，未找到可核实为当前对外稳定运行的馆方批量图像搜索 API、参数或中国神像计数。纸本古老本身不足以判断网站交付的数码文件可以复用。 [Sloane Lab 对馆藏检索的记录](https://sloanelab.org/british-museum-collection-online/)

## 台北故宫博物院 Open Data

现行数字典藏页写明低阶图约 100 万像素、约 41 万幅，用 CC0。中阶约 600 万像素、约 41 万幅，图及网站文字用 CC BY 4.0。两者均可入库、上站、商用和修改；中阶注明改动，官方要求中文或英文署名呈现一种，例如「品名 國立故宮博物院，臺北，CC BY 4.0 @ www.npm.gov.tw」。馆方请再利用者避免使人误以为成品由故宫制作，开放声明不包括商标及专利。对于超出公告这两个版本的图档，应以个别授权为准。不要把讲座简报里的像素等级读成图像数量。 [官方 Open Data 与授权宣告](https://digitalarchive.npm.gov.tw/opendata)

[典藏检索](https://digitalarchive.npm.gov.tw/Collection/Search)可按分类、朝代及关键词查档。逐件 IIIF Viewer 提供 manifest，按 [官方 IIIF 指南](https://digitalarchive.npm.gov.tw/Json/NPMIIIF.pdf)取得 manifest 后读取对应画布的 image service，依服务的 `info.json` 及大小路径取缩略图。未查到公开文档列出稳定的全文批量 API 与参数。Open Data 本次页面显示 108,671 条，雕刻 667 条、绘画 16,698 条，分类中含大量非神像对象，未能核实中国神像子集。

## 故宫博物院数字文物库 · 北京

官方版权声明允许浏览进行个人研究，要求转载、下载等使用事先获得书面同意。转载须标作者和数字文物库出处，修改须另有书面许可。默认禁止商业用途与未经同意的系统抽取，图像分辨率按用途授权。现行默认条款下的图片不符合公开仓库与图鉴网站采集条件。文字与图像作独立核验。 [版权声明](https://digicol.dpm.org.cn/page/copyright) · [影像授权](https://digicol.dpm.org.cn/page/applyimage)

[馆藏目录](https://digicol.dpm.org.cn/?category=14)可作手工检索入口。未找到官方开放批量 API，条款明确限制系统抽取。馆方研究材料记载总目逾 186 万件，数字文物库逐步公布数万件高清影像，未核实公开中国神像图片数。 [馆方研究材料](https://www.dpm.org.cn/Uploads/File/2024/05/20/u664ae3004acfe.pdf#page=8)

## 国际敦煌项目 IDP

版权页区分 “Public Domain” 条目和受版权保护的图片，后者权利可能归英国图书馆或提供图片的伙伴。默认个人或非商业复用需注明权利人，商业电子或印刷出版须向持藏机构获许可。只有单项公开标明公有领域或其他符合条件的授权才可考虑入库及上站，核对持藏馆条款后按该图许可商用、裁切和署名。建议注明藏馆、编号、授权标识，保留古代宗教图像必要上下文。未见跨机构统一开放像素上限。 [IDP 版权及复用](https://idp.bl.uk/copyright/) · [英国图书馆合作方说明](https://idp.bl.uk/about/partner-british-library/)

[馆藏检索](https://idp.bl.uk/collection/)及 [Paintings 分类](https://idp.bl.uk/discover/collection-categories/paintings/)可找藏品号、收藏机构或画作。分类页提供 `classification[]=Painting` 检索筛选，优先查第 17 窟便携式佛画。未找到面向所有伙伴的公开批量 API 文档与搜索参数，单件的图像服务和 rights 应按记录及其馆方页面读取。开放中国神像总量未核实，分类覆盖绘画和其他材质，不能使用全库文书总量替代。

## 日本 ColBase · 比较用

日文条款说明适用内容的复用规则与 CC BY 4.0 兼容，按条款可复制、商用、改编。须标 ColBase 来源，修改需指出，第三方标示等例外依单项处理，图片还应保留具体收藏机构与原条目。条款适用且权属清楚的图可以上站和入库，本项目只用于比较，未收进 P0。开放复用未见统一像素上限。馆方 FAQ 提醒，有时 ColBase 上公开的是较小的图，另需高分辨率时联系收藏机构。 [ColBase 官方条款](https://colbase.nich.go.jp/pages/term) · [主管机构英文 FAQ](https://cpcp.nich.go.jp/modules/r_free_page/index.php?id=122&lang=en)

未查到 ColBase 自有公共批量检索 API 文档。可借由 Japan Search 的 ColBase 联合数据库 `cobas` 找标题和原始条目，[数据库 API](https://jpsearch.go.jp/api/database/cobas)本次已实测返回 JSON。检索 API 使用 [Japan Search 搜索接口](https://jpsearch.go.jp/static/developer/webapi/ch3_search_api.html)载明的 `/api/item/search/{数据库ID}-default` 结构，支持词与分页。该接口返回索引，权利检查仍回 ColBase 单件页。可按「中国」「菩薩」「如来」检索，未核实中国神像子集总数，日本仿制和日本造像另有大量命中。 [ColBase 联合检索](https://jpsearch.go.jp/en/csearch/jps-cross?csid=jps-cross&f-db=cobas)

## 百度图片、百度百科、小红书等

百度图片是发现入口，搜索结果内嵌的缩略图没有通用再授权。百度百科官方协议说明上传者给平台使用和再许可的权利；小红书平台产品条款同样描述的是平台获得的权利。普通访客若要在项目中署名、商用、裁切和转载，需追索到原始权利人发布的许可或取得其书面授权。因此这些页面只记录作检索线索，图片不入库、不作公开网站图。无统一分辨率复用档、开放许可批量接口或可核算的中国神像馆藏目录。 [百度版权投诉平台](https://newcopyright.baidu.com/) · [百度百科协议](https://help.baidu.com/question?class=89&id=1637&prod_id=10) · [小红书薯条服务协议](https://agree.xiaohongshu.com/h5/terms/ZXXY20250901001/-1) · [小红书权利人保护平台](https://ipp.xiaohongshu.com/pro)

## 项目授权与署名

- **代码用 MIT。** 仓库首页说明 MIT 的适用范围，在代码许可文件保留版权及许可声明。 [MIT 条文](https://opensource.org/license/mit)
- **文字用 CC BY-SA 4.0。** 结合独立资料，用自己的话写出研究结论。只取维基百科中的事实线索时，继续追原引文，给事实来源。若翻译、改写受版权保护的维基百科表达或选编原段落，记录条目链接、稳定版本或修订号、作者署名入口、许可证、改动说明，按该条目的许可共享改编正文。维基媒体现行一般文本条款允许条目链接作为署名途径，并要求改编通常按 CC BY-SA 4.0 或更新版本提供。单条目可能含例外、外部引文和各自授权图片，逐项检查。把原创正文及这类可用改编都发布为 CC BY-SA 4.0，能处理项目采用的主流维基百科 4.0 文本。 [维基媒体使用条款](https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use) · [CC 兼容许可列表](https://creativecommons.org/compatible-licenses/)
- **图片沿用单张原许可。** CC0 和公有领域仍保留来源及创作者信息。CC BY 或 CC BY-SA 按图保留署名，网页图注与仓库清单都可追溯。技术性缩放、转码可记录为「缩放及转码，未裁切」；裁切、重绘或实质性编辑应明确注明。按原 CC BY-SA 许可允许的同类许可发布改编图片。并列展示的独立图片、文章和代码各自按其条款分发。自摄图可优先由权利人发 CC BY 4.0；若新造像仍在著作权保护期，需取得覆盖造像与照片的复用依据。 [CC 署名 FAQ](https://creativecommons.org/faq/index.html) · [CC BY-SA 4.0 条文](https://creativecommons.org/licenses/by-sa/4.0/legalcode.en)

每张图建议记录 `asset_id`、所列神像 ID、`title`、`page_url`、`file_url`、实际下载的 `thumb_url`、仓库路径、`author`（图像作者或摄影者）、`object_creator`、`credit_line`、`attribution`、`license`、`license_url`、授权依据与查验日期、藏品号或寺院及具体殿名、原图和缩略图尺寸、SHA-256、改动记录、作者联系方式或权属备注、造像身份依据、`confidence`、`open_questions` 及 `disputes`。作者未载时照实记录，同时保留授权发布机构；Commons 文件尤其应区分作者、上传者和授权人。保留源文件页稳定版本或馆藏号，发布前核对授权和位置仍与清单吻合。
