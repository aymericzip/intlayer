---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/nuxtjs-i18n: @nuxtjs/i18n के लिए संगतता एडैप्टर"
description: "अपना @nuxtjs/i18n कोड बनाए रखें और उसे Intlayer से चलाएँ: @intlayer/nuxtjs-i18n इंस्टॉल करें, imports के लिए alias सेट करें, और देखें कि एडैप्टर अंदर क्या बदलता है।"
keywords:
  - nuxtjs-i18n
  - nuxt
  - vue
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - nuxtjs-i18n
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/nuxtjs-i18n: @nuxtjs/i18n के लिए संगतता एडैप्टर

`@intlayer/nuxtjs-i18n` एक Nuxt module है जो आपकी app को Intlayer पर ले जाने के लिए `@nuxtjs/i18n` की जगह लेता है।

## क्या करना है

प्रोजेक्ट को इनिशियलाइज़ करने के लिए, यह चलाएं:

```bash
npx intlayer init --interactive
```

इससे `intlayer.config.ts` बनता है। फिर `nuxt.config.ts` के `modules` array में `@nuxtjs/i18n` की जगह `@intlayer/nuxtjs-i18n` रखें।

```diff fileName="nuxt.config.ts"
  export default defineNuxtConfig({
-   modules: ["@nuxtjs/i18n"],
+   modules: ["@intlayer/nuxtjs-i18n"],
  });
```

## यह हुड के अंदर क्या करता है

`@nuxtjs/i18n` `vue-i18n` को wrap करता है जबकि Nuxt-specific routing composables (`useLocalePath`, `useSwitchLocalePath`, `<NuxtLinkLocale>`) प्रदान करता है।

- **Translations:** इन्हें `@intlayer/vue-i18n` का composer संभालता है (`vue-i18n` formats, pipe plurals, reactivity)। Module `useI18n()` को auto-import करता है और `#i18n` को alias करता है, लेकिन `vue-i18n` को नहीं: ऐसे imports को `@intlayer/vue-i18n` में बदलें।
- **Routing:** Intlayer के localized URL helpers का उपयोग करके routing composables को mirror करता है।
- **Configuration:** Locales, default locale और routing `intlayer.config.ts` से आते हैं; `nuxt.config.ts` में बची हुई `i18n` key को ignore किया जाता है।

> ये लाइब्रेरी कहाँ से आईं, यह समझने के लिए JavaScript i18n का इतिहास पढ़ें।

- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="`@nuxtjs/i18n` की strategies Intlayer routing modes से कैसे map होती हैं?">

`intlayer.config.ts` में `strategy` की जगह `routing.mode` set करें:

| `strategy`              | `routing.mode`      |
| ----------------------- | ------------------- |
| `prefix`                | `prefix-all`        |
| `prefix_except_default` | `prefix-no-default` |
| `no_prefix`             | `no-prefix`         |

Intlayer एक `search-params` mode भी देता है, जिसे adapter `no_prefix` के रूप में report करता है।

</Question>

<Question title="क्या localized page paths के लिए `defineI18nRoute` अब भी काम करता है?">

call compile होती है लेकिन कुछ नहीं करती, इसलिए मौजूदा pages टूटते नहीं। localized paths को `intlayer.config.ts` की `routing.rewrite` setting में declare करें, जिसका वर्णन [custom URL rewrites](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/custom_url_rewrites.md) में है। `useSetI18nParams()` भी no-op है, और `i18n.config.ts` से define किए गए message catalogs कभी load नहीं होते।

</Question>

<Question title="क्या Nuxt में Intlayer के साथ अपनी `locales/*.json` files रख सकते हैं?">

हाँ। `format: "vue-i18n"` और `./locales/${locale}.json` जैसे path के साथ एक [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) declare करें। Intlayer build time पर files को dictionaries में compile करता है और development में उन पर नज़र रखता है। `nuxt.config.ts` की `i18n` key की lazy loading entries अब पढ़ी नहीं जातीं, इसलिए rule उनकी जगह लेता है।

</Question>

</FAQ>
