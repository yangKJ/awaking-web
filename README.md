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

1. 维护者首次推送 `master` 后，在[新仓库 Pages 设置](https://github.com/yangKJ/awaking-web/settings/pages)选择 **Deploy from a branch → master → / (root)**。先检查部署记录和默认站点 `https://yangkj.github.io/awaking-web/awaking/en/index.html`。
2. 切换前核对账号已验证域名、原站仍可回退，以及同域的其他在用路径已有承接方式。保持旧仓库的 Pages 发布开启，保留历史 App 依赖的 `github.io` 路径。
3. 在[旧仓库 Pages 设置](https://github.com/yangKJ/awaking-legal/settings/pages)移除自定义域名，随即在新仓库绑定 `awakingapp.com`。核对 GitHub 自动生成的 `CNAME` 变更，证书就绪后启用 **Enforce HTTPS**。已有 DNS 继续指向 GitHub Pages。
4. 逐项检查两种语言的首页（目录和显式 `index.html`）、支持、隐私、协议、根目录 1.0 正文及旧域名入口。核对实际页面内容和资源加载。若关键地址异常，在新仓库解除域名并重新绑定原站，回读 HTTPS 与历史链接。

仅提交 `CNAME` 文件无法切换仓库的域名归属。详见 [GitHub Pages 发布源说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。
