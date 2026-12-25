---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer editor: أوامر المحرّر المرئي"
description: "شغّل المحرّر المرئي لـ Intlayer واضبطه من سطر الأوامر لتعديل المحتوى في سياقه مباشرة داخل تطبيقك."
keywords:
  - محرر
  - محرر بصري
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - editor
author: aymericzip
---

# أوامر المحرر

يغلّف الأمر `editor` أوامر `intlayer-editor`.

> يشغّل حزمة `intlayer-editor` المثبتة. وإن لم تكن مثبتة، يشغّل CLI الإصدار المطابق له منها عبر `bun x` أو `npx`. (انظر [محرر Intlayer البصري](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md))

- [محرر Intlayer البصري](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)

```json fileName="package.json"
"scripts": {
  "intlayer:editor:start": "npx intlayer editor start --with 'next dev --turbopack'"
}
```
