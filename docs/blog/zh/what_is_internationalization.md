---
createdAt: 2025-01-16
updatedAt: 2026-12-29
priority: 9
title: "i18n 含义：什么是国际化？（与 l10n 的区别）"
description: "i18n 是 internationalization（国际化）的缩写：首字母 i、中间 18 个字母、末字母 n。本文介绍它涵盖的范围、与 l10n、g11n 和 t9n 的区别，并附代码示例和常见陷阱。"
keywords:
  - i18n 含义
  - i18n 是什么意思
  - 什么是 i18n
  - i18n
  - i18n 和 l10n 的区别
  - l10n
  - 国际化
  - 本地化
  - 博客
  - Web 开发
  - 多语言
  - JavaScript
slugs:
  - blog
  - what-is-internationalization
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us
---

# i18n 含义：什么是国际化，它与 l10n 有何不同

**i18n** 是 internationalization（国际化）的缩写：首字母 i、末字母 n，以及两者之间的 18 个字母。它指的是在构建软件时，让软件无需修改代码就能适配任何语言和地区（文本、日期、数字、货币、文字方向）。

<iframe title="关于 i18n 的一切：Web 国际化完整指南" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## 目录

<TOC/>

## i18n 是什么意思？

"i18n" 是一种数字缩略词（numeronym）：保留单词的首字母和末字母，中间用被省略的字母数量代替。开发者之所以这样写，是因为完整的单词太长、不方便输入。其他常见的例子还有 l10n（localization，本地化）和 a11y（accessibility，无障碍）。

在实践中，一个国际化的应用会把文本和格式从代码中分离出来。不再写死这样的标签：

```jsx
<button>Submit</button>
```

而是让组件读取一个 key，由应用根据用户的语言加载对应的字典：

```jsx
<button>{t("submit_button")}</button>
```

要增加日语支持，只需添加一份日语字典，组件本身保持不变。

## i18n 与 l10n、g11n 和 t9n 的区别

| 术语 | 全称                 | 涵盖内容                                                          | 示例                                                     |
| :--- | :------------------- | :---------------------------------------------------------------- | :------------------------------------------------------- |
| i18n | internationalization | 让代码支持任何 locale：抽取字符串、按 locale 格式化、从右到左布局 | 把 `<button>Submit</button>` 替换为 `t("submit_button")` |
| l10n | localization         | 让产品适配某一个 locale：翻译文本、本地格式、图片、法律内容       | 发布法语版本，按钮显示 "Envoyer"，日期采用日/月/年格式   |
| g11n | globalization        | 进军多个市场的整体策略，同时包含 i18n 和 l10n                     | 决定在德国和日本上线，然后为两个市场完成相应工作         |
| t9n  | translation          | 将文本从一种语言转换为另一种语言，是 l10n 的一部分                | 把 "Submit" 翻译成 "Envoyer"                             |

i18n 只需做一次，主要由开发者完成。l10n 则需要为每个新的 locale 重复进行，通常由译者完成。可以把 i18n 想象成制造一辆方向盘既能装在左边也能装在右边的汽车，而 l10n 则是为了在英国销售，把方向盘装到右边。

## i18n 在代码中的样子

一个不依赖任何库的最简版本：

```js
const messages = {
  en: { greeting: "Hello, {name}!" },
  fr: { greeting: "Bonjour, {name} !" },
};

const t = (locale, key, params = {}) =>
  messages[locale][key].replace(/\{(\w+)\}/g, (_, name) => params[name]);

t("fr", "greeting", { name: "Ada" }); // "Bonjour, Ada !"

new Intl.DateTimeFormat("fr-FR").format(new Date(2026, 11, 25)); // "25/12/2026"
new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(
  1000.5
); // "1.000,50 €"
```

真实的应用需要的远不止这些：复数、按页面和按 locale 懒加载、类型化的 key、locale 路由。这些正是 i18n 库要解决的问题。为您的技术栈选择合适的库：

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/how_to_pick_react_i18n_library.md)
- [Vue 和 Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/how_to_pick_vue_i18n_library.md)
- [Svelte 和 SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/how_to_pick_solid_i18n_library.md)
- [Next.js：next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/next-i18next_vs_next-intl_vs_intlayer.md)
- [Angular：ngx-translate vs Angular i18n vs Transloco vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)
- [如何把应用翻译成多种语言](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/how_to_translate_an_app.md)

## 哪些内容需要国际化？

1. 文本：标题、正文、按钮、占位符。
2. 错误消息："Invalid email address" 在法语中变成 "Adresse e-mail non valide"。
3. 邮件和通知：密码重置、订单确认、推送消息。
4. 无障碍标签：`alt` 文本和 `aria-label` 的值，让屏幕阅读器用用户的语言朗读。
5. 数字：美国写作 "1,000.50"，德国写作 "1.000,50"。
6. 货币：符号、符号位置和分隔符都会变化（"$1,000.50" 与 "1.000,50 €"）。至于金额本身的换算，属于定价决策，不在 i18n 的范围内。
7. 单位：对美国用户显示 68°F，对大多数其他用户显示 20°C。
8. 文字方向：阿拉伯语和希伯来语从右向左阅读，因此布局需要镜像翻转。
9. 日期和时间：美国写作 "12/25/2026, 3:00 PM"，法国写作 "25/12/2026 15:00"。
10. 时区：美国东部时间下午 3:00 的网络研讨会，对伦敦的观众来说是格林尼治时间晚上 8:00。

## 为什么 i18n 很重要

不懂英语的人，只有在产品使用他们的语言时才能用起来；而按照他们熟悉的格式显示的日期、价格和单位，也更不容易被误读。只要 URL、`hreflang` 标签和 `<html lang>` 设置正确，搜索引擎还能让每个语言版本在各自的市场中获得排名。请参阅 [SEO 与 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/internationalization_and_SEO.md) 和 [hreflang 指南](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/hreflang_guide_multilingual_seo.md)。

- [SEO 与 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/internationalization_and_SEO.md)
- [hreflang 指南](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/hreflang_guide_multilingual_seo.md)

## 常见的 i18n 挑战

![i18n pain illustration](https://github.com/aymericzip/intlayer/blob/main/docs/assets/pain_i18n.svg)

- 维护：每一次内容变更都必须同步到所有语言，否则各版本会逐渐不一致。
- 字符串拼接：`"Hello, " + username + "!"` 在词序不同的语言中会出错。请使用占位符，例如 `Hello, {username}!`。
- 复数：英语有两种形式，阿拉伯语有六种，日语只有一种。请使用 ICU MessageFormat 或所用库的复数 API。请参阅 [ICU 消息格式](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/icu_message_format.md)。
- 文本长度：德语字符串往往比英语长，固定宽度的按钮会溢出。
- 编码：所有地方都使用 UTF-8，否则非拉丁文字会变成乱码。
- 语言切换：用户希望切换语言时无需重新加载应用，也无需重新登录。
- 从右到左（RTL）支持：后期才加入 RTL 意味着要重做布局。
- 文化含义：图标、颜色和手势在不同地区的含义并不相同。

- [ICU 消息格式](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/icu_message_format.md)

## 最佳实践

- 从第一次 commit 就规划 i18n。事后改造意味着要在整个代码库里搜寻写死的字符串。
- 使用库。复数、插值和格式化都是已经解决的问题。
- 组件中不要有任何写死的文本。可以用 lint 规则来强制执行。
- 日期、数字、货币和列表请使用 `Intl` API，不要手动格式化。请参阅 [日期、时间和数字格式化](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/date_time_number_formatting_locales.md)。
- 在 CI 中发现缺失的翻译，别让它们出现在用户面前。请参阅 [检测缺失的翻译](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/detecting_missing_translations.md)。
- 为译者提供上下文：截图、可视化编辑器或预览环境，可以避免译文与 UI 不匹配。

- [日期、时间和数字格式化](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/date_time_number_formatting_locales.md)
- [检测缺失的翻译](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/detecting_missing_translations.md)

## 翻译文件与 CMS

对于博客或营销网站，WordPress、Wix 或 Drupal 等 CMS 通常开箱即支持多语言。对于包含业务逻辑的应用，内容一般存放在代码库内的翻译文件中，由 i18n 库管理。

翻译文件有一个缺点：修改内容就要修改代码并重新部署。把内容迁移到 headless CMS 可以解决这个问题，但也会带来其他成本：

- 并非所有 CMS 都能很好地支持多语言，插件和变通方案会越积越多。
- locale 需要配置两次，一次在 CMS 中，一次在应用中。
- 内容分散在 CMS 和代码之间，更难保持一致。
- CMS 的高级套餐和 i18n 插件需要付费。

根据由谁来编辑内容做选择。如果是开发者，仓库中的文件就足够了。如果是内容团队，请规划一个 CMS，或一个连接到翻译文件的编辑器。

## 常见问题

<FAQ>

<Question title="i18n 代表什么？">

Internationalization（国际化）。"18" 代替了首字母 "i" 和末字母 "n" 之间的 18 个字母。

</Question>

<Question title="i18n 怎么读？">

通常读作 "i-eighteen-n"。也有人直接说 "internationalization"。

</Question>

<Question title="i18n 和 l10n 有什么区别？">

i18n 让代码做好支持任何 locale 的准备。l10n（本地化）则是让产品适配某一个具体的 locale，包括翻译文本和应用本地格式。

</Question>

<Question title="i18n 就是翻译吗？">

不是。翻译（t9n）只涉及文本。i18n 还涵盖复数、日期、数字、货币、文字方向，以及让这一切都能替换的代码结构。

</Question>

<Question title="可以之后再给现有应用添加 i18n 吗？">

可以，但比一开始就做成本更高：每个写死的字符串都要找出来并抽取，而且为单一语言设计的布局，往往需要为更长的文本或从右到左的文字进行返工。

</Question>

</FAQ>
