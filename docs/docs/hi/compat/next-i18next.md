---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-i18next: next-i18next के लिए संगतता एडैप्टर"
description: "अपना next-i18next कोड बनाए रखें और उसे Intlayer से चलाएँ: @intlayer/next-i18next इंस्टॉल करें, imports के लिए alias सेट करें, और देखें कि एडैप्टर अंदर क्या बदलता है।"
keywords:
  - next-i18next
  - nextjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "प्लगइन का नाम बदलकर `createNextI18n()` किया गया"
  - version: 9.13.0
    date: 2026-12-22
    changes: "Next.js 14 और 15 पर `getT` की भाषा पहचान, और `getT`, `useT` व `<Trans>` के build callers का दस्तावेज़ीकरण"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/next-i18next: next-i18next के लिए संगतता एडैप्टर

एक संपूर्ण और विस्तृत चरण-दर-चरण ट्यूटोरियल के लिए, कृपया हमारी पूरी [next-i18next माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_next-i18next_to_intlayer.md) देखें।

- [next-i18next माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_next-i18next_to_intlayer.md)

यह adapter Pages Router और App Router दोनों को cover करता है, और आपका `next-i18next` code जैसा है वैसा ही रहता है।

## क्या करना है

शुरू करने के लिए, यह चलाएं:

```bash
npx intlayer init --interactive
```

यह आवश्यक Intlayer सेटअप फ़ाइल बनाता है। Intlayer को पर्दे के पीछे स्वैप करने के लिए, अपनी `next.config.ts` को अपडेट करें:

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
+ import { createNextI18n } from "@intlayer/next-i18next/plugin";

+ const withIntlayer = createNextI18n();
+
  const nextConfig: NextConfig = {}; // Pages Router: { i18n }

- export default nextConfig;
+ export default withIntlayer(nextConfig);
```

## यह हुड के अंतर्गत क्या करता है

`createNextI18n` Next.js के मूल व्यवहार को `next-intlayer` प्लगइन के साथ संयोजित करता है, `next-i18next`, `react-i18next`, और `i18next` के लिए सभी आवश्यक Webpack/Turbopack aliases को इंजेक्ट करता है।

- **`serverSideTranslations` & `appWithTranslation`:** `appWithTranslation` आपके `App` को `IntlayerProvider` में wrap करता है। `serverSideTranslations` page props में कोई JSON load नहीं करता, क्योंकि डिक्शनरी build time पर compile होती हैं: यह केवल वही `_nextI18Next` shape लौटाता है जिसकी आपके pages को उम्मीद होती है।
- **Client hooks:** तुरंत `@intlayer/react-i18next` को डेलीगेट करते हैं सभी formatting, plurals, और nested namespace features को बनाए रखते हुए।
- **`getT` (App Router):** भाषा पहले `lng` option से आती है, फिर `localeParamName` root param, `headerName` header, `cookieName` cookie, `next-intlayer` द्वारा तय की गई locale (`x-intlayer-locale` header, locale cookie, `Accept-Language`) से, और अंत में `fallbackLng` से। Plugin root params को केवल वहीं चालू करता है जहाँ Next.js `next/root-params` देता है: Next.js 16, या `experimental.rootParams` / `cacheComponents` के साथ Next.js 15। Next.js 14 पर, और इस flag के बिना 15 पर, `getT` उस module को कभी import नहीं करता, इसलिए build को किसी workaround की ज़रूरत नहीं: `lng` पास करें, या proxy को locale header सेट करने दें।
- **Build optimization:** build `next-i18next/server` और `next-i18next/client` के `getT`, `useT` और `<Trans>` को पहचानता है, और उनकी dictionaries को `useIntlayer` की तरह रखता और छाँटता है।

> ये लाइब्रेरी कहाँ से आईं, यह समझने के लिए JavaScript i18n का इतिहास पढ़ें।

- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या Intlayer के साथ भी `public/locales` और `next-i18next.config.js` की ज़रूरत है?">

आप दोनों रख सकते हैं। `format: "i18next"` वाला एक [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) build time पर `public/locales` की JSON files पढ़ता है। plugin `next-i18next.config.js` से `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` और `interpolation.escapeValue` पढ़कर उन्हें inline करता है, इसलिए आपके pages में ये settings बनी रहती हैं।

</Question>

<Question title="App Router में `@intlayer/next-i18next` के साथ भाषा कैसे बदलें?">

पहले की तरह `next-i18next/client` का `useChangeLanguage` इस्तेमाल करें। यह language cookie लिखता है (default रूप से `i18next`), client की भाषा बदलता है और `router.refresh()` call करता है ताकि Server Components दोबारा render हों। URL नहीं बदलता।

```tsx
const changeLanguage = useChangeLanguage();

<button onClick={() => changeLanguage("de")}>Deutsch</button>;
```

</Question>

<Question title="क्या `next-i18next` adapter Turbopack और webpack के साथ काम करता है?">

हाँ। `createNextI18n()` `next-i18next`, `react-i18next` और `i18next` के aliases को `turbopack.resolveAlias` और webpack के `resolve.alias` दोनों में लिखता है, और इन packages को `transpilePackages` में जोड़ता है। Pages Router को इस आख़िरी step की ज़रूरत होती है, वरना Node server पर original library load करेगा। आपका मौजूदा `webpack` function फिर भी चलता है।

</Question>

</FAQ>
