---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer live: रनटाइम पर Studio कंटेंट सिंक"
description: "Intlayer Live Content से Studio में किए बदलाव बिना दोबारा बिल्ड या डिप्लॉय किए चल रहे ऐप में लागू करें।"
keywords:
  - लाइव सिंक
  - Studio
  - रनटाइम
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - live
author: aymericzip
---

# Live Content कमांड्स

Live Content, Studio के content बदलावों को बिना rebuild या redeploy के runtime पर आपके ऐप में लागू करता है। अपडेट एक Live Content सर्वर को stream किए जाते हैं, जो ऐप द्वारा पढ़े जाने वाले dictionaries को refresh करता है। [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) देखें।

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

```json fileName="package.json"
"scripts": {
  "intlayer:live:start": "npx intlayer live --with 'next dev --turbopack'"
}
```

`intlayer live` आपके ऐप के आगे (`npx intlayer live 3000:4143 --with 'next start'`) या अपने अलग port पर (`npx intlayer live --with 'next start'`) चलता है। [दोनों setups के schemas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/live-sync.md) और [यह कैसे जाँचें कि यह काम कर रहा है](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/live-sync.md) देखें।

## तर्क:

- **`[ports]`**: Public port और आपके ऐप का port, जैसे `3000:4143`। `intlayer live` पहले port पर आपका ऐप और live routes serve करता है। [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/live-sync.md) देखें।

- **`--with`**: आपका ऐप शुरू करने वाली command। ऐप रुकने पर `intlayer live` भी उसी exit code के साथ रुकता है।

  > उदाहरण: `npx intlayer live 3000:4143 --with 'next start'`

- **`--snapshot <path>`**: दो runs के बीच Studio content रखने वाली फ़ाइल। Studio तक पहुँच न होने पर startup पर यही serve होती है, और build से पुरानी होने पर अनदेखी की जाती है।

  > उदाहरण: `npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'`

**कॉन्फ़िगरेशन विकल्प:**

- **`--base-dir`**: परियोजना के लिए बेस डायरेक्टरी निर्दिष्ट करें। intlayer कॉन्फ़िगरेशन प्राप्त करने के लिए, कमांड बेस डायरेक्टरी में `intlayer.config.{ts,js,json,cjs,mjs}` फ़ाइल खोजेगा।

- **`--no-cache`**: कैश को अक्षम करें।

  > उदाहरण: `npx intlayer live --no-cache`

- **`--ci`**: मोनोरेपो के हर Intlayer प्रोजेक्ट में कमांड चलाता है (प्रोजेक्ट डायरेक्टरी से चलाने पर केवल वर्तमान प्रोजेक्ट में)। प्रति-प्रोजेक्ट क्रेडेंशियल `INTLAYER_PROJECT_CREDENTIALS` के माध्यम से इंजेक्ट किए जा सकते हैं, जो प्रोजेक्ट पाथ को `{ "clientId", "clientSecret" }` से मैप करने वाला JSON ऑब्जेक्ट है।

  > उदाहरण: `npx intlayer live --ci`

**लॉग विकल्प:**

- **`--verbose`**: डिबगिंग के लिए विस्तृत लॉगिंग सक्षम करें। (CLI का उपयोग करते समय डिफ़ॉल्ट रूप से true)
