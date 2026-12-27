---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "React Intl से Intlayer में माइग्रेट करें"
description: "सीखें कि कैसे compat adapter का उपयोग करके अपने React एप्लिकेशन को react-intl से Intlayer में माइग्रेट करें।"
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "प्लगइन का नाम बदलकर `reactIntl()` किया गया"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# React Intl से Intlayer में माइग्रेट करें

Compat adapter ICU MessageFormat और `react-intl` (FormatJS) के सभी `Formatted*` components को संभालता है, ताकि आप अपनी React app को Intlayer पर ले जा सकें।

## क्या करें

अपने प्रोजेक्ट में इनिशियलाइजेशन कमांड चलाकर शुरू करें:

```bash
npx intlayer init --interactive
```

Vite के साथ `reactIntl()` जोड़ें: यह build time पर `react-intl` को `@intlayer/react-intl` पर alias करता है। किसी दूसरे bundler के साथ, जैसे Next.js के साथ, imports खुद बदलें और अपने bundler का Intlayer plugin जोड़ें (`next-intlayer/server` से `withIntlayer`)।

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

### Astro

Astro के साथ `astro-intlayer/compat` का इंटीग्रेशन इस्तेमाल करें। यह `intlayer()` और Vite प्लगइन की जगह लेता है, और आपके `react-intl` इम्पोर्ट वैसे ही रहते हैं:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactIntl } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactIntl()],
  });
```

## यह हुड के नीचे क्या करता है

आप अपना `IntlProvider` रखते हैं, बस `messages` prop के बिना: build keys निकालता है और messages runtime पर Intlayer dictionaries से आते हैं। `react-intl` के रूप में छोड़े गए imports उसी के types रखते हैं: message ids को typed करने के लिए `@intlayer/react-intl` से import करें।

- **ICU MessageFormat:** Intlayer `resolveMessage(..., 'icu')` resolver का उपयोग करता है जो ICU pluralization, selection, date/number formatting, और rich text tags को नेटिवली पूरी तरह support करता है।
- **Method & JSX callers:** `intl.formatMessage({ id: 'a.b' })` और `<FormattedMessage id="a.b">` को Intlayer compiler plugins (`@intlayer/babel` / `@intlayer/swc`) द्वारा identify किया जाता है, flat dotted keys को convert करके ताकि पहला segment सही तरीके से Intlayer dictionary key को resolve करे।
- **Formatters:** `<FormattedNumber>`, `<FormattedDate>`, आदि `Intl` का उपयोग करके native `core/formatters` में bridge करते हैं।

> ये लाइब्रेरी कहाँ से आईं, यह समझने के लिए JavaScript i18n का इतिहास पढ़ें।

- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)

चरण-दर-चरण सेटअप के लिए [react-intl माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_react-intl_to_intlayer.md) पढ़ें।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या मैं react-intl की अपनी `lang/en.json` files रख सकता हूँ?">

हाँ। `format: "react-intl"` के साथ एक [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) declare करें, जो `./src/lang/${locale}.json` जैसी files की ओर point करता हो। हर id का पहला हिस्सा एक Intlayer dictionary बन जाता है, इसलिए `home.title` `home` dictionary में रहता है। जब Intlayer translations वापस लिखता है, तो file अपना flat shape बनाए रखती है।

</Question>

<Question title="क्या Intlayer के साथ React components के बाहर `createIntl` काम करता है?">

हाँ। `@intlayer/react-intl` का `createIntl` compiled dictionaries पर आधारित एक `IntlShape` return करता है, जिसे आप server route या utility में इस्तेमाल कर सकते हैं। `messages` और `cache` arguments accept होते हैं पर इस्तेमाल नहीं होते।

```ts
import { createIntl } from "@intlayer/react-intl";

const intl = createIntl({ locale: "fr" });
intl.formatMessage({ id: "home.title" });
```

</Question>

<Question title="क्या `formats`, `defaultRichTextElements` और `onError` अब भी लागू होते हैं?">

हाँ। इन्हें `timeZone` के साथ `IntlProvider` या `createIntl` को pass करते रहें: ये हर message और formatter पर लागू होते हैं। `messages` और `onWarn` API compatibility के लिए accept होते हैं और कुछ नहीं करते, क्योंकि Intlayer messages अपनी dictionaries से load करता है। `messages` भरने के लिए इस्तेमाल किए गए JSON imports हटा दें, ताकि वे bundle से बाहर रहें।

</Question>

</FAQ>
