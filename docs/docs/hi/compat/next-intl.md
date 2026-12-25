---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

```typescript fileName="next.config.ts"
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {};

export default withIntlayer(nextConfig);
```

## यह हुड के नीचे क्या करता है

बंडलर रैपर `next-intl`, `/server`, `/routing`, `/navigation` और `/middleware` को `@intlayer/next-intl` पर alias करता है, इसलिए `Link`, `redirect` और `usePathname` भी एडैप्टर से ही आते हैं। `next-intl` के रूप में छोड़े गए imports उसी के types रखते हैं: keys को अपनी dictionaries के आधार पर typed करने के लिए उन्हें `@intlayer/next-intl` में बदलें।

- **ICU runtime:** Plurals (`=0`, `one`, `other`), select/selectordinal, `#` और formatted arguments (`{ts, date, long}`) काम करते हैं: content rule उन्हें build time पर convert करता है और adapter उन्हें evaluate करता है।
- **`useTranslations()` & `getTranslations()`:** Namespace के बिना key का पहला segment dictionary का नाम होता है। Nested namespace (`about.counter`) एक dictionary और एक key prefix में बँट जाता है।
- **Rich formatting:** `t.rich()` React nodes और `t.markup()` एक string लौटाता है, दोनों `<tag>chunks</tag>` markup से।
- **`useFormatter`:** `relativeTime`, `list`, `dateTimeRange` और बाकी formatters native `Intl` का उपयोग करते हैं। Named formats आपकी next-intl configuration से नहीं, बल्कि `createFormatter` को दिए गए `formats` से पढ़े जाते हैं।

> ये लाइब्रेरी कहाँ से आईं, यह समझने के लिए JavaScript i18n का इतिहास पढ़ें।

- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)
