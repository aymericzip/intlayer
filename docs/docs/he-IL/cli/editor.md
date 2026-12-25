---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer editor: פקודות CLI של העורך הוויזואלי"
description: "הפעל והגדר את העורך הוויזואלי של Intlayer משורת הפקודה כדי לערוך את התוכן שלך בהקשר, ישירות על האפליקציה הרצה שלך."
keywords:
  - Editor
  - עורך
  - Visual Editor
  - עורך ויזואלי
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - editor
author: aymericzip
---

# פקודות עורך (Editor commands)

הפקודה `editor` עוטפת את פקודות `intlayer-editor`.

> היא מריצה את החבילה `intlayer-editor` המותקנת. אם אין כזו, ה-CLI מריץ את הגרסה התואמת לו באמצעות `bun x` או `npx`. (ראה [העורך הוויזואלי של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)).

- [העורך הוויזואלי של Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_visual_editor.md)

```json fileName="package.json"
"scripts": {
  "intlayer:editor:start": "npx intlayer editor start --with 'next dev --turbopack'"
}
```
