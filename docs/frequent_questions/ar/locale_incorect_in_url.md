---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: تم استرجاع لغة غير صحيحة من عنوان URL
description: 'أصلح قراءة لغة خاطئة من URL في Next.js، مثل "about" بدلًا من "en"، باستخدام بنية المجلد [locale] التي يتوقعها Intlayer.'
keywords:
  - اللغة
  - عنوان URL
  - intlayer
  - next.js
  - vite
  - الإطار
  - الوسيط
  - التهيئة
  - prefixDefault
  - noPrefix
slugs:
  - frequent-questions
  - locale-incorect-in-url
author: aymericzip
---

# تم استرجاع لغة غير صحيحة من عنوان URL

## وصف المشكلة

عند محاولة الوصول إلى معامل اللغة من عنوان URL، قد تواجه مشكلة حيث تكون قيمة اللغة غير صحيحة:

```js
const { locale } = await params;
console.log(locale); // يعيد "about" بدلاً من اللغة المتوقعة
```

## الحل

### 1. تحقق من هيكل الملفات

تأكد من أن مسار موجه تطبيق Next.js الخاص بك يتبع هذا الهيكل:

```bash
src/app/[locale]/about/page.tsx
```

### 2. تحقق من إعدادات الوسيط (Middleware)

تحدث المشكلة غالبًا عندما لا يكون ملف الوسيط موجودًا أو لم يتم تفعيله. يجب أن يكون ملف الوسيط موجودًا في:

```bash
src/proxy.ts      # Next.js 16+
src/middleware.ts # Next.js 15 and below
```

في الوضع الافتراضي `prefix-no-default` يعيد هذا الوسيط كتابة المسارات التي بلا بادئة. مثلاً، يعيد كتابة `/about` داخلياً إلى `/en/about`.

### 3. أنماط عناوين URL بناءً على التهيئة

#### التهيئة الافتراضية (`routing.mode: 'prefix-no-default'`)

- الإنجليزية: `/about`
- الفرنسية: `/fr/about`
- الإسبانية: `/es/about`

#### مع `routing.mode: 'prefix-all'`

- الإنجليزية: `/en/about`
- الفرنسية: `/fr/about`
- الإسبانية: `/es/about`

#### مع `routing.mode: 'no-prefix'`

- الإنجليزية: `/about`
- الفرنسية: `/about`
- الإسبانية: `/about`

لمزيد من التفاصيل حول خيارات التهيئة هذه، راجع [توثيق التهيئة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md).
