---
createdAt: 2026-12-19
updatedAt: 2026-12-27
priority: 8
title: "Content rules: Intlayer आपके अनुवाद कहाँ पढ़ता और लिखता है"
description: "Content rules से तय करें कि content कहाँ है: .content फ़ाइलें, next-intl, i18next, vue-i18n, react-intl या Lingui message फ़ाइलें, extraction targets और AI fill targets।"
keywords:
  - Content rules
  - Configuration
  - Message फ़ाइलें
  - next-intl
  - i18next
  - Lingui
  - Compiler
  - Fill
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - content-rules
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "किसी rule का `content`, `.content` extension को बदल सकता है, जैसे `.i18n.ts`। rules में `exclude` जोड़ा गया, जो `system.excludedPath` की जगह लेता है; बहिष्करण का फ़ैसला सबसे सटीक rule करता है। `code` प्रोजेक्ट के बाहर या किसी package में मौजूद कोड बताता है, और `system.codeDir` की जगह लेता है। `content.contentDir`, `compiler.output`, `dictionary.fill` और sync plugins की जगह लेने वाले content rules जोड़े गए"
author: aymericzip
---

# Content rules

`intlayer.config.ts` का `content` field Intlayer को बताता है कि आपका content कहाँ है। यह v9 के `content.contentDir`, `compiler.output`, `dictionary.fill` और `syncJSON` / `syncPO` plugins की जगह लेता है।

हर rule अधिकतम तीन सवालों का जवाब देता है:

- **`code`**: जब [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md) या `intlayer extract` strings extract करते हैं, तो यह किन components पर लागू होता है?
- **`content`**: उन components का content कहाँ है, या कौन सी फ़ाइलें पढ़नी हैं?
- **`fill`**: AI अनुवाद कहाँ जाते हैं?

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ componentName }) => `./${componentName}.content.ts`,
    },
    {
      code: "src/pages/**/*.tsx",
      format: "i18next",
      content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

<iframe title="आपकी i18n JSON फ़ाइलें, AI द्वारा जाँची और भरी गईं" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## विषय-सूची

<TOC/>

## हो सकता है आपको किसी rule की ज़रूरत न हो

`content` के बिना, Intlayer प्रोजेक्ट की सभी `.content.*` फ़ाइलें (`.ts`, `.tsx`, `.js`, `.json`, `.jsonc`, `.json5`, `.md`, `.mdx`, `.yaml`…) पढ़ता है और compiler हर component के बगल में `./{{fileName}}.content.ts` लिखता है (TypeScript के बिना प्रोजेक्ट में `.content.js`)।

`.content.*` फ़ाइलें पढ़ी जाती हैं चाहे आप कोई भी rules जोड़ें, जब तक कि उनमें से कोई [उनका extension न बदले](#extension-बदलें) या [उन्हें खोजने की जगह सीमित न करे](#recipes)। `node_modules`, build outputs (`dist`, `build`, `.next`…) और test फ़ाइलें डिफ़ॉल्ट रूप से बाहर रखी जाती हैं।

## Design system जोड़ें

प्रोजेक्ट के बाहर मौजूद design system के components इस्तेमाल करने के लिए ऐसा rule जोड़ें जो उसका कोड बताए। बाकी प्रोजेक्ट के लिए डिफ़ॉल्ट व्यवहार बना रहता है।

```ts fileName="intlayer.config.ts"
content: [{ code: "../../packages/design-system/src/**" }],
```

design system के components के बगल की `.content` फ़ाइलें भी पढ़ी जाती हैं, और compiler उनका content उन्हीं के बगल में extract करता है। इंस्टॉल किया गया package भी इसी तरह काम करता है: `{ code: "@my-org/design-system/dist/**" }`। `dist` या `node_modules` में compile की गई `.content` फ़ाइलें नहीं पढ़ी जातीं, इसलिए कोई dictionary दो बार declare नहीं होती।

## Extension बदलें

पूरे प्रोजेक्ट को कवर करने वाले rule के साथ अपनी content फ़ाइलों का नाम `.content.ts` के बजाय `.i18n.ts` रखें:

```ts fileName="intlayer.config.ts"
content: [
  {
    code: "**/*",
    content: ({ componentName }) => `./${componentName}.i18n.ts`,
  },
],
```

यह rule डिफ़ॉल्ट व्यवहार की जगह लेता है: हर `.i18n.*` फ़ाइल पढ़ी जाती है (`.i18n.ts`, `.i18n.json`, `.i18n.md`…), compiler `.i18n.ts` फ़ाइलें लिखता है, और `.content.*` फ़ाइलें अब नहीं पढ़ी जातीं। इसे जोड़ते समय मौजूदा फ़ाइलों का नाम बदलें।

`src/shop/**` जैसे सीमित `code` के साथ, उस फ़ोल्डर की `.i18n.*` फ़ाइलें प्रोजेक्ट की `.content.*` फ़ाइलों के अलावा पढ़ी जाती हैं।

जिस rule का path `.json` या `.po` पर ख़त्म होता है, वह message फ़ाइलें बताता है, extension से पहले चाहे कुछ भी हो, सिवाय `.content.json` के, जो content फ़ाइल ही रहती है: `./{{key}}.i18n.json` में सिर्फ़ messages होते हैं। Format खुला छोड़ने के लिए `./{{fileName}}.i18n.{{format}}` लिखें।

## फ़ाइलें बाहर रखें

`exclude` उन paths की सूची है जिन्हें rule अपने कोड और अपने content से बाहर रखता है। इसके बिना डिफ़ॉल्ट सूची लागू होती है।

```ts fileName="intlayer.config.ts"
content: [
  // बाकी प्रोजेक्ट
  { exclude: ["**/node_modules/**", "**/*.stories.*"] },
  // design system डिफ़ॉल्ट सूची रखता है
  { code: "../../packages/design-system/src/**" },
],
```

- `exclude` सेट करने पर उस rule की डिफ़ॉल्ट सूची बदल जाती है।
- `code` के बिना वाले rules तय करते हैं कि बाकी प्रोजेक्ट क्या बाहर रखता है।
- `.gitignore` की तरह, नाम (`generated`) किसी भी गहराई पर लागू होता है, और path (`src/legacy/**`) प्रोजेक्ट के root से।
- जिस फ़ोल्डर से `code` या `content` का glob शुरू होता है, वह बाहर रखे गए फ़ोल्डर के अंदर होने पर भी पढ़ा जाता है (`node_modules/@my-org/ui`)। बहिष्करण उसके नीचे लागू होते हैं।
- जब कई rules किसी फ़ाइल से मेल खाते हैं, तो सबसे सटीक rule लागू होता है और उसका `exclude` तय करता है। कोई अधिक व्यापक rule, या बाकी प्रोजेक्ट, उस फ़ाइल को वापस नहीं लाता जिसे वह बाहर रखता है।
- किसी फ़ोल्डर को अलग से संभालने के लिए उसे उसका अपना rule दें: `{ code: "src/**", exclude: ["src/admin"] }` के साथ `{ code: "src/admin/public/**" }` जोड़ने पर वह फ़ोल्डर वापस आ जाता है।
- `code` में `!` patterns स्वीकार नहीं हैं: उन paths को `exclude` में लिखें।

## स्वीकृत रूप

| आप लिखते हैं                 | Intlayer पढ़ता है       |
| ------------------------- | --------------------- |
| कुछ नहीं                    | डिफ़ॉल्ट व्यवहार         |
| `{ format: 'next-intl' }` | एक rule               |
| `[{ … }, { … }]`          | कई rules              |
| `[]`                      | केवल `.content.*` फ़ाइलें |

किसी प्रोजेक्ट का `content` उसके [preset](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md) वाले की जगह लेता है। उसे बढ़ाने के लिए, preset import करें और उसका array spread करें।

## Rule fields

| Field       | विवरण                                                                                                                                 | डिफ़ॉल्ट                            |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| `code`      | उन components का glob (या globs की सूची) जिनका extracted content इस rule का पालन करता है। यह प्रोजेक्ट के बाहर या किसी package में हो सकता है। | कोई नहीं: rule केवल पढ़ा जाता है      |
| `content`   | Content का path या glob।                                                                                                              | `format` की परंपरा                 |
| `fill`      | AI अनुवाद कहाँ जाते हैं। `false` rule के लिए या किसी एक locale के लिए fill बंद करता है।                                                        | `content`, या वही फ़ाइल            |
| `key`       | Dictionary key, जैसे `` ({ key }) => `shop-${key}` `` या `'common'`।                                                                    | Component के नाम के अनुसार           |
| `format`    | वह लाइब्रेरी जिसके लिए फ़ाइलें लिखी जाती हैं: `next-intl`, `react-intl`, `i18next`, `vue-i18n`, `lingui`, `icu`, `po`, `intlayer`।            | `intlayer`                        |
| `locale`    | उस फ़ाइल का locale जिसके path में `{{locale}}` नहीं है।                                                                                     | `defaultLocale`                   |
| `readOnly`  | इन फ़ाइलों को कभी फिर से न लिखें। तब अनुवादों को एक `fill` path चाहिए।                                                                       | `false`                           |
| `priority`  | जब कई स्रोत एक ही key declare करते हैं तो merge का क्रम।                                                                                   | `0`                               |
| `name`      | Logs और Studio में स्रोत का नाम।                                                                                                         | `content source 1`: उसकी position |
| `splitKeys` | फ़ाइल की हर top-level key अलग dictionary है या नहीं। `'key-prefix'` Lingui ids को पहले segment से बाँटता है।                                 | `format` की परंपरा                 |
| `exclude`   | rule के कोड और content से बाहर रखे गए paths। इसे सेट करने पर डिफ़ॉल्ट सूची बदल जाती है।                                                         | `node_modules`, builds, tests     |

## Paths और variables

Path एक function या `{{variable}}` template होता है। दोनों बराबर हैं। TypeScript में function बेहतर है: variables typed होते हैं।

<Tabs>
  <Tab label="Function (TypeScript)">

```ts
content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
```

  </Tab>
  <Tab label="Template (JSON, JavaScript)">

```json
"content": "/locales/{{locale}}/{{key}}.json"
```

  </Tab>
</Tabs>

`src/pages/home/HeroBanner.tsx` के लिए values:

| Variable             | Value            | `key` में |
| -------------------- | ---------------- | ------- |
| `componentName`      | `HeroBanner`     | हाँ      |
| `fileName`           | `heroBanner`     | हाँ      |
| `key`                | `hero-banner`    | हाँ      |
| `componentDirPath`   | `src/pages/home` | हाँ      |
| `componentFileName`  | `HeroBanner`     | हाँ      |
| `componentExtension` | `.tsx`           | हाँ      |
| `componentFormat`    | `ts`             | हाँ      |
| `locale`             | `fr`             | नहीं     |
| `extension`          | `.content.ts`    | नहीं     |
| `format`             | `ts`             | नहीं     |

`format: 'i18next'` के साथ, templates `{{lng}}` और `{{ns}}` भी स्वीकार करते हैं।

Path कहाँ से शुरू होता है:

| Path शुरू होता है | `code` वाला rule   | `code` के बिना rule |
| -------------- | ------------------ | ------------------ |
| `./`, `../`    | Component का फ़ोल्डर | प्रोजेक्ट root        |
| `/` या कुछ नहीं  | प्रोजेक्ट root        | प्रोजेक्ट root        |

Message फ़ाइल के path function को केवल अपने variables interpolate करने चाहिए: Intlayer फ़ाइल path से key वापस पढ़ता है।

## जब rules overlap करें

Rules का क्रम मायने नहीं रखता: सबसे सटीक लागू होता है। Intlayer क्रम से तुलना करता है: literal segments की संख्या, literal characters की संख्या, फिर सबसे कम `**` और wildcards।

| फ़ाइल                      | Rules                                                 | लागू                       |
| ------------------------- | ----------------------------------------------------- | ------------------------- |
| `src/pages/home/Hero.tsx` | `src/**/*.tsx`, `src/pages/home/**/*.tsx`             | `src/pages/home/**/*.tsx` |
| `src/components/Hero.tsx` | `src/components/**/*.tsx`, `src/components/Hero.tsx`  | `src/components/Hero.tsx` |
| `locales/fr/home.json`    | `…/{{locale}}/{{key}}.json`, `…/{{locale}}/home.json` | `…/{{locale}}/home.json`  |

जब दो rules बिल्कुल बराबर सटीक हों, तो आखिरी वाला लागू होता है और Intlayer warning देता है। यह देखने के लिए कि किसी फ़ाइल पर कौन सा rule लागू होता है और क्यों:

```bash
npx intlayer config explain src/pages/home/Hero.tsx
```

## Formats

`format` message syntax, फ़ाइलों को dictionaries में बाँटने का तरीका और डिफ़ॉल्ट path तय करता है:

| `format`                  | Syntax         | एक dictionary है                                                        | `content` डिफ़ॉल्ट                       |
| ------------------------- | -------------- | ---------------------------------------------------------------------- | -------------------------------------- |
| कोई नहीं, `.content.*`     | intlayer       | एक फ़ाइल                                                                | `./{{fileName}}.content.ts`            |
| `next-intl` (और use-intl) | ICU            | एक top-level key                                                       | `/messages/{{locale}}.json`            |
| `react-intl`              | ICU            | id का पहला segment                                                     | `/src/i18n/{{locale}}.json`            |
| `i18next` (react-, next-) | i18next        | एक फ़ाइल (namespace)                                                    | `/src/locales/{{locale}}/{{key}}.json` |
| `vue-i18n` (और Nuxt)      | vue-i18n       | `{{key}}` होने पर एक फ़ाइल, वरना एक top-level key                        | `/locales/{{locale}}/{{key}}.json`     |
| `lingui`                  | ICU या gettext | पूरा catalog                                                            | `/src/locales/{{locale}}/{{key}}.po`   |
| `icu`, `po`               | ICU, gettext   | `{{key}}` होने पर एक फ़ाइल, वरना एक top-level key (`icu`) या फ़ाइल (`po`) | कोई नहीं: `content` सेट करें               |

किसी लाइब्रेरी के नाम वाला format एक अनुबंध है: लाइब्रेरी Intlayer द्वारा लिखी फ़ाइलें Intlayer के बिना पढ़ती है, गायब अनुवाद गायब ही रहता है ताकि लाइब्रेरी का fallback लागू हो, और कोई Intlayer metadata नहीं जोड़ा जाता।

Message फ़ाइलें TypeScript या JavaScript में भी लिखी जा सकती हैं, default export या एक अकेले export किए गए object के रूप में:

```ts
content: {
  format: "next-intl",
  content: ({ locale }) => `/messages/${locale}.ts`,
},
```

Intlayer फ़ाइल में लिखे messages को edit करता है और बाकी code को वैसा ही रखता है: imports, types, `as const`, comments। Path में locale होना चाहिए, या rule में `locale` set होना चाहिए। जो messages फ़ाइल import या compute करती है, वे पढ़े जाते हैं, लेकिन उन्हें बदलना error है: rule को उन फ़ाइलों पर point करें जिनमें वे लिखे हैं, जैसे `/messages/${locale}/${key}.ts`, जहाँ हर `index.ts` छोड़ दी जाती है।

जो content लाइब्रेरी नहीं पढ़ सकती, वह error देता है और कभी अनुमान से नहीं लिखा जाता। Intlayer dictionary, field और एक विकल्प बताता है। हर लाइब्रेरी के साथ खुद जाँचा गया:

| Content                               | ICU (next-intl, react-intl) | Lingui                    | vue-i18n | i18next |
| ------------------------------------- | --------------------------- | ------------------------- | -------- | ------- |
| Text, `insert()`, `md()`              | हाँ                          | हाँ                        | हाँ       | हाँ      |
| Tags वाला `html()`                    | हाँ (rich text)              | हाँ (raw, `<Trans>` के लिए) | हाँ       | हाँ      |
| Attributes वाला `html()`              | नहीं                         | हाँ                        | हाँ       | हाँ      |
| `count` पर `plural()`                 | हाँ                          | हाँ                        | हाँ       | हाँ      |
| Literal `#` वाला `plural()`           | हाँ                          | नहीं                       | हाँ       | हाँ      |
| किसी दूसरे variable पर `plural()`       | हाँ                          | हाँ                        | हाँ       | नहीं     |
| सटीक संख्याओं वाला `enu()`               | हाँ                          | हाँ                        | हाँ       | नहीं     |
| Ranges (`<=3`) वाला `enu()`, `cond()` | नहीं                         | नहीं                       | नहीं      | नहीं     |
| `gender()`, `select()`                | हाँ                          | हाँ                        | नहीं      | हाँ      |
| किसी field का `nest()`                | नहीं                         | नहीं                       | नहीं      | हाँ      |
| `plural()` के आसपास text (array)       | हाँ                          | हाँ                        | नहीं      | नहीं     |
| Numbers, booleans                     | नहीं                         | नहीं                       | नहीं      | हाँ      |

Extracted text को target syntax के लिए escape किया जाता है (ICU में `{`, `}`, `'`, `<`, vue-i18n में `{`, `}`, `@`, `|`)। i18next में `{{` और `$t(` के लिए कोई escape नहीं है: extraction वहीं रुक जाता है और `intlayer-ignore-next-line` comment का सुझाव देता है।

## Recipes

<Tabs>
  <Tab label="मौजूदा लाइब्रेरी">

अपनी लाइब्रेरी की message फ़ाइलें जैसी हैं वैसी रखें। Format का डिफ़ॉल्ट path लागू होता है:

```ts
content: { format: "next-intl" },
```

  </Tab>
  <Tab label="कस्टम path">

```ts
content: {
  format: "i18next",
  content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
},
```

i18next का `loadPath` एक URL है: `/locales/…` अक्सर फ़ाइल `/public/locales/…` होती है।

  </Tab>
  <Tab label="धीरे-धीरे migration">

मौजूदा फ़ाइलें बनी रहती हैं, नया कोड `.content` फ़ाइलों में जाता है:

```ts
content: [
  { format: "i18next" },
  {
    code: "src/features/**/*.tsx",
    content: ({ fileName }) => `./${fileName}.content.ts`,
  },
],
```

  </Tab>
  <Tab label="next-intl में extract करें">

Compiler हर component को `messages/{{locale}}.json` में एक key के रूप में लिखता है:

```ts
content: { code: "src/**/*.tsx", format: "next-intl" },
```

  </Tab>
</Tabs>

और मामले:

```ts
// हर क्षेत्र के लिए एक JSON, फिर भी bundle में हर component के लिए एक dictionary
content: [
  {
    code: "src/components/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/common.json`,
  },
  {
    code: "src/pages/home/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/home.json`,
  },
],

// Extraction के साथ Lingui, id के पहले segment से split
content: { code: "src/**/*.tsx", format: "lingui", splitKeys: "key-prefix" },

// हर component के बगल में हर locale के लिए एक JSON
content: {
  code: "src/**/*.tsx",
  content: ({ locale, componentName }) => `./${locale}/${componentName}.json`,
},

// Read-only स्रोत, अनुवाद कहीं और लिखे जाते हैं
content: {
  content: ({ key }) => `/vendor/en/${key}.json`,
  readOnly: true,
  fill: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},

// .content फ़ाइलें कहाँ खोजी जाएँ यह सीमित करें (v9 का `contentDir`)
content: [
  { content: "/src/**/*.content.*" },
  { content: "@my-company/design-system/**/*.content.*" },
],
```

## Content कहाँ लिखा जाता है

हर लेखक (compiler, `intlayer extract`, `intlayer fill`, `intlayer pull`, visual editor और VS Code extension) एक ही नियमों का पालन करता है:

- मौजूदा key उसी फ़ाइल में वापस लिखी जाती है जो उसे declare करती है;
- किसी component से extract की गई नई key उसके सबसे सटीक rule के `content` में जाती है;
- अनुवाद `.content` फ़ाइल के `fill` में जाते हैं, फिर rule के `fill` में, फिर `content` में अगर वह `{{locale}}` पर निर्भर है, वरना उसी फ़ाइल में।

फ़ाइलें अपना key क्रम, flat या nested आकार, indentation, `$schema` और comments बनाए रखती हैं। साझा फ़ाइल में, केवल बदली हुई keys फिर से लिखी जाती हैं।

## v9 से migration

एक command से packages अपग्रेड करें और TypeScript, JavaScript या JSON configuration migrate करें:

```bash
npx intlayer@latest upgrade
```

अगर आपके packages पहले से v10 पर हैं, तो `npx intlayer config migrate` केवल configuration migrate करता है। `content` के बिना configuration को किसी rule की ज़रूरत नहीं: डिफ़ॉल्ट रूप से सभी `.content.*` फ़ाइलें पढ़ी जाती हैं।

| v9                               | v10                                             |
| -------------------------------- | ----------------------------------------------- |
| `content.contentDir`             | `code` के बिना, glob वाला rule                   |
| `content.fileExtensions`         | हटाया गया: सभी extensions पढ़े जाते हैं              |
| `content.codeDir`                | `code` वाला rule, जैसे `{ code: '../ui/src/**' }` |
| `content.excludedPath`           | rules का `exclude`                              |
| `content.watch`, `formatCommand` | `build.watch`, `build.formatCommand`            |
| `compiler.output`                | `{ code: '**/*', content }`                     |
| `compiler.dictionaryKeyPrefix`   | `` key: ({ key }) => `prefix-${key}` ``         |
| `compiler.noMetadata`            | हटाया गया: message फ़ाइलों में metadata नहीं होता    |
| `dictionary.fill`                | rule का `fill`                                  |
| `syncJSON({ source, format })`   | `{ content, format }`                           |
| `syncPO({ source })`             | `.po` path वाला `{ content }`                   |
| `loadJSON`, `loadPO`             | `{ content, readOnly: true }`                   |
| Plugin का `location`             | `name`                                          |

Sync plugins v10 में अब भी काम करते हैं, एक warning के साथ, और भविष्य के किसी संस्करण में हटा दिए जाएँगे। [v10 release notes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/releases/v10.md) देखें।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या Intlayer compiler extract की गई strings को next-intl या i18next JSON files में लिख सकता है?">

हाँ। `code` glob और library के `format` के साथ एक content rule जोड़ें, जैसे `content: { code: "src/**/*.tsx", format: "next-intl" }`। तब compiler और `intlayer extract` उन components की strings उस library की message files में लिखते हैं, जिन्हें वह Intlayer के बिना भी पढ़ सकती है। `code` glob के बिना उनमें कुछ extract नहीं होता।

</Question>

<Question title="Intlayer को stories या legacy folder scan करने से कैसे रोकें?">

उन्हें rule के `exclude` field में list करें। `exclude` set करने से default list replace हो जाती है, इसलिए जिन defaults की अब भी ज़रूरत है उन्हें दोबारा लिखें, जैसे `node_modules`, build folders और test files:

```ts
content: [
  { exclude: ["**/node_modules/**", "**/dist/**", "**/*.stories.*", "src/legacy/**"] },
],
```

</Question>

<Question title="content rule जोड़ने के बाद मेरी .content.ts files ignore क्यों हो रही हैं?">

जो rule पूरे project को cover करता है और कोई दूसरा extension बताता है, जैसे `code: "**/*"` के साथ `./${componentName}.i18n.ts`, वह default behavior को replace कर देता है, इसलिए `.content.*` files अब पढ़ी नहीं जातीं। उनका नाम बदलें, या `code` glob को एक folder तक सीमित करें। अपने rules का `exclude` भी check करें, और `npx intlayer config explain <file>` चलाकर देखें कि कौन सा rule लागू होता है।

</Question>

</FAQ>

## संबंधित

- [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)
- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md)
- [Auto fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/autoFill.md)
- [Compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat)
