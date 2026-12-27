---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "i18n लाइब्रेरी के लिए Intlayer कम्पैट एडैप्टर"
description: "अपने मौजूदा i18n समाधान को Intlayer में compat adapters का उपयोग करके बिना किसी घर्षण के माइग्रेट करें।"
keywords:
  - compat
  - migration
  - internationalization
  - i18n
  - Intlayer
slugs:
  - doc
  - compatibility
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration overview"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Intlayer Compat Adapters

Intlayer सबसे लोकप्रिय i18n libraries के लिए **compat adapters** देता है, ताकि आप किसी बड़ी application को दोबारा लिखे बिना migrate कर सकें।

ये adapter packages आपकी मौजूदा i18n लाइब्रेरीज के **बिल्कुल समान public API** को expose करते हैं, लेकिन runtime पर सभी translation कार्य को Intlayer को delegate करते हैं।

## यह कैसे काम करता है

जब आप एक compat adapter का उपयोग करते हैं, तो आपको अपने application के imports को फिर से लिखने या अपने translation hooks और components के उपयोग को बदलने की आवश्यकता नहीं होती है। इसके बजाय, Intlayer के bundler plugins स्वचालित रूप से आपके मौजूदा imports को Intlayer compat packages में alias करते हैं।

उदाहरण के लिए, एक developer `import { useTranslation } from 'react-i18next'` को `import { useTranslation } from '@intlayer/react-i18next'` से बदलता है (bundler plugin के माध्यम से स्वचालित रूप से किया जाता है), और app Intlayer dictionaries से serve किए जाने वाले translations के साथ काम करता रहता है। `@intlayer/*` package से import करने पर keys आपकी Intlayer dictionaries के आधार पर typed भी होती हैं: TypeScript bundler alias को follow नहीं करता।

> ये लाइब्रेरी कहाँ से आईं, यह समझने के लिए JavaScript i18n का इतिहास पढ़ें।

- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)

## उपलब्ध Compat Adapters

अपनी मौजूदा लाइब्रेरी को नीचे चुनें और देखें कि seamlessly माइग्रेट कैसे करें:

- [Vue I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/vue-i18n.md)
- [React Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/react-intl.md)
- [Svelte I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/svelte-i18n.md)
- [React i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/react-i18next.md)
- [NuxtJS I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/nuxtjs-i18n.md)
- [NGX Translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/ngx-translate.md)
- [Next Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/next-intl.md)
- [Next i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/next-i18next.md)
- [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/i18next.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/lingui.md)

चरण-दर-चरण गाइड [माइग्रेशन ओवरव्यू](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration.md) में सूचीबद्ध हैं।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या Intlayer compat adapters सिर्फ़ Vite के साथ काम करते हैं?">

नहीं। `next-intl` और `next-i18next` के साथ Next.js plugin आता है, `@nuxtjs/i18n` को एक Nuxt module से बदला जाता है, और `ngx-translate` के पास Vite वाले के अलावा Angular CLI के लिए एक esbuild plugin भी है। बाकी जगहों पर, आप imports को `@intlayer/*` package में rename करके अपने bundler का Intlayer plugin जोड़ सकते हैं, जैसा [migration guides](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration.md) में बताया गया है। Astro के साथ, `astro-intlayer/compat` हर adapter के लिए एक integration export करता है।

</Question>

<Question title="compat adapter और Intlayer पर पूरे migration में क्या अंतर है?">

compat adapter आपके मौजूदा calls, जैसे `t()` या `<FormattedMessage>`, को बनाए रखता है और उन्हें Intlayer dictionaries से serve करता है। पूरा migration इन calls को `useIntlayer` से बदलता है और content को आपके components के पास `.content.ts` files में ले जाता है। आप adapter से शुरू करके एक बार में एक component convert कर सकते हैं।

</Question>

<Question title="क्या compat adapter इस्तेमाल करने के लिए JSON translation files convert करनी पड़ती हैं?">

नहीं। एक [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) Intlayer को आपकी मौजूदा message files की ओर point करता है और उनका `format` declare करता है: `i18next`, `icu`, `vue-i18n`, `next-intl`, `react-intl`, `lingui` या `po`। Intlayer build time पर इन्हें dictionaries में compile करता है, इसलिए आपके translators उन्हीं files में काम करते रह सकते हैं।

</Question>

</FAQ>
