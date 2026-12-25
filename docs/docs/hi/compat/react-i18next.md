---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/react-i18next: react-i18next के लिए संगतता एडैप्टर"
description: "अपना react-i18next कोड बनाए रखें और उसे Intlayer से चलाएँ: @intlayer/react-i18next इंस्टॉल करें, imports के लिए alias सेट करें, और देखें कि एडैप्टर अंदर क्या बदलता है।"
keywords:
  - react-i18next
  - i18next
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - react-i18next
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/react-i18next: react-i18next के लिए संगतता एडैप्टर

एक संपूर्ण और विस्तृत चरण-दर-चरण ट्यूटोरियल के लिए, कृपया हमारी पूर्ण [react-i18next माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_react-i18next_to_intlayer.md) देखें।

- [react-i18next माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_react-i18next_to_intlayer.md)

Intlayer के compat adapter का उपयोग करके आप अपने स्रोत कोड आयातों में कोई बदलाव किए बिना `react-i18next` से माइग्रेट कर सकते हैं।

## क्या करना है

प्रोजेक्ट को शुरू करने के लिए, निम्नलिखित चलाएँ:

```bash
npx intlayer init --interactive
```

शुरुआत के दौरान, Intlayer `@intlayer/react-i18next` को इंस्टॉल करेगा और `intlayer.config.ts` बनाएगा। आपके bundler (जैसे Vite) में, Intlayer plugin लागू करें:

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactI18nextVitePlugin } from "@intlayer/react-i18next/plugin";

export default defineConfig({
  plugins: [react(), reactI18nextVitePlugin()],
});
```

## यह हुड के अंदर क्या करता है

`reactI18nextVitePlugin` कोर `vite-intlayer` प्लगइन को रैप करता है और `react-i18next` और `i18next` के लिए resolve aliases को inject करता है, जिन्हें `@intlayer/react-i18next` और `@intlayer/i18next` में रीडायरेक्ट किया जाता है।

- **`useTranslation` & `withTranslation`:** Intlayer के native hooks पर फिर से लिखे गए हैं, आपकी डिक्शनरी keys के लिए TypeScript completion के साथ। ये namespaces (जैसे `t('namespace:key')`) और `initReactI18next` से register किए गए i18next instance पर सेट `fallbackNS` को support करते हैं। i18next के `CustomTypeOptions['fallbackNS']` में घोषित namespaces की keys भी type-check पास करती हैं। Interpolated values HTML-escape नहीं होतीं, क्योंकि React render किए गए text को खुद escape करता है।
- **Plurals & Context:** i18next के suffix-based pluralization (`key_one`, `key_other`) को native `Intl.PluralRules` और context suffixes (`key_male`) का उपयोग करके हैंडल करता है।
- **`<Trans>` Component:** `components` prop, object और array forms, और numbered tags `<1>...</1>` को support करने के लिए फिर से implement किया गया है, जो सीधे आपके React nodes पर map होते हैं, nested tags सहित (`<1>a <1>b</1></1>`)। `defaults` न होने पर children default message का काम करते हैं, और `i18nKey` न होने पर key का। `values` में दिए गए मान text के रूप में render होते हैं: किसी मान के अंदर का markup कभी element नहीं बनता, जैसा react-i18next में होता है।
- **`i18n` instance:** बड़ी JSON files fetch किए बिना keys को सीधे Intlayer से resolve करता है, जिससे bundle size काफी छोटा होता है। `initReactI18next` से register किए गए या `I18nextProvider` को दिए गए instance की भाषा components को चलाती है: `init({ lng })` और `i18n.changeLanguage()` locale बदलते हैं, और Intlayer provider का locale (routing, storage) उसके साथ sync रहता है।

> ये लाइब्रेरी कहाँ से आईं, यह समझने के लिए JavaScript i18n का इतिहास पढ़ें।

- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)
