---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer configuration: कॉन्फ़िग पढ़ें और भेजें"
description: "Intlayer CLI से अपना रिज़ॉल्व हुआ कॉन्फ़िगरेशन देखें और Intlayer Studio पर भेजें, ताकि डैशबोर्ड और प्रोजेक्ट सिंक रहें।"
keywords:
  - कॉन्फ़िगरेशन
  - कॉन्फ़िग
  - CLI
  - Intlayer
  - Studio
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "`system` फ़ोल्डरों की जगह लेने वाले `system.dir` का दस्तावेज़ीकरण। `configuration migrate` में `codeDir` और `excludedPath` को content rules के `code` और `exclude` में बदलें। `configuration migrate` में `content`, `compiler`, `dictionary.fill` और sync plugins को content rules में बदलें, और `configuration explain` जोड़ें। `configuration migrate` कमांड जोड़ी गई"
author: aymericzip
---

# कॉन्फ़िगरेशन प्रबंधित करें

## कॉन्फ़िगरेशन प्राप्त करें

`configuration get` कमांड आपकी resolved Intlayer कॉन्फ़िगरेशन दिखाता है, जिसमें locale सेटिंग्स शामिल हैं। अपना सेटअप जाँचने के लिए इसका उपयोग करें।

```bash packageManager="npm"
npx intlayer configuration get
```

```bash packageManager="yarn"
yarn intlayer configuration get
```

```bash packageManager="pnpm"
pnpm intlayer configuration get
```

```bash packageManager="bun"
bun x intlayer configuration get
```

## उपनाम:

- `npx intlayer config get`
- `npx intlayer conf get`

## तर्क:

- **`--env`**: पर्यावरण निर्दिष्ट करें (जैसे, `development`, `production`)।
- **`--env-file`**: वेरिएबल्स लोड करने के लिए एक कस्टम पर्यावरण फ़ाइल प्रदान करें।
- **`--base-dir`**: परियोजना के लिए बेस डायरेक्टरी निर्दिष्ट करें।
- **`--verbose`**: डिबगिंग के लिए विस्तृत लॉगिंग सक्षम करें। (CLI का उपयोग करते समय डिफ़ॉल्ट रूप से true)
- **`--no-cache`**: कैश को अक्षम करें।
- **`--ci`**: मोनोरेपो के हर Intlayer प्रोजेक्ट में कमांड चलाता है (प्रोजेक्ट डायरेक्टरी से चलाने पर केवल वर्तमान प्रोजेक्ट में)। प्रति-प्रोजेक्ट क्रेडेंशियल `INTLAYER_PROJECT_CREDENTIALS` के माध्यम से इंजेक्ट किए जा सकते हैं, जो प्रोजेक्ट पाथ को `{ "clientId", "clientSecret" }` से मैप करने वाला JSON ऑब्जेक्ट है।

## कॉन्फ़िगरेशन पुश करें

`configuration push` कमांड आपकी कॉन्फ़िगरेशन को Intlayer Studio और संपादक पर अपलोड करता है, साथ में आपके feature flags और database tables भी, यदि हों। Intlayer Visual Editor में दूरस्थ शब्दकोशों का उपयोग करने के लिए यह आवश्यक है।

```bash packageManager="npm"
npx intlayer configuration push
```

```bash packageManager="yarn"
yarn intlayer configuration push
```

```bash packageManager="pnpm"
pnpm intlayer configuration push
```

```bash packageManager="bun"
bun x intlayer configuration push
```

## उपनाम:

- `npx intlayer config push`
- `npx intlayer conf push`

## तर्क:

- **`--env`**: पर्यावरण निर्दिष्ट करें (जैसे, `development`, `production`)। `--env staging` के साथ कॉन्फ़िगरेशन केवल `staging` [environment](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/projects.md#use-environments) पर सहेजा जाता है। डिफ़ॉल्ट रूप से प्रोजेक्ट स्वयं अपडेट होता है।
- **`--env-file`**: वेरिएबल्स लोड करने के लिए एक कस्टम पर्यावरण फ़ाइल प्रदान करें।
- **`--base-dir`**: परियोजना के लिए बेस डायरेक्टरी निर्दिष्ट करें।
- **`--verbose`**: डिबगिंग के लिए विस्तृत लॉगिंग सक्षम करें। (CLI का उपयोग करते समय डिफ़ॉल्ट रूप से true)
- **`--no-cache`**: कैश को अक्षम करें।
- **`--ci`**: मोनोरेपो के हर Intlayer प्रोजेक्ट में कमांड चलाता है (प्रोजेक्ट डायरेक्टरी से चलाने पर केवल वर्तमान प्रोजेक्ट में)। प्रति-प्रोजेक्ट क्रेडेंशियल `INTLAYER_PROJECT_CREDENTIALS` के माध्यम से इंजेक्ट किए जा सकते हैं, जो प्रोजेक्ट पाथ को `{ "clientId", "clientSecret" }` से मैप करने वाला JSON ऑब्जेक्ट है।
- **`--dry-run`**: Database table बदलावों को लागू किए बिना उनकी रिपोर्ट देता है। कॉन्फ़िगरेशन और feature flags पुश नहीं किए जाते।
- **`--force`**: असंगत table बदलाव लागू करता है। नए schema पर खरे न उतरने वाले records को invalid चिह्नित किया जाता है।

पुश करने के बाद आपका प्रोजेक्ट Intlayer Studio से जुड़ जाता है, और आपकी टीमें उसके शब्दकोश प्रबंधित कर सकती हैं।

## कॉन्फ़िगरेशन माइग्रेट करें

`configuration migrate` command आपकी configuration फ़ाइल की v9 keys को उनकी v10 जगह पर ले जाता है। यह फ़ाइल को उसी जगह संपादित करता है और हर value को वैसे ही रखता है जैसी वह लिखी गई थी, जिसमें `process.env` references और comments भी शामिल हैं। यह TypeScript, JavaScript और JSON फ़ाइलें (`.json`, `.jsonc`, `.json5`, `.intlayerrc`) पढ़ता है, और प्रोजेक्ट के अंदर के workspaces की फ़ाइलें भी migrate करता है।

v9 से अपग्रेड करते समय, इसके बजाय `npx intlayer@latest upgrade` चलाएँ: यह packages अपग्रेड करता है और फिर यह migration चलाता है।

- माइग्रेशन `cms` का नाम बदलकर `studio` और `liveSync` का नाम बदलकर `liveContent` कर देता है। अगर दोनों सेक्शन मौजूद हैं, तो वह उन्हें जस का तस छोड़ देता है ताकि आप उन्हें मर्ज कर सकें।
- `build.outputFormat` `system` में चला जाता है। `content`, `build` या `system` में मौजूद `codeDir` और `excludedPath` content rules के `code` और `exclude` बन जाते हैं: केवल प्रोजेक्ट के बाहर की कोड डायरेक्टरी rules बनती हैं, बाकी हटा दी जाती हैं क्योंकि प्रोजेक्ट हमेशा पढ़ा जाता है।
- `system` फ़ोल्डर (`dictionariesDir`, `mainDir`, `cacheDir`…) एक ही पैरेंट साझा करने पर `system.dir` बन जाते हैं, और डिफ़ॉल्ट मान पर छोड़े जाने पर हटा दिए जाते हैं।
- `editor` keys `auth`, `studio` और `liveContent` में चली जाती हैं।
- `content.contentDir`, `compiler.output`, `compiler.dictionaryKeyPrefix` और `dictionary.fill` [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) बन जाते हैं। `watch` और `formatCommand` `build` में चले जाते हैं।
- `syncJSON`, `syncPO`, `loadJSON` और `loadPO` plugins content rules बन जाते हैं, उनके imports हटा दिए जाते हैं, और हटाने वाले packages की सूची दिखाई जाती है। जब `next-intl`, `react-intl` या `lingui` में से केवल एक इंस्टॉल हो, तो `format: 'icu'` वही बन जाता है।
- जो बदला नहीं जा सकता, जैसे runtime पर गणना किया गया `contentDir`, वह अपनी जगह रहता है और कारण के साथ रिपोर्ट किया जाता है।

जिस configuration में `content` नहीं है, उसमें कुछ नहीं जोड़ा जाता: डिफ़ॉल्ट रूप से सभी `.content.*` फ़ाइलें पढ़ी जाती हैं। Command दोबारा चलाने से कुछ नहीं बदलता।

```bash packageManager="npm"
npx intlayer configuration migrate
```

```bash packageManager="yarn"
yarn intlayer configuration migrate
```

```bash packageManager="pnpm"
pnpm intlayer configuration migrate
```

```bash packageManager="bun"
bun x intlayer configuration migrate
```

## उपनाम:

- `npx intlayer config migrate`
- `npx intlayer conf migrate`

## तर्क:

- **`--file`**: Migrate करने वाली configuration फ़ाइल, base directory के सापेक्ष, जैसे कोई preset (डिफ़ॉल्ट: प्रोजेक्ट और उसके workspaces की configuration फ़ाइल)।
- **`--dry-run`**: फ़ाइल लिखे बिना बदलावों की सूची दिखाता है।
- **`--base-dir`**: परियोजना के लिए बेस डायरेक्टरी निर्दिष्ट करें।

## किसी फ़ाइल की व्याख्या

`configuration explain` command दिखाता है कि किसी component या content फ़ाइल पर कौन सा [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) लागू होता है, कौन से rules बाहर हुए और क्यों, और उसका content कहाँ जाता है। Rules क्रम से नहीं, सटीकता से चुने जाते हैं: जब दो rules overlap करें तो इसका उपयोग करें।

```bash packageManager="npm"
npx intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="yarn"
yarn intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="pnpm"
pnpm intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="bun"
bun x intlayer configuration explain src/pages/home/Hero.tsx
```

```text
src/pages/home/Hero.tsx (component)
Rules:
  ✓ content[1]: src/pages/home/**/*.tsx
  - content[0]: src/**/*.tsx (less precise)
  - fallback rule: **/* (the fallback rule applies last)
Dictionary key: hero
Content written to:
  locales/en/home.json (en)
  locales/fr/home.json (fr)
```

Message फ़ाइल के लिए, यह उसका rule, उसका message syntax, और हर top-level key dictionary है या नहीं, यह दिखाता है।

## तर्क:

- **`<file>`**: कोई component या content फ़ाइल, base directory के सापेक्ष।
- **`--base-dir`**: परियोजना के लिए बेस डायरेक्टरी निर्दिष्ट करें।
