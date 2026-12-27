---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "إدارة منظمتك في Intlayer Studio: الخطة والفوترة وSSO"
description: "غيّر خطتك في Intlayer Studio، واعثر على فواتيرك، وتابع أرصدة الذكاء الاصطناعي والتخزين، وأعدّ SSO أو خدمة بريد مخصصة، واحذف منظمة."
keywords:
  - المنظمة
  - الفوترة
  - الخطة
  - الفواتير
  - أرصدة الذكاء الاصطناعي
  - SSO
  - SAML
  - OIDC
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - organization
author: aymericzip
---

# إدارة منظمتك في Intlayer Studio

تجمع المنظمة أعضاءك ومشاريعك وخطتك. مسؤولو المنظمة وحدهم يمكنهم تغيير إعداداتها.

**المكان:** [https://studio.intlayer.org/organization](https://studio.intlayer.org/organization). تظهر أقسامها في الشريط الجانبي عند فتح الصفحة.

## جدول المحتويات

<TOC/>

## إنشاء منظمة أو التبديل بينها

افتح قائمة المنظمة في الشريط العلوي. حدّد منظمة أخرى، أو انقر على **إنشاء منظمة جديدة**. يصبح اسم مثل `my-company` **My Company**.

لإعادة تسمية المنظمة الحالية، افتح [/organization#general](https://studio.intlayer.org/organization#general).

<StudioView page="organization#general" highlight="rename" />

## تغيير الخطة والعثور على الفواتير

**المكان:** [/organization#plan](https://studio.intlayer.org/organization#plan)

- **ترقية**: تفتح [صفحة الأسعار](https://studio.intlayer.org/pricing).
- **عرض الفواتير**: يعرض فواتيرك ووسيلة الدفع. يظهر بعد اشتراكك.
- **إلغاء الخطة**: ينهي الاشتراك.

لا توجد خطة في نسخة self-hosted، لذلك لا يعرض هذا القسم سوى أرصدة الذكاء الاصطناعي.

<StudioView page="organization#plan" highlight="upgrade" />

## متابعة أرصدة الذكاء الاصطناعي والتخزين

- [/organization#plan](https://studio.intlayer.org/organization#plan): الأرصدة المستخدمة هذا الشهر وتخزين المنظمة.
- [/projects#usage](https://studio.intlayer.org/projects#usage): استخدام الذكاء الاصطناعي لكل يوم. يمكن لمسؤولي المنظمة التبديل من **المشروع** إلى **المنظمة**. راجع [متابعة استخدام مشروع](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/projects.md#متابعة-استخدام-مشروع).
- يعرض **الاستخدام الشخصي** مزوّد الذكاء الاصطناعي والنموذج والمفتاح الخاص بالمشروع الحالي، بمجرد أن يكون له مفتاحه الخاص. يمكن لمسؤول المشروع النقر على القلم بجانب **النموذج** لتغييره.
- تعرض الحلقة في الشريط العلوي ما تبقّى.

بمجرد استهلاك كل الأرصدة، تتوقف ميزات الذكاء الاصطناعي حتى إعادة التعيين الشهرية. للمتابعة، رقِّ خطتك أو [استخدم مفتاح AI الخاص بك](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/projects.md#إعداد-الذكاء-الاصطناعي-وauto-fill).

## إعداد SSO

**المكان:** [/organization#security](https://studio.intlayer.org/organization#security)

1. فعّل **تفعيل SSO** واختر نوع المزوّد: OIDC أو SAML.
2. أدخل نطاقات البريد الإلكتروني لشركتك. سيتعيّن على المستخدمين بهذه النطاقات تسجيل الدخول عبر SSO.
3. أدخل تفاصيل مزوّد الهوية: عنوان URL للمُصدر وclient ID وclient secret لـ OIDC، أو entity ID وعنوان URL لـ SSO والشهادة لـ SAML.
4. انقر على **حفظ تكوين SSO**.

## إرسال رسائل البريد من مزوّدك الخاص

**المكان:** [/organization#email](https://studio.intlayer.org/organization#email)

فعّل **استخدام خدمة بريد مخصصة** لإرسال الدعوات والإشعارات عبر SMTP أو Resend بدلًا من خدمة البريد الافتراضية في Intlayer.

## حذف منظمة

> [!WARNING]
> لا يمكن التراجع عن ذلك. تُحتفظ بحسابات أعضائها.

1. [احذف كل المشاريع](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/projects.md#حذف-مشروع) التابعة للمنظمة أولًا. لا يمكن حذف منظمة ما زالت تحتوي على مشاريع.
2. افتح [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone)، وانقر على **حذف المنظمة**، ثم اضغط مطولًا على الزر للتأكيد.

<StudioView page="organization#danger-zone" highlight="delete" />

## روابط مفيدة

- [أين تجد كل شيء في Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/navigation.md)
- [الأعضاء والأدوار](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/members.md)
- [الاستضافة الذاتية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md)
