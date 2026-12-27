---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "إدارة حسابك في Intlayer Studio: كلمة المرور و2FA والحذف"
description: "غيّر اسمك أو صورتك أو كلمة مرورك في Intlayer Studio، وفعّل المصادقة الثنائية، وأضف passkey، واربط GitHub، أو احذف حسابك."
keywords:
  - الحساب
  - الملف الشخصي
  - كلمة المرور
  - المصادقة الثنائية
  - Passkey
  - حذف الحساب
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - account
author: aymericzip
---

# إدارة حسابك في Intlayer Studio

كل الإعدادات الشخصية في صفحة واحدة.

**المكان:** [https://studio.intlayer.org/profile](https://studio.intlayer.org/profile)، أو انقر على بريدك الإلكتروني أسفل الشريط الجانبي، ثم **عرض الملف الشخصي**.

## جدول المحتويات

<TOC/>

## تغيير اسمك أو صورتك

- **الاسم**: انقر على **تحرير الملف الشخصي**.
- **الصورة الرمزية**: انقر على الصورة الحالية واختر ملف JPEG أو PNG أو WebP أو GIF.

<StudioView page="profile" highlight="rename" />

## تغيير كلمة المرور أو إعادة تعيينها

- **تعرف كلمة مرورك**: انقر على **تغيير كلمة المرور** في ملفك الشخصي، أو افتح [/auth/password/change](https://studio.intlayer.org/auth/password/change). حدّد **تسجيل الخروج من أجهزتي الأخرى** لإغلاق جلساتك الأخرى.
- **ليست لديك كلمة مرور بعد**، لأنك سجّلت عبر GitHub أو Google أو مزوّد آخر: ترسل لك الصفحة نفسها رابطًا بالبريد لتعيين واحدة.
- **نسيتها**: افتح [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) وأدخل بريدك الإلكتروني. إذا انتهت صلاحية الرابط، تعرض الصفحة رابطًا جديدًا.

## تفعيل المصادقة الثنائية

1. ضمن **المصادقة الثنائية**، انقر على **تمكين المصادقة الثنائية** وأدخل كلمة مرورك.
2. امسح رمز QR بتطبيق المصادقة، أو انسخ المفتاح إليه، ثم أدخل الرمز المكوّن من 6 أرقام.
3. احفظ الرموز الاحتياطية في مكان آمن. إذا فقدت جهازك، فانقر على **استخدام رمز احتياطي** عند تسجيل الدخول.

<StudioView page="profile" highlight="two-factor" />

## إضافة passkey

ضمن **مفاتيح المرور**، أضف passkey لتسجيل الدخول ببصمة إصبعك أو وجهك أو مفتاح أمان بدلًا من كلمة المرور.

## ربط GitHub أو GitLab أو حساب آخر

ضمن **الحسابات المرتبطة**، انقر على **ربط** بجانب المزوّد: Google أو GitHub أو GitLab أو Atlassian أو Codeberg أو Gitee أو LinkedIn أو Microsoft.

لربط repository بمشروع، راجع [ربط مستودع Git](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/projects.md#ربط-مستودع-git).

## استخدام عدة حسابات

انقر على بريدك الإلكتروني أسفل الشريط الجانبي، ثم **إضافة حساب آخر**. من القائمة نفسها يمكنك التبديل بين الحسابات وتسجيل الخروج من كل منها.

## حذف حسابك

> [!WARNING]
> لا يمكن التراجع عن ذلك. ستُزال أيضًا من كل المنظمات والمشاريع.

لا تُحذف منظماتك ومشاريعك مع حسابك. إذا كنت المسؤول الوحيد في منظمة ما، فقم أولًا بـ[ترقية عضو آخر](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/members.md#تغيير-دور) أو [حذف المنظمة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/organization.md#حذف-منظمة). وإلا فلن يتمكن أحد من إدارتها.

1. افتح [ملفك الشخصي](https://studio.intlayer.org/profile) وانتقل إلى منطقة الخطر في الأسفل.
2. انقر على **حذف الحساب**.
3. اكتب عنوان بريدك الإلكتروني، ثم اضغط مطولًا على الزر للتأكيد.

<StudioView page="profile" highlight="delete" />

## روابط مفيدة

- [أين تجد كل شيء في Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/navigation.md)
- [الأعضاء والأدوار](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/members.md)
