---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-intl: next-intl के लिए संगतता एडैप्टर"
description: "अपना next-intl कोड बनाए रखें और उसे Intlayer से चलाएँ: @intlayer/next-intl इंस्टॉल करें, imports के लिए alias सेट करें, और देखें कि एडैप्टर अंदर क्या बदलता है।"
keywords:
  - next-intl
  - nextjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "प्लगइन का नाम बदलकर `createNextIntl()` किया गया"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/next-intl: next-intl के लिए संगतता एडैप्टर

एक संपूर्ण और विस्तृत चरण-दर-चरण ट्यूटोरियल के लिए, कृपया हमारी पूरी [next-intl माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_next-intl_to_intlayer.md) देखें।

- [next-intl माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_next-intl_to_intlayer.md)

`next-intl` से Intlayer पर जाने पर आपकी application की routing और syntax वैसी ही रहती है।

## क्या करना है

अपने रिपोजिटरी में निम्नलिखित कमांड निष्पादित करें:

```bash
npx intlayer init --interactive
```

यह एक `intlayer.config.ts` बनाएगा। अपने `next.config.ts` में, प्लगइन रैपर का उपयोग करें ताकि `next-intl` aliases को `@intlayer/next-intl` की ओर निर्बाध रूप से इंजेक्ट किया जा सके।

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
- import createNextIntlPlugin from "next-intl/plugin";
+ import { createNextIntl } from "@intlayer/next-intl/plugin";

- const withNextIntl = createNextIntlPlugin();
+ const withIntlayer = createNextIntl();

  const nextConfig: NextConfig = {};

- export default withNextIntl(nextConfig);
+ export default withIntlayer(nextConfig);
```

## यह हुड के नीचे क्या करता है

बंडलर रैपर `next-intl`, `/server`, `/routing`, `/navigation` और `/middleware` को `@intlayer/next-intl` पर alias करता है, इसलिए `Link`, `redirect` और `usePathname` भी एडैप्टर से ही आते हैं। `next-intl` के रूप में छोड़े गए imports उसी के types रखते हैं: keys को अपनी dictionaries के आधार पर typed करने के लिए उन्हें `@intlayer/next-intl` में बदलें।

- **ICU runtime:** Plurals (`=0`, `one`, `other`), select/selectordinal, `#` और formatted arguments (`{ts, date, long}`) काम करते हैं: content rule उन्हें build time पर convert करता है और adapter उन्हें evaluate करता है।
- **`useTranslations()` & `getTranslations()`:** Namespace के बिना key का पहला segment dictionary का नाम होता है। Nested namespace (`about.counter`) एक dictionary और एक key prefix में बँट जाता है।
- **Rich formatting:** `t.rich()` React nodes और `t.markup()` एक string लौटाता है, दोनों `<tag>chunks</tag>` markup से।
- **`useFormatter`:** `relativeTime`, `list`, `dateTimeRange` और बाकी formatters native `Intl` का उपयोग करते हैं। Named formats आपकी next-intl configuration से नहीं, बल्कि `createFormatter` को दिए गए `formats` से पढ़े जाते हैं।

> ये लाइब्रेरी कहाँ से आईं, यह समझने के लिए JavaScript i18n का इतिहास पढ़ें।

- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या next-intl middleware Intlayer के साथ भी काम करता है?">

हाँ। adapter का `createMiddleware` Intlayer का proxy चलाता है और `NEXT_LOCALE` cookie भी लिखता है। `routing` argument accept होता है पर ignore कर दिया जाता है: locales, default locale और URL mode `intlayer.config.ts` से आते हैं, इसलिए उन्हें वहीं declare करें। अगर आप अपना `routing.storage` set करते हैं, तो वह plugin के `NEXT_LOCALE` default को बदल देता है।

</Question>

<Question title="क्या मैं next-intl की अपनी `messages/en.json` files रख सकता हूँ?">

हाँ। `format: "next-intl"` के साथ एक [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) declare करें, जो `{count, plural, one {# item} other {# items}}` जैसे ICU placeholders parse करता है। हर locale की एक file होने पर, हर top level key एक namespace है।

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "next-intl",
    content: ({ locale }) => `./messages/${locale}.json`,
  },
],
```

</Question>

<Question title="next-intl से migrate करने के बाद मेरी `useTranslations` keys type check क्यों नहीं होतीं?">

plugin `next-intl` को `@intlayer/next-intl` पर सिर्फ़ build time पर alias करता है, और TypeScript bundler aliases को follow नहीं करता। जो file अब भी `next-intl` से import करती है, उसमें original types बने रहते हैं। namespaces और keys को अपनी Intlayer dictionaries के ख़िलाफ़ check करने के लिए import को `@intlayer/next-intl` (या `@intlayer/next-intl/server`) में बदलें।

</Question>

</FAQ>
