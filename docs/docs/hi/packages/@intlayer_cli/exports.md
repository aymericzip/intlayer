---
createdAt: 2026-01-21
updatedAt: 2026-12-16
priority: 5
title: "@intlayer/cli पैकेज प्रलेखन"
description: Intlayer के लिए CLI टूल, जो शब्दकोशों को बिल्ड और ऑडिट करने के लिए कमांड प्रदान करता है।
keywords:
  - "@intlayer/cli"
  - cli
  - tools
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - "@intlayer/cli"
  - exports
history:
  - version: 10.0.0
    date: 2026-12-16
    changes: "`intlayer-cli` हटाया गया, CLI अब `@intlayer/cli` में उपलब्ध है"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Unified documentation for all exports"
author: aymericzip
---

# @intlayer/cli पैकेज

`@intlayer/cli` पैकेज Intlayer शब्दकोशों और कॉन्फ़िगरेशन को प्रबंधित करने के लिए कमांड का एक सेट प्रदान करता है।

## इंस्टॉलेशन

```bash packageManager="npm"
npm install @intlayer/cli
```

```bash packageManager="yarn"
yarn add @intlayer/cli
```

```bash packageManager="pnpm"
pnpm add @intlayer/cli
```

```bash packageManager="bun"
bun add @intlayer/cli
```

> यदि `intlayer` पैकेज पहले से स्थापित है, तो CLI स्वचालित रूप से स्थापित हो जाता है। आप इस चरण को छोड़ सकते हैं।

## एक्सपोर्ट्स

### CLI कमांड्स (फ़ंक्शंस)

पैकेज उन फ़ंक्शंस को एक्सपोर्ट करता है जो CLI कमांड्स को संचालित करते हैं, जिससे आप प्रोग्रामेटिक रूप से Intlayer ऑपरेशन्स को ट्रिगर कर सकते हैं।

Import:

```tsx
import { build } from "@intlayer/cli";
```

| फ़ंक्शन                      | विवरण                                        |
| ------------------------- | -------------------------------------------- |
| `build`                   | Intlayer शब्दकोश बनाता है।                     |
| `liveSync`                | शब्दकोशों को रीयल-टाइम में सिंक करता है।           |
| `pull`                    | रिमोट स्रोत से शब्दकोश खींचता है।                 |
| `push`                    | शब्दकोशों को रिमोट स्रोत पर पुश करता है।          |
| `testMissingTranslations` | शब्दकोशों पर टेस्ट चलाता है।                      |
| `fill`                    | AI का उपयोग करके गायब अनुवादों से शब्दकोश भरता है। |
| `reviewDoc`               | अंतरराष्ट्रीयकरण के लिए दस्तावेज़ की समीक्षा करता है। |
| `translateDoc`            | AI का उपयोग करके दस्तावेज़ का अनुवाद करता है।      |
