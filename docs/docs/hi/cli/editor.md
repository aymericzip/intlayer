---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer editor: विज़ुअल एडिटर कमांड"
description: "CLI से Intlayer विज़ुअल एडिटर शुरू और कॉन्फ़िगर करें, ताकि चल रहे ऐप पर ही कंटेंट को संदर्भ में बदल सकें।"
keywords:
  - एडिटर
  - विज़ुअल एडिटर
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - editor
author: aymericzip
---

# एडिटर कमांड्स

`editor` कमांड `intlayer-editor` कमांड्स को रैप करता है।

> यह इंस्टॉल किए गए `intlayer-editor` पैकेज को चलाता है। यदि कोई इंस्टॉल नहीं है, तो CLI `bun x` या `npx` से अपने वर्शन वाला पैकेज चलाता है। (देखें [Intlayer विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md))

- [Intlayer विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)

```json fileName="package.json"
"scripts": {
  "intlayer:editor:start": "npx intlayer editor start --with 'next dev --turbopack'"
}
```
