---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "بديل مفتوح المصدر لـ Phrase Strings لتطبيقات JS"
description: "مقارنة بين Phrase Strings وIntlayer لتطبيقات JavaScript: نموذج التسعير، وسير عمل المطور، والترجمة بالذكاء الاصطناعي بمفاتيحك، والاستضافة الذاتية والحدود."
keywords:
  - بديل phrase
  - بديل phrase strings
  - بديل memsource
  - phrase tms
  - tms مفتوح المصدر
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - phrase
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: الإصدار الأولي
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
---

# بديل مفتوح المصدر لـ Phrase Strings لتطبيقات JavaScript

Phrase منتجان تحت علامة تجارية واحدة. اشترت Memsource، وهي نظام لإدارة الترجمة (TMS) مخصص للمستندات، أداة Phrase القائمة على المفاتيح لنصوص البرمجيات في يناير 2021. اندمجت العلامتان في سبتمبر 2022: أصبحت Memsource هي Phrase TMS، وأصبح المنتج الأصلي Phrase Strings.

يشرح هذا التاريخ لمن صُمم Phrase: فرق التوطين التي تدير الترجمة كقسم مستقل، مع وكالات وذاكرات ترجمة وتقييم للجودة وسير عمل يشمل المستندات والتطبيقات ومحتوى التسويق. كثير من الفرق لا تشبه ذلك أبدًا: بضعة مطورين يطلقون تطبيق JavaScript ويترجمون معظمه بالذكاء الاصطناعي.

## جدول المحتويات

<TOC/>

## الإجابة المختصرة

احتفظ بـ Phrase إذا:

- كان فريق توطين يدير وكالات ومترجمين مستقلين، مع ذاكرة ترجمة وتقييم للجودة؛
- كنت تترجم مستندات أو ملفات InDesign أو ترجمات فيديو إلى جانب تطبيقك؛
- كان قسم المشتريات يشترط مزودًا مؤسسيًا يوفر SSO وسجلات تدقيق وعقد دعم.

جرّب Intlayer إذا:

- كان المطورون هم المسؤولين عن الترجمات، ولا يوجد قسم توطين يحتاج إلى أدوات؛
- كان تطبيقك يعمل على React أو Next.js أو Vue أو Nuxt أو Svelte أو Angular أو إطار JavaScript آخر؛
- كنت تريد أن يحاسبك مزود النموذج مباشرة على الترجمة بالذكاء الاصطناعي، مع إمكانية استضافة كل شيء ذاتيًا.

## كيف يربح Phrase

يبيع Phrase خططه في ثلاثة مسارات: الشركات، والمطورون والمصممون، والمستقلون ومزودو خدمات اللغة. وتبيع صفحة أسعاره أيضًا ترجمة احترافية عبر المنصة، بدءًا من 0.06 دولار أمريكي للكلمة (تم التحقق في 10 ديسمبر 2026).

هذا نشاط تجاري مشروع، والمنصة مبنية حوله: مسودات بالذكاء الاصطناعي، وتقييمات جودة تحدد المقاطع التي تحتاج إلى مراجعة بشرية، ومزودون على بعد نقرة. إذا كان تطبيقك يحتاج فقط إلى ترجمة بالذكاء الاصطناعي يراجعها المطور الذي كتب الميزة، فأنت تدفع ثمن pipeline لا تستخدمه.

## مقارنة سير عمل المطور

في Phrase Strings، يحمل الكود المفاتيح وتحمل المنصة النص. دورة نموذجية:

1. يضيف المطور مفاتيح إلى ملف JSON أو YAML ويرسلها عبر CLI الخاص بـ Phrase أو مزامنة GitHub.
2. يملأ المترجمون أو الذكاء الاصطناعي اللغات الأخرى في Phrase.
3. يسحب المطور الترجمات قبل الإصدار.

مع Intlayer، تبقى الدورة داخل المستودع:

1. يكتب المطور المكون وملف `.content.ts` الخاص به، أو يترك `npx intlayer extract` يستخرج النصوص من المكون.
2. يترجم `npx intlayer fill` اللغات الناقصة بمفتاح الذكاء الاصطناعي الخاص بك.
3. يُفشل `npx intlayer test` عملية CI إذا كانت لغة ما لا تزال ناقصة.

<iframe title="كيفية أتمتة ترجمات JSON الخاصة بـ next-intl باستخدام Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

غياب خطوة المزامنة يعني عدم وجود تعارض بين المستودع والمنصة، ولا إصدار متوقف بسبب pull لم يشغله أحد. ولا يزال لغير المطورين واجهة: يحرر المحرر المرئي التطبيق أثناء تشغيله ويكتب في ملفات المحتوى، ويحرر CMS المحتوى الذي يتغير دون deploy.

- [أمر extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md)
- [أمر fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md)
- [أمر test](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/test.md)
- [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)

## مقارنة جنبًا إلى جنب

|                          | Phrase Strings                        | Intlayer                                  |
| :----------------------- | :------------------------------------ | :---------------------------------------- |
| مصمم لـ                  | فرق التوطين والوكالات والمؤسسات الكبرى | المطورين الذين يطلقون تطبيقات JavaScript  |
| الترخيص                  | مملوك                                 | MIT (Studio: Apache 2.0 + Commons Clause) |
| الاستضافة                 | سحابة Phrase                          | استضافة ذاتية مجانية، أو سحابة Intlayer   |
| الترجمة بالذكاء الاصطناعي | مدمجة، ضمن خطط Phrase                 | مفتاحك الخاص أو نموذج محلي                |
| الترجمة البشرية          | تُباع على المنصة، من 0.06 دولار للكلمة  | مراجعوك أنت                               |
| ذاكرة الترجمة، QA        | نعم                                   | لا                                         |
| مصدر الحقيقة             | مشروع Phrase متزامن مع المستودع       | المستودع، واختياريًا CMS                   |
| أمان الأنواع              | يعتمد على مكتبة i18n لديك             | مولَّد من المحتوى                           |
| وكلاء الذكاء الاصطناعي     | خادم MCP                              | خادم MCP وAgent Skills وLSP               |
| المستندات                | نعم، عبر Phrase TMS                   | Markdown فقط (`intlayer doc translate`)   |
| المنصات                  | الكل                                  | أطر JavaScript فقط                        |
| تدقيق i18n وSEO          | لا                                     | `intlayer scan`، إضافة Chrome             |

## أين يقصر Intlayer

- لا يملك أيًا من الأدوات التي يعتمد عليها فريق التوطين: لا ذاكرة ترجمة ولا مدير مسارد ولا تقييم جودة ولا إدارة مزودين. تُكتب المصطلحات والنبرة في موجّه `applicationContext`.
- Markdown هو صيغة المستندات الوحيدة. لا دعم لـ Word أو InDesign أو ملفات الترجمة المرئية.
- يغطي أطر JavaScript فقط: لا PHP ولا Ruby ولا Python ولا Java ولا .NET ولا iOS الأصلي ولا Android الأصلي. React Native وExpo مدعومان.
- إذا استضفته ذاتيًا، فالنسخ الاحتياطي والتحديثات وفاتورة النموذج على عاتقك.

## ما الذي يشمله "مجاني"

Intlayer مرخص بـ MIT (Studio: Apache 2.0 + Commons Clause) من البداية إلى النهاية: المكتبة وCLI والمحرر المرئي والواجهة الخلفية لـ CMS ولوحة التحكم. في وضع الاستضافة الذاتية، تعطّل الواجهة الخلفية الفوترة بالكامل: لا حد للمقاعد أو المشاريع أو التخزين، ويعمل الذكاء الاصطناعي بإعدادات مزودك الخاص. وتقدم سحابة Intlayer المستضافة خططًا مدفوعة للفرق التي تفضل عدم إدارة الخوادم.

يبقى عليك دفع شيئين: الجهاز الذي يعمل عليه، والـ tokens التي يستهلكها نموذجك.

- [دليل الاستضافة الذاتية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md)

## الأسئلة الشائعة

<FAQ>

<Question title="هل Phrase وMemsource الشيء نفسه؟">

اشترت Memsource أداة Phrase في يناير 2021، واندمجت العلامتان في سبتمبر 2022. أصبح Memsource TMS هو Phrase TMS، وأصبح منتج Phrase الأصلي Phrase Strings.

</Question>

<Question title="هل يوجد بديل مفتوح المصدر لـ Phrase؟">

لتطبيقات JavaScript، يحل Intlayer محل Phrase Strings ويمكن استضافته ذاتيًا بترخيص Apache-2.0 + Commons Clause. ولترجمة المستندات وسير عمل TMS التقليدي، فإن Weblate مفتوح المصدر بالكامل بترخيص GPL. أما Tolgee فهو open core: معظم الكود بترخيص Apache-2.0، وتحتاج ميزات المؤسسات إلى مفتاح ترخيص.

</Question>

<Question title="هل يمكن دمج Intlayer في stack قائم؟">

نعم، إذا كان الـ stack مبنيًا على JavaScript. تحافظ محولات التوافق على واجهات `next-intl` و`vue-i18n` و`react-i18next` و`react-intl` وLingui، وتترك إضافات المزامنة ملفات JSON أو PO كما هي.

- [محولات التوافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md)

</Question>

<Question title="هل يمكنني استخدام Phrase وIntlayer معًا؟">

نعم. يستطيع Intlayer كتابة محتواه في ملفات JSON أو PO يستوردها Phrase Strings. يمكنك الإبقاء على Phrase لمستندات التسويق وترك المطورين يديرون التطبيق باستخدام Intlayer.

</Question>

</FAQ>

## لمزيد من القراءة

- [بديل Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/l10n_platform_alternative/crowdin.md)
- [بديل Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/l10n_platform_alternative/Lokalise.md)
- [أتمتة الترجمات في CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)
