---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: اختبار الترجمات المفقودة
description: تعلّم كيفية اختبار وتحديد الترجمات المفقودة في قواميسك.
keywords:
  - اختبار
  - الترجمات المفقودة
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - test
author: aymericzip
---

# اختبار الترجمات المفقودة

```bash packageManager="npm"
npx intlayer content test
```

```bash packageManager="yarn"
yarn intlayer content test
```

```bash packageManager="pnpm"
pnpm intlayer content test
```

```bash packageManager="bun"
bun x intlayer content test
```

## الأسماء المستعارة:

- `npx intlayer test`

يعرض الترجمات الناقصة في كل لغة مُعدّة، حسب مفتاح القاموس. ينتهي بالرمز 1 عند غياب لغة مطلوبة.

## مثال على المخرجات:

```bash
pnpm intlayer content test
Missing translations:
 - home-page                      - tr         - src/components/HomePage/homePage.content.ts
 - server-component               - es, tr     - src/components/ServerComponent/serverComponent.content.ts
 - client-component               - pl, tr     - src/components/ClientComponent/clientComponent.content.ts
Locales: en, ru, ja, fr, ko, zh, es, de, ar, it, en-GB, pt, hi, tr, pl
Required locales: en
Missing locales: pl, tr, es
Missing required locales: -
Total missing locales: 3
Total missing required locales: 0
```

## الوسائط:

**خيارات التكوين:**

- **`--env`**: تحديد البيئة (مثل `development`، `production`).
- **`--env-file [envFile]`**: توفير ملف بيئة مخصص لتحميل المتغيرات منه.
- **`--base-dir`**: تحديد الدليل الأساسي للمشروع.

  > مثال: `npx intlayer content test --base-dir ./src --env-file .env.production.local`

- **`--no-cache`**: تعطيل التخزين المؤقت.

  > مثال: `npx intlayer test --no-cache`

- **`--ci`**: ينفّذ الأمر في كل مشروع Intlayer في الـ monorepo (أو في المشروع الحالي فقط عند التشغيل من مجلد مشروع). يمكن حقن بيانات اعتماد لكل مشروع عبر `INTLAYER_PROJECT_CREDENTIALS`، وهو كائن JSON يربط مسار كل مشروع بـ `{ "clientId", "clientSecret" }`.

  > مثال: `npx intlayer test --ci`

**خيارات التحضير:**

- **`--build`**: بناء القواميس قبل الاختبار لضمان تحديث المحتوى. true ستجبر البناء، false ستتخطى البناء، undefined ستسمح باستخدام التخزين المؤقت للبناء.

**خيارات السجل:**

- **`--verbose`**: تمكين التسجيل التفصيلي لأغراض التصحيح. (افتراضيًا true عند استخدام CLI)

  > مثال: `npx intlayer content test --verbose`

## مثال:

```bash packageManager="npm"
npx intlayer content test --verbose
```

```bash packageManager="yarn"
yarn intlayer content test --verbose
```

```bash packageManager="pnpm"
pnpm intlayer content test --verbose
```

```bash packageManager="bun"
bun x intlayer content test --verbose
```
