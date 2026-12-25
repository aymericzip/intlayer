---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "NGX-Translate से Intlayer में माइग्रेट करें"
description: "compat adapter का उपयोग करके अपने Angular एप्लिकेशन को ngx-translate से Intlayer में माइग्रेट करना सीखें।"
keywords:
  - ngx-translate
  - angular
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - ngx-translate
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# NGX-Translate से Intlayer में माइग्रेट करें

compat adapter आपके Angular app को templates दोबारा लिखे बिना `ngx-translate` से Intlayer पर ले आता है।

## क्या करें

निम्नलिखित को चलाकर शुरुआत करें:

```bash
npx intlayer init --interactive
```

यह `intlayer.config.ts` बनाता है। फिर `@intlayer/ngx-translate/plugin` के `ngxTranslateVitePlugin` (Vite, Analog) या `@intlayer/ngx-translate/esbuild` (Angular CLI) से `@ngx-translate/core` को `@intlayer/ngx-translate` पर alias करें। `TranslateModule.forRoot()` की जगह `provideTranslateService()` लगाएँ: adapter में `TranslateModule` नहीं है।

## यह हुड के अंदर क्या करता है

`ngx-translate` `TranslateService` (`instant`, `get`, `stream`) को `{{ 'KEY' | translate:params }}` pipe और `[translate]` directive के साथ उपयोग करता है।

हुड के अंदर:

- **Services:** `TranslateService`, `getIntlayer` और एक locale observable को wrap करता है, उन्हीं methods के साथ।
- **Pipes & Directives:** Intlayer dictionaries पढ़ने के लिए दोबारा लिखे गए हैं।
- **Loaders:** Intlayer आपकी dictionaries को build time पर compile करता है (या dynamic imports से load करता है), इसलिए आपको किसी HTTP loader की ज़रूरत नहीं: `loader` option और `TranslateHttpLoader` हटा दें। जो loader आप रखते हैं वह चलता रहता है, और उसके translations को dictionaries पर प्राथमिकता मिलती है।

> ये लाइब्रेरी कहाँ से आईं, यह समझने के लिए JavaScript i18n का इतिहास पढ़ें।

- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)

चरण-दर-चरण सेटअप के लिए [ngx-translate माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_ngx-translate_to_intlayer.md) पढ़ें।
