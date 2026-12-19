---
createdAt: 2024-08-11
updatedAt: 2026-12-19
priority: 5
title: "intlayer configuration: कॉन्फ़िग पढ़ें और भेजें"
description: "Intlayer CLI से अपना रिज़ॉल्व हुआ कॉन्फ़िगरेशन देखें और Intlayer CMS पर भेजें, ताकि डैशबोर्ड और प्रोजेक्ट सिंक रहें।"
keywords:
  - कॉन्फ़िगरेशन
  - कॉन्फ़िग
  - CLI
  - Intlayer
  - CMS
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`configuration migrate` कमांड जोड़ी गई"
author: aymericzip
---

# कॉन्फ़िगरेशन प्रबंधित करें

## कॉन्फ़िगरेशन प्राप्त करें

`configuration get` कमांड Intlayer के लिए वर्तमान कॉन्फ़िगरेशन प्राप्त करता है, विशेष रूप से locale सेटिंग्स। यह आपकी सेटअप की पुष्टि करने के लिए उपयोगी है।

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

`configuration push` कमांड आपकी कॉन्फ़िगरेशन को Intlayer CMS और संपादक पर अपलोड करता है। यह कदम Intlayer Visual Editor में दूरस्थ शब्दकोशों के उपयोग को सक्षम करने के लिए आवश्यक है।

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

- **`--env`**: पर्यावरण निर्दिष्ट करें (जैसे, `development`, `production`)।
- **`--env-file`**: वेरिएबल्स लोड करने के लिए एक कस्टम पर्यावरण फ़ाइल प्रदान करें।
- **`--base-dir`**: परियोजना के लिए बेस डायरेक्टरी निर्दिष्ट करें।
- **`--verbose`**: डिबगिंग के लिए विस्तृत लॉगिंग सक्षम करें। (CLI का उपयोग करते समय डिफ़ॉल्ट रूप से true)
- **`--no-cache`**: कैश को अक्षम करें।
- **`--ci`**: मोनोरेपो के हर Intlayer प्रोजेक्ट में कमांड चलाता है (प्रोजेक्ट डायरेक्टरी से चलाने पर केवल वर्तमान प्रोजेक्ट में)। प्रति-प्रोजेक्ट क्रेडेंशियल `INTLAYER_PROJECT_CREDENTIALS` के माध्यम से इंजेक्ट किए जा सकते हैं, जो प्रोजेक्ट पाथ को `{ "clientId", "clientSecret" }` से मैप करने वाला JSON ऑब्जेक्ट है।

कॉन्फ़िगरेशन को पुश करने से, आपकी परियोजना पूरी तरह से Intlayer CMS के साथ एकीकृत हो जाती है, जिससे टीमों के बीच निर्बाध शब्दकोश प्रबंधन सक्षम होता है।

## कॉन्फ़िगरेशन माइग्रेट करें

`configuration migrate` कमांड आपकी कॉन्फ़िगरेशन फ़ाइल की v9 keys को v10 में उनकी जगह पर ले जाती है: `editor` से `auth`, `cms` और `liveSync` में। यह फ़ाइल को वहीं संपादित करती है और हर वैल्यू को लिखे अनुसार रखती है, `process.env` रेफ़रेंस सहित। `npx intlayer upgrade` इसे आपके लिए चलाता है।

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

- **`--file`**: माइग्रेट करने के लिए कॉन्फ़िगरेशन फ़ाइल, बेस डायरेक्टरी के सापेक्ष, जैसे कोई preset (डिफ़ॉल्ट: `intlayer.config.*`)।
- **`--dry-run`**: फ़ाइल लिखे बिना स्थानांतरित होने वाली keys की सूची दिखाता है।
- **`--base-dir`**: परियोजना के लिए बेस डायरेक्टरी निर्दिष्ट करें।
