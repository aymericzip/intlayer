---
createdAt: 2025-12-16
updatedAt: 2026-12-25
priority: 5
title: "intlayer login: تسجيل الدخول إلى Studio"
description: تعلم كيفية استخدام أمر login في Intlayer CLI للمصادقة مع نظام إدارة المحتوى Intlayer والحصول على بيانات الاعتماد.
keywords:
  - CLI
  - تسجيل الدخول
  - المصادقة
  - Studio
  - Intlayer
  - بيانات الاعتماد
slugs:
  - doc
  - concept
  - cli
  - login
author: aymericzip
---

# أمر تسجيل الدخول في Intlayer CLI

## الوصف

يصادق أمر `login` واجهة CLI مع Intlayer Studio. يفتح متصفحك الافتراضي، حيث تنشئ رمز جلسة صالحًا لساعتين أو تختار مفتاح وصول (Client ID و Client Secret).

## الاستخدام

```bash packageManager="npm"
npx intlayer login [options]
```

```bash packageManager="yarn"
yarn intlayer login [options]
```

```bash packageManager="pnpm"
pnpm intlayer login [options]
```

```bash packageManager="bun"
bun x intlayer login [options]
```

أو

```bash
intlayer login [options]
```

## الخيارات

### `--studio-url <url>`

حدد عنوان URL الخاص بـ Intlayer Studio للاتصال به لإجراء المصادقة.

- **النوع**: `string`
- **الافتراضي**: القيمة المكوّنة في `studio.url` أو `https://studio.intlayer.org`
- **مثال**:

```bash packageManager="npm"
npx intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://studio.intlayer.org
```

### خيارات التكوين

يمكنك أيضًا استخدام خيارات التكوين الشائعة:

- `--env-file <path>`: مسار ملف البيئة
- `-e, --env <env>`: بيئة التنفيذ
- `--base-dir <dir>`: الدليل الأساسي للمشروع
- `--verbose`: تفعيل الإخراج التفصيلي (الافتراضي: true)
- `--prefix <prefix>`: بادئة للسجلات

## كيف يعمل

1. **بدء خادم محلي**: يقوم الأمر بتشغيل خادم HTTP محلي على منفذ عشوائي لاستقبال بيانات الاعتماد من الـ Studio
2. **فتح المتصفح**: يقوم الأمر تلقائيًا بفتح متصفحك الافتراضي إلى عنوان تسجيل الدخول الخاص بالـ Studio
3. **المصادقة**: سجّل الدخول بحساب Intlayer، واختر مؤسستك ومشروعك، ثم اختر رمز جلسة لساعتين أو مفتاح وصول
4. **استلام بيانات الاعتماد**: يستقبل الخادم المحلي اختيارك من Studio. يُحفظ رمز الجلسة في `.intlayer/tmp/cli-session.json` حتى انتهاء صلاحيته
5. **التعليمات**: عند اختيار مفتاح وصول، تعرض الطرفية وصفحة المتصفح ما يجب إضافته إلى مشروعك

## المخرجات

مع رمز الجلسة، يطبع الأمر تاريخ انتهاء صلاحيته. ومع مفتاح الوصول، يعرض:

1. **بيانات الاعتماد المستلمة** (Client ID و Client Secret)
2. **تعليمات لملف `.env`**:

```bash
INTLAYER_CLIENT_ID=your_client_id
INTLAYER_CLIENT_SECRET=your_client_secret
```

3. **تعليمات لملف تكوين Intlayer**:

```typescript
{
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  editor: {
    enabled: true,
  },
  studio: {
    url: 'https://studio.intlayer.org',
  },
}
```

## الحفاظ على مفتاح الوصول آمناً

**مفتاح الوصول** هو زوج `clientId` / `clientSecret` يستخدمه كل أمر مفوّض (`push`, `pull`, `fill`, `configuration push`, `live`, …) للمصادقة. تنشئه أو تختاره أثناء `intlayer login`.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

> **`clientSecret` بيانات اعتماد من جانب الخادم.** تمنح الوصول الكامل إلى API بنطاق المشروع، قراءة وكتابة قواميس المشروع والمشروع والمؤسسة الخاصة بك. احفظها في `.env` (تم تجاهلها من git) أو متجر أسرار CI الخاص بك، ولا تضمّنها أبداً في ملف الإعدادات.

يفرض Intlayer هذا بدلاً من توثيقه فقط:

- `clientSecret` **تم حذفه من الإعدادات التي ينقلها bundler الخاص بك**، لذا لا يمكن أن يصل إلى حزمة متصفح مهما كان التكامل الإطار الذي تستخدمه. يتم قراءته فقط من جانب الخادم، في وقت التشغيل، من البيئة.
- `clientId` مختلف: فهو **المفتاح العام** للمشروع، آمن للشحن، وتستخدمه [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/analytics.md#configuration) للحصول على رمز قصير العمر وحصري للإدخال.

التعليق على `clientId` كافٍ لتعطيل كل السلوك المفوّض، جلب القاموس عن بعد، والوصول إلى Studio، والتحليلات، حتى عندما تكون متغيرات البيئة محددة.

بالنسبة لـ CI pipelines، فضّل علامة `--ci`، التي تحقن بيانات الاعتماد لمدة تشغيل واحد بدلاً من الاستمرار فيها.

## التكوين اليدوي

إذا لم يفتح المتصفح تلقائيًا، يمكنك زيارة عنوان URL المعروض في الطرفية يدويًا.

## أمثلة

### تسجيل الدخول باستخدام عنوان Studio مخصص

```bash packageManager="npm"
npx intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://custom-cms.example.com
```

### تسجيل الدخول باستخدام ملف بيئة محدد

```bash packageManager="npm"
npx intlayer login --env-file .env.production
```

```bash packageManager="yarn"
yarn intlayer login --env-file .env.production
```

```bash packageManager="pnpm"
pnpm intlayer login --env-file .env.production
```

```bash packageManager="bun"
bun x intlayer login --env-file .env.production
```

### تسجيل الدخول بوضع الإخراج التفصيلي

```bash packageManager="npm"
npx intlayer login --verbose
```

```bash packageManager="yarn"
yarn intlayer login --verbose
```

```bash packageManager="pnpm"
pnpm intlayer login --verbose
```

```bash packageManager="bun"
bun x intlayer login --verbose
```

## استكشاف الأخطاء وإصلاحها

### المتصفح لا يفتح

إذا لم يفتح المتصفح تلقائيًا، انسخ عنوان URL المعروض في الطرفية وافتحه يدويًا في متصفحك.

### مشاكل الاتصال

إذا واجهت مشاكل في الاتصال، فتأكد من:

1. أن عنوان URL الخاص بالـ Studio صحيح
2. أن اتصال الإنترنت لديك يعمل بشكل صحيح
3. أنه لا توجد جدران حماية تمنع الاتصال

### لم يتم استلام بيانات الاعتماد

إذا لم يتم استلام بيانات الاعتماد:

1. تأكد من أنك أتممت عملية المصادقة في المتصفح
2. تحقق من أن المنفذ المحلي غير محظور
3. حاول الأمر مرة أخرى

## الخطوات التالية

بعد إتمام تسجيل الدخول:

1. أضف بيانات الاعتماد إلى ملف `.env` الخاص بك
2. قم بتكوين ملف `intlayer.config.*` باستخدام بيانات الاعتماد
3. استخدم أوامر CLI لإدارة القواميس الخاصة بك:
   - [`npx intlayer push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/push.md)
   - [`npx intlayer pull`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/pull.md)
   - [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md)

## راجع أيضًا

- [توثيق CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)
- [تكوين Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)
