---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: العرض الثابت مقابل العرض الديناميكي مع i18n في Next.js
description: "لماذا تجعل أدوات next-intl المساعدة مسارات i18n في Next.js ديناميكية، وكيف تحافظ على العرض الثابت للصفحات المترجمة."
keywords:
  - ثابت
  - ديناميكي
  - العرض
  - i18n
  - next.js
  - next-intl
  - intlayer
  - إطار عمل
  - وسيط
  - التهيئة
slugs:
  - frequent-questions
  - static-rendering
author: aymericzip
---

# العرض الثابت مقابل العرض الديناميكي مع i18n في Next.js

## المشكلة مع **next-intl**

- **ماذا يحدث؟**
  عندما تستخدم `useTranslations`، أو `getTranslations`، أو أي مساعد من next-intl _داخل مكون خادم_ في تطبيق موجه بـ i18n (`/en/…`، `/fr/…`)، يقوم Next.js بوضع علامة على المسار بأكمله كـ **ديناميكي**. ([Next Intl][1])

- **لماذا؟**
  يبحث next-intl عن اللغة الحالية من خلال رأس خاص بالطلب فقط (`x-next-intl-locale`) عبر `headers()`. وبما أن `headers()` هي **واجهة برمجة تطبيقات ديناميكية**، فإن أي مكون يستخدمها يفقد التحسين الثابت. ([Next Intl][1]، [Next.js][2])

- **الحل الرسمي (النموذجي)**
  1. تصدير `generateStaticParams` مع كل لغة مدعومة.
  2. استدعاء `setRequestLocale(locale)` في **كل** تخطيط/صفحة _قبل_ استدعاء `useTranslations`. ([Next Intl][1])
     هذا يزيل الاعتماد على الترويسة، لكن أصبح لديك كود إضافي عليك صيانته.

## كيف يتجنب **intlayer** المشكلة

**خيارات التصميم**

1. **معامل المسار فقط** – تأتي اللغة من جزء URL `[locale]` الذي يمرره Next.js بالفعل إلى كل صفحة.
2. **حزم وقت الترجمة** – تُستورد الترجمات كوحدات ES عادية، لذا يتم تقليلها (tree-shaken) وتضمينها أثناء وقت البناء.
3. **لا واجهات برمجة تطبيقات ديناميكية** – `useIntlayer()` يقرأ من سياق React، وليس من `headers()` أو `cookies()`.
4. **إعدادات إضافية قليلة** – بعد وضع صفحاتك تحت `app/[locale]/`، أضف `export { generateStaticParams } from "next-intlayer";` ليقوم Next.js بالعرض المسبق لملف HTML لكل لغة.

[1]: https://next-intl.dev/docs/routing/setup#static-rendering
[2]: https://nextjs.org/docs/app/api-reference/functions/headers
