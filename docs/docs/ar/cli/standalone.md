---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer standalone: Intlayer لأي صفحة"
description: "أنشئ حزمة JavaScript واحدة تضم Intlayer والحزم التي تحتاجها، لاستخدامها في صفحات بلا مدير حزم أو أداة تجميع."
keywords:
  - Standalone
  - Bundle
  - CLI
  - Intlayer
  - Editor
  - Studio
slugs:
  - doc
  - concept
  - cli
  - standalone
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "إضافة العلامة `--ci`"
  - version: 8.6.4
    date: 2026-03-31
    changes: "تهيئة وثائق الأمر المستقل (standalone)"
author: aymericzip
---

# الحزمة المستقلة (Standalone Bundle)

يجمع الأمر `standalone` كلاً من Intlayer والحزم التي تختارها في ملف JavaScript واحد، للصفحات التي لا تستخدم مدير حزم أو أداة تجميع (HTML/JS عادي).

يستخدم [esbuild](https://esbuild.github.io/) لدمج هذه الحزم وتبعياتها.

## الاستخدام

```bash packageManager="npm"
npx intlayer standalone --packages [الحزم...] [الخيارات]
```

```bash packageManager="yarn"
yarn intlayer standalone --packages [الحزم...] [الخيارات]
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages [الحزم...] [الخيارات]
```

```bash packageManager="bun"
bun x intlayer standalone --packages [الحزم...] [الخيارات]
```

## الخيارات

- `-o, --outfile [outfile]` - اختياري. اسم ملف الإخراج. الافتراضي: `intlayer-bundle.js`.
- `--packages [الحزم...]` - اختياري. الحزم المطلوب تضمينها (`intlayer`, `vanilla-intlayer`). الافتراضي: جميع حزم Intlayer.
- `--version [version]` - اختياري. إصدار الحزم المراد حزمها. إذا لم يتم تحديده، فسيتم استخدام إصدار Intlayer CLI افتراضيًا.
- `--minify` - اختياري. ما إذا كان سيتم تصغير المخرجات. الافتراضي: `true`.
- `--platform [platform]` - اختياري. النظام الأساسي المستهدف للحزمة (مثل `browser`, `node`). الافتراضي: `browser`.
- `--format [format]` - اختياري. تنسيق الإخراج للحزمة (مثل `esm`, `cjs`, `iife`). الافتراضي: `esm`.

## خيارات عامة

- `--env-file [envFile]` - ملف البيئة.
- `-e, --env [env]` - البيئة.
- `--base-dir [baseDir]` - الدليل الأساسي.
- `--no-cache` - تعطيل ذاكرة التخزين المؤقت.
- `--ci` - ينفّذ الأمر في كل مشروع Intlayer في الـ monorepo (أو في المشروع الحالي فقط عند التشغيل من مجلد مشروع). يمكن حقن بيانات اعتماد لكل مشروع عبر `INTLAYER_PROJECT_CREDENTIALS`، وهو كائن JSON يربط مسار كل مشروع بـ `{ "clientId", "clientSecret" }`.
- `--verbose` - مخرجات مفصلة.

## أمثلة:

### إنشاء حزمة لـ Vanilla JS:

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

ينشئ هذا الملف `intlayer.js` الذي يحتوي على `intlayer` و `vanilla-intlayer`، مصغّراً وبصيغة ESM وجاهزاً لوسم `<script>`.

### حزم إصدار معين:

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

### الحزم بتنسيق مختلف:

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

## ماذا يفعل:

1. **إنشاء بيئة مؤقتة** - إعداد دليل مؤقت لإدارة التبعيات.
2. **تثبيت الحزم** - استخدام `npm` أو `bun` (إذا كان متاحًا) لتثبيت الحزم المطلوبة وتبعياتها.
3. **إنشاء نقطة دخول** - إنشاء ملف نقطة دخول مؤقت يصدر جميع الحزم المطلوبة ويعرضها كمتغيرات عالمية عند تشغيلها في متصفح.
4. **الحزم باستخدام esbuild** - استخدام esbuild لدمج كل شيء في ملف واحد ، وتطبيق التصغير والتنسيق حسب الطلب.
5. **إنشاء الملف** - كتابة الحزمة الناتجة إلى مسار الإخراج المحدد.

## المتغيرات العالمية

في المتصفح، تُتاح كل حزمة على `window` باسم مشتق من اسم الحزمة (`intlayer` تصبح `Intlayer`، و `vanilla-intlayer` تصبح `VanillaIntlayer`).

```javascript
// الوصول إلى Intlayer من الحزمة
const { getLocaleName } = window.Intlayer;
const { installIntlayer, useIntlayer } = window.VanillaIntlayer;
```
