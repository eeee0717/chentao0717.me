---
title: NeoBrutalism
postId: '1024'
date: 2026-12-07T16:03:05.000Z
lang: zh
duration: 3min
ai: true
summary: >-
  作者槑囿脑袋受首尔设计启发，将个人网站重构为视觉独特、色彩大胆的新粗野主义风格。文章不仅阐述了这一美学理念，还分享了从 Vue 迁移至
  Astro+React 的技术实践，通过实测数据展示了重构后在性能与 SEO 方面的显著提升，实现了设计美学与技术指标的平衡。
---

从首尔溜达一圈回来后，震惊瘫坐于韩国的海报、广告设计的不突兀、不花哨。回到国内后再看到地铁上的海报，觉得还是有些差距，基于此，突然觉得可以先从改在自己的个人网站开始积累一些设计相关的东西（当然平时也会收藏一些有设计的UI，不过比较零碎）

可以先看看[Neobrutalism components](https://www.neobrutalism.dev/)对新粗野主义的定义。

> Neobrutalism is a mix of regular brutalism in web design and more modern typography, illustration, and animation standards. Neobrutalism refuses the usual components of UX-UI design and embraces uncomfortable design elements, and it is more fearless to use distinctive color palettes.

在互联网飞速发展的时代，以实用主义为主的设计快速席卷互联网，一切为了快速上线而不在乎任何审美，各类网页千篇一律。设计师和艺术家们从20世纪中期的建筑粗野主义中汲取灵感，以更独特、亮眼的色彩搭配在一众模板中脱颖而出。

之前的博客是基于 [antfu](https://antfu.me/) 大佬的模板，而随着自己做了越来越多的开发，也逐渐有了自己的审美，而在当前这个阶段，相比于更极客、极简风格的风格，我更希望有一些能够展现一些个性，因此基于新粗野主义风格做了一些重构，当然也不只是在UI上的，技术栈也从原先的Vue重构为Astro+React，也做了一些SEO和性能上的优化。

### Lighthouse 实测对比（旧版 Vue vs 新版 Astro）

| 页面 | 性能 | 无障碍 | SEO | TBT | 总传输 (gzip) | 请求数 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **首页 (Mobile)** | 66 → **100** | 96 → **100** | 92 → **100** | 440 ms → **0 ms** | 1,957.5 KB → **340.2 KB (-82.6%)** | 36 → **22** |
| **首页 (Desktop)** | 58 → **100** | 96 → **100** | 92 → **100** | 0 ms → 0 ms | 1,957.4 KB → **340.2 KB (-82.6%)** | 36 → **22** |
| **博客列表 (Mobile)** | 75 → **100** | 87 → **100** | 83 → **100** | 0 ms → 0 ms | 1,633.6 KB → **194.3 KB (-88.1%)** | 29 → **15** |
| **摄影画廊 (Mobile)** | 62 → **95** | 95 → **100** | 83 → **100** | 0 ms → 0 ms | 9,265.1 KB → **1,858.5 KB (-79.9%)** | 63 → **22** |

完工后我还是比较满意这套新的设计风格的，虽然张扬，但实际是克制的。当然后续还是要丰富一下博客中的内容，很多东西已经是很久之前的了，那就是27年的事情了。
