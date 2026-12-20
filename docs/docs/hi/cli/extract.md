---
createdAt: 2024-08-11
updatedAt: 2026-12-19
priority: 5
title: "intlayer extract: कंपोनेंट से टेक्स्ट निकालें"
description: अपने कंपोनेंट्स से स्ट्रिंग्स को निकालीए और उन्हें कंपोनेंट के पास .content फ़ाइल में रखें।
keywords:
  - निकासी
  - कंपोनेंट्स
  - माइग्रेशन
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - extract
author: aymericzip
---

# स्ट्रिंग्स निकालना

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

यह कमांड आपके कोड फ़ाइलों का विश्लेषण करता है ताकि कंपोनेंट्स से स्ट्रिंग्स को निकाला जा सके और उन्हें कंपोनेंट के पास .content फ़ाइल में रखा जा सके। यह इंटरैक्टिव फ़ाइल चयन या विशिष्ट फाइल लक्षित करने का समर्थन करता है।

## उपनाम:

- `npx intlayer ext`

## तर्क:

**फ़ाइल चयन विकल्प:**

/// **`-f, --file [files...]`**: निकालने के लिए विशिष्ट फ़ाइलों की सूची। यदि प्रदान नहीं किया गया, तो CLI मिलान करने वाली फ़ाइलों के लिए स्कैन करेगा (`**/*.{tsx,jsx,vue,svelte,ts,js}`) और आपको चुनने के लिए संकेत देगा कि किन्हें निकालना है।

> उदाहरण: `npx intlayer extract -f src/components/MyComponent.tsx`

- **`--code-only`**: केवल घटक कोड निकालें (सामग्री घोषणा न लिखें)।

  > उदाहरण: `npx intlayer extract --code-only`

- **`--declaration-only`**: केवल सामग्री घोषणा उत्पन्न करें (घटक को फिर से न लिखें)।

  > उदाहरण: `npx intlayer extract --declaration-only`

- **`--check`**: कुछ नहीं लिखता, और जब कोई टेक्स्ट अपनी डिक्शनरी में नहीं है, या `compiler.saveComponents` के साथ कंपोनेंट में बचा है, तो कोड 1 के साथ समाप्त होता है। CI के लिए बनाया गया।

  > उदाहरण: `npx intlayer extract --check`

**कॉन्फ़िगरेशन विकल्प:**

- **`--base-dir`**: परियोजना के लिए बेस निर्देशिका निर्दिष्ट करें।
- **`--env`**: environment निर्दिष्ट करें।
- **`--env-file`**: कस्टम environment फ़ाइल प्रदान करें।
- **`--verbose`**: verbose लॉगिंग सक्षम करें।
- **`--ci`**: मोनोरेपो के हर Intlayer प्रोजेक्ट में कमांड चलाता है (प्रोजेक्ट डायरेक्टरी से चलाने पर केवल वर्तमान प्रोजेक्ट में)। प्रति-प्रोजेक्ट क्रेडेंशियल `INTLAYER_PROJECT_CREDENTIALS` के माध्यम से इंजेक्ट किए जा सकते हैं, जो प्रोजेक्ट पाथ को `{ "clientId", "clientSecret" }` से मैप करने वाला JSON ऑब्जेक्ट है।
