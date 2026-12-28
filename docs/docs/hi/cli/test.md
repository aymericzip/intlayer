---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: गायब अनुवादों का परीक्षण करें
description: अपने शब्दकोशों में गायब अनुवादों का परीक्षण और पहचान करना सीखें।
keywords:
  - परीक्षण
  - गायब अनुवाद
  - CLI
  - Intlayer
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - test
author: aymericzip
---

# गायब अनुवादों का परीक्षण करें

```bash packageManager="npm"
npx intlayer content test
```

```bash packageManager="yarn"
yarn intlayer content test
```

```bash packageManager="pnpm"
pnpm intlayer content test
```

```bash packageManager="bun"
bun x intlayer content test
```

<iframe title="आपकी i18n JSON फ़ाइलें, AI द्वारा जाँची और भरी गईं" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## उपनाम:

- `npx intlayer test`

हर configured locale में छूटे अनुवादों को dictionary key के अनुसार सूचीबद्ध करता है। कोई required locale न होने पर code 1 के साथ exit करता है।

## उदाहरण आउटपुट:

```bash
pnpm intlayer content test
Missing translations:
 - home-page                      - tr         - src/components/HomePage/homePage.content.ts
 - server-component               - es, tr     - src/components/ServerComponent/serverComponent.content.ts
 - client-component               - pl, tr     - src/components/ClientComponent/clientComponent.content.ts
Locales: en, ru, ja, fr, ko, zh, es, de, ar, it, en-GB, pt, hi, tr, pl
Required locales: en
Missing locales: pl, tr, es
Missing required locales: -
Total missing locales: 3
Total missing required locales: 0
```

## तर्क:

**कॉन्फ़िगरेशन विकल्प:**

- **`--env`**: पर्यावरण निर्दिष्ट करें (जैसे, `development`, `production`)।
- **`--env-file [envFile]`**: वेरिएबल्स लोड करने के लिए एक कस्टम पर्यावरण फ़ाइल प्रदान करें।
- **`--base-dir`**: प्रोजेक्ट के लिए बेस डायरेक्टरी निर्दिष्ट करें।

  > उदाहरण: `npx intlayer content test --base-dir ./src --env-file .env.production.local`

- **`--no-cache`**: कैश को अक्षम करें।

  > उदाहरण: `npx intlayer test --no-cache`

- **`--ci`**: मोनोरेपो के हर Intlayer प्रोजेक्ट में कमांड चलाता है (प्रोजेक्ट डायरेक्टरी से चलाने पर केवल वर्तमान प्रोजेक्ट में)। प्रति-प्रोजेक्ट क्रेडेंशियल `INTLAYER_PROJECT_CREDENTIALS` के माध्यम से इंजेक्ट किए जा सकते हैं, जो प्रोजेक्ट पाथ को `{ "clientId", "clientSecret" }` से मैप करने वाला JSON ऑब्जेक्ट है।

  > उदाहरण: `npx intlayer test --ci`

**तैयारी विकल्प:**

- **`--build`**: टेस्ट करने से पहले शब्दकोशों का निर्माण करें ताकि सामग्री अद्यतित रहे। True से निर्माण ज़बरदस्ती होगा, false से निर्माण छोड़ दिया जाएगा, undefined से निर्माण के कैश का उपयोग करने की अनुमति मिलेगी।

**लॉग विकल्प:**

- **`--verbose`**: डिबगिंग के लिए विस्तृत लॉगिंग सक्षम करें। (CLI का उपयोग करते समय डिफ़ॉल्ट रूप से true)

  > उदाहरण: `npx intlayer content test --verbose`

## उदाहरण:

```bash packageManager="npm"
npx intlayer content test --verbose
```

```bash packageManager="yarn"
yarn intlayer content test --verbose
```

```bash packageManager="pnpm"
pnpm intlayer content test --verbose
```

```bash packageManager="bun"
bun x intlayer content test --verbose
```
