---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer standalone: किसी भी पेज के लिए Intlayer"
description: "Intlayer और ज़रूरी पैकेज का एक JavaScript बंडल बनाएँ, उन पेजों के लिए जहाँ पैकेज मैनेजर या बंडलर नहीं है।"
keywords:
  - Standalone
  - बंडल
  - CLI
  - Intlayer
  - संपादक
  - Studio
slugs:
  - doc
  - concept
  - cli
  - standalone
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "`--ci` फ़्लैग जोड़ा गया"
  - version: 8.6.4
    date: 2026-03-31
    changes: "स्टैंडअलोन कमांड दस्तावेज़ीकरण प्रारंभ"
author: aymericzip
---

# स्टैंडअलोन बंडल (Standalone Bundle)

`standalone` कमांड Intlayer और आपके चुने पैकेजों को एक JavaScript फ़ाइल में बंडल करता है, उन पेजों के लिए जिनमें पैकेज मैनेजर या बंडलर नहीं है (सादा HTML/JS)।

यह इन पैकेजों और उनकी dependencies को जोड़ने के लिए [esbuild](https://esbuild.github.io/) का उपयोग करता है।

## उपयोग

```bash packageManager="npm"
npx intlayer standalone --packages [पैकेज...] [विकल्प]
```

```bash packageManager="yarn"
yarn intlayer standalone --packages [पैकेज...] [विकल्प]
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages [पैकेज...] [विकल्प]
```

```bash packageManager="bun"
bun x intlayer standalone --packages [पैकेज...] [विकल्प]
```

## विकल्प

- `-o, --outfile [outfile]` - वैकल्पिक। आउटपुट फ़ाइल का नाम। डिफ़ॉल्ट: `intlayer-bundle.js`।
- `--packages [पैकेज...]` - वैकल्पिक। शामिल किए जाने वाले पैकेज (`intlayer`, `vanilla-intlayer`)। डिफ़ॉल्ट: सभी Intlayer पैकेज।
- `--version [version]` - वैकल्पिक। बंडल किए जाने वाले पैकेजों का संस्करण। यदि निर्दिष्ट नहीं है, तो डिफ़ॉल्ट रूप से Intlayer CLI संस्करण का उपयोग किया जाता है।
- `--minify` - वैकल्पिक। आउटपुट को छोटा (minify) करना है या नहीं। डिफ़ॉल्ट: `true`।
- `--platform [platform]` - वैकल्पिक। बंडल के लिए लक्षित प्लेटफ़ॉर्म (उदा: `browser`, `node`)। डिफ़ॉल्ट: `browser`।
- `--format [format]` - वैकल्पिक। बंडल के लिए आउटपुट प्रारूप (उदा: `esm`, `cjs`, `iife`)। डिफ़ॉल्ट: `esm`।

## सामान्य विकल्प

- `--env-file [envFile]` - पर्यावरण फ़ाइल।
- `-e, --env [env]` - पर्यावरण।
- `--base-dir [baseDir]` - आधार निर्देशिका।
- `--no-cache` - कैश अक्षम करें।
- `--ci` - मोनोरेपो के हर Intlayer प्रोजेक्ट में कमांड चलाता है (प्रोजेक्ट डायरेक्टरी से चलाने पर केवल वर्तमान प्रोजेक्ट में)। प्रति-प्रोजेक्ट क्रेडेंशियल `INTLAYER_PROJECT_CREDENTIALS` के माध्यम से इंजेक्ट किए जा सकते हैं, जो प्रोजेक्ट पाथ को `{ "clientId", "clientSecret" }` से मैप करने वाला JSON ऑब्जेक्ट है।
- `--verbose` - विस्तृत आउटपुट।

## उदाहरण:

### Vanilla JS के लिए बंडल बनाना:

```bash packageManager="npm"
npx intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="yarn"
yarn intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="bun"
bun x intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

इससे `intlayer` और `vanilla-intlayer` वाली `intlayer.js` फ़ाइल बनती है, minified, ESM फ़ॉर्मेट में, `<script>` टैग के लिए तैयार।

### विशिष्ट संस्करण बंडल करना:

```bash packageManager="npm"
npx intlayer standalone --packages intlayer --version 8.6.4
```

```bash packageManager="yarn"
yarn intlayer standalone --packages intlayer --version 8.6.4
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages intlayer --version 8.6.4
```

```bash packageManager="bun"
bun x intlayer standalone --packages intlayer --version 8.6.4
```

### अलग प्रारूप में बंडल करना:

```bash packageManager="npm"
npx intlayer standalone --packages intlayer --format iife
```

```bash packageManager="yarn"
yarn intlayer standalone --packages intlayer --format iife
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages intlayer --format iife
```

```bash packageManager="bun"
bun x intlayer standalone --packages intlayer --format iife
```

## यह क्या करता है:

1. **अस्थायी वातावरण बनाना** - निर्भरताओं को प्रबंधित करने के लिए एक अस्थायी निर्देशिका स्थापित करता है।
2. **पैकेज स्थापित करना** - अनुरोधित पैकेज और उनके निर्भरता को स्थापित करने के लिए `npm` या `bun` (यदि उपलब्ध हो) का उपयोग करता है।
3. **प्रवेश बिंदु जनरेट करना** - एक अस्थायी प्रवेश बिंदु फ़ाइल बनाता है जो सभी अनुरोधित पैकेजों को निर्यात करती है और ब्राउज़र में चलने पर उन्हें वैश्विक चर के रूप में उजागर करती है।
4. **esbuild के साथ बंडल करना** - अनुरोध के अनुसार मिनीफिकेशन और फॉर्मेटिंग लागू करते हुए सब कुछ एक फ़ाइल में संयोजित करने के लिए esbuild का उपयोग करता है।
5. **फ़ाइल जनरेट करना** - परिणामी बंडल को निर्दिष्ट आउटपुट पथ पर लिखता है।

## वैश्विक चर (Global Variables)

ब्राउज़र में हर पैकेज `window` पर उसके पैकेज नाम से बने नाम से उपलब्ध होता है (`intlayer` बनता है `Intlayer`, `vanilla-intlayer` बनता है `VanillaIntlayer`)।

```javascript
// बंडल से Intlayer एक्सेस करना
const { getLocaleName } = window.Intlayer;
const { installIntlayer, useIntlayer } = window.VanillaIntlayer;
```
