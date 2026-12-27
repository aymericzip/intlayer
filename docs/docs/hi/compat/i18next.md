---
createdAt: 2026-06-13
updatedAt: 2026-12-26
priority: 7
title: "@intlayer/i18next: i18next के लिए संगतता एडैप्टर"
description: "अपना i18next कोड बनाए रखें और उसे Intlayer से चलाएँ: @intlayer/i18next इंस्टॉल करें, imports के लिए alias सेट करें, और देखें कि एडैप्टर अंदर क्या बदलता है।"
keywords:
  - i18next
  - vanilla
  - javascript
  - typescript
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - i18next
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Astro सेटअप जोड़ा गया"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/i18next: i18next के लिए संगतता एडैप्टर

विस्तृत चरण-दर-चरण ट्यूटोरियल के लिए, कृपया हमारी संपूर्ण [i18next Migration Guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_i18next_to_intlayer.md) देखें।

- [i18next Migration Guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_i18next_to_intlayer.md)

`@intlayer/i18next`, `i18next` के मुख्य runtime व्यवहार को दोहराता है: आपके vanilla applications और internal modules वही syntax रखते हैं।

## क्या करें

शुरुआत करने के लिए, अपनी project में Intlayer को initialize करें:

```bash
npx intlayer init --interactive
```

यदि आप Vite का उपयोग कर रहे हैं, तो `@intlayer/i18next` के लिए imports को route करने के लिए Intlayer plugin को शामिल करें:

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { i18nextVitePlugin } from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

### Astro

`astro-intlayer` पहले से Intlayer का Vite प्लगइन जोड़ता है और इंस्टॉल होने पर `@intlayer/i18next` को पहचान लेता है: `i18nextVitePlugin()` न जोड़ें। एलियास आपके कोड के `i18next` इम्पोर्ट को बनाए रखता है:

```ts fileName="astro.config.mjs"
import { defineConfig } from "astro/config";
import { intlayer } from "astro-intlayer";

export default defineConfig({
  integrations: [intlayer()],
  vite: {
    resolve: { alias: { i18next: "@intlayer/i18next" } },
  },
});
```

## यह हुड के नीचे क्या करता है

`i18nextVitePlugin` `i18next` imports को `@intlayer/i18next` के लिए alias करता है, JSON फ़ाइल inclusions से bundle bloat को रोकता है।

- **Instance configuration:** `createInstance` namespace fallbacks को सही तरीके से parse और apply करता है जबकि dictionary retrieval के लिए Intlayer के compilation pipeline का लाभ उठाता है।
- **Interpolation:** `{{name}}` replacements और `$t(key)` nesting के लिए native support recursively।
- **Context & Plurals:** `key_male` और `key_one`/`key_other` जैसे suffix formats को identify और resolve करता है, standard `Intl.PluralRules` के विरुद्ध evaluate करते हुए।
- **Return objects:** `returnObjects: true` mode safely Intlayer dictionaries से trees को extract करता है।
- **Typing:** `getFixedT` की keys और return types आपकी Intlayer डिक्शनरी से आते हैं। i18next के `CustomTypeOptions['fallbackNS']` में घोषित namespaces की keys भी type-check पास करती हैं।

> ये लाइब्रेरी कहाँ से आईं, यह समझने के लिए JavaScript i18n का इतिहास पढ़ें।

- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="`@intlayer/i18next` पर switch करने के बाद `t()` key क्यों return करता है?">

adapter को आपकी compiled dictionaries में कोई matching entry नहीं मिली। हर i18next namespace एक dictionary key है, इसलिए check करें कि उस नाम की dictionary मौजूद है और उसमें वह key है। default `translation` namespace के लिए, adapter `index` dictionary पर fallback करता है, जो हर locale की एक file से बनती है। `resources` option ignore होता है, इसलिए `init()` को pass किए गए messages कभी पढ़े नहीं जाते।

</Question>

<Question title="क्या i18next backend और language detector plugins Intlayer के साथ काम करते हैं?">

adapter कुछ load या detect करने के लिए इनका इस्तेमाल नहीं करता। messages build time पर compile हुई dictionaries से आते हैं, इसलिए `i18next-http-backend` के पास fetch करने को कुछ नहीं है और आप इसे हटा सकते हैं। language detector का `detect()` कभी call नहीं होता: भाषा `lng` option या `i18next.changeLanguage()` से set करें। `use()` से register किए गए logger plugins फिर भी लागू होते हैं।

</Question>

<Question title="क्या मैं Intlayer के साथ अपनी i18next JSON translation files रख सकता हूँ?">

हाँ। एक [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) को `format: "i18next"` के साथ उनकी ओर point करें, ताकि `{{name}}` placeholders parse हों। Intlayer build time पर files पढ़ता है और development में उन पर नज़र रखता है।

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "i18next",
    content: ({ locale, key }) => `./locales/${locale}/${key}.json`,
  },
],
```

</Question>

</FAQ>
