---
createdAt: 2026-01-21
updatedAt: 2026-12-16
priority: 5
title: "توثيق حزمة @intlayer/cli"
description: أداة سطر أوامر لـ Intlayer توفر أوامر لبناء وتدقيق القواميس.
keywords:
  - "@intlayer/cli"
  - cli
  - أدوات
  - التدويل
  - i18n
slugs:
  - doc
  - packages
  - "@intlayer/cli"
  - exports
history:
  - version: 10.0.0
    date: 2026-12-16
    changes: "إزالة `intlayer-cli`، يتوفر CLI في `@intlayer/cli`"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Unified documentation for all exports"
author: aymericzip
---

# حزمة @intlayer/cli

توفّر حزمة `@intlayer/cli` مجموعة من الأوامر لإدارة قواميس Intlayer والتكوين.

## التثبيت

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

> إذا تم تثبيت حزمة `intlayer` بالفعل ، فسيتم تثبيت CLI تلقائيًا. يمكنك تخطي هذه الخطوة.

## الصادرات

### أوامر CLI (دوال)

تصدّر الحزمة دوال تُشغّل أوامر CLI، مما يتيح لك تشغيل عمليات Intlayer برمجياً.

استيراد:

```tsx
import { build } from "@intlayer/cli";
```

| الدالة                    | الوصف                                                     |
| ------------------------- | --------------------------------------------------------- |
| `build`                   | يبني قواميس Intlayer.                                     |
| `liveContent`             | يُزامن القواميس في الوقت الحقيقي.                          |
| `pull`                    | يسحب القواميس من مصدر بعيد.                               |
| `push`                    | يدفع القواميس إلى مصدر بعيد.                              |
| `testMissingTranslations` | يُجري اختبارات على القواميس.                               |
| `fill`                    | يملأ القواميس بالترجمات المفقودة باستخدام الذكاء الاصطناعي. |
| `reviewDoc`               | يراجِع التوثيق للتدويل.                                    |
| `translateDoc`            | يُترجِم التوثيق باستخدام الذكاء الاصطناعي.                   |
