# Awaking 官网

**把喜欢的色调，带进你的照片。**

Awaking 是面向 iPhone、iPhone Duo、iPad 和 Mac 的照片编辑器。借鉴参考照片的色彩与影调，按自己的照片调整强度，再用蒙版、画笔和图层精修。照片编辑在设备上完成。

[中文官网](https://awakingapp.com/awaking/zh/) · [英文官网](https://awakingapp.com/awaking/en/) · [四端下载中心](https://awakingapp.com/awaking/zh/#download)

![Awaking 官网人像封面](awaking/assets/site-v2/work-portrait.webp)

## 从一张照片开始

这个例子用泳池与建筑的青绿色，为海岸照片寻找配色方向。对照原图与实际导出的 JPEG，可以看到海水和沙地的色彩变化。指南也演示怎样选择参考、调整强度，以及如何判断哪些细节值得继续精修。

| 海岸原图 | Awaking 实际导出 |
| --- | --- |
| ![海滩与白色阳伞的未编辑原图](awaking/assets/site-v4/match-original.webp) | ![借鉴青绿色参考配色后的海岸照片](awaking/assets/site-v4/match-result.webp) |

展开 iPhone Duo 后，横向界面把照片和编辑工具并排呈现。竖向展开时，调整区移到底部，手上的编辑可以接着做。

![Awaking 在展开的 iPhone Duo 上并排显示照片与仿色工具](awaking/assets/site-v4/responsive/duo-framed-zh-600.webp)

[仿色案例与原图对比](https://awakingapp.com/awaking/zh/guides/reference-color-matching/#case) · [用蒙版调整照片的一部分](https://awakingapp.com/awaking/zh/guides/local-photo-adjustments/)

## 官网入口

在首页的设备区点选对应界面可以放大查看。下载中心是直达 App Store 的独立入口。iPhone Duo 使用 iPhone 版，iPad 与 Mac 分别指向自己的商店展示页。中文页面默认中国大陆商店，英文页面默认美国商店，两处均提供另一地区的下载中心链接。

| 图文指南 | 简体中文 | English |
| --- | --- | --- |
| 仿色 | [仿色与 Mac 示例](awaking/zh/guides/reference-color-matching/) | [Color matching](awaking/en/guides/reference-color-matching/) |
| 局部 | [蒙版与局部精修](awaking/zh/guides/local-photo-adjustments/) | [Local adjustments](awaking/en/guides/local-photo-adjustments/) |

| 页面 | 简体中文 | English |
| --- | --- | --- |
| 官网 | [首页](https://awakingapp.com/awaking/zh/) | [Home](https://awakingapp.com/awaking/en/) |
| 技术支持 | [权限、导出与购买问题](https://awakingapp.com/awaking/zh/support.html) | [Technical Support](https://awakingapp.com/awaking/en/support.html) |
| 隐私政策 | [隐私政策](https://awakingapp.com/awaking/zh/privacy-policy.html) | [Privacy Policy](https://awakingapp.com/awaking/en/privacy-policy.html) |
| 用户协议 | [用户协议](https://awakingapp.com/awaking/zh/terms-of-service.html) | [Terms of Service](https://awakingapp.com/awaking/en/terms-of-service.html) |

根入口按浏览器语言进入 Awaking，页面内可切换中英文。旧版 App 里的根级地址继续提供 Awaking 1.0 的历史资料和现行页面入口。[1.0 技术支持](support.html) · [1.0 隐私政策](privacy-policy.html) · [1.0 用户协议](terms-of-service.html)

## 灵感馆

[中文灵感馆](awaking/zh/inspiration/) · [English](awaking/en/inspiration/)

同一张海岸原片可切换四种配色、两种影调与两种追光状态。分享链接的 `look` 参数由颜色、影调和光线依次组成，例如 `facade-pool-flowers`。语言切换保留组合。打开 App 会进入追光仿色工作区，照片由用户在设备上选择。

[素材清单](awaking/assets/inspiration/manifest.json)记录了授权来源、输入与结果校验值、引擎版本和渲染步骤。页面按需读取预先渲染的 WebP。扩展选项时须备齐完整组合，复核视觉差异、两个语言页与素材测试。

## 学院、画廊与网页试色

双语页面共用 `awaking/shared/collections.css`。创作学院位于 `guides/`，公开版本日志位于 `updates/`，日期按 App Store 版本发布时间换算为北京时间。作品画廊 `gallery/` 展示实际编辑结果。雾中公路的三条参考链接分别对应 App 内置的海面、林荫道和街景。支持参考直达的 iPhone 和 iPad 版本会预选一张图片。老版本使用追光仿色工作区入口手动选图。

`resources/` 仅提供[练习图清单](awaking/assets/studies/manifest.json)内的六张 Bryan 摄影作品练习版下载。JPEG 的照片区域长边为 1024 像素，底部另附摄影署名，作者也写入文件元数据。网页试色使用无文字的缩略图。`playground/?ref=sea` 等链接使用本站参考图。用户选取的照片只在页面内解码；切换语言或离开页面会清除当前编辑。网页按五段亮度分布进行轻量配色，导出长边最多 2048 像素的 JPEG。使用下方本地 HTTP 服务预览，确保浏览器允许读取同源画布。

## 本地维护

- `awaking/zh/` 和 `awaking/en/` 各自维护首页、指南、支持、隐私和协议。语言切换应落到同一内容的译版。
- `awaking/shared/` 存放共用样式与脚本。照片、真实界面与设备外框的出处见 [四端素材清单](awaking/assets/site-v5/manifest.json) 和[原有素材清单](awaking/assets/site-v4/responsive/manifest.json)。
- `awaking/sitemap.xml` 列出 Awaking 的正式页面。新增页面时同步核对正式网址、语言替代链接、站内跳转和公开图片。

在仓库根目录运行以下命令，然后打开本地的 [中文首页](http://127.0.0.1:8765/awaking/zh/) 或 [英文首页](http://127.0.0.1:8765/awaking/en/)。

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

```bash
node --test tests/*.test.cjs
git diff --check
```

提交前检查双语链接、指南锚点、窄屏和短窗口下的操作区，以及键盘能否操作菜单与照片对比。视觉与证据边界见 [官网设计说明](DESIGN.md)。[产品说明](PRODUCT.md) · [既往视觉验收](design-qa.md)

## 发布与域名切换

官网独立仓库为 [yangKJ/awaking-web](https://github.com/yangKJ/awaking-web)。迁移基于原站 `aa067df`，按 Awaking 的文件范围保留 31 条历史提交。筛选历史后部分提交 ID 已变化。新仓库保留 `/awaking/` 这一层目录，App 和 App Store Connect 中已有的 `https://awakingapp.com/awaking/` 链接可以继续使用。

自定义域名已绑定本仓库，强制 HTTPS。旧仓库继续独立托管历史地址，日常开发只需检出本仓库。

[发布流程](.github/workflows/pages.yml)在 `master` 更新或手动运行时先执行测试，再打包公开页面、素材和许可。[Pages 设置](https://github.com/yangKJ/awaking-web/settings/pages)已使用 **GitHub Actions** 作为发布源。域名由 Pages 设置管理。

发布后核对中英文首页及显式 `index.html`、支持、隐私、协议、1.0 正文和站点地图。访问不存在的路径应返回 HTTP 404 和双语返回链接。核对 `/design-qa.md` 与 `/tests/awaking-site.test.cjs` 返回 404。回退时从最近一次成功的版本重新部署。

双语光色专题在上海时间 2027 年 1 月 9 日 06:00 收起首期商店活动链接。专题、App 直达和下载入口长期保留。新活动需核对实际截止时间、商店链接与 App 接受的路由。
