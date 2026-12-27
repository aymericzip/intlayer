---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: लोकल सूची को कैसे अनुकूलित करें?
description: "intlayer.config.ts में Intlayer द्वारा समर्थित लोकेल की सूची बदलें, क्षेत्रीय वेरिएंट और डिफ़ॉल्ट लोकेल सहित।"
keywords:
  - लोकल
  - सूची
  - intlayer
  - कॉन्फ़िगरेशन
  - availableLocales
  - defaultLocale
  - useLocale
  - हुक
  - लोकल
  - सूची
slugs:
  - frequent-questions
  - customized-locale-list
author: aymericzip
---

# क्या किसी भाषा प्रकार को ब्लॉक करना संभव है, जैसे अंग्रेज़ी? मैं अपनी शब्दकोशों में अंग्रेज़ी जोड़ रहा हूँ लेकिन मैं अभी अंग्रेज़ी को वेबसाइट पर उपलब्ध नहीं करना चाहता

हाँ। अंग्रेज़ी को `internationalization.locales` में न रखें: वेबसाइट पर केवल सूचीबद्ध लोकेल ही उपलब्ध होते हैं। डिफ़ॉल्ट `strictMode` (`inclusive`) के साथ आप `en` अनुवाद अपनी कंटेंट फ़ाइलों में रख सकते हैं।

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.FRENCH,
  },
};

export default config;
```

या

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const allLocales = [Locales.FRENCH, Locales.SPANISH, Locales.ENGLISH];

const config: IntlayerConfig = {
  internationalization: {
    locales: allLocales.filter((locale) => locale !== Locales.ENGLISH),
    defaultLocale: Locales.FRENCH,
  },
};

export default config;
```

जब अंग्रेज़ी तैयार हो जाए, तो `Locales.ENGLISH` को वापस `locales` में जोड़ें।

`useLocale` हुक इन कॉन्फ़िगर किए गए लोकेल को `availableLocales` के रूप में लौटाता है:

```ts
import { useLocale } from "react-intlayer";

const { availableLocales } = useLocale();

console.log(availableLocales); // [Locales.FRENCH, Locales.SPANISH]
```
