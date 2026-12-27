---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Locale Mapper: localeMap, localeFlatMap, localeRecord"
description: "localeMap, localeFlatMap और localeRecord से लोकेल डेटा बदलें, ताकि रूट, स्टैटिक पैरामीटर और प्रति लोकेल ऑब्जेक्ट बनें।"
keywords:
  - लोकल मैपर
  - शुरू करें
  - इंटलेयर
  - एप्लिकेशन
  - पैकेज
slugs:
  - doc
  - locale-mapper
history:
  - version: 5.7.2
    date: 2025-07-27
    changes: "लोकल मैपर दस्तावेज़ जोड़ें"
author: aymericzip
---

# लोकल मैपर

लोकल मैपर तीन फ़ंक्शन से आपके हर लोकल के लिए डेटा बनाता है: `localeMap`, `localeFlatMap`, और `localeRecord`।

## लोकल मैपर कैसे काम करता है

लोकल मैपर एक `LocaleData` ऑब्जेक्ट पर काम करता है जिसमें किसी लोकल के बारे में सभी आवश्यक जानकारी होती है:

```typescript
type LocaleData = {
  locale: LocalesValues; // वर्तमान लोकल कोड (जैसे, 'en', 'fr')
  defaultLocale: LocalesValues; // डिफ़ॉल्ट लोकल कोड
  isDefault: boolean; // क्या यह डिफ़ॉल्ट लोकल है
  locales: LocalesValues[]; // सभी उपलब्ध लोकल्स की सूची
  urlPrefix: string; // इस लोकल के लिए URL उपसर्ग (जैसे, '/fr' या '')
};
```

मैपर फ़ंक्शन आपके कॉन्फ़िगरेशन में प्रत्येक लोकल के लिए यह डेटा स्वचालित रूप से उत्पन्न करते हैं, निम्न बातों को ध्यान में रखते हुए:

- आपके कॉन्फ़िगर किए गए लोकल्स की सूची
- डिफ़ॉल्ट लोकल सेटिंग
- क्या डिफ़ॉल्ट लोकल को URL में उपसर्गित किया जाना चाहिए

## मुख्य फ़ंक्शन

### `localeMap`

एक मैपर फ़ंक्शन का उपयोग करके प्रत्येक लोकल को एक एकल ऑब्जेक्ट में परिवर्तित करता है।

```typescript
localeMap<T>(
  mapper: (locale: LocaleData) => T,
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**उदाहरण: रूट ऑब्जेक्ट्स बनाना**

```typescript
import { localeMap } from "intlayer";

const routes = localeMap((localizedData) => ({
  path: localizedData.urlPrefix,
  name: localizedData.locale,
  isDefault: localizedData.isDefault,
  locales: localizedData.locales,
  defaultLocale: localizedData.defaultLocale,
}));

// परिणाम:
// [
//   { path: '', name: 'en', isDefault: true, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/fr', name: 'fr', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/es', name: 'es', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' }
// ]
```

### `localeFlatMap`

`localeMap` के समान, लेकिन मैपर फ़ंक्शन ऑब्जेक्ट्स की एक सरणी लौटाता है जिसे एक एकल सरणी में समतल किया जाता है।

```typescript
localeFlatMap<T>(
  mapper: (locale: LocaleData) => T[],
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**उदाहरण: प्रत्येक लोकल के लिए कई रूट बनाना**

```typescript
import { localeFlatMap } from "intlayer";

const routes = localeFlatMap((localizedData) => [
  {
    path: localizedData.urlPrefix,
    name: localizedData.locale,
    isDefault: localizedData.isDefault,
  },
  {
    path: `${localizedData.urlPrefix}/about`,
    name: `${localizedData.locale}-about`,
    isDefault: localizedData.isDefault,
  },
]);

// परिणाम:
// [
//   { path: '', name: 'en', isDefault: true },
//   { path: '/about', name: 'en-about', isDefault: true },
//   { path: '/fr', name: 'fr', isDefault: false },
//   { path: '/fr/about', name: 'fr-about', isDefault: false },
//   { path: '/es', name: 'es', isDefault: false },
//   { path: '/es/about', name: 'es-about', isDefault: false }
// ]
```

### `localeRecord`

एक रिकॉर्ड ऑब्जेक्ट बनाता है जहाँ प्रत्येक लोकल एक कुंजी होती है जो मैपर फ़ंक्शन द्वारा परिवर्तित मान से मैप होती है।

```typescript
localeRecord<T>(
  mapper: (locale: LocaleData) => T,
  locales?: Locales[],
  defaultLocale?: Locales,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): Record<Locales, T>
```

**उदाहरण: अनुवाद फ़ाइलें लोड करना**

```typescript
import { localeRecord } from "intlayer";

const translations = localeRecord(({ locale }) =>
  require(`./translations/${locale}.json`)
);

// परिणाम:
// {
//   en: { welcome: 'स्वागत है', hello: 'नमस्ते' },
//   fr: { welcome: 'Bienvenue', hello: 'Bonjour' },
//   es: { welcome: 'Bienvenido', hello: 'Hola' }
// }
```

## लोकल मैपर सेट करना

लोकल मैपर स्वचालित रूप से आपके Intlayer कॉन्फ़िगरेशन का उपयोग करता है, लेकिन आप पैरामीटर पास करके डिफ़ॉल्ट सेटिंग्स को ओवरराइड कर सकते हैं:

### डिफ़ॉल्ट कॉन्फ़िगरेशन का उपयोग करना

```typescript
import { localeMap } from "intlayer";

// intlayer.config.ts से कॉन्फ़िगरेशन का उपयोग करता है
const routes = localeMap((data) => ({
  path: data.urlPrefix,
  locale: data.locale,
}));
```

### कॉन्फ़िगरेशन ओवरराइड करना

```typescript
import { localeMap } from "intlayer";

// लोकल और डिफ़ॉल्ट लोकल को ओवरराइड करें
const customRoutes = localeMap(
  (data) => ({ path: data.urlPrefix, locale: data.locale }),
  ["en", "fr", "de"], // कस्टम लोकल
  "en", // कस्टम डिफ़ॉल्ट लोकल
  "prefix-all" // रूटिंग मोड: डिफ़ॉल्ट सहित हर लोकल पर प्रीफिक्स
);
```

## उन्नत उपयोग के उदाहरण

### नेविगेशन मेनू बनाना

```typescript
import { localeMap } from "intlayer";

const navigationItems = localeMap((data) => ({
  label: data.locale.toUpperCase(),
  href: data.urlPrefix || "/",
  isActive: data.isDefault,
  flag: `/flags/${data.locale}.svg`,
}));
```

### साइटमैप डेटा जनरेट करना

```typescript
import { localeFlatMap } from "intlayer";

const sitemapUrls = localeFlatMap((data) => [
  {
    url: `${data.urlPrefix}/`,
    lastmod: new Date().toISOString(),
    changefreq: "daily",
    priority: data.isDefault ? 1.0 : 0.8,
  },
  {
    url: `${data.urlPrefix}/about`,
    lastmod: new Date().toISOString(),
    changefreq: "मासिक",
    priority: data.isDefault ? 0.8 : 0.6,
  },
]);
```

### डायनेमिक अनुवाद लोडिंग

```typescript
import { localeRecord } from "intlayer";

const translationModules = localeRecord(({ locale }) => ({
  messages: import(`./locales/${locale}/messages.json`),
  validation: import(`./locales/${locale}/validation.json`),
  metadata: {
    locale,
    direction: ["ar", "he", "fa"].includes(locale) ? "rtl" : "ltr",
  },
}));
```

## कॉन्फ़िगरेशन एकीकरण

Locale Mapper आपका Intlayer कॉन्फ़िगरेशन पढ़ता है:

- **लोकल**: स्वचालित रूप से `configuration.internationalization.locales` का उपयोग करता है
- **डिफ़ॉल्ट लोकल**: `configuration.internationalization.defaultLocale` का उपयोग करता है
- **URL प्रीफिक्सिंग**: `configuration.routing.mode` का सम्मान करता है

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="Next.js App Router में हर locale के लिए static params कैसे generate करें?">

अपने `[locale]` layout या page में `next-intlayer` का ready-made function re-export करें:

```ts
export { generateStaticParams } from "next-intlayer";
```

यह हर configured locale के लिए एक `{ locale }` object return करता है। जब list filter करनी हो या उसे दूसरे route parameters के साथ combine करना हो, तो `intlayer` का `localeMap(({ locale }) => ({ locale }))` इस्तेमाल करें।

</Question>

<Question title="अपने app की सारी भाषाओं को उनके native नामों के साथ list कैसे करें?">

`localeMap` को `getLocaleName` के साथ combine करें, जो एक argument pass करने पर locale का नाम उसी भाषा में लिखकर return करता है:

```ts
import { getLocaleName, localeMap } from "intlayer";

const languages = localeMap(({ locale }) => ({
  locale,
  label: getLocaleName(locale), // "English", "Français", "Español"
}));
```

</Question>

<Question title="Multilingual sitemap के लिए localeFlatMap इस्तेमाल करें या generateSitemap?">

XML sitemap के लिए `intlayer` का `generateSitemap` इस्तेमाल करें। यह आपके canonical paths और `siteUrl` लेता है, फिर आपके routing mode, rewrites और domains के अनुसार `hreflang` alternates और `x-default` entry लिखता है। `localeFlatMap` custom structures के लिए सही है, जैसे route table या आपके framework के अपने format का sitemap object। [Next.js guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_16.md) देखें।

</Question>

<Question title="मेरे default locale के लिए urlPrefix खाली क्यों है?">

default routing mode, `prefix-no-default`, default locale को बिना prefix के serve करता है, इसलिए उसका `urlPrefix` `''` होता है। `/en` पाने के लिए `routing.mode` को `prefix-all` set करें, या उसे mapper function के चौथे argument के रूप में pass करें। `no-prefix` और `search-params` modes में हर locale के लिए `urlPrefix` खाली होता है।

</Question>

</FAQ>
