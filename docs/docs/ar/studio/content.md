---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "إدارة المحتوى في Intlayer Studio: القواميس والترجمات"
description: "أنشئ القواميس وعدّلها وترجمها وادمجها واحذفها في Intlayer Studio، وعدّل المحتوى على موقعك، ونظّمه بالوسوم والمجموعات والمتغيرات."
keywords:
  - القواميس
  - الترجمات
  - إدارة المحتوى
  - المحرر المرئي
  - الوسوم
  - المجموعات
  - المتغيرات
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - content
author: aymericzip
---

# إدارة المحتوى في Intlayer Studio

يوجد المحتوى في القواميس. عدّلها من قائمة، أو ترجمها جنبًا إلى جنب، أو عدّلها مباشرة على موقعك.

| الصفحة                                                | استخدمها من أجل                            |
| ----------------------------------------------------- | ------------------------------------------ |
| [/](https://studio.intlayer.org)                      | رؤية تقدّم الترجمة وما هو مفقود             |
| [/dictionary](https://studio.intlayer.org/dictionary) | البحث عن القواميس وإنشاؤها وتعديلها وحذفها |
| [/translate](https://studio.intlayer.org/translate)   | ترجمة عدة قواميس في صفحة واحدة             |
| [/editor](https://studio.intlayer.org/editor)         | تعديل المحتوى على موقعك أثناء تشغيله       |

تستخدم الصفحات الأربع البيئة المحددة في الشريط العلوي. تحقق منها قبل التعديل.

> يمكن لأعضاء المشروع إنشاء القواميس وتعديلها، لكن المسؤولين وحدهم يمكنهم حذفها. المراجعون يعدّلون الترجمات، لا اللغة المصدر. راجع [الأعضاء والأدوار](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/members.md#أدوار-المشروع).

## جدول المحتويات

<TOC/>

## إضافة قواميس

- **من الكود**: شغّل [`npx intlayer dictionary push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/push.md).
- **من Studio**: افتح [/dictionary](https://studio.intlayer.org/dictionary)، وانقر على **إنشاء** وأدخل مفتاحًا. يقرأ تطبيقك القاموس بهذا المفتاح.

<StudioView page="dictionary" highlight="create" />

## تعديل قاموس

انقر على قاموس في [القائمة](https://studio.intlayer.org/dictionary)، أو افتح `/dictionary/<dictionary-key>`. تحتوي الصفحة على علامات التبويب التالية:

- **المحتوى**: الحقول وترجماتها.
- **التفاصيل**: العنوان والوصف والوسوم والموقع والنوع.
- **البيانات الوصفية**: بيانات إضافية مثل slug أو تاريخ.

عدّل الحقول، ثم انقر على **حفظ التغييرات**. مرّر المؤشر فوق الزر لمراجعة كل تغيير قبل الحفظ. يعيدك **تجاهل التغييرات** إلى النسخة المحفوظة.

يعرض موقعك المحتوى الجديد في الـ build التالي، أو فورًا مع [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/live-sync.md).

## ترجمة المحتوى

- **قاموس واحد**: في علامة التبويب **المحتوى**، صفِّ على **مفقود**، ثم اكتب الترجمات أو استخدم أزرار الذكاء الاصطناعي لملء صف أو عمود. راجع قيم الذكاء الاصطناعي قبل الحفظ.
- **عدة قواميس**: افتح [/translate](https://studio.intlayer.org/translate)، وعدّل، ثم انقر على **حفظ الكل**.
- **تلقائيًا**: فعّل [auto-fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/projects.md#إعداد-الذكاء-الاصطناعي-وauto-fill). يظهر عندئذٍ زر **حالة الترجمة** في الشريط العلوي ويعرض المهام الجارية.

تستخدم الترجمة بالذكاء الاصطناعي [أرصدة الذكاء الاصطناعي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/organization.md#متابعة-أرصدة-الذكاء-الاصطناعي-والتخزين) الخاصة بمنظمتك، ما لم يكن للمشروع مفتاح AI خاص به.

<StudioView page="translate" />

## تعديل المحتوى على موقعك

افتح [/editor](https://studio.intlayer.org/editor). يعرض Studio تطبيقك: اضغط مطولًا على نص، أو انقر عليه مع `Ctrl`/`⌘`، لتعديل قاموسه.

تحتاج الصفحة إلى عنوان URL للتطبيق في [إعدادات المشروع](https://studio.intlayer.org/projects#configuration)، وإلى حزمة `@intlayer/editor` في تطبيقك. راجع [دليل الإعداد](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md#تثبيت-حزم-المحرر-والتحليلات).

<StudioView page="editor" />

## حذف القواميس

- **قاموس واحد**: افتحه وانقر على **حذف القاموس**، ثم اضغط مطولًا على الزر للتأكيد.
- **عدة قواميس**: حدّدها في [القائمة](https://studio.intlayer.org/dictionary)، وانقر على **حذف**، ثم اضغط مطولًا على الزر للتأكيد.

حذف قاموس في Studio لا يحذف ملف `.content` من الكود.

## دمج المكررات

إذا كان قاموسان يشتركان في المفتاح نفسه، يظهر زر **دمج** أعلى [القائمة](https://studio.intlayer.org/dictionary). اختر القاموس الذي تريد الاحتفاظ به: تكون الأولوية لقيمه، ويُحذف الآخر.

## التنظيم بالوسوم والمجموعات والمتغيرات

| الصفحة                                                | استخدمها من أجل                                                                                                                                            |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [/tags](https://studio.intlayer.org/tags)             | تجميع القواميس وإعطاء الذكاء الاصطناعي تعليمات، مثل نبرة أو glossary                                                                                        |
| [/collection](https://studio.intlayer.org/collection) | إدارة قوائم عناصر تشترك في مفتاح واحد. راجع [المجموعات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/collections.md) |
| [/variants](https://studio.intlayer.org/variants)     | إدارة عدة نسخ من المحتوى نفسه. راجع [المتغيرات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/variants.md)            |

يمكن إخفاء هذه الصفحات من الشريط الجانبي. راجع [إظهار قسم مخفي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/navigation.md#إظهار-قسم-مخفي).

## رفع الصور

افتح [/assets](https://studio.intlayer.org/assets)، وانقر على **رفع صورة**، ثم على **نسخ الرابط** لاستخدام الصورة في محتواك.

استخدم شريط البحث للعثور على صورة باسمها، و**وضع العرض** للتبديل بين الشبكة والقائمة.

### عرض صورة مختلفة لكل لغة

في مشروع متعدد اللغات، تُفتح نافذة **اللغات** بعد كل رفع. وبالنسبة إلى صورة موجودة، انقر على أيقونة **اللغات** في بطاقتها. انقر على **إضافة صورة** بجانب اللغة لتعيين صورتها.

انقر على **عرض بحجم أكبر** على صورة لتصفّح نسخها: الصورة الافتراضية أولًا، ثم كل لغة، ويمكنك استبدالها أو إزالتها من هناك.

لا يتغير عنوان URL الذي تستخدمه في المحتوى. تُختار الصورة بهذا الترتيب:

1. معامل البحث `locale`: `https://…/image.png?locale=fr`
2. ملف تعريف الارتباط `INTLAYER_LOCALE` الخاص بالزائر
3. الصورة الافتراضية

تستخدم `fr-CA` صورة `fr` إذا لم تكن لها صورة. إذا كان عنوان URL مستخدمًا قبل إضافة لغة، فقد تقدّم ذاكرات التخزين المؤقت الصورة السابقة لمدة تصل إلى ساعة.

> لا يرسل المتصفح ملف تعريف الارتباط إلا إلى النطاق الذي ضُبط له. إذا كان موقعك وواجهة Intlayer API على نطاقين مختلفين (وهو الحال دائمًا مع النسخة المستضافة)، فأضف `?locale=` إلى عنوان URL.

## الأسئلة الشائعة

<FAQ>

<Question title="لماذا لا يظهر قاموسي في القائمة؟">

تحقق من المشروع والبيئة في الشريط العلوي، ثم من عوامل تصفية القائمة. إذا كان القاموس موجودًا في الكود فقط، فنفّذ له push أولًا.

</Question>
<Question title="لماذا لا يمكنني تعديل قاموس أو حفظه؟">

يتطلب إنشاء القواميس وتعديلها دور **مسؤول** أو **عضو** في المشروع. لا يمكن للمراجعين إلا تعديل الترجمات، لا اللغة المصدر، والعضو المقيّد ببعض اللغات لا يعدّل إلا هذه اللغات. بعض الحقول أيضًا للقراءة فقط لأنها تأتي من الكود.

</Question>
<Question title="هل أستخدم قاموسًا أم جدول قاعدة بيانات؟">

استخدم القواميس لنصوص واجهتك، و[الجداول](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_database.md#قاموس-أم-جدول؟) لبياناتك، مثل المنتجات أو المقالات.

</Question>

</FAQ>

## روابط مفيدة

- [أين تجد كل شيء في Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/navigation.md)
- [إعداد Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)
- [Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/feature_flags.md)
