---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: ロケールリストをカスタマイズする方法は？
description: "intlayer.config.ts で Intlayer が対応するロケールの一覧をカスタマイズ。地域バリアントやデフォルトロケールも設定できます。"
keywords:
  - ロケール
  - リスト
  - intlayer
  - 設定
  - availableLocales
  - defaultLocale
  - useLocale
  - フック
  - ロケール
  - リスト
slugs:
  - frequent-questions
  - customized-locale-list
author: aymericzip
---

# 英語のような言語タイプをブロックすることは可能ですか？辞書には英語を追加していますが、まだウェブサイトで英語を利用可能にしたくありません

はい。`internationalization.locales` に英語を含めないでください。サイトで利用できるのは列挙したロケールだけです。`strictMode` がデフォルト（`inclusive`）なら、`en` の翻訳はコンテンツファイルに残しておけます。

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

または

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

英語の準備ができたら、`Locales.ENGLISH` を `locales` に戻してください。

`useLocale` フックは、設定されたこれらのロケールを `availableLocales` として返します。

```ts
import { useLocale } from "react-intlayer";

const { availableLocales } = useLocale();

console.log(availableLocales); // [Locales.FRENCH, Locales.SPANISH]
```
