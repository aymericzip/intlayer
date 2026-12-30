---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "بديل مفتوح المصدر لـ Crowdin لتطبيقات JavaScript"
description: "تبحث عن بديل أرخص لـ Crowdin؟ Intlayer مفتوح المصدر، ويمكن استضافته ذاتيًا مجانًا، ويترجم بمفاتيح الذكاء الاصطناعي الخاصة بك."
keywords:
  - بديل crowdin
  - بدائل crowdin
  - بديل مفتوح المصدر لـ crowdin
  - أسعار crowdin
  - crowdin vs lokalise
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - crowdin
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: الإصدار الأولي
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# بديل مفتوح المصدر لـ Crowdin لتطبيقات JavaScript

Crowdin نظام ناضج لإدارة الترجمة (TMS). يقرأ تقريبًا أي صيغة ملفات، ويضم مجتمعًا كبيرًا من المترجمين، وهو مجاني للمشاريع مفتوحة المصدر العامة. إذا كنت تُوطّن تطبيق جوال وواجهة خلفية بـ PHP ومركز مساعدة في مكان واحد، فمن الصعب استبداله.

تتناول هذه الصفحة حالة أضيق: تطبيق JavaScript أو TypeScript ينتج فيه نموذج ذكاء اصطناعي معظم الترجمات الآن، ويراجعها المطورون. في هذه الحالة، يضيف نظام TMS المستضاف خطوة مزامنة، وفاتورة بحسب الكلمة، ونسخة ثانية من محتواك بجانب الكود.

## جدول المحتويات

<TOC/>

## الإجابة المختصرة

احتفظ بـ Crowdin إذا:

- كنت تترجم أيضًا محتوى غير JavaScript: ملفات Android XML، وstrings في iOS، وPHP، ومستندات Office؛
- كان مترجمون متطوعون أو من وكالات يعملون يوميًا في محرر Crowdin؛
- كان مشروعك عامًا ومفتوح المصدر، فتغطيه خطة Free.

جرّب Intlayer إذا:

- كان تطبيقك يعمل على React أو Next.js أو Vue أو Nuxt أو Svelte أو Angular أو Solid أو إطار JavaScript آخر؛
- كان الذكاء الاصطناعي يتولى معظم الترجمة، وتفضل الدفع لمزود النموذج بدل منصة تحاسب بالكلمة؛
- كنت تحتاج إلى الاستضافة الذاتية، أو تريد محتوى مُنمّطًا تتم مراجعته داخل الـ codebase.

## كم يكلف Crowdin

يحاسب Crowdin بالـ hosted words: كلمات ملفات المصدر مضروبة في عدد اللغات المستهدفة. ملف من 500 كلمة في مشروع بعشر لغات مستهدفة يستهلك 5,000 hosted words.

الخطط المعروضة في صفحة أسعار Crowdin بتاريخ 10 ديسمبر 2026:

| الخطة    | السعر (فوترة سنوية) | Hosted words                            |
| :------- | :------------------ | :-------------------------------------- |
| Free     | 0 دولار              | 40,000، مشروع خاص واحد، المشاريع العامة |
| Pro      | من 75 دولارًا شهريًا   | 80,000                                  |
| Team     | من 450 دولارًا شهريًا  | 500,000                                 |
| Business | عند الطلب           | مخصص                                    |

تطبيق يحتوي على 8,000 كلمة مصدر بعشر لغات يملأ خطة Pro بالفعل، وكل locale جديد يضيف المصدر كاملًا من جديد.

## Crowdin ومكتبات i18n

يموّل Crowdin جزءًا كبيرًا من منظومة i18n في JavaScript:

- عرضت `next-intl` شعار Crowdin كشريك في ملف README حتى الإصدار 4.15؛
- يحمل README الخاص بـ Lingui شعار شراكة مع Crowdin، وثاني أكثر المساهمين نشاطًا فيه هو engineering lead في Crowdin؛
- يرعى Crowdin مشرف `vue-i18n` على GitHub.

لم يشترِ Crowdin هذه المشاريع، وهي ما زالت بترخيص MIT. هذا التمويل يبقيها قائمة، ويؤثر أيضًا في خارطة طريقها. يربح Crowdin من الكلمات المخزنة والمعالجة على منصته، لذا فإن مكتبة تترجم تطبيقك مجانًا، داخل مستودعك، وبنموذجك الخاص، ستنافس منتجه الأساسي.

لا يبيع Intlayer شيئًا بحسب الكلمة. يستدعي أمر `fill` النموذج بمفتاحك الخاص، ونظام CMS المستضاف ذاتيًا هو نفس كود النسخة السحابية، دون حدود.

## ما الذي يفعله Intlayer بشكل مختلف

<iframe title="محرر مرئي + CMS لتطبيق الويب الخاص بك: شرح Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

بدأ Intlayer كمكتبة i18n ثم نما حولها نظام CMS. الأجزاء التي تحل محل TMS:

- يعلن كل مكوّن عن محتواه في ملف `.content.ts` أو JSON بجانبه. تُولَّد الأنواع من هذا المحتوى، لذا يفشل الـ build إذا غاب locale، ولا يوجد مشروع بعيد يجب مزامنته.
- يترجم `npx intlayer fill` الحقول الجديدة أو المعدلة بمفتاحك الخاص لـ OpenAI أو Anthropic أو Mistral أو Gemini، أو بنموذج محلي عبر Ollama أو LM Studio. تدفع للمزود مباشرة.
- يأتي CMS والمحرر المرئي كصور Docker، إما حاوية واحدة شاملة أو stack من Compose. كل شيء بترخيص Apache-2.0 + Commons Clause، دون حد للمقاعد أو الكلمات أو المشاريع.
- في المحرر المرئي، تنقر على نص في تطبيقك أثناء تشغيله وتعدله. يُكتب التغيير في ملف المحتوى الصحيح ويمر بمراجعتك المعتادة.
- في CI، يعرض `intlayer test` الترجمات الناقصة، ويفحص `intlayer scan` صفحة منشورة: `hreflang`، والروابط canonical، و`<html lang>`، وكمية محتوى اللغات الأخرى المضمنة في JavaScript.
- تحافظ محولات التوافق على واجهات `next-intl` و`vue-i18n` وLingui و`react-i18next` و`react-intl`، وتبقى ملفات JSON أو PO في مكانها.

- [دليل الاستضافة الذاتية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md)
- [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [أمر scan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/scan.md)
- [محولات التوافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md)

## مقارنة جنبًا إلى جنب

|                          | Crowdin                                         | Intlayer                                   |
| :----------------------- | :---------------------------------------------- | :----------------------------------------- |
| الترخيص                  | منصة مملوكة، CLI وSDK مفتوحة المصدر             | Apache-2.0 (CMS: Commons Clause)           |
| الاستضافة                 | سحابة Crowdin                                   | استضافة ذاتية مجانية، أو سحابة Intlayer    |
| الفوترة                  | Hosted words حسب الخطة                          | مجاني عند الاستضافة الذاتية، فاتورة النموذج |
| الترجمة بالذكاء الاصطناعي | مدمجة، ضمن خطط Crowdin                          | مفتاحك الخاص أو نموذج محلي                 |
| مصدر الحقيقة             | مشروع Crowdin متزامن مع المستودع                | المستودع، واختياريًا CMS                    |
| أمان الأنواع              | يعتمد على مكتبة i18n لديك                       | مولَّد من المحتوى                            |
| التحرير في السياق        | نعم                                             | نعم، يكتب في ملفات المحتوى                 |
| صيغ الملفات              | العشرات: JSON وXLIFF وPO وAndroid وiOS وOffice… | JSON وPO و`.content.ts` وMarkdown          |
| المنصات                  | الكل                                            | أطر JavaScript فقط                         |
| المترجمون البشريون       | سوق مزودين ومجتمع                               | مراجعوك أنت                                |
| تدقيق i18n وSEO          | لا                                               | `intlayer scan`، إضافة Chrome              |

## أين يقصر Intlayer

- يغطي أطر JavaScript فقط. لا دعم لـ PHP أو Ruby أو Python أو Java أو .NET أو iOS الأصلي أو Android الأصلي. React Native وExpo مدعومان.
- لا توجد ذاكرة ترجمة ولا مدير مسارد ولا سوق مزودين. تُكتب المصطلحات والنبرة في موجّه `applicationContext` ضمن إعدادات الذكاء الاصطناعي.
- الاستضافة الذاتية لا تكلف شيئًا في التراخيص، لكن النسخ الاحتياطي والتحديثات وخادم البريد وفاتورة النموذج على عاتقك.
- المنظومة أصغر. لدى Crowdin سنوات من التكامل مع أدوات التصميم ومراكز المساعدة ووكالات الترجمة.

## الانتقال من Crowdin

<Steps>
<Step number={1} title="نزّل ترجماتك للمرة الأخيرة">

شغّل `crowdin download` ليحتوي مستودعك على أحدث نسخة من كل locale.

</Step>
<Step number={2} title="احتفظ بمكتبتك الحالية">

ثبّت محول التوافق الخاص بمكتبتك، أو إضافة مزامنة JSON أو PO. تبقى المكونات وملفات الرسائل كما هي.

- [إضافة sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md)
- [إضافة sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-po.md)

</Step>
<Step number={3} title="ترجم من جهازك، ثم من CI">

أضف مزود ذكاء اصطناعي في `intlayer.config.ts`، وشغّل `npx intlayer fill`، وراجع الـ diff. ثم شغّل الأمر نفسه في CI مع كل pull request.

- [دليل CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/CI_CD.md)

</Step>
<Step number={4} title="امنح غير المطورين محررًا إذا احتاجوا إليه">

شغّل المحرر المرئي للمحتوى الذي يديره المطورون، أو استضف CMS ذاتيًا للمحتوى الذي يديره فريق التسويق.

</Step>
</Steps>

<iframe title="كيفية أتمتة ترجمات JSON الخاصة بـ next-intl باستخدام Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## الأسئلة الشائعة

<FAQ>

<Question title="هل Crowdin مفتوح المصدر؟">

لا. المنصة مملوكة. واجهة CLI الخاصة به وعدد من حزم SDK مفتوحة المصدر على GitHub، ويمكن للمشاريع مفتوحة المصدر العامة استخدام المنصة مجانًا.

</Question>

<Question title="هل يوجد بديل مجاني لـ Crowdin؟">

لتطبيقات JavaScript، يكون Intlayer المستضاف ذاتيًا مجانيًا ودون حد للاستخدام، ولا تدفع إلا لمزود الذكاء الاصطناعي. ولأي صيغة ملفات، فإن Weblate نظام TMS مفتوح المصدر بالكامل بترخيص GPL، وأقرب إلى طريقة عمل Crowdin. أما Tolgee فهو open core: معظم الكود بترخيص Apache-2.0، وتحتاج ميزات المؤسسات إلى مفتاح ترخيص.

</Question>

<Question title="هل هناك بديل أرخص لـ Crowdin يستخدم الذكاء الاصطناعي بدل المترجمين البشريين؟">

نعم. مع Intlayer، يذهب استدعاء الذكاء الاصطناعي مباشرة من جهازك أو CI إلى مزودك، فتكلف الترجمة ما يتقاضاه النموذج مقابل الـ tokens، دون هامش بحسب الكلمة.

</Question>

<Question title="Crowdin أم Lokalise؟">

كلاهما نظام TMS مستضاف يحاسب بالكلمات، لكن بعدّاد مختلف. يحسب Crowdin الـ hosted words، أي الكلمات المخزنة مضروبة في اللغات المستهدفة. ويحسب Lokalise الـ processed words، أي كل كلمة تُنشأ أو تُحدَّث، بما في ذلك عبر الذكاء الاصطناعي أو الترجمة الآلية. المحتوى المستقر يناسب نموذج Lokalise، والتحديثات المتكررة تناسب نموذج Crowdin. راجع [بديل Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/l10n_platform_alternative/Lokalise.md).

- [بديل Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/l10n_platform_alternative/Lokalise.md)

</Question>

<Question title="هل يمكنني الاحتفاظ بـ next-intl أو Lingui أو vue-i18n؟">

نعم. تحافظ محولات التوافق على واجهاتها، لذا يمكنك اعتماد CLI والمحرر وCMS أولًا، ثم نقل المكونات لاحقًا إذا أردت.

</Question>

</FAQ>

## لمزيد من القراءة

- [بديل Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/l10n_platform_alternative/phrase.md)
- [بديل Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/l10n_platform_alternative/Lokalise.md)
- [أتمتة الترجمات في CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)
- [أفضل مكتبة i18n لـ React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/how_to_pick_react_i18n_library.md)
