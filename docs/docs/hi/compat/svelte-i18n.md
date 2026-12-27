---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Svelte I18n से Intlayer में माइग्रेट करें"
description: "compat adapter का उपयोग करके अपने Svelte एप्लिकेशन को svelte-i18n से Intlayer में माइग्रेट करना सीखें।"
keywords:
  - svelte-i18n
  - svelte
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "प्लगइन का नाम बदलकर `svelteI18n()` किया गया"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Svelte I18n से Intlayer में माइग्रेट करें

अपने Svelte एप्लिकेशन को `svelte-i18n` से Intlayer में माइग्रेट करना compat adapter का उपयोग करके बस एक पल में संभव है।

## क्या करें

अपने प्रोजेक्ट में init command चलाएँ:

```bash
npx intlayer init --interactive
```

यह `intlayer.config.ts` generate करता है। फिर अपने SvelteKit / Vite plugins में `@intlayer/svelte-i18n/plugin` से `svelteI18n()` जोड़ें: यह `svelte-i18n` को `@intlayer/svelte-i18n` पर alias करता है। content rule में `format: "icu"` सेट करें: `init` फ़िलहाल `i18next` लिखता है, जिससे `{name}` सादे text के रूप में छपता है।

```diff fileName="vite.config.ts"
  import { sveltekit } from "@sveltejs/kit/vite";
  import { defineConfig } from "vite";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [sveltekit()],
+   plugins: [sveltekit(), svelteI18n()],
  });
```

### Astro

Astro के साथ `astro-intlayer/compat` का इंटीग्रेशन इस्तेमाल करें। यह `intlayer()` और Vite प्लगइन की जगह लेता है, और आपके `svelte-i18n` इम्पोर्ट वैसे ही रहते हैं:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import svelte from "@astrojs/svelte";
+ import { svelteI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [svelte()],
+   integrations: [svelte(), svelteI18n()],
  });
```

## यह हुड के तहत क्या करता है

svelte-i18n, stores (`$_`, `$t`, `$format` आदि) और ICU MessageFormat पर बना है।

हुड के तहत:

- **Stores:** `@intlayer/svelte-i18n` इन्हें दोबारा implement करता है। `$_` मौजूदा locale से derived store है जो Intlayer resolver लौटाता है।
- **Keys:** `$_('home.title')` जैसी flat key में पहला segment Intlayer dictionary का नाम होता है।
- **ICU Syntax:** साझा ICU resolver इसे `intl-messageformat` की तरह parse करता है।
- **Formatters:** `$date`, `$time` और `$number` cached `Intl.DateTimeFormat` / `Intl.NumberFormat` instances इस्तेमाल करते हैं और आपके named formats मानते हैं।
- **Babel/SWC Analysis:** Intlayer analyzer build time पर आपकी `.svelte` files में store calls (`$_`) पढ़ता है, ताकि पता चले कि आप कौन सी dictionaries और fields इस्तेमाल करते हैं।

> ये लाइब्रेरी कहाँ से आईं, यह समझने के लिए JavaScript i18n का इतिहास पढ़ें।

- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)

चरण-दर-चरण सेटअप के लिए [svelte-i18n माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_svelte-i18n_to_intlayer.md) पढ़ें।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या मैं Intlayer के साथ अपनी svelte-i18n JSON files रख सकता हूँ?">

हाँ। `format: "icu"` के साथ एक [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) declare करें, क्योंकि svelte-i18n ICU MessageFormat इस्तेमाल करता है। Intlayer build time पर files पढ़ता है। हर namespace की एक file होने पर, `$_('home.title')` `home.json` से `title` पढ़ता है।

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "icu",
    content: ({ locale, key }) => `./src/locales/${locale}/${key}.json`,
  },
],
```

</Question>

<Question title="क्या `addMessages`, `register` और `waitLocale` अब भी Intlayer के साथ काम करते हैं?">

हाँ, उन messages के लिए जिन्हें आप Intlayer के बाहर रखते हैं, जैसे runtime पर fetch किए गए catalogs। `addMessages()` उनके ICU syntax को compile करता है, `register()` उन्हें asynchronously load करता है और `waitLocale()` loaders के पूरा होने पर resolve होता है। Intlayer dictionaries को इनमें से किसी call की ज़रूरत नहीं, और `$isLoading` हमेशा `false` रहता है।

</Question>

<Question title="translation missing होने पर `$_` क्या दिखाता है?">

यह svelte-i18n का क्रम follow करता है: माँगा गया locale, फिर `init()` को pass किया गया `fallbackLocale`, फिर आपका `handleMissingMessage` callback, फिर call की `default` value, और आख़िर में खुद id। screen पर `home.title` दिखने का आमतौर पर मतलब है कि किसी भी `home` dictionary में `title` field नहीं है।

</Question>

</FAQ>
