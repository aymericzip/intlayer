---
createdAt: 2026-09-22
updatedAt: 2026-12-27
priority: 6
title: Chrome 与 Firefox 扩展，i18n 与 SEO 扫描器
description: 使用 Intlayer Chrome 扩展检查任何网站的 i18n 配置。检测框架、i18n 库、语言区域、hreflang 和 SEO 标签，并运行完整的 i18n SEO 审计。
keywords:
  - Chrome 扩展
  - i18n 扫描器
  - hreflang 检查器
  - 多语言 SEO
  - Intlayer
  - 本地化
  - 开发工具
slugs:
  - doc
  - chrome-extension
history:
  - version: 10.0.0
    date: 2026-12-24
    changes: "测试网站的 Intlayer 功能（分析、实时内容、功能开关、A/B 测试、数据库），修改其功能开关，连接自托管的 Studio"
  - version: 9.5.13
    date: 2026-09-30
    changes: "新增面向浏览器 AI 代理的 WebMCP 支持"
  - version: 9.5.6
    date: 2026-09-22
    changes: "初始化历史"
author: aymericzip
---

# Chrome 与 Firefox 扩展：i18n 与 SEO 扫描器

## 概述

[**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) 是 **Intlayer** 的官方 Chrome 扩展。在任何网站上打开它，即可查看该网站如何处理国际化：使用了哪个框架和 i18n 库，提供了哪些语言区域，以及多语言 SEO 标签是否配置正确。

无论网站是否使用 Intlayer，它都能正常工作。

![Intlayer Chrome 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension.webp?raw=true)

[Chrome 扩展链接](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)

[Firefox 附加组件链接](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/)

## 功能特性

- **技术检测**：识别框架（Next.js、Nuxt、Astro、SvelteKit、Angular、Vue.js、Qwik、React、Gatsby、WordPress）和 i18n 库（Intlayer、i18next、Vue I18n、@nuxtjs/i18n、Angular @angular/localize、next-intl / next-i18next、Weglot、Localize、WPML、Polylang）。每次检测都会显示触发它的依据，例如全局变量、cookie 或 DOM 标记。
- **语言区域**：列出在 `lang` 属性、hreflang 和 `og:locale` 标签、URL 语言前缀以及语言 cookie 或本地存储中发现的语言区域。
- **SEO i18n 标签**：检查 `html lang`、`html dir`、规范链接（canonical）、hreflang 标签、`x-default`、`og:locale` 以及本地化内部链接的比例。
- **跨语言环境导航**：根据 hreflang 标签，一键将当前页面切换到任一本地化版本。
- **站点地图搜索**：搜索网站站点地图中列出的所有页面，并在当前标签页中打开。
- **完整审计**：运行与 [i18n SEO Scanner](https://intlayer.org/i18n-seo-scanner) 相同的审计，并显示实时评分。
- **Intlayer 功能**：在您用 Intlayer 构建的网站上，测试其分析和实时内容，修改功能开关，预览 A/B 测试并列出数据库表。
- **AI 代理工具（WebMCP）**：让在浏览器中运行的 AI 代理代替您检查、浏览和审计当前网站。

## 安装

<Tabs group="browser">
  <Tab label="Chrome" value="chrome">

从 Chrome 网上应用店安装 [**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)，然后将其固定到工具栏。

该扩展适用于 Chrome 以及任何支持 Chrome 网上应用店扩展的 Chromium 内核浏览器（Edge、Brave、Arc、Opera）。

  </Tab>
  <Tab label="Firefox" value="firefox">

从 Firefox 附加组件商店安装 [**Intlayer i18n Scanner**](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/)，然后将其固定到工具栏。

  </Tab>
</Tabs>

## 使用方法

### 检查页面

1. 打开您想要检查的网站。
2. 点击工具栏中的 **Intlayer i18n Scanner** 图标。
3. 弹出窗口将显示当前页面的 **检测到的技术**、**语言区域** 和 **SEO i18n 标签** 部分。

检测完全在您的浏览器本地运行，仅针对当前标签页。

### 在语言环境之间切换

![Intlayer Chrome 扩展导航](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_navigation.webp?raw=true)

**导航** 部分列出当前页面的 **本地化版本**，数据来自其 hreflang 标签。点击某个语言环境，即可在当前标签页中打开该版本。

在 **站点地图页面** 中，输入关键词搜索网站站点地图中的 URL，然后点击结果即可打开。

### 运行完整审计

![Intlayer Chrome 扩展审计评分](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_audit_score.webp?raw=true)

滚动到 **完整审计** 部分，然后点击 **运行完整 i18n 审计**。随着每项检查的完成，结果将实时显示，分为以下几组：

- **页面**：`html lang` 和 `dir` 属性、当前语言区域、hreflang 标签、`x-default`、规范链接、本地化内部链接、语言选择器、国旗图标以及 JavaScript bundle 中未使用的语言内容。
- **Robots.txt**：是否存在，以及语言路径是否保持可抓取。
- **站点地图（Sitemap）**：是否存在、列出的所有语言区域、备用链接和 `x-default`。
- **域名**：在整个网站中发现的语言区域数量。

每项检查都会标记为通过、警告或未通过，综合评分总结了页面的整体 i18n SEO 健康状况。

### 测试网站的 Intlayer 功能

当页面上检测到 Intlayer 时，检测到的技术下方会出现 **Intlayer 功能** 部分。

1. 点击 **测试 Intlayer 功能**，如果尚未登录，再点击 **登录 Studio**。对于自托管的 Studio，请[先设置其地址](#连接自托管的-studio)。
2. 返回面板。它会查找 `auth.applicationURL` 覆盖该网站的项目，并列出其配置所使用的功能。
3. 如果有多个项目和环境，请先选择，然后测试各项功能。

**显示未使用的功能** 会列出其余功能及其文档链接。如果您正在使用的功能出现在其中，请重新运行 `npx intlayer config push`：扩展读取的是 Studio 中保存的配置。

#### 分析

点击 **检查分析**。Intlayer 服务器会访问您的 `auth.applicationURL`，查看 SDK 是否存在以及使用哪个访问密钥。检查最多可能需要一分钟，且此次访问不计入您的统计数据。面板会显示 Studio 最近一次收到页面浏览的时间，或需要修复的问题。参见[分析](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/analytics.md#检查是否正常工作)。

#### 实时内容

点击 **实时内容**。Studio 会向您的 [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/live-sync.md) 服务器发送测试，面板显示每段链路是否正常：从 Studio 到 `intlayer live`、`intlayer live` 与您的 Web 服务器之间，再到页面。代理模式和独立端口均适用。

随后面板会列出网站接收的 feature flag。在 Studio 中修改 flag 或内容后，更改到达网站时其名称会显示出来。

#### 功能开关

点击 **测试** 列出该环境的 [flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/feature_flags.md)，然后像在 Studio 中一样修改其值。修改对该环境的所有访问者生效，在生产环境中需要确认。带规则的 flag 会在值之前显示生效规则的数量。您在项目中的角色必须有写入 flag 的权限，否则列表为只读。

#### A/B 测试

点击 **测试** 列出[实验](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/ab_testing.md)及其分组，然后点击某个分组即可在当前标签页中查看。只有此标签页会变化，这些访问不计入结果。**停止预览** 会回到分配给您的分组。

#### 数据库

点击 **测试** 列出 [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_database.md) 的数据表，包括记录数以及访问者能否读取。

### 连接自托管的 Studio

打开账户菜单，展开 **Studio 实例**，输入您的[自托管实例](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)的 `STUDIO_URL` 和 `BACKEND_URL`，然后点击 **连接**。浏览器会请求访问 API 主机的权限。之后，账户和 Intlayer 功能将使用您的实例；完整审计仍在 `back.intlayer.org` 上运行。

### 与 AI 代理配合使用（WebMCP）

该扩展支持 [WebMCP](https://webmachinelearning.github.io/webmcp/)，这是一项让网站和扩展向浏览器中运行的 AI 代理提供工具的浏览器标准。弹出窗口打开期间，代理可以像您一样使用该扩展，例如：

- 说明当前网站如何处理国际化，以及哪篇 Intlayer 迁移指南适用于其 i18n 库。
- 浏览网站：切换到页面的本地化版本，或查找并打开站点地图中列出的页面。
- 运行完整审计，总结未通过的检查项并给出修复建议。
- 根据 Intlayer 文档回答相关问题。

## 隐私与权限

该扩展仅申请最少权限：

- **activeTab** 和 **scripting**：检测器仅在您正在查看的标签页上运行，且仅在您打开弹出窗口时运行。
- **back.intlayer.org**：接收被检查页面的 URL 及其上检测到的技术、运行完整审计时要扫描的 URL，以及测试 Intlayer 功能时的网站 origin。它还会读取您的 Studio 会话，并在您要求时修改功能开关。对于会话和 Intlayer 功能，自托管实例会取代它。
- **mcp.intlayer.org**：仅在有可用的 WebMCP 浏览器代理时连接，用于加载 Intlayer 文档工具。

不会收集任何浏览历史记录，后台也不会运行任何程序。

## 常见问题

<FAQ>

<Question title="网站需要使用 Intlayer 吗？">

不需要。无论网站使用何种框架或 i18n 库，该扩展都可以检查任何网站。

</Question>
<Question title="为什么有些技术没有被检测到？">

检测依赖于页面在浏览器中公开的信息：全局变量、cookie、meta 标签和 DOM 标记。某些生产构建会移除这些标记，因此库可能在使用中但未留下可见痕迹。

</Question>
<Question title="如何修复审计发现的问题？">

大多数检查都对应路由或元数据设置。使用 Intlayer 时，hreflang、规范链接、`x-default`、本地化链接、站点地图和 robots.txt 均可从您的[配置](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)自动生成。请参阅适用于您框架的集成指南，例如 [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_16.md)、[Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nuxt.md) 或 [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_tanstack.md)。

- [配置](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_16.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nuxt.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_tanstack.md)

</Question>

</FAQ>

## 相关工具

- [VS Code 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)
- [MCP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)
- [LSP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)
