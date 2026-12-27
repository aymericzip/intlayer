---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: 如何自定义语言列表？
description: "在 intlayer.config.ts 中自定义 Intlayer 支持的语言列表，包括地区变体和默认语言。"
keywords:
  - 语言
  - 列表
  - intlayer
  - 配置
  - availableLocales
  - defaultLocale
  - useLocale
  - Hook
  - 语言环境
  - 列表
slugs:
  - frequent-questions
  - customized-locale-list
author: aymericzip
---

# 是否可以屏蔽某种语言类型，比如英语？我在词典中添加了英语，但暂时不想让网站上显示英语

可以。不要把英语放进 `internationalization.locales`：网站上只提供列出的语言环境。在默认的 `strictMode`（`inclusive`）下，内容文件中的 `en` 翻译可以保留。

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.FRENCH,
  },
};

export default config;
```

或者

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const allLocales = [Locales.FRENCH, Locales.SPANISH, Locales.ENGLISH];

const config: IntlayerConfig = {
  internationalization: {
    locales: allLocales.filter((locale) => locale !== Locales.ENGLISH),
    defaultLocale: Locales.FRENCH,
  },
};

export default config;
```

英语准备好后，把 `Locales.ENGLISH` 加回 `locales`。

`useLocale` 钩子会以 `availableLocales` 返回这些已配置的语言环境：

```ts
import { useLocale } from "react-intlayer";

const { availableLocales } = useLocale();

console.log(availableLocales); // [Locales.FRENCH, Locales.SPANISH]
```
