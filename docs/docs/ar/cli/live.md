---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer live: مزامنة محتوى Studio أثناء التشغيل"
description: "استخدم Live Content في Intlayer لتطبيق تغييرات Studio على تطبيقك أثناء تشغيله دون إعادة البناء أو النشر."
keywords:
  - المزامنة الحية
  - Studio
  - وقت التشغيل
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - live
author: aymericzip
---

# أوامر Live Content

يطبّق Live Content تغييرات محتوى Studio على تطبيقك أثناء التشغيل، دون إعادة بناء أو نشر. تُرسل التحديثات إلى خادم Live Content الذي يحدّث القواميس التي يقرأها التطبيق. راجع [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

```json fileName="package.json"
"scripts": {
  "intlayer:live:start": "npx intlayer live --with 'next dev --turbopack'"
}
```

يعمل `intlayer live` أمام تطبيقك (`npx intlayer live 3000:4143 --with 'next start'`) أو على منفذ خاص به (`npx intlayer live --with 'next start'`). راجع [مخططات الإعدادين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/live-sync.md) و[كيفية التحقق من أنه يعمل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/live-sync.md).

## الوسائط:

- **`[ports]`**: المنفذ العام ومنفذ تطبيقك، مثل `3000:4143`. يخدم `intlayer live` تطبيقك ومسارات live على المنفذ الأول. راجع [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/live-sync.md).

- **`--with`**: الأمر الذي يشغّل تطبيقك. يتوقف `intlayer live` عند توقفه، بنفس رمز الخروج.

  > مثال: `npx intlayer live 3000:4143 --with 'next start'`

- **`--snapshot <path>`**: ملف يحفظ محتوى Studio بين تشغيلين. يُقدَّم عند بدء التشغيل ما دام تعذّر الوصول إلى Studio، ويُتجاهل إذا كان أقدم من البناء.

  > مثال: `npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'`

**خيارات التكوين:**

- **`--base-dir`**: تحديد الدليل الأساسي للمشروع. لاسترجاع تكوين intlayer، سيبحث الأمر عن ملف `intlayer.config.{ts,js,json,cjs,mjs}` في الدليل الأساسي.

- **`--no-cache`**: تعطيل التخزين المؤقت.

  > مثال: `npx intlayer live --no-cache`

- **`--ci`**: ينفّذ الأمر في كل مشروع Intlayer في الـ monorepo (أو في المشروع الحالي فقط عند التشغيل من مجلد مشروع). يمكن حقن بيانات اعتماد لكل مشروع عبر `INTLAYER_PROJECT_CREDENTIALS`، وهو كائن JSON يربط مسار كل مشروع بـ `{ "clientId", "clientSecret" }`.

  > مثال: `npx intlayer live --ci`

**خيارات السجل:**

- **`--verbose`**: تفعيل تسجيل مفصل لأغراض التصحيح. (الإعداد الافتراضي هو true عند استخدام CLI)
