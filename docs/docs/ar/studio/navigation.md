---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 8
title: "التنقل في Intlayer Studio: أين تجد كل صفحة وإعداد"
description: "اعثر على عنوان URL المناسب في Intlayer Studio لكل مهمة: إنشاء مفتاح وصول، وإضافة أعضاء، وإدارة القواميس، وتبديل البيئة، وتغيير الخطة أو حذف حسابك."
keywords:
  - Intlayer Studio
  - التنقل
  - لوحة التحكم
  - مفاتيح الوصول
  - الأعضاء
  - القواميس
  - إعدادات الحساب
  - CMS
slugs:
  - doc
  - concept
  - studio
  - navigation
author: aymericzip
---

# التنقل في Intlayer Studio

عنوان URL المباشر لكل مهمة في [Intlayer Studio](https://studio.intlayer.org).

تستضيفه بنفسك (self-hosted)؟ استبدل `https://studio.intlayer.org` بعنوانك. المسارات هي نفسها.

## جدول المحتويات

<TOC/>

## قبل أن تبدأ: المنظمة والمشروع والبيئة

يتكون Studio من ثلاثة مستويات:

- تضم **المنظمة** الأعضاء والخطة والمشاريع.
- يضم **المشروع** محتوى تطبيق واحد ومفاتيح وصوله وإعداداته.
- تحتفظ **البيئة** (`production`، `staging`…) بنسختها الخاصة من محتوى المشروع.

لا تحتوي عناوين URL في Studio على اسم المشروع. **تعرض كل صفحة المنظمة والمشروع والبيئة المحددة في الشريط العلوي**: إذا فتح رابط محتوى خاطئًا، فتحقق منها أولًا.

<StudioView page="overview" highlight="projects" />

## العثور على صفحة حسب المهمة

### الحساب

| أريد أن…                         | اذهب إلى                                                                        |
| -------------------------------- | ------------------------------------------------------------------------------- |
| أسجّل الدخول                      | [/auth/login](https://studio.intlayer.org/auth/login)                           |
| أنشئ حسابًا                       | [/auth/register](https://studio.intlayer.org/auth/register)                     |
| أعيد تعيين كلمة مرور منسية       | [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) |
| أغيّر اسمي أو صورتي أو كلمة مروري | [/profile](https://studio.intlayer.org/profile)                                 |
| أفعّل 2FA أو أضيف passkey         | [/profile](https://studio.intlayer.org/profile)                                 |
| أربط GitHub أو GitLab أو Google  | [/profile](https://studio.intlayer.org/profile)، **الحسابات المرتبطة**          |
| أحذف حسابي                       | [/profile](https://studio.intlayer.org/profile)، **حذف الحساب** في الأسفل        |

راجع [إدارة حسابك](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/account.md).

### المشروع

| أريد أن…                                   | اذهب إلى                                                                      |
| ------------------------------------------ | ----------------------------------------------------------------------------- |
| أنشئ مشروعًا أو أفتحه أو أعيد تسميته        | [/projects](https://studio.intlayer.org/projects)                             |
| أنشئ مفتاح وصول أو أحدّثه أو أحذفه          | [/projects#access-keys](https://studio.intlayer.org/projects#access-keys)     |
| أضيف عضوًا إلى مشروع أو أقيّد وصوله          | [/projects#members](https://studio.intlayer.org/projects#members)             |
| أغيّر اللغات أو عنوان URL للتطبيق           | [/projects#configuration](https://studio.intlayer.org/projects#configuration) |
| أنشئ بيئة أو أرحّلها أو أحذفها              | [/projects#general](https://studio.intlayer.org/projects#general)             |
| أستخدم مفتاح AI الخاص بي أو أفعّل auto-fill | [/projects#ai](https://studio.intlayer.org/projects#ai)                       |
| أربط مستودع Git أو CI أو webhooks          | [/projects#repository](https://studio.intlayer.org/projects#repository)       |
| أرى استخدام الذكاء الاصطناعي يوميًا والتخزين | [/projects#usage](https://studio.intlayer.org/projects#usage)                 |
| أحذف مشروعًا                                | [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone)     |

راجع [إدارة المشاريع](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/projects.md) و[مفاتيح الوصول](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/access_keys.md).

### المنظمة

| أريد أن…                           | اذهب إلى                                                                          |
| ---------------------------------- | --------------------------------------------------------------------------------- |
| أعيد تسمية المنظمة                 | [/organization#general](https://studio.intlayer.org/organization#general)         |
| أدعو عضوًا أو أزيله أو أغيّر دوره    | [/organization#members](https://studio.intlayer.org/organization#members)         |
| أغيّر الخطة أو أرى الفواتير         | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| أرى أرصدة الذكاء الاصطناعي والتخزين | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| أعدّ SSO                            | [/organization#security](https://studio.intlayer.org/organization#security)       |
| أرسل رسائل البريد من مزوّدي الخاص   | [/organization#email](https://studio.intlayer.org/organization#email)             |
| أحذف المنظمة                       | [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone) |

راجع [الأعضاء والأدوار](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/members.md) و[إدارة منظمتك](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/organization.md).

### المحتوى

| أريد أن…                                  | اذهب إلى                                              |
| ----------------------------------------- | ----------------------------------------------------- |
| أرى تقدّم الترجمة                          | [/](https://studio.intlayer.org)، صفحة **نظرة عامة**  |
| أنشئ قاموسًا أو أعدّله أو أحذفه             | [/dictionary](https://studio.intlayer.org/dictionary) |
| أفتح قاموسًا واحدًا                         | `/dictionary/<dictionary-key>`                        |
| أترجم عدة قواميس جنبًا إلى جنب             | [/translate](https://studio.intlayer.org/translate)   |
| أعدّل المحتوى مباشرة على موقعي             | [/editor](https://studio.intlayer.org/editor)         |
| أدير المجموعات                            | [/collection](https://studio.intlayer.org/collection) |
| أدير المتغيرات                            | [/variants](https://studio.intlayer.org/variants)     |
| أعطي الذكاء الاصطناعي تعليمات بالوسوم      | [/tags](https://studio.intlayer.org/tags)             |
| أضبط المسرد الذي يتبعه الذكاء الاصطناعي    | [/glossary](https://studio.intlayer.org/glossary)     |
| أرفع الصور                                | [/assets](https://studio.intlayer.org/assets)         |
| أتصفح الجداول والسجلات                     | [/database](https://studio.intlayer.org/database)     |
| أستورد السجلات أو أصدّرها                   | `/database/<table>`                                   |
| أستورد أي قائمة أخرى أو أصدّرها بصيغة JSON | **استيراد JSON** و**تصدير JSON** في شريط أدواتها      |
| أقرأ مخطط جدول                            | `/database/<table>/schema`                            |
| أفرغ جدولًا أو أحذفه                        | `/database/<table>/settings`                          |

راجع [إدارة المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/content.md) و[Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_database.md).

### الإصدار والقياس

| أريد أن…                          | اذهب إلى                                                                    | الدليل                                                                                                      |
| --------------------------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| أبدّل feature flag                 | [/flags](https://studio.intlayer.org/flags)                                 | [Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/feature_flags.md)             |
| أرى اختبار A/B أو أبدأه           | [/experiments](https://studio.intlayer.org/experiments)                     | [اختبار A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/ab_testing.md)                   |
| أنشئ اختبار A/B                   | [/experiments/new](https://studio.intlayer.org/experiments/new)             | [اختبار A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/ab_testing.md)                   |
| أرى الزوار والصفحات واللغات       | [/analytics](https://studio.intlayer.org/analytics)                         | [التحليلات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/analytics.md)                      |
| أرى الأهداف المرسلة بـ `track()`   | [/analytics#signals](https://studio.intlayer.org/analytics#signals)         | [التحليلات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/analytics.md)                      |
| أنشئ قمع تحويل                    | [/analytics#funnels](https://studio.intlayer.org/analytics#funnels)         | [التحليلات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/analytics.md#الأقماع)               |
| أحذف بيانات التحليلات              | [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone) | [التحليلات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/analytics.md#حذف-البيانات)         |
| أعيد ضبط نتائج اختبار A/B         | `/experiments/<experiment-key>/setup`                                       | [اختبار A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/ab_testing.md#تعديل-تجربة-جارية) |
| أفحص موقعي بحثًا عن مشكلات i18n SEO | [/scanner](https://studio.intlayer.org/scanner)                             |                                                                                                             |
| أعدّل repository على GitHub أونلاين | [/ide](https://studio.intlayer.org/ide)                                     |                                                                                                             |

## التنقل في الواجهة

### الشريط العلوي

- **قوائم المنظمة والمشروع والبيئة**: بدّل بينها، أو أنشئ منظمة أو مشروعًا. لا تُفتح قائمة البيئة إلا إذا كان للمشروع عدة بيئات.
- **قائمة التطبيقات**: تظهر عندما يحتوي `auth.applicationURL` على عدة عناوين URL. تحدد العنوان الذي يفتحه المحرر المرئي والماسح ورابط الزيارة. تحتفظ Analytics بفلتر النطاق الخاص بها.
- **البحث** (`Ctrl + K` أو `⌘ K`): يفتح أي صفحة أو قاموس أو جدول قاعدة بيانات أو وسم، ويغيّر المظهر.
- **حلقة الاستخدام**: أرصدة الذكاء الاصطناعي والتخزين المتبقية.
- **مساعد الذكاء الاصطناعي**: يجيب عن أسئلة حول مشروعك ويمكنه إجراء تغييرات توافق عليها أنت أولًا.

انقر على أيقونة المعلومات بجانب عنوان الصفحة (**حول هذه الصفحة**) لمعرفة الغرض منها وفتح دليلها.

توجد لغة Studio ومظهره أسفل الصفحة.

<StudioView page="assistant" />

### الشريط الجانبي

يجمّع الشريط الجانبي الصفحات في **المحتوى** و**التطوير** و**رؤى** و**الإعدادات**.

- انقر على **العودة إلى جميع المشاريع** لمغادرة المشروع الحالي ورؤية القائمة. ومن هناك، يعرض **العودة إلى جميع المنظمات** منظماتك.
- انقر على بريدك الإلكتروني في الأسفل لفتح ملفك الشخصي، أو إضافة حساب آخر، أو تسجيل الخروج.
- مرّر المؤشر فوق صفحة قاموس أو وسم أو جدول أو محرر وافتح **المزيد من الإجراءات** لتثبيتها أو إعادة تسميتها. اسحب العناصر لإعادة ترتيبها.
- افتح قاموسًا أو وسمًا أو جدولًا أو سجلًا في قاعدة البيانات وانقر على أيقونة الدبوس (**تثبيت في الشريط الجانبي**) لإبقائه في الشريط الجانبي.
- اضغط `Alt + ←` لطي الشريط الجانبي.

<StudioView page="dictionary" />

### إظهار قسم مخفي

الأقسام المخفية افتراضيًا:

| القسم                                                 | كيفية إظهاره                                                                                                                                                |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| قاعدة البيانات والمتغيرات وأعلام الميزات واختبارات A/B | تظهر بمجرد الإعلان عنها في الإعدادات التي أرسلتها عبر push. لإظهارها قبل ذلك، انقر على أيقونة الإعدادات (**الأقسام الظاهرة**).                                    |
| المجموعات والوسوم                                     | تظهر بمجرد أن يستخدمها قاموس. لإظهارها قبل ذلك، استخدم **الأقسام الظاهرة**.                                                                                   |
| المسرد                                                | مخفي دائمًا في البداية. لإظهاره، استخدم **الأقسام الظاهرة**.                                                                                                   |
| محرر                                                  | يظهر بمجرد أن تكون قيمة `editor.enabled` هي `true` في الإعدادات التي أرسلتها عبر push. لإظهاره قبل ذلك، استخدم **الأقسام الظاهرة**.                            |
| IDE                                                   | يظهر بمجرد ربط repository على GitHub في [/projects#repository](https://studio.intlayer.org/projects#repository). لإظهاره قبل ذلك، استخدم **الأقسام الظاهرة**. |
| الأصول                                                 | يظهر بمجرد أن يكون للمشروع أصل. لرفع أول أصل، استخدم **الأقسام الظاهرة**.                                                                                    |
| الماسح                                                | يظهر بمجرد أن يكون عنوان URL للتطبيق في المشروع عامًا. لا يمكن فحص عنوان `localhost`.                                                                         |
| تحليلات                                                | يظهر بمجرد تفعيل `@intlayer/analytics` في الإعدادات التي أرسلتها عبر push، أو بمجرد جمع الزيارات. لإظهاره قبل ذلك، استخدم **الأقسام الظاهرة**.                 |

يظهر القسمان **قواميس** و**ترجمة** افتراضيًا. لإخفاء أحدهما، ألغِ تحديده في **الأقسام الظاهرة**.

شغّل `npx intlayer config push` لتحديث هذه القيم الافتراضية من `intlayer.config.ts`. ولا يزال بإمكانك تحديد أي قسم أو إلغاء تحديده في **الأقسام الظاهرة**: يتذكر متصفحك اختياراتك إلى أن يغيّر push القيم الافتراضية.

يمكن لدورك أيضًا إخفاء قسم: تتطلب قاعدة البيانات وأعلام الميزات واختبارات A/B إذن القراءة المناسب.

## الأسئلة الشائعة

<FAQ>

<Question title="لماذا يفتح /projects إعدادات مشروع واحد بدلًا من القائمة؟">

هناك مشروع محدد. انقر على **العودة إلى جميع المشاريع** أعلى الشريط الجانبي لرؤية القائمة.

</Question>
<Question title="لماذا أصل إلى صفحة المشروع أو المنظمة عند فتح رابط؟">

تحتاج الصفحة إلى مشروع، ولا يوجد مشروع محدد. حدّد منظمة، ثم مشروعًا، وافتح الرابط مجددًا.

</Question>
<Question title="لماذا يكون زر معطّلًا أو قسم مفقودًا؟">

دورك لا يسمح بهذا الإجراء. حذف المشروع مثلًا لا يظهر إلا لمسؤولي المشروع. راجع [الأعضاء والأدوار](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/members.md).

</Question>

</FAQ>
