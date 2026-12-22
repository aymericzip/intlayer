---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "أفضل مكتبة i18n لـ React في 2027: كيف تختار"
description: "مقارنة بين react-i18next و react-intl و use-intl و Lingui و Paraglide و Tolgee و Intlayer من حيث حجم الحزمة وتسرب المحتوى وأمان الأنواع ودعم RSC، مع بيانات اختبار الأداء."
keywords:
  - أفضل مكتبة i18n لـ react
  - react i18n
  - react internationalization
  - react-i18next
  - react-intl
  - Lingui
  - use-intl
  - Paraglide
  - Intlayer
  - مقارنة مكتبات react i18n
slugs:
  - blog
  - how-to-pick-react-i18n-library
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2081s
---

# أفضل مكتبة i18n لـ React: كيف تختار في 2027

لا توفر React أي عنصر أولي (primitive) مدمج للتدويل (i18n). المكتبة التي تختارها من اليوم الأول تحدد كيفية تخزين الترجمات، وكيفية وصولها إلى الحزمة (bundle)، ومقدار العمل اليدوي الذي سيبقى على عاتقك للسنوات القليلة القادمة. تختار معظم الفرق بناءً على الشعبية فقط، ثم تكتشف التنازلات المعمارية عند الوصول إلى 2,000 مفتاح.

يركز هذا الدليل على تطبيقات React البسيطة (Vite و React Router و TanStack Start). لدى Next.js قيودها الخاصة، والتي تم تناولها في [مقارنة Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/next-i18next_vs_next-intl_vs_intlayer.md). الأرقام مأخوذة من [اختبار أداء TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/tanstack.md) الذي أُجري في 5 ديسمبر 2026: التطبيق نفسه المكون من 10 صفحات و10 لغات، مبني بكل مكتبة على حدة.

- [مقارنة Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/next-i18next_vs_next-intl_vs_intlayer.md)
- [اختبار أداء TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/tanstack.md)

## الإجابة المختصرة

المكتبة المناسبة تعتمد على مشروعك. هذه الخيارات الافتراضية تغطي معظم الحالات.

- **تستخدم `react-i18next` بالفعل وهي تعمل جيداً**: احتفظ بها. لديها أكبر نظام بيئي وأكبر عدد من الإجابات على الإنترنت. خطط بنفسك للـ namespaces والتحميل الكسول (lazy loading) وأنواع المفاتيح، لأن أياً منها غير مفعّل افتراضياً.
- **تصلك الترجمات بصيغة ICU من TMS أو وكالة**: `react-intl` أو `use-intl`. كلتاهما تقرأ ICU بشكل أصلي.
- **تريد أقل قدر من JavaScript في كل صفحة وتقبل خطوة `extract` / `compile`**: Lingui. أضافت 4.5 KB لكل صفحة مقارنة بالتطبيق بدون i18n، وهو الأقل في المجموعة.
- **تريد مفاتيح مُنمَّطة ومحتوى بلا تسرب دون تقسيم الـ namespaces يدوياً**: Intlayer. مع `importMode: "dynamic"`، كانت المكتبة الوحيدة التي حققت 0% من محتوى الصفحات الأخرى و0% من محتوى اللغات الأخرى دون أي عمل على الـ namespaces.

## جدول المحتويات

<TOC/>

## ستة أسئلة للإجابة عليها قبل مقارنة المكتبات

جدول المقارنة لا فائدة منه دون معرفة الصفوف التي تهمك فعلاً. راجع هذه الأسئلة أولاً.

1. **كيف يتم تصيير (render) التطبيق؟** هل هو SPA فقط، أم SSR مع التروية (hydration)، أم React Server Components؟ تعمل خطافات (hooks) السياق (Context-based) في كل مكان في تطبيقات SPA. أما مع RSC، يفرض الـ hook إضافة `"use client"` على كل مكون يعرض نصاً، وبالتالي ستحتاج إلى server-side API أيضاً.
2. **من يكتب الترجمات؟** المطورون، أم فريق داخلي يستخدم نظام إدارة الترجمة (TMS)، أم وكالة تسلم ملفات ICU، أم خط أنابيب ذكاء اصطناعي (AI pipeline)؟ يحدد هذا تنسيق الكتالوج أكثر من أي تفصيل في الـ API.
3. **كم عدد اللغات والصفحات؟** لغتان وخمس صفحات يمكنها تحمل تضمين كل شيء في الحزمة. أما عشر لغات وخمسون مساراً فلا يمكنها ذلك، وتصبح استراتيجية التحميل هي التكلفة الأساسية.
4. **هل تحتاج إلى أمان الأنواع على المفاتيح (types on keys)؟** الخطأ الإملائي في `t("checkout.totl")` يتم تجميعه بنجاح في جميع المكتبات المعتمدة على المفاتيح ما لم تقم بإعداد الأنواع بنفسك. قرر ما إذا كان ذلك مقبولاً لديك.
5. **ماذا يحتوي النص؟** نص عادي، أم صيغ جمع (plurals)، أم جمل تتوسطها روابط `<Link>`؟ المحتوى الغني (Rich content) هو النقطة التي تصبح فيها معظم واجهات برمجة التطبيقات معقدة.
6. **كم من الوقت سيستمر المشروع؟** نموذج أولي مدته ثلاثة أشهر لا يحتاج إلى نفس قدر أدوات البناء التي يحتاجها منتج مدته خمس سنوات.

اكتب الإجابات، فكل ما يلي يستند إليها.

## المشهد العام في صورة واحدة

خمسة عشر عاماً من JavaScript i18n تتلخص في أربع موجات معمارية، وتأتي مكتبات React التي ستقارن بينها من موجات مختلفة.

![تاريخ مكتبات JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="قواميس وقت التشغيل (2011 إلى 2017): i18next و react-intl">

كتالوجات JSON يتم تحميلها في الذاكرة، ويتم البحث عن `t("a.b")` أثناء وقت التشغيل (runtime)، مع تحليل ICU أو صيغة مخصصة في المتصفح. أكبر الأنظمة البيئية، وأثقل أوقات التشغيل، والأنواع (types) اختيارية.

</Accordion>
<Accordion header="ماكرو وقت البناء (2018 إلى 2021): Lingui و typesafe-i18n">

يتم استخراج الرسائل أثناء البناء، وتجميعها في كتالوجات مضغوطة مع وسائط محددة الأنواع. خطوة بناء إضافية (`extract` و `compile`) مقابل حزم أصغر حجماً.

</Accordion>
<Accordion header="التركيز على الخادم أولاً (2022 إلى 2024): use-intl / next-intl">

مصممة حول SSR و Server Components. يتم التصيير على الخادم، وتروية (hydrate) ما يحتاجه العميل فقط. لا تزال معتمدة على المفاتيح ومركزية.

</Accordion>
<Accordion header="المترجم والمحتوى المشترك في الموقع (2024 إلى 2026): Paraglide و Intlayer و wuchale">

يتم تجميع المحتوى في دوال قابلة للـ tree-shaking أو قواميس مخصصة لكل مكون. يتم إنشاء الأنواع تلقائياً، والترجمات المفقودة تفشل البناء، وتعمل ترجمة الذكاء الاصطناعي مباشرة من الـ CLI.

</Accordion>
</AccordionGroup>

يوضح مقال [تاريخ JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md) بالتفصيل كيف عالجت كل موجة مشاكل الموجة السابقة.

- [تاريخ JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)

## القرار الأكثر أهمية: أين يعيش المحتوى ومتى يتم تحميله

تمتلك كل مكتبة React i18n نفس الهيكل الأساسي: مخزن (store)، ومزود (provider)، وخطاف (hook). كل ما يستقبله الـ provider ينتهي به المطاف في حزمة العميل (client bundle) أو في حمولة التروية (hydration payload). لذا فإن الخيارين الهيكليين هما:

- **محتوى مركزي أو محدد النطاق (scoped).** ملف `en.json` واحد للتطبيق بأكمله، أو تصريح واحد لكل مكون (أو لكل namespace).
- **استيراد ثابت (static) أو ديناميكي (dynamic).** تجميع كل شيء عند بدء التشغيل، أو جلب اللغة والمسار النشطين عند الطلب.

يوضح الرسم البياني أدناه تقديراً للحمولة لتطبيق نظري يتكون من 1 إلى 10 صفحات، مترجم إلى 1 إلى 10 لغات، مع حوالي 30 كيلوبايت من النصوص لكل صفحة.

![تسريب المحتوى النظري حسب البنية المعمارية](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

المحتوى المركزي ذو الاستيراد الثابت ينمو مع كلا المحورين: 10 صفحات مضروبة في 10 لغات تعني 300 كيلوبايت من النصوص في كل صفحة. الاستيرادات الديناميكية تلغي محور اللغات، وتحديد النطاق (scoping) يلغي محور الصفحات. الدمج بينهما فقط هو ما يبقي الحجم ثابتاً ومسطحاً.

هذه ليست ميزة مكتبة فحسب، بل هي مسألة انضباط برمجي. يمكن تقسيم `react-i18next` عبر namespaces و lazy backends. ويمكن تقسيم `use-intl` لكل مسار. ولكن لا يوجد ما يفرض ذلك تلقائياً، ومكون `<Button>` مشترك يستدعي `t("common:cta")` يجعل `common` بهدوء اعتمادية لجميع المسارات. يقيس [اختبار الأداء (benchmark)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/index.md) هذا تحت مسمى "التسريب من المسارات الأخرى" و"التسريب من اللغات الأخرى"، وهو مصدر معظم الفجوة بين المكتبات.

- [اختبار الأداء (benchmark)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/index.md)

إذا كانت إجابتك على السؤال 3 هي "لغات متعددة وصفحات متعددة"، فركز على هذا القسم أكثر من أي تفضيل لواجهة الـ API. يتعمق مقال [الـ i18n لكل مكون مقابل المركزي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/per-component_vs_centralized_i18n.md) في جانب الصيانة لهذا الخيار.

- [الـ i18n لكل مكون مقابل المركزي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/per-component_vs_centralized_i18n.md)

## الخيارات المرشحة

<iframe title="كل شيء عن i18n: الدليل الكامل لتدويل الويب" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2081&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

![النظام البيئي لمكتبات React i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| المكتبة                 | نموذج المحتوى                         | أنواع المفاتيح                | تنسيق الرسائل                | حجم المكتبة (gzip) |
| :---------------------- | :------------------------------------ | :---------------------------- | :--------------------------- | :----------------- |
| `react-i18next`         | JSON مركزي، namespaces                | اختياري (`CustomTypeOptions`) | i18next (لواحق الجمع)        | 20.0 KB            |
| `react-intl` (FormatJS) | JSON مركزي، ICU                       | اختياري (استخراج + union)     | ICU                          | 15.8 KB            |
| `@tolgee/react`         | مركزي، تحرير مباشر في السياق          | لا                             | ICU                          | 13.8 KB            |
| `use-intl`              | JSON مركزي، ICU                       | اختياري (دمج التصريحات)       | ICU                          | 13.0 KB            |
| `react-intlayer`        | `.content.ts` لكل مكون                | مُولدة، مفعّلة افتراضياً         | Intlayer (+ ICU عبر المحوّلات) | 4.8 KB             |
| Lingui                  | النص المصدري في الكود، كتالوجات مجمعة | من المترجم                    | ICU عبر الماكرو              | 3.7 KB             |
| Paraglide               | دوال رسائل مولدة                      | مُولدة                         | خاص                          | 1.7 KB             |

حجم المكتبة هو الـ provider مع الـ hook داخل مكون فارغ، بعد التجميع والـ minification. هذا الرقم وحده لا يقول الكثير: وقت تشغيل Paraglide صغير لأن الكود يُولَّد داخل مستودعك. ما يحمّله المستخدمون فعلياً هو المكتبة مضافاً إليها محتوى الصفحة، وهذا ما يقيسه الجدول التالي.

### ما تشحنه الصفحة فعلياً

التطبيق نفسه، مقاساً لكل صفحة. يبلغ حجم JavaScript للتطبيق بدون i18n نحو 117.3 KB (gzip). "JS الإضافي" هو أفضل نتيجة حققتها كل مكتبة عبر أربع استراتيجيات تحميل. يعتمد عمودا التسرب على التحميل الديناميكي بدون namespaces، وهي الطريقة التي تبدأ بها معظم التطبيقات.

| المكتبة         | JS الإضافي لكل صفحة (أفضل استراتيجية) | محتوى الصفحات الأخرى (بدون namespaces) | محتوى اللغات الأخرى (بدون namespaces) |
| :-------------- | :----------------------------------- | :------------------------------------ | :----------------------------------- |
| Lingui          | +4.5 KB                              | 0%                                    | 9.3%                                 |
| Intlayer        | +10.5 KB                             | 0%                                    | 0%                                   |
| `use-intl`      | +13.2 KB                             | 89.8%                                 | 0%                                   |
| Paraglide       | +13.6 KB                             | 0%                                    | 49.7% (لا يوجد وضع ديناميكي)          |
| `react-intl`    | +15.6 KB                             | 89.7%                                 | 0%                                   |
| `@tolgee/react` | +17.8 KB                             | 90.0%                                 | 0%                                   |
| `react-i18next` | +19.7 KB                             | 89.7%                                 | 23.0%                                |

الإصدارات: `react-i18next` 18.0.3، `react-intl` 12.2.3، `use-intl` 4.15.1، `@tolgee/react` 7.4.0، Lingui 6.12.0، Paraglide 3.5.0، `react-intlayer` 9.10.0. تتضمن [النتائج الخام](https://github.com/intlayer-org/benchmark-i18n/tree/main) كل صفحة وكل لغة.

- [النتائج الخام](https://github.com/intlayer-org/benchmark-i18n/tree/main)

تصل كل من `react-i18next` و `react-intl` و `use-intl` و Tolgee إلى تسرب 0%، ولكن فقط بعد تقسيم الرسائل إلى namespaces لكل مسار وتحميلها بشكل كسول. تشحن Lingui أقل قدر من الكود. تصل Intlayer إلى 0% على المحورين لأن المحتوى مُصرَّح به أصلاً لكل مكون. لا تدعم Paraglide التحميل حسب اللغة، لذا مع لغتين لا يُعرض أبداً نصف النص المترجم الموجود في الصفحة.

أمران لا تظهرهما الجداول: تولّد Paraglide الكود داخل مستودعك، مما يعني خطوة إعادة توليد قبل كل commit وتعارضات دمج (merge conflicts) في الملفات المولدة. كما تتطلب Intlayer إضافة أداة تجميع (`vite-intlayer` أو ما يعادلها)، لذا لا يمكن تشغيلها في بيئة بدون أدوات بناء (no-build setup).

## نشاط الالتزامات (commits)

تُظهر عمليات الإيداع (commits) حجم العمل المبذول في كل مشروع. يحتسب المستودع الأحادي (monorepo) كل حزمة ينشرها، لذا اقرأ هذا الرقم كمؤشر على النشاط، لا على الجودة.

<GithubCommits repositories="i18next/react-i18next,formatjs/formatjs,amannn/next-intl,tolgee/tolgee-js,lingui/js-lingui,opral/paraglide-js,aymericzip/intlayer" />

## تنزيلات npm

<NpmDownloads packages="react-i18next,react-intl,use-intl,@tolgee/react,@lingui/react,@inlang/paraglide-js,react-intlayer" period="last-6-months" />

تكافئ أعداد التنزيل الحلول الأقدم، لا الأفضل. فالمكتبة التي صدرت قبل سنوات لا تزال تُثبَّت في كل مشروع اختارها آنذاك، وفي كل تشغيل لـ CI، وفي كل حزمة تعتمد عليها. هذا الرقم يقيس الجمود أكثر مما يقيس اختيارًا جديدًا.

تضخّم مساعدات الذكاء الاصطناعي هذا الأثر. فـ `next-intl` و`i18next` و`vue-i18n` منتشرة في الشيفرة التي تدربت عليها، لذا تقترحها افتراضيًا دون مقارنة البدائل. كل اقتراح يضيف تنزيلات، تغذي بدورها الاقتراح التالي. قارن بناءً على الاختبار المعياري لا على عدد التنزيلات.

## مطابقة إجاباتك مع المكتبة المناسبة

<AccordionGroup>
<Accordion header="نموذج أولي، فريق صغير، لغات قليلة">

اختر أبسط حل يعمل وتجنب الاستثمار الزائد. يُعد `react-i18next` مع ملف JSON واحد لكل لغة كافياً، وستوفر لك إجابات عقد كامل على Stack Overflow الكثير من الوقت. تجنب الـ namespaces حتى تحتاجها فعلاً. إذا تحول النموذج الأولي إلى منتج، خصص وقتاً للانتقال إلى المحتوى المحدد النطاق (scoped)؛ يتيح لك [محول التوافق لـ react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/react-i18next.md) القيام بذلك تدريجياً.

- [محول التوافق لـ react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/react-i18next.md)

</Accordion>
<Accordion header="الترجمات تأتي من وكالة أو TMS يدعم ICU">

تنسيق الكتالوج محدد مسبقاً لك. تدعم `react-intl` تنسيق ICU بشكل أصلي وأدوات استخراج FormatJS مبنية لهذا المسار. تقرأ `use-intl` صيغة ICU أيضاً. تحتاج `react-i18next` إلى إضافة ICU ومفاتيح الجمع الخاصة بها بخلاف ذلك. تقرأ Intlayer صيغة ICU عبر محوّلَي `react-intl` و `next-intl`، اللذين يحافظان على كتالوجاتك كما هي. أما تنسيق `.content.ts` الخاص بها فيستخدم صيغة جمع خاصة، لذا يجب أن يمر مسار ICU عبر محوّل.

</Accordion>
<Accordion header="تطبيق كبير، مسارات متعددة، وميزانية الحزمة مهمة">

فضل المحتوى محدد النطاق والتحميل الديناميكي افتراضياً، وليس بمجرد اتفاق عرفي. تحقق `Lingui` ذلك عبر التجميع. تقسّم Paraglide حسب الصفحة لكن ليس حسب اللغة. وتحقق Intlayer ذلك عبر التصريحات المخصصة لكل مكون: لا يستورد المسار إلا القواميس التي تستخدمها مكوناته. مع `react-i18next` أو `use-intl`، خطط لاستراتيجية الـ namespace والتحميل الكسول (lazy loading) من اليوم الأول وافرضها في مراجعة الكود، لأن الأدوات لن تفرضها تلقائياً.

</Accordion>
<Accordion header="أمان الأنواع (Type safety) غير قابل للتفاوض">

يمكن إضافة الأنواع إلى كل مكتبة معتمدة على المفاتيح، ولكن لا توفر أي منها ذلك تقريباً بشكل افتراضي. إذا كنت لا ترغب في صيانة دمج التصريحات (declaration merging) التي يجب أن تتوافق مع الـ namespaces المحملة بشكل كسول، فاختر مكتبة يتم فيها إنشاء الأنواع من المحتوى مباشرة: `Lingui` أو `Paraglide` أو Intlayer. يقارن مقال [اكتشاف الترجمات المفقودة](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/detecting_missing_translations.md) ما تلتقطه كل أداة أثناء وقت البناء.

- [اكتشاف الترجمات المفقودة](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/detecting_missing_translations.md)

</Accordion>
<Accordion header="الكثير من المحتوى الغني: markdown، روابط داخل الجمل، مكونات خاصة بكل لغة">

العقد الغنية (Rich nodes) هي النقطة التي تفشل عندها دالة `t()` التي ترجع نصاً عادياً. تمتلك `react-i18next` و `Lingui` مكون `<Trans>`، وتمتلك `react-intl` وسوم النص الغني، وجميعها أكثر تعقيداً من حالة النص العادي. تقبل عقد المحتوى في Intlayer نصوص JSX و markdown والكائنات المتداخلة مباشرة، وهو الخيار الأنسب إذا كان المحتوى يتجاوز مجرد تسميات واجهة المستخدم.

</Accordion>
<Accordion header="سيتم إنشاء الترجمات بواسطة الذكاء الاصطناعي ومراجعتها بواسطة المطورين">

عندها لا يعد ملف JSON المركزي شرطاً لازماً، لعدم وجود نظام TMS للاستيراد إليه. المحتوى المشترك في نفس المكان (Colocated content) مع أداة CLI تملأ اللغات المفقودة هو المسار الأقصر. يعمل أمر `fill` في Intlayer باستخدام مفتاح API الخاص بك (OpenAI و Anthropic و Mistral و Gemini) أو نموذج محلي، ويترجم فقط ما تم تغييره. تبيع Tolgee و Locize ترجمة مستضافة بالذكاء الاصطناعي، وأصبح ملف README الخاص بـ Paraglide يوجّه إلى General Translation للمهمة نفسها.

</Accordion>
<Accordion header="قد تنتقل إلى Next.js App Router لاحقاً">

لا يعبر سياق React حدود الخادم/العميل. ستحتاج المكتبات المبنية على خطاف عميل فقط (`react-i18next` و `react-intl`) إلى واجهة برمجة تطبيقات موازية للخادم فور اعتمادك لـ RSC. تمتلك `use-intl` (باسم `next-intl`) و Intlayer (باسم `next-intlayer`) هذا التقسيم بالفعل. اقرأ [مقال Next.js i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/next-i18next_vs_next-intl_vs_intlayer.md) قبل اعتماد نمط موحد.

- [مقال Next.js i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/next-i18next_vs_next-intl_vs_intlayer.md)

</Accordion>
</AccordionGroup>

## نقاط القصور في كل مكتبة

حدود صريحة، لأن كل خيار ينطوي على عيوب.

- **`react-i18next`**: الأثقل بين المجموعة، تنسيق جمع خاص بها، الأنواع تتطلب إعداداً يدوياً وصيانة مستمرة، وتتراكم المفاتيح غير المستخدمة دون تنبيه.
- **`react-intl`**: تجربة مطور مطولة (`useIntl()` ثم `formatMessage({ id })`)، ومثيل عام مرتبط بعدة عقد.
- **`use-intl`**: سهلة في البداية، وصعبة في التحسين. الـ namespaces والتحميل الديناميكي والأنواع معاً تبطئ عملية التطوير كثيراً.
- **`Lingui`**: خطوة بناء إضافية لـ `extract` و `compile`، وعدة صيغ متداخلة (`t()`، القوالب ذات العلامات، `i18n.t()`، `<Trans>`) تربك كلاً من المطورين ومساعدي الذكاء الاصطناعي.
- **`Paraglide`**: ملفات مولدة داخل المستودع، كل رسالة تُشحن مع جميع لغاتها، ويتم تحديد اللغة عند كل استدعاء بدلاً من قراءتها من المخزن (store). منذ نوفمبر 2026 أصبح المشروع تابعاً لـ General Translation.
- **`Tolgee`**: لا توجد أنواع للمفاتيح، إعداد أصعب، والتحرير المباشر داخل السياق هو نقطة البيع الأساسية.
- **`Intlayer`**: إضافة بناء إلزامية، نظام بيئي أصغر، دعم ICU عبر محوّلات التوافق فقط، وتوزيع المحتوى عبر قاعدة الكود يعني أن تصدير ملف JSON واحد للمترجم يتطلب أدوات إضافية.
- **`gt-react`, `lingo.dev`**: غير موصى بهما في اختبار الأداء: أخطاء حصص الاستخدام (quota) أثناء البناء، والارتباط بمزود معين (vendor lock-in)، ومشاكل تفاعلية تطلبت إجبار الـ provider على إعادة التصيير.

## كيف يبدو كل خيار في الكود

نفس المكون، وهو ملخص عربة تسوق مع عنوان وصيغة جمع، مكتوباً بكل خيار مرشح. الجزء المثير للاهتمام ليس المكون نفسه، بل أين يعيش المحتوى وما يعرفه مدقق الأنواع عنه.

<Tabs defaultTab="react-i18next">
  <Tab label="react-i18next" value="react-i18next">

  <Tabs group="locale">
  <Tab value="en" label="الإنجليزية">

```json fileName="public/locales/en/cart.json"
{
  "title": "Your cart",
  "items_one": "{{count}} item",
  "items_other": "{{count}} items"
}
```

  </Tab>
  <Tab value="fr" label="الفرنسية">

```json fileName="public/locales/fr/cart.json"
{
  "title": "Votre panier",
  "items_one": "{{count}} article",
  "items_other": "{{count}} articles"
}
```

  </Tab>
  <Tab value="es" label="الإسبانية">

```json fileName="public/locales/es/cart.json"
{
  "title": "Tu carrito",
  "items_one": "{{count}} artículo",
  "items_other": "{{count}} artículos"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useTranslation } from "react-i18next";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const { t } = useTranslation("cart");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("items", { count })}</p>
    </section>
  );
};
```

صيغ الجمع هي مفاتيح لواحق يتم حلها من خلال `Intl.PluralRules`. الدالة `t` هي `(key: string) => string` ما لم تعلن عن `CustomTypeOptions`، لذا يتم تجميع `t("titel")` بنجاح دون أخطاء برمجية.

  </Tab>
  <Tab label="react-intl" value="react-intl">

  <Tabs group="locale">
  <Tab value="en" label="الإنجليزية">

```json fileName="src/locales/en.json"
{
  "cart.title": "Your cart",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

  </Tab>
  <Tab value="fr" label="الفرنسية">

```json fileName="src/locales/fr.json"
{
  "cart.title": "Votre panier",
  "cart.items": "{count, plural, one {# article} other {# articles}}"
}
```

  </Tab>
  <Tab value="es" label="الإسبانية">

```json fileName="src/locales/es.json"
{
  "cart.title": "Tu carrito",
  "cart.items": "{count, plural, one {# artículo} other {# artículos}}"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { FormattedMessage, useIntl } from "react-intl";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const intl = useIntl();

  return (
    <section>
      <h2>
        <FormattedMessage id="cart.title" />
      </h2>
      <p>{intl.formatMessage({ id: "cart.items" }, { count })}</p>
    </section>
  );
};
```

تنسيق ICU من البداية إلى النهاية، وهو ما تصدره معظم منصات TMS. تأتي الأنواع على `id` من خطوة استخراج `formatjs` بالإضافة إلى union مولد، وليس بشكل جاهز ومباشر.

  </Tab>
  <Tab label="use-intl" value="use-intl">

  <Tabs group="locale">
  <Tab value="en" label="الإنجليزية">

```json fileName="messages/en.json"
{
  "Cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="الفرنسية">

```json fileName="messages/fr.json"
{
  "Cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  <Tab value="es" label="الإسبانية">

```json fileName="messages/es.json"
{
  "Cart": {
    "title": "Tu carrito",
    "items": "{count, plural, one {# artículo} other {# artículos}}"
  }
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useTranslations } from "use-intl";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const t = useTranslations("Cart");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("items", { count })}</p>
    </section>
  );
};
```

نفس هيكل `next-intl` بدون ارتباطات Next.js. المفاتيح تصبح محددة الأنواع بمجرد توسيع `AppConfig` بنوع الرسائل؛ ويبقى تقسيم الـ namespaces مسؤوليتك.

  </Tab>
  <Tab label="Lingui" value="lingui">

  <Tabs group="locale">
  <Tab value="en" label="الإنجليزية">

```po fileName="src/locales/en/messages.po"
msgid "Your cart"
msgstr "Your cart"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# item} other {# items}}"
```

  </Tab>
  <Tab value="fr" label="الفرنسية">

```po fileName="src/locales/fr/messages.po"
msgid "Your cart"
msgstr "Votre panier"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# article} other {# articles}}"
```

  </Tab>
  <Tab value="es" label="الإسبانية">

```po fileName="src/locales/es/messages.po"
msgid "Your cart"
msgstr "Tu carrito"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# artículo} other {# artículos}}"
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { Plural, Trans } from "@lingui/react/macro";

export const CartSummary: FC<{ count: number }> = ({ count }) => (
  <section>
    <h2>
      <Trans>Your cart</Trans>
    </h2>
    <p>
      <Plural value={count} one="# item" other="# items" />
    </p>
  </section>
);
```

اللغة المصدر تعيش داخل المكون؛ واللغات الأخرى تعيش في ملفات `.po` تحت معرفات مجزأة بعد تشغيل `lingui extract`. يؤدي نسيان `extract` أو `compile` إلى الرجوع بهدوء إلى اللغة الإنجليزية دون تنبيه.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

  <Tabs group="locale">
  <Tab value="en" label="الإنجليزية">

```json fileName="messages/en.json"
{
  "cart_title": "Your cart",
  "cart_items": "{count} items"
}
```

  </Tab>
  <Tab value="fr" label="الفرنسية">

```json fileName="messages/fr.json"
{
  "cart_title": "Votre panier",
  "cart_items": "{count} articles"
}
```

  </Tab>
  <Tab value="es" label="الإسبانية">

```json fileName="messages/es.json"
{
  "cart_title": "Tu carrito",
  "cart_items": "{count} artículos"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { m } from "../paraglide/messages.js";

export const CartSummary: FC<{ count: number }> = ({ count }) => (
  <section>
    <h2>{m.cart_title()}</h2>
    <p>{m.cart_items({ count })}</p>
  </section>
);
```

كل رسالة عبارة عن دالة مولدة ومحددة الأنواع، لذا فإن المفتاح المفقود هو خطأ في الاستيراد (import error). يتم إنشاء مجلد `paraglide/` داخل المستودع وإعادة توليده مع كل تغيير.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({
      ar: "عربة التسوق الخاصة بك",
      en: "Your cart",
      fr: "Votre panier",
      es: "Tu carrito",
    }),
    items: t({
      ar: plural({ one: "{{count}} عنصر", other: "{{count}} عناصر" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
      es: plural({ one: "{{count}} artículo", other: "{{count}} artículos" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const { title, items } = useIntlayer("cart-summary");

  return (
    <section>
      <h2>{title}</h2>
      <p>{items(count)}</p>
    </section>
  );
};
```

جميع اللغات في ملف واحد بجانب المكون. يتم إنشاء الأنواع أثناء البناء، لذا يكتمل `title` تلقائياً ويفشل أي خطأ إملائي في `tsc` دون الحاجة لدمج التصريحات. حذف المجلد يحذف نصوصه تلقائياً.

  </Tab>
</Tabs>

هل تستخدم بالفعل `react-i18next` أو `react-intl` أو `Lingui`؟ تتيح محولات التوافق ([react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/react-i18next.md)، و [react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/react-intl.md)، و [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/lingui.md)) إنشاء أسماء مستعارة (aliases) للاستيرادات على مستوى أداة التجميع بحيث تستمر واجهة الـ API الحالية في العمل أثناء نقلك للمكونات واحداً تلو الآخر. يغطي [دليل الهجرة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_react-i18next_to_intlayer.md) باقي التفاصيل.

- [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/react-i18next.md)
- [react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/react-intl.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/lingui.md)
- [دليل الهجرة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_react-i18next_to_intlayer.md)

## قبل أن تعتمد اختيارك النهائي

يخبرك جدول الميزات بما تفعله المكتبة اليوم. وتوضح لك هذه النقاط كيف ستكون تجربة العمل بها على المدى الطويل.

**تحقق من نشاط المستودع.**

الالتزامات (commits)، وسرعة الرد على المشكلات (issues)، وما إذا كان آخر إصدار فرعي قد صدر هذا العام. التصميم السليم بدون مسؤول صيانة يعني أنك ستواجه هجرة إجبارية مستقبلاً.

**لا تختر بناءً على عدد تنزيلات npm فقط.**

المكتبة الأكثر تثبيتاً هي أول مكتبة ظهرت، وليست بالضرورة المكتبة التي تناسب كود React في عام 2027. تقيس التنزيلات التاريخ وليس الملاءمة الحالية.

![تصنيف مكتبات JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**اسأل من يدعم مسؤول الصيانة، وماذا يبيعون.**

تموّل معظمَ مكتبات i18n الشائعة شركةٌ تبيع خدمات إدارة الترجمة:

- `i18next`: يقدّم ملف README الخاص بها Locize على أنها "the official service by i18next's creators"، ويربط الأمر `i18next-cli localize` المشاريع الجديدة بها.
- Lingui: يحمل ملف README شعار Crowdin كشريك، وثاني أكثر المساهمين نشاطاً في الـ commits هو قائد هندسي في Crowdin.
- `next-intl` / `use-intl`: كان ملف README يعرض Crowdin كشريك حتى الإصدار 4.15.
- Paraglide: انضمت إلى General Translation في 16 نوفمبر 2026، وأصبح ملف README يوصي بـ GT لترجمة ملفات الرسائل.
- Tolgee: المكتبة هي بوابة الدخول إلى منصة Tolgee الخاصة.

يحتاج المشرفون على المشاريع إلى التمويل، والرعاية هي الطريقة التي يستمر بها معظم المصدر المفتوح. لكنها تؤثر مع ذلك على خارطة الطريق (roadmap): الشركة التي تحاسب على كل كلمة مستضافة أو كل كلمة معالَجة لديها القليل من الدوافع لجعل الترجمة مجانية داخل سلسلة أدواتك. لا تفرض Intlayer رسوماً على الكلمة. يستدعي `intlayer fill` النموذج بمفتاحك الخاص، و[نظام CMS المستضاف ذاتياً](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md) لا يفرض أي حد على المقاعد أو الكلمات أو المشاريع.

- [نظام CMS المستضاف ذاتياً](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md)

**هل المكتبة جاهزة لوكلاء الذكاء الاصطناعي (AI agents)؟**

لا يزال الوكلاء يواجهون صعوبات مع التدويل: ينسون اللغات، ويخترعون مفاتيح من عندهم، ويخلطون بين صيغ الرسائل. هل توفر المكتبة [مهارات الوكلاء (Agent Skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md) أو [خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md) حتى يتمكن الوكيل من سرد المحتوى وملئه واختباره؟ وهل يتم تحسين تحميل المحتوى افتراضياً، أم يتعين على شخص ما مراجعة الـ namespaces والاستيرادات الكسولة كل ربع سنة؟

- [مهارات الوكلاء (Agent Skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)
- [خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)

**أمان الأنواع فور التثبيت.**

ليس "يمكن توفير الأنواع مع إعداد إضافي"، بل "المفتاح الخاطئ يفشل `tsc` في تثبيت جديد". تحقق مما يحدث مع مفتاح غير موجود، ومع لغة تفتقد ترجمة واحدة.

**اكتشاف المحتوى غير المستخدم.**

الكتالوجات تنمو باستمرار ولا تصغر من تلقاء نفسها. تقوم عملية بناء Intlayer بحذف الحقول غير المستخدمة وتسجيلها (`build.purge`). وتحقق Paraglide ذلك معمارياً، حيث يتم التخلص من دالة الرسالة غير المستدعاة عبر tree-shaking. أما باقي المكتبات فتترك مهمة تنظيف الكتالوجات عليك.

**تجربة المطور (DX).**

الوقت المستغرق من الإعداد حتى أول نص مترجم، ووجود [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md) أو [إضافة VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md) تعرض الترجمة عند التمرير وتنتقل إلى التصريح مباشرة، و [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md) للملء والاختبار والرفع، و[مُصرِّف](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md) أو أداة استخراج تستخرج النصوص المكتوبة مباشرة في المكونات حتى لا تضطر إلى إدارة كل نص مفتاحًا بمفتاح، وطريقة لغير المطورين لتحرير المحتوى ([المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md) أو [نظام إدارة المحتوى (CMS)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)) بدون طلب سحب (pull request).

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)
- [إضافة VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)
- [مُصرِّف](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)
- [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [نظام إدارة المحتوى (CMS)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

## الأسئلة الشائعة

<FAQ>

<Question title="هل لا تزال react-i18next خياراً افتراضياً جيداً في عام 2027؟">

نعم لمعظم الفرق. تمتلك أكبر نظام بيئي وأكبر عدد من الإجابات على الإنترنت. تكاليفها حقيقية ولكن يمكن التنبؤ بها: أثقل وقت تشغيل، وتنسيق جمع مخصص، وأمان الأنواع وتحديد النطاق الذي يجب عليك إعداده وحمايته بنفسك.

</Question>

<Question title="ما مكتبة React i18n ذات الحزمة الأصغر؟">

في اختبار أداء TanStack Start لشهر ديسمبر 2026، أضافت Lingui أقل قدر من JavaScript لكل صفحة (+4.5 KB فوق التطبيق بدون i18n)، تليها Intlayer (+10.5 KB) ثم `use-intl` (+13.2 KB) ثم Paraglide (+13.6 KB). وكانت `react-i18next` الأكثر إضافة (+19.7 KB). هذه أرقام أفضل الحالات: بدون namespaces، تشحن معظم المكتبات أيضاً محتوى جميع الصفحات الأخرى.

</Question>

<Question title="ما مكتبة React i18n الأكثر استخداماً؟">

`react-i18next`، بفارق كبير في عدد تنزيلات npm. تعكس التنزيلات ما تم اختياره قبل سنوات وما يقترحه مساعدو الذكاء الاصطناعي افتراضياً، لذا فهي لا تقول الكثير عن مدى ملاءمتها لمشروع جديد.

</Question>

<Question title="هل أحتاج إلى مكتبة معتمدة على المترجم؟">

فقط إذا كان حجم الحزمة، أو الأنواع المولدة، أو فحوصات المفاتيح المفقودة في وقت البناء من بين متطلباتك. بالنسبة لتطبيق صغير بلغتَين، فإن مكتبة وقت التشغيل أبسط. يشرح مقال [الـ i18n المعتمد على المترجم مقابل التصريحي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/compiler_vs_declarative_i18n.md) ما تمنحه لك المترجمات وما قد تخطئ فيه.

- [الـ i18n المعتمد على المترجم مقابل التصريحي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/compiler_vs_declarative_i18n.md)

</Question>

<Question title="هل يمكنني تبديل المكتبة لاحقاً دون إعادة كتابة كل مكون؟">

جزئياً. تشترك المكتبات المعتمدة على المفاتيح في شكل كافٍ يتيح لمحول التوافق تعيين واجهة برمجة تطبيقات إلى أخرى، وهو ما تفعله محولات Intlayer. لا يتم تحويل تنسيقات الرسائل (ICU مقابل i18next مقابل الدوال المساعدة) تلقائياً، لذا فإن صيغ الجمع والاستيفاء (interpolation) هي الأجزاء التي ستقوم بتعديلها.

</Question>

<Question title="هل يؤثر اختيار المكتبة على تحسين محركات البحث (SEO)؟">

بشكل غير مباشر. ما تراه روبوتات الفهرسة يتحدد من خلال التوجيه (routing)، و `hreflang`، و `<html lang>`، وما إذا كان النص موجوداً في كود HTML المُصيّر على الخادم. توفر بعض المكتبات دوال مساعدة لذلك، بينما تترك معظمها الأمر لك. راجع [دليل hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/hreflang_guide_multilingual_seo.md).

- [دليل hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## للمزيد من التفاصيل

<iframe title="أفضل حل للترجمة الدولية لـ Vite و React؟ اكتشف Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [اختبار أداء مكتبات i18n: حجم الحزمة والتسريب وتوقيت تبديل اللغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/index.md)
- [تقرير TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/tanstack.md)
- [react-i18next مقابل react-intl مقابل Intlayer، ميزة بميزة](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/react-i18next_vs_react-intl_vs_intlayer.md)
- [next-i18next مقابل next-intl مقابل Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/next-i18next_vs_next-intl_vs_intlayer.md)
- [تاريخ JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)
- [الـ i18n المعتمد على المترجم مقابل التصريحي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/compiler_vs_declarative_i18n.md)
- [الـ i18n لكل مكون مقابل المركزي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/per-component_vs_centralized_i18n.md)
- [كيف يعمل تحسين الحزمة في وقت البناء](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md)
- [إعداد i18n في تطبيق Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vite+react.md)
- [استحوذت GT على Paraglide: هل يجب أن تهاجر؟](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/migrate_from_paraglide_to_intlayer.md)
- [بديل مفتوح المصدر لـ Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/l10n_platform_alternative/crowdin.md)

نفس الدليل لكل من

- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/how_to_pick_vue_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/how_to_pick_solid_i18n_library.md)
