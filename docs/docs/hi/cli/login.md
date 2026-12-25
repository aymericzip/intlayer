---
createdAt: 2025-12-16
updatedAt: 2026-12-25
priority: 5
title: "intlayer login: Studio में लॉग इन करें"
description: "Intlayer CLI के `login` कमांड का उपयोग करके Intlayer Studio के साथ प्रमाणीकृत होने और एक्सेस क्रेडेंशियल प्राप्त करने का तरीका जानें।"
keywords:
  - CLI
  - Login
  - Authentication
  - Studio
  - Intlayer
  - Credentials
slugs:
  - doc
  - concept
  - cli
  - login
author: aymericzip
---

# Intlayer CLI लॉगिन कमांड

## विवरण

`login` कमांड CLI को Intlayer Studio के साथ प्रमाणीकृत करता है। यह आपका डिफ़ॉल्ट ब्राउज़र खोलता है, जहाँ आप 2 घंटे का session token बनाते हैं या कोई access key (Client ID और Client Secret) चुनते हैं।

## उपयोग

```bash packageManager="npm"
npx intlayer login [options]
```

```bash packageManager="yarn"
yarn intlayer login [options]
```

```bash packageManager="pnpm"
pnpm intlayer login [options]
```

```bash packageManager="bun"
bun x intlayer login [options]
```

या

```bash
intlayer login [options]
```

## विकल्प

### `--studio-url <url>`

प्रमाणीकरण के लिए कनेक्ट करने हेतु Intlayer Studio का URL निर्दिष्ट करें।

- **प्रकार**: `string`
- **डिफ़ॉल्ट**: `studio.url` में कॉन्फ़िगर किया गया मान या `https://studio.intlayer.org`
- **उदाहरण**:

```bash packageManager="npm"
npx intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://studio.intlayer.org
```

### कॉन्फ़िगरेशन विकल्प

आप सामान्य कॉन्फ़िगरेशन विकल्प भी उपयोग कर सकते हैं:

- `--env-file <path>`: पर्यावरण फ़ाइल का पथ
- `-e, --env <env>`: निष्पादन पर्यावरण
- `--base-dir <dir>`: प्रोजेक्ट की बेस डायरेक्टरी
- `--verbose`: विस्तृत आउटपुट सक्षम करें (डिफ़ॉल्ट: true)
- `--prefix <prefix>`: लॉग के लिए उपसर्ग

## यह कैसे काम करता है

1. **स्थानीय सर्वर शुरू**: कमांड Studio से क्रेडेंशियल प्राप्त करने के लिए एक रैंडम पोर्ट पर स्थानीय HTTP सर्वर शुरू करता है
2. **ब्राउज़र खोलना**: यह कमांड स्वचालित रूप से आपका डिफ़ॉल्ट ब्राउज़र Studio लॉगिन URL में खोलता है
3. **प्रमाणीकरण**: अपने Intlayer खाते से साइन इन करें, organization और project चुनें, फिर 2 घंटे का session token या access key चुनें
4. **क्रेडेंशियल प्राप्ति**: लोकल सर्वर को Studio से आपका चयन मिलता है। session token समाप्त होने तक `.intlayer/tmp/cli-session.json` में सहेजा जाता है
5. **निर्देश**: access key के साथ, टर्मिनल और ब्राउज़र पेज दिखाते हैं कि आपके प्रोजेक्ट में क्या जोड़ना है

## आउटपुट

session token के साथ, कमांड उसकी समाप्ति तिथि प्रिंट करता है। access key के साथ, यह प्रदर्शित करता है:

1. **प्राप्त क्रेडेंशियल** (Client ID और Client Secret)
2. **`.env` फ़ाइल के लिए निर्देश**:

```bash
INTLAYER_CLIENT_ID=your_client_id
INTLAYER_CLIENT_SECRET=your_client_secret
```

3. **Intlayer कॉन्फ़िगरेशन फ़ाइल के लिए निर्देश**:

```typescript
{
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  editor: {
    enabled: true,
  },
  studio: {
    url: 'https://studio.intlayer.org',
  },
}
```

## एक्सेस की को सुरक्षित रखना

**access key** एक `clientId` / `clientSecret` pair है, जिसे हर प्रमाणित कमांड (`push`, `pull`, `fill`, `configuration push`, `live`, …) प्रमाणीकरण के लिए उपयोग करता है। आप इसे `intlayer login` के दौरान बनाते या चुनते हैं।

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

> **`clientSecret` एक server-side credential है।** यह पूर्ण project-scoped API access देता है, आपकी dictionaries, आपके project और आपके organization को पढ़ने और लिखने के लिए। इसे `.env` (git-ignored) में या अपने CI secret store में रखें, और कभी भी इसे configuration file में inline न करें।

Intlayer इसे केवल दस्तावेज़ित करने के बजाय लागू करता है:

- `clientSecret` को **अपने bundler द्वारा inlined किए जाने वाले configuration से हटा दिया जाता है**, इसलिए यह कोई भी framework integration चाहे जो भी हो, browser bundle तक नहीं पहुंच सकता। यह केवल server-side, runtime में, environment से पढ़ा जाता है।
- `clientId` अलग है: यह **public** project key है, ship करने के लिए सुरक्षित है, और [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/analytics.md#configuration) द्वारा एक short-lived, ingest-only token प्राप्त करने के लिए उपयोग किया जाता है।

`clientId` को comment out करना हर प्रमाणित behavior को disable करने के लिए पर्याप्त है (remote dictionary fetching, Studio access, analytics) भले ही environment variables अभी भी परिभाषित हों।

CI pipelines के लिए, `--ci` फ़्लैग को प्राथमिकता दें, जो एकल run की अवधि के लिए credentials को inject करता है उन्हें persist करने के बजाय।

## मैनुअल कॉन्फ़िगरेशन

यदि ब्राउज़र स्वचालित रूप से नहीं खुलता है, तो आप टर्मिनल में दिखाई गई URL को मैन्युअली खोल सकते हैं।

## उदाहरण

### कस्टम Studio URL के साथ लॉगिन

```bash packageManager="npm"
npx intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://custom-cms.example.com
```

### विशिष्ट एनवायरनमेंट फ़ाइल के साथ लॉगिन

```bash packageManager="npm"
npx intlayer login --env-file .env.production
```

```bash packageManager="yarn"
yarn intlayer login --env-file .env.production
```

```bash packageManager="pnpm"
pnpm intlayer login --env-file .env.production
```

```bash packageManager="bun"
bun x intlayer login --env-file .env.production
```

### विस्तृत मोड में लॉगिन

```bash packageManager="npm"
npx intlayer login --verbose
```

```bash packageManager="yarn"
yarn intlayer login --verbose
```

```bash packageManager="pnpm"
pnpm intlayer login --verbose
```

```bash packageManager="bun"
bun x intlayer login --verbose
```

## समस्या निवारण

### ब्राउज़र नहीं खुलता

यदि ब्राउज़र स्वचालित रूप से नहीं खुलता है, तो टर्मिनल में दिखाई गई URL को कॉपी कर अपने ब्राउज़र में मैन्युअली खोलें।

### कनेक्शन समस्याएँ

यदि आप कनेक्शन समस्याओं का सामना कर रहे हैं, तो जांचें:

1. कि Studio URL सही है
2. कि आपका इंटरनेट कनेक्शन सही ढंग से काम कर रहा है
3. कि कोई फ़ायरवॉल कनेक्शन को ब्लॉक नहीं कर रहा है

### क्रेडेंशियल प्राप्त नहीं हुए

यदि क्रेडेंशियल प्राप्त नहीं हुए:

1. सुनिश्चित करें कि आपने ब्राउज़र में प्रमाणीकरण प्रक्रिया पूरा की है
2. सत्यापित करें कि लोकल पोर्ट अवरुद्ध नहीं है
3. कमांड को पुनः चलाएँ

## अगले कदम

लॉगिन पूरा करने के बाद:

1. क्रेडेंशियल को अपनी `.env` फ़ाइल में जोड़ें
2. क्रेडेंशियल के साथ अपनी `intlayer.config.*` फ़ाइल कॉन्फ़िगर करें
3. डिक्शनरी प्रबंधित करने के लिए CLI कमांड का उपयोग करें:
   - [`npx intlayer push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/push.md)
   - [`npx intlayer pull`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/pull.md)
   - [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md)

## इन्हें भी देखें

- [CLI दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)
- [Intlayer कॉन्फ़िगरेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)
