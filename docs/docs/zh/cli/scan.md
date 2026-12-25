---
createdAt: 2026-06-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer scan：审查网站的 i18n 与 SEO"
description: 了解如何使用 Intlayer CLI scan 命令测量页面大小并审计任何网站的 i18n/SEO 健康状况。
keywords:
  - 扫描
  - SEO
  - i18n
  - 审计
  - CLI
  - Intlayer
  - 页面大小
  - 包体积
slugs:
  - doc
  - concept
  - cli
  - scan
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "新增可索引性以及标题 / 描述翻译检查"
  - version: 9.5.11
    date: 2026-09-26
    changes: "检测路由策略与 i18n 技术栈（库、TMS）；新增 hreflang 互惠性、og:locale 与语言切换器检查；支持追踪 robots.txt 站点地图、站点地图索引及 gzip 压缩站点地图"
  - version: 9.5.2
    date: 2026-09-12
    changes: "添加 `--ci` 标志"
  - version: 9.0.0
    date: 2026-06-11
    changes: "添加 scan 命令"
author: aymericzip
---

# 扫描网站

`scan` 命令获取一个公共 URL，测量页面总大小，并对页面的 i18n 和 SEO 健康状况按 0 到 100 评分。它检查 HTML 属性、规范链接、hreflang 标签及其回链、robots.txt、站点地图、本地化内部链接以及 JavaScript 包中的语言内容体积。

报告还会显示站点如何在 URL 中编码语言（路由策略），以及使用了哪个框架、i18n 库、翻译管理系统（TMS）或翻译代理。[在线 i18n SEO 扫描器](https://intlayer.org/i18n-seo-scanner)和 Intlayer Chrome 扩展程序运行相同的检查。

无需额外依赖。安装 [puppeteer](https://pptr.dev/) 后，扫描还会捕获延迟加载的 JavaScript 分包，使包体分析更精确。未安装时，仅检查 HTML 中声明的同步加载脚本。

## 用法

```bash packageManager="npm"
npx intlayer scan <url>
```

```bash packageManager="yarn"
yarn intlayer scan <url>
```

```bash packageManager="pnpm"
pnpm intlayer scan <url>
```

```bash packageManager="bun"
bun x intlayer scan <url>
```

### 示例

```bash packageManager="npm"
npx intlayer scan https://example.com/fr
```

示例输出：

```
🔍 Scanned https://example.com/fr (basic mode)

Score: 92/100
Page size: 10.60 MB (HTML 42.31 KB)
Locales: fr, en, es, de
Routing: locale prefix except for the default locale (every hreflang alternate but "en" starts with a locale segment, default locale: en)

Stack:
  Framework Next.js 15.1.0
  i18n library next-intl
  TMS Crowdin
Checks:
  ✓ html lang attribute
  ✓ html dir attribute
  ✓ locale signals consistent (lang, URL, hreflang)
  ⚠ og:locale meta tag
      Missing <meta property="og:locale">: social previews default to en_US
  ✓ page open to indexing
  ✓ canonical link
  ✓ hreflang tags
  ✓ x-default hreflang
  ✓ title and description translated
  ✓ hreflang alternates link back
  ✗ unused bundle locale content
  ✓ localized internal links
  ⚠ all internal links keep the locale
      2 internal links leave the "fr" locale (0 to another locale, 2 without locale)
        <a href="/pricing">Tarifs</a>
  ✓ crawlable language switcher
  ✓ robots.txt present
  ✓ robots.txt keeps localized URLs crawlable
  ✓ sitemap present
  ✓ sitemap lists every locale
  ✓ sitemap has alternate links
  ✓ sitemap has x-default

Bundle locale weight:
  Translations shipped: 120.50 KB
  Unused (other locales): 45.20 KB (38%)
```

## 选项

### `<url>` (必填)

要扫描的 URL（例如 `https://example.com`）。也可以只写域名：默认补全 `https://`。

### `--no-deep`

跳过基于渲染的扫描。

默认情况下，[puppeteer](https://pptr.dev/) 在无头浏览器中渲染页面，捕获延迟加载的 JavaScript 分包，并测量每个已加载响应的大小。没有 puppeteer 时，命令退回到基本模式。

即使已安装 puppeteer，`--no-deep` 也会强制使用基本模式。

> 示例：`npx intlayer scan https://example.com --no-deep`

### `--json`

以 JSON 对象而非格式化报告的形式输出完整结果，适用于脚本和 CI 流水线。

> 示例：`npx intlayer scan https://example.com --json`

### 标准配置选项

- **`--base-dir`**：用于定位 `intlayer.config.*` 文件的基目录。
- **`-e, --env`**：目标环境（例如 `development`，`production`）。
- **`--env-file`**：自定义 `.env` 文件的路径。
- **`--no-cache`**：禁用配置缓存。
- **`--ci`**：在 monorepo 的每个 Intlayer 项目中执行该命令（在项目目录内运行时仅处理当前项目）。可通过 `INTLAYER_PROJECT_CREDENTIALS`（将项目路径映射到 `{ "clientId", "clientSecret" }` 的 JSON 对象）为每个项目注入凭据。
- **`--verbose`**：启用详细日志记录（CLI 模式下默认开启）。
- **`--prefix`**：自定义日志前缀。

## 路由策略

页面的 hreflang 备用链接所共有的模式揭示了路由策略。备用链接少于两个时，仅使用被扫描的 URL（置信度较低）。

| 策略                | 示例                             |
| ------------------- | -------------------------------- |
| `prefix-all`        | `/en/about`, `/fr/about`         |
| `prefix-no-default` | `/about` (默认语言), `/fr/about` |
| `search-params`     | `/about?lang=fr`                 |
| `subdomain`         | `fr.example.com`                 |
| `domain`            | `example.fr`, `example.de`       |
| `no-prefix`         | 所有语言使用同一个 URL（Cookie） |

链接、规范链接和站点地图检查都按此策略解读每个 URL。例如，在 `prefix-no-default` 站点上，无前缀链接在默认语言下是正确的；而在 `search-params` 站点上，不带 `?lang=` 的链接会脱离当前语言。

## 检测到的技术栈

框架、i18n 库（Intlayer、i18next、react-i18next、next-i18next、next-intl、use-intl、react-intl、vue-i18n、@nuxtjs/i18n、Lingui、svelte-i18n、Paraglide、ngx-translate、Transloco、Polylang、WPML…）、翻译管理系统（Crowdin、Phrase、Lokalise、locize、Transifex、Tolgee、Localazy、SimpleLocalize、Localizely、Smartling、Intlayer Studio）和翻译代理（Weglot、Localize、GTranslate…）均可从 HTML、已加载资源和 JavaScript 包中识别。深度模式还会读取 window 全局变量和 Cookie。

## 检查内容

| 检查项                             | 描述                                                                                    | 评分权重 |
| ---------------------------------- | --------------------------------------------------------------------------------------- | -------- |
| `html lang`                        | `<html lang>` 存在且为有效的 BCP 47 标签                                                | 9        |
| `html dir`                         | 从右到左书写的语言设置了 `dir="rtl"`（默认为 `ltr`）                                    | 3        |
| `locale signals consistent`        | `<html lang>`、URL 语言和自身的 hreflang 条目保持一致                                   | 5        |
| `og:locale`                        | 设置了 `og:locale` 且与 `<html lang>` 匹配                                              | 3        |
| `page open to indexing`            | `robots` 和 `googlebot` meta 标签中没有 `noindex` 或 `none` 指令                        | 10       |
| `title and description translated` | 标题和描述与其他语言的版本不同（无备用链接时跳过）                                      | 6        |
| `canonical`                        | 规范链接存在且不指向其他语言版本                                                        | 10       |
| `hreflang`                         | hreflang 标签存在，代码有效、URL 绝对、无重复且包含自引用                               | 9        |
| `x-default hreflang`               | 存在 `x-default` hreflang 备用链接                                                      | 7        |
| `hreflang alternates link back`    | 备用链接返回 200 响应、未被重定向、包含回链并声明了语言                                 | 8        |
| `localized links`                  | 内部链接指向页面的当前语言                                                              | 8        |
| `all links keep the locale`        | 没有内部链接切换或丢失当前语言                                                          | 6        |
| `language switcher`                | 存在可抓取的 `<a href>` 链接指向其他语言版本                                            | 6        |
| `robots.txt present`               | `/robots.txt` 返回 200 响应                                                             | 10       |
| `robots.txt localized URLs`        | 网站及其本地化 URL 均未对 Googlebot 封锁                                                | 8        |
| `sitemap present`                  | 找到了站点地图（robots.txt 中的 `Sitemap:` 指令、`/sitemap.xml`、`/sitemap_index.xml`） | 10       |
| `sitemap locale coverage`          | 列出了所有语言，且包含备用链接的条目同时列出了自身                                      | 9        |
| `sitemap alternates`               | 站点地图包含 `hreflang` 备用链接                                                        | 8        |
| `sitemap x-default`                | 站点地图包含 `x-default` hreflang                                                       | 7        |
| `unused bundle content`            | 主 JS 包未携带其他语言的翻译数据                                                        | 8        |

警告获得该项一半权重。得分是所有已运行检查项的加权总和，以百分比（0–100）表示。警告和错误会打印最先发现的问题；使用 `--json` 获取完整详情。

## 以编程方式使用扫描功能

`scan` 函数也从 `@intlayer/cli` 中导出，因此可以从您自己的脚本中调用：

```ts
import { scan } from "@intlayer/cli";

await scan("https://example.com", {
  deep: false,
  json: false,
});
```

对于更低级别的访问，来自 `@intlayer/engine/scan` 的 `scanWebsite` 会返回一个结构化的 `ScanResult` 对象：

```ts
import { scanWebsite } from "@intlayer/engine/scan";

const result = await scanWebsite("https://example.com", { deep: false });
console.log(result.score, result.totalPageSize, result.events);
```
