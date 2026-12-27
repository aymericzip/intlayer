---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/vue-i18n: vue-i18n के लिए संगतता एडैप्टर"
description: "अपना vue-i18n कोड बनाए रखें और उसे Intlayer से चलाएँ: @intlayer/vue-i18n इंस्टॉल करें, imports के लिए alias सेट करें, और देखें कि एडैप्टर अंदर क्या बदलता है।"
keywords:
  - vue-i18n
  - vue
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "प्लगइन का नाम बदलकर `vueI18n()` किया गया"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/vue-i18n: vue-i18n के लिए संगतता एडैप्टर

अगर आपकी app `vue-i18n` का उपयोग करती है, तो compat adapter उसके API को हूबहू देता है, इसलिए आप components या translation hooks दोबारा लिखे बिना Intlayer पर जा सकते हैं।

## क्या करें

शुरुआत करने के लिए, बस अपने प्रोजेक्ट में initialization command चलाएं:

```bash
npx intlayer init --interactive
```

इससे `intlayer.config.ts` बनता है। फिर `vue-i18n` imports को alias करने के लिए अपनी Vite config में Intlayer plugin जोड़ें, और `createI18n()` तथा `app.use(i18n)` को बनाए रखें: यही `$t`, `<i18n-t>` और `v-t` register करते हैं।

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import vue from "@vitejs/plugin-vue";
+ import vueI18n from "@intlayer/vue-i18n/plugin";

  export default defineConfig({
-   plugins: [vue()],
+   plugins: [vue(), vueI18n()],
  });
```

### Astro

Astro के साथ `astro-intlayer/compat` का इंटीग्रेशन इस्तेमाल करें। यह `intlayer()` और Vite प्लगइन की जगह लेता है, और आपके `vue-i18n` इम्पोर्ट वैसे ही रहते हैं:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import vue from "@astrojs/vue";
+ import { vueI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [vue()],
+   integrations: [vue(), vueI18n()],
  });
```

## यह हुड के नीचे क्या करता है

`vueI18n()` आपके bundler में एक मॉड्यूल alias को inject करता है। आपके codebase में `vue-i18n` का कोई भी import पारदर्शी रूप से `@intlayer/vue-i18n` पर रीडायरेक्ट किया जाएगा।

**हुड के नीचे, adapter जटिल `vue-i18n` syntax को natively संभालता है:**

- **Interpolation & Plurals:** `{name}` और list `{0}` interpolations को resolve करता है। Pipe plurals (`"car | cars"`) को positional semantics के आधार पर Intlayer enumeration/plural nodes में परिवर्तित किया जाता है।
- **Formats:** `d()` और `n()` जैसे functions हुड के नीचे `Intl` को wrap करते हैं, आपके options में परिभाषित `datetimeFormats` और `numberFormats` को honor करते हुए।
- **Global & Local State:** `global.locale` को एक `WritableComputedRef` पर मैप किया जाता है जो Intlayer client द्वारा समर्थित है, इसलिए reactivity बिल्कुल अपेक्षित रूप से व्यवहार करता है (उदाहरण के लिए `locale.value = 'fr'`)।
- **Directives:** `v-t` directive को register किया जाता है और सामान्य रूप से कार्य करता है।

आपकी app पहले की तरह render होती है, content आपकी Intlayer dictionaries से आता है, साथ में बेहतर bundle optimization और Studio integration मिलता है। `@intlayer/vue-i18n` से `useI18n` import करके `namespace` देने पर keys type-check होती हैं।

> ये लाइब्रेरी कहाँ से आईं, यह समझने के लिए JavaScript i18n का इतिहास पढ़ें।

- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या मैं Intlayer के साथ अपनी vue-i18n JSON locale files रख सकता हूँ?">

हाँ। `format: "vue-i18n"` के साथ एक [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) declare करें, जो `{name}` placeholders और pipe plurals parse करता है। Intlayer build time पर files पढ़ता है और development में उन पर नज़र रखता है।

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "vue-i18n",
    content: ({ locale }) => `./src/locales/${locale}.json`,
  },
],
```

</Question>

<Question title="`createI18n()` के `messages` option का क्या होता है?">

adapter इसे अब भी lookup fallback के रूप में पढ़ता है, इसलिए आंशिक रूप से migrate हुआ app render होता रहता है। वे JSON imports आपके bundle में बने रहते हैं, इसलिए आपकी dictionaries के उन्हीं keys को cover करने के बाद उन्हें हटा दें। `setLocaleMessage()` और `mergeLocaleMessage()` जैसे runtime setters सिर्फ़ warning log करते हैं, क्योंकि dictionaries build time पर compile होती हैं।

</Question>

<Question title="क्या Legacy API (`$t`, `this.$i18n`) `@intlayer/vue-i18n` के साथ काम करता है?">

हाँ। `app.use(i18n)` app पर `$t`, `$tc`, `$te`, `$tm`, `$rt`, `$d`, `$n` और `$i18n` register करता है, साथ में `<i18n-t>`, `<i18n-n>` और `<i18n-d>` components और `v-t` directive भी। `this.$i18n.locale` set करने से Intlayer client के ज़रिए locale बदलता है, इसलिए दोनों APIs एक ही active language share करती हैं।

</Question>

</FAQ>
