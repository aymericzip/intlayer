---
createdAt: 2025-12-18
updatedAt: 2026-12-10
priority: 8
title: "بديل مفتوح المصدر لـ Lokalise لتطبيقات JavaScript"
description: "أصبح Lokalise يحاسب بالكلمات المعالجة، بما فيها الذكاء الاصطناعي. Intlayer بديل مفتوح المصدر لتطبيقات JS: استضافة ذاتية، ومفاتيح ذكاء اصطناعي خاصة بك، ومحتوى مُنمّط."
keywords:
  - بديل lokalise
  - منافسو lokalise
  - أسعار lokalise
  - بديل مفتوح المصدر لـ lokalise
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - lokalise
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: الإصدار الأولي
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# بديل مفتوح المصدر لـ Lokalise لتطبيقات JavaScript

اشتهر Lokalise بأنه نظام إدارة الترجمة (TMS) الذي لم يمانع المطورون استخدامه: محرر نظيف، وواجهة API متينة، وإضافة Figma، وتحديثات over-the-air لتطبيقات الجوال. وبالنسبة لفريق منتج يطلق الويب وiOS وAndroid من مجموعة مفاتيح واحدة، لا يزال يؤدي ذلك جيدًا.

يحاسب Lokalise الآن بالـ processed words، والترجمة بالذكاء الاصطناعي تُحسب ضمنها. إذا كان الذكاء الاصطناعي ينتج معظم ترجماتك، فأنت تدفع سعر الكلمة في خطتك مقابل عمل تكلفته أقل بكثير لدى مزود النموذج.

## جدول المحتويات

<TOC/>

## الإجابة المختصرة

احتفظ بـ Lokalise إذا:

- كنت تطلق تطبيقات iOS وAndroid أصلية وتعتمد على تحديثات النصوص over-the-air؛
- كان المصممون يعملون على النصوص في Figma قبل أن يكتب المطورون الكود؛
- كنت تريد منصة مستضافة دون بنية تحتية تديرها.

جرّب Intlayer إذا:

- كان منتجك تطبيق ويب مبنيًا على React أو Next.js أو Vue أو Nuxt أو Svelte أو Angular أو إطار JavaScript آخر؛
- كان الذكاء الاصطناعي يتولى معظم الترجمة، وما تدفعه فعليًا هو حصة الـ processed words؛
- كنت تريد محتوى مُنمّطًا داخل الـ codebase، أو تحتاج إلى الاستضافة الذاتية.

## كيف يحاسب Lokalise الآن

تعتمد خطط Lokalise على الـ processed words، لا على المفاتيح أو المقاعد. وفقًا لمركز المساعدة، تُحسب الكلمة عندما تنشئ عملية ما محتوى أو تحدّثه في اللغة الأساسية أو في لغة مستهدفة، سواء يدويًا أو عبر الاستيراد أو بالذكاء الاصطناعي أو بالترجمة الآلية. والمفتاح المحذوف الذي يُستورد من جديد يُحسب مرة أخرى.

الخطط المعروضة في صفحة أسعار Lokalise بتاريخ 10 ديسمبر 2026:

| الخطة      | السعر             |
| :--------- | :---------------- |
| Explorer   | 149 دولارًا شهريًا   |
| Growth     | 379 دولارًا شهريًا   |
| Advanced   | 1,049 دولارًا شهريًا |
| Enterprise | عند الطلب         |

بالنسبة لفريق يترجم بالذكاء الاصطناعي أولًا، فإن كل تعديل في المصدر يطلق جولة ذكاء اصطناعي جديدة يعيد حساب الكلمات، ويتبع سعر الترجمة بالذكاء الاصطناعي الخطة لا التكلفة الفعلية للنموذج.

## الدورة نفسها مع Intlayer

<iframe title="محرر مرئي + CMS لتطبيق الويب الخاص بك: شرح Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

يبقي Intlayer الدورة داخل مستودعك وCI:

- لكل مكوّن ملف `.content.ts` أو JSON يحتوي كل اللغات. تُولَّد الأنواع، فيكتشف `tsc` المفتاح الناقص ويكتشف الـ build اللغة الناقصة.
- يرسل `npx intlayer fill` الحقول الجديدة أو المعدلة فقط إلى مزودك (OpenAI أو Anthropic أو Mistral أو Gemini) أو إلى نموذج محلي عبر Ollama أو LM Studio. يسجل ملف journal ما تُرجم سابقًا، فلا يُرسل نص لم يتغير مرتين أبدًا.
- يعدّل غير المطورين النص في المحرر المرئي، الذي يعمل فوق تطبيقك ويكتب التغييرات في ملفات المحتوى. ويتولى CMS المحتوى الذي يجب أن يتغير دون deploy.
- يمكنك استخدام سحابة Intlayer، أو استضافة CMS والمحرر ذاتيًا باستخدام Docker. النسخة المستضافة ذاتيًا بترخيص Apache-2.0 + Commons Clause، دون حد للمقاعد أو الكلمات أو المشاريع.
- يفحص `intlayer scan` صفحة منشورة بحثًا عن `hreflang` والروابط canonical و`<html lang>` ومحتوى لغات أخرى يتسرب إلى bundle الـ JavaScript، وهذا ما لا يتحقق منه أي TMS.

- [أمر fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md)
- [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [دليل الاستضافة الذاتية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md)
- [أمر scan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/scan.md)

## مقارنة جنبًا إلى جنب

|                          | Lokalise                          | Intlayer                                   |
| :----------------------- | :-------------------------------- | :----------------------------------------- |
| الترخيص                  | مملوك                             | Apache-2.0 (CMS: Commons Clause)           |
| الاستضافة                 | سحابة Lokalise                    | استضافة ذاتية مجانية، أو سحابة Intlayer    |
| الفوترة                  | Processed words حسب الخطة         | مجاني عند الاستضافة الذاتية، فاتورة النموذج |
| الترجمة بالذكاء الاصطناعي | مدمجة، تُحسب كـ processed words    | مفتاحك الخاص أو نموذج محلي                 |
| مصدر الحقيقة             | مشروع Lokalise متزامن مع المستودع | المستودع، واختياريًا CMS                    |
| أمان الأنواع              | يعتمد على مكتبة i18n لديك         | مولَّد من المحتوى                            |
| أدوات التصميم            | إضافة Figma                       | لا شيء                                      |
| الجوال                   | SDK لـ iOS وAndroid، over-the-air | React Native وExpo فقط                     |
| المنصات                  | الكل                              | أطر JavaScript فقط                         |
| تدقيق i18n وSEO          | لا                                 | `intlayer scan`، إضافة Chrome              |

## أين يقصر Intlayer

- يغطي أطر JavaScript فقط: لا iOS ولا Android أصليين، ولا PHP أو Ruby أو Python أو Java أو .NET.
- لا يوجد تكامل مع أدوات التصميم، لذا يجب نقل النصوص المكتوبة في Figma يدويًا.
- لا توجد ذاكرة ترجمة ولا مدير مسارد. تُكتب المصطلحات والنبرة في موجّه `applicationContext`.
- الاستضافة الذاتية تتطلب وقتًا للتشغيل. إذا كنت لا تريد تشغيل أي شيء، فاستخدم النسخة السحابية أو ابقَ على TMS مستضاف.

## الأسئلة الشائعة

<FAQ>

<Question title="مكتبة i18n مفتوحة المصدر أم TMS: أيهما أفضل لفريق يقوده المطورون؟">

في فريق يكتب فيه المطورون النصوص ويراجعونها، تتفوق عادةً مكتبة فيها ترجمة بالذكاء الاصطناعي داخل CLI: مصدر حقيقة واحد، ولا مزامنة، وأنواع على كل مفتاح. يصبح TMS مبررًا عندما يترجم غير المطورين معظم المحتوى، أو عندما يمتد المنتج إلى منصات لا تغطيها المكتبة.

</Question>

<Question title="من هم أبرز منافسي Lokalise؟">

أنظمة TMS المستضافة: Crowdin وPhrase وTransifex وSmartling. ومفتوحة المصدر: Weblate بترخيص GPL، وTolgee وهو open core. ولتطبيقات JavaScript التي تترجم بالذكاء الاصطناعي، يستبدل Intlayer نظام TMS بمكتبة وCLI وCMS يمكن استضافته ذاتيًا.

</Question>

<Question title="أي منصة ترجمة تناسب شركة ناشئة بلا فريق عمليات؟">

منصة مستضافة. مع Intlayer يعني ذلك النسخة السحابية، أو CLI وحده: يعمل `fill` و`test` في CI الحالي لديك دون خادم. الاستضافة الذاتية مجانية، لكنها تجعلك مسؤولًا عن النسخ الاحتياطي والتحديثات.

</Question>

<Question title="هل يمكنني الانتقال من Lokalise دون إعادة كتابة مكوناتي؟">

نعم. نزّل ملفاتك من Lokalise، ثم استخدم محول التوافق الخاص بمكتبتك (`react-i18next` أو `next-intl` أو `vue-i18n` أو `react-intl` أو Lingui) أو إضافة مزامنة JSON. تحتفظ مكوناتك بواجهتها الحالية.

- [محولات التوافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md)
- [إضافة sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md)

</Question>

</FAQ>

## لمزيد من القراءة

- [بديل Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/l10n_platform_alternative/crowdin.md)
- [بديل Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/l10n_platform_alternative/phrase.md)
- [أتمتة الترجمات في CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/i18n_in_ci_cd_pipelines.md)
- [اكتشاف الترجمات الناقصة](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/detecting_missing_translations.md)
