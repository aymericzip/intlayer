---
createdAt: 2026-04-20
updatedAt: 2026-12-23
priority: 8
title: أفضل حل i18n لـ Next.js في 2027 - تقرير المقارنة
description: قارن بين مكتبات تدويل (i18n) Next.js مثل next-intl و next-i18next و Intlayer. تقرير مفصل للأداء حول حجم الحزمة، التسرب، والتفاعلية.
keywords:
  - benchmark
  - i18n
  - intl
  - nextjs
  - performance
  - intlayer
slugs:
  - doc
  - benchmark
  - nextjs
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "تحديث نتائج المقارنة"
  - version: 9.5.7
    date: 2026-09-23
    changes: "تحديث نتائج المقارنة"
  - version: 9.5.1
    date: 2026-09-11
    changes: "تحديث نتائج المقارنة"
  - version: 8.9.8
    date: 2026-05-18
    changes: "إضافة مقارنة نجوم GitHub"
  - version: 8.7.5
    date: 2026-01-06
    changes: "بدء المقارنة"
---

# مكتبات i18n لـ Next.js - تقرير مقارنة 2027

بنيت تطبيق Next.js نفسه (10 صفحات، 10 لغات) باستخدام كل مكتبة i18n، ثم قست ما ينزّله المتصفح.

## TL;DR

- **أخف الصفحات**: `next-intlayer` و `next-translate` تضيفان من 1 إلى 2 كيلوبايت إلى التطبيق بدون i18n.
- **الأكثر رواجًا**: `next-intl`. مكتبة ثقيلة (حوالي 2.6 ضعف حجم `next-intlayer`) وتحسينها معقد في التطبيقات الكبيرة.
- **شائعة وغنية بالإضافات**: `next-i18next`. هذه المكتبة ثقيلة أيضًا (حوالي 4.1 أضعاف `next-intlayer`).
- **تجنب**: `gt-next` و `lingo.dev` بسبب مشكلات أداء خطيرة، والارتباط بالبائع (vendor lock-in)، وأخطاء تعطل الـ build.

![حجم JavaScript المنزّل لكل صفحة مع 13 إعداد i18n لـ Next.js، بوضعي static و scoped dynamic: من 145.2 كيلوبايت مع next-intlayer إلى 281.4 كيلوبايت مع tolgee، مقابل 144.3 كيلوبايت بدون i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## جدول المحتويات

<Toc/>

## مقارنة تفاعلية

<I18nBenchmark framework="nextjs" vertical/>

الأرقام من تقرير 5 ديسمبر 2026: [البيانات الكاملة](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md)، [الكود المصدري](https://github.com/intlayer-org/benchmark-i18n).

## لماذا تجعل i18n الصفحات أثقل

تحتاج الصفحة إلى نصها فقط، بلغة الزائر. لكن نوعين آخرين من النصوص يتسربان غالبًا إلى الـ bundle الخاص بها:

- **لغات أخرى**: محتوى `/fr/about` عندما تفتح `/en/about`.
- **صفحات أخرى**: محتوى `/en/contact` عندما تفتح `/en/about`.

في أسوأ الحالات، يصبح حجم الصفحة ضعف حجمها تقريبًا. ويعتمد مقدار التسرب على استراتيجية التحميل:

| الاستراتيجية        | المحتوى المنزّل                | المقايضة                                        |
| :----------------- | :---------------------------- | :---------------------------------------------- |
| **Static**         | كل الصفحات، كل اللغات         | بسيطة، بدون طلبات إضافية، أكبر bundle           |
| **Dynamic**        | كل الصفحات، اللغة الحالية     | طلب إضافي واحد، مناسبة لعدد كبير من اللغات      |
| **Scoped static**  | الصفحة الحالية، كل اللغات     | محتوى مقسّم حسب الـ namespace، بدون طلبات إضافية |
| **Scoped dynamic** | الصفحة الحالية، اللغة الحالية | أصغر تنزيل، طلب إضافي واحد                      |

![التسرب النظري للمحتوى لعشر صفحات بعشر لغات: 30 كيلوبايت عندما يكون المحتوى مقسّمًا وديناميكيًا، و300 كيلوبايت مع أحدهما فقط، و3000 كيلوبايت بدون أي منهما](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

### التقسيم حسب اللغة

لا يتعامل Next.js مع `locale` كثابت أثناء الـ build، حتى مع `[locale]/page.tsx` و `generateStaticParams`. لذلك قد يضع Webpack و Turbopack كل اللغات في كل صفحة. يمنع الاستيراد الديناميكي ذلك:

```ts
const messages = await import(`./locales/${locale}.json`);
```

عندها ينشئ Next.js ملف JS واحدًا لكل لغة، ويجلبه المتصفح بطلب HTTP إضافي. تكلّف `Tolgee` (`fetch()` لملفات JSON في `/public`) و `next-translate` (`getStaticProps`) أيضًا طلبًا إضافيًا واحدًا.

### التقسيم حسب الصفحة

مع `t('my-object.my-key')`، تحتاج المكتبة عادةً إلى ملف JSON بالكامل للعثور على المفتاح، فيُرسل المحتوى غير المستخدم أيضًا. تحل المكتبات ذلك بثلاث طرق:

| النهج                                                                            | المكتبات                                                                      |
| :------------------------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| تصرّح أنت بالـ namespaces التي تحمّلها كل صفحة                                     | `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international` |
| يتحول كل مفتاح إلى دالة قبل الـ build، فيستطيع الـ bundler حذف غير المستخدم منها | `Paraglide`                                                                   |
| يستبدل الـ build الاستدعاء `useIntlayer('my-key')` بمحتواه                        | `Intlayer`                                                                    |

## مراجعات المكتبات

هذه آرائي بعد دمج كل مكتبة، بالإصدار المذكور في العنوان. الأحجام مأخوذة من أحدث تقرير.

### حلول يجب تجنبها

كلتاهما تجمع بين الارتباط بالبائع وتلويث الـ codebase الخاص بك. بعد ساعات طويلة، لم أتمكن أبدًا من تشغيلهما على Next.js أو TanStack Start.

#### gt-next (11.1.24)

- تضيف حوالي 55 كيلوبايت إلى صفحة بحجم 144 كيلوبايت.
- `Quota Exceeded, please upgrade your plan` في أول build على الإطلاق.
- لا يتم عرض الترجمات: `Error: <T> used on the client-side outside of <GTProvider>`، ويبدو أنه خلل في المكتبة.
- تعطل التطبيق بسبب `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`. أصلح المشرف على المكتبة المشكلة خلال 24 ساعة من [بلاغي](https://github.com/generaltranslation/gt/issues/1210#event-24510646961).
- تمنع العرض الثابت (static rendering) لصفحات Next.js.

#### @lingo.dev/compiler (0.4.12)

- تجاوز حصة الذكاء الاصطناعي يوقف الـ build، فلا يمكنك النشر في بيئة الإنتاج بدون دفع.
- أغفل المترجم البرمجي (compiler) ما يقارب 40% من المحتوى. اضطررت إلى إعادة كتابة كل `.map` ككتل مكونات مسطحة.
- الـ CLI مليئة بالأخطاء وكانت تعيد ضبط ملف الإعدادات بدون سبب.
- كانت إضافة محتوى تمحو ملفات JSON المولّدة أثناء الـ build: يمكن لعدد قليل من المفاتيح الجديدة أن يمحو أكثر من 300 مفتاح موجود.

### حلول تجريبية

#### wuchale (0.26.6)

الفكرة مثيرة للاهتمام لكنها غير قابلة للتطبيق بعد. واجهت مشكلات في التفاعلية واضطررت إلى إجبار الـ provider على إعادة العرض. التوثيق غير واضح إلى حد كبير، مما يصعّب البداية.

#### @inlang/paraglide-js (2.15.1)

النهج مبتكر ومدروس جيدًا، لكن الـ tree-shaking المعلن عنه لم يعمل في إعداداتي مع Next.js و TanStack Start. كما أن سير العمل أكثر تعقيدًا من الخيارات الأخرى، وتبدو الأداة أكثر تركيزًا على Vite من Next.js.

- تبقى كل اللغات في الـ bundle، ولا توجد طريقة لتحميلها عند الحاجة (lazy loading)، لذلك تكبر الصفحات مع كل لغة تضيفها.
- لا يوجد store (مثل React context) للغة الحالية. تقرأها كل عقدة من الـ cookie أو localStorage، وهو عمل غير ضروري يضر بتفاعلية المكونات.
- لا أحب الاضطرار إلى إعادة توليد ملفات JS قبل كل push: إنه خطر دائم لحدوث تعارضات عند الدمج.

حجم المكتبة قريب من الصفر لأن الكود يُولّد داخل الـ codebase الخاص بك، بالمنطق الذي تستخدمه فقط. يصل Intlayer إلى نتيجة مشابهة بمتغيرات بيئة تُحقن أثناء الـ build. وفي النهاية تكون كلتاهما أخف من `next-intl` و `next-i18next` بما بين 2.6 و9 مرات. راجع [هل Intlayer أخف من Paraglide؟](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/is_intlayer_lighter_than_paraglide.md)

### حلول مقبولة

#### @tolgee/react (7.2.0)

تحل كثيرًا من المشكلات المذكورة أعلاه، لكني وجدت اعتمادها أصعب من الأدوات المشابهة. لا توفر type safety: اضطررت إلى تغليف دوالها لاكتشاف المفاتيح المفقودة. المكتبة ثقيلة نسبيًا (14.3 كيلوبايت، حوالي 2.8 ضعف `next-intlayer`).

#### next-intl (4.14.2)

الخيار الأكثر رواجًا والأكثر ترشيحًا من وكلاء الذكاء الاصطناعي، وهذا خطأ في رأيي. البداية سهلة، لكن الحد من التسرب معقد: الجمع بين التحميل الديناميكي والـ namespaces وأنواع TypeScript يبطئ التطوير كثيرًا. يبلغ حجم `NextIntlClientProvider` و `useTranslations` معًا 13.2 كيلوبايت (حوالي 2.6 ضعف `next-intlayer`).

كانت تمنع العرض الثابت سابقًا. يبدو أن الدالة المساعدة `setRequestLocale()` تحل ذلك للملفات المركزية مثل `en.json`، لكن العرض الثابت ما زال يتعطل عند تقسيم المحتوى إلى namespaces مثل `en/shared.json`.

#### next-i18next (16.3.0)

على الأرجح الخيار الأكثر شعبية، لأنها كانت من أوائل الحلول، مع إضافات كثيرة من المجتمع. لها العيوب الرئيسية نفسها الموجودة في `next-intl`، ويبلغ حجم `I18nProvider` مع `useTranslation` ما مقداره 21.3 كيلوبايت (حوالي 4.1 أضعاف `next-intlayer`). تستخدم صيغة رسائل خاصة بها، بينما تستخدم `next-intl` صيغة ICU MessageFormat.

#### next-international (1.3.1)

لا تختلف كثيرًا عن `next-intl` أو `next-i18next`. الدالة `scopedT()`، الخاصة بترجمات namespace واحد، ليس لها عمليًا أي تأثير على حجم الـ bundle.

#### @lingui/core (6.6.0)

كثيرًا ما تُمدح. وجدت سير عمل `lingui extract` / `lingui compile` أكثر تعقيدًا من البدائل، بدون ميزة واضحة. كما أن صيغها غير المتسقة (`t()`، `t''`، `i18n.t()`، `<Trans>`) تربك أدوات الذكاء الاصطناعي.

### التوصيات

#### next-translate (3.2.0)

توصيتي الرئيسية إن كنت تفضّل واجهة API بأسلوب `t()`، ومن أخف المكتبات (3.2 كيلوبايت). يحمّل `next-translate-plugin` الـ namespaces عبر `getStaticProps`. والتصريح بها لكل صفحة في ملف الإعدادات أسهل في الصيانة مما هو عليه في `next-intl` أو `next-i18next`.

في الإصدار `3.1.2` لم يكن العرض الثابت يعمل: كان Next.js يعود إلى العرض الديناميكي.

#### next-intlayer (9.5.10)

هذا الحل من تطويري، لذلك لن أقيّمه.

### ملاحظة شخصية حول t()

تتفق معظم مكتبات i18n على `const t = useTranslation('xx')` و `<>{t('xx.xx')}</>`. في React، حقن دالة كـ `ReactNode` هو في رأيي نمط مضاد (anti-pattern). فهو يضيف تعقيدًا يمكن تجنبه وبعض تنفيذ JavaScript، حتى لو كان بالكاد ملحوظًا.

## الشعبية والنشاط

### نجوم GitHub

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

### الـ commits

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

Intlayer عبارة عن monorepo: يشمل عددها حزم كل أطر العمل، والـ CLI، والتوثيق.

### تنزيلات npm

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

تصب التنزيلات في صالح أقدم المكتبات، إذ ما زال يثبّتها كل مشروع اختارها قبل سنوات وكل تشغيل لـ CI. ويضخّم مساعدو الذكاء الاصطناعي ذلك: يقترحون `next-intl` أو `i18next` افتراضيًا لأنهم رأوها أكثر من غيرها أثناء التدريب. قارن بناءً على نتائج القياس لا على التنزيلات.

## المنهجية

يعمل التطبيق على Next.js `16.5.0` مع App Router. فُتحت كل صفحة في متصفح حقيقي، والأحجام بصيغة gzip. حجم المكتبة هو تكلفة الـ provider والـ hooks في مكوّن فارغ، قبل أي ترجمة.

في هذه المقارنة، قمنا بمقارنة المكتبات التالية:

- `Base App` (بدون مكتبة i18n)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/next-intlayer/exports.md) (v9.5.10)
- [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/next-intl.md) (v9.5.10)
- [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/next-i18next.md) (v9.5.10)
- [`next-i18next`](https://github.com/i18next/next-i18next) (v16.3.0)
- [`next-intl`](https://github.com/amannn/next-intl) (v4.14.2)
- [`@lingui/core`](https://github.com/lingui/js-lingui) (v6.6.0)
- [`next-translate`](https://github.com/aralroca/next-translate) (v3.2.0)
- [`next-international`](https://github.com/QuiiBz/next-international) (v1.3.1)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.15.1)
- [`@tolgee/react`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`@lingo.dev/compiler`](https://github.com/lingodotdev/lingo.dev) (v0.4.12)
- [`wuchale`](https://github.com/wuchalejs/wuchale) (v0.26.6)
- [`gt-next`](https://github.com/generaltranslation/gt) (v11.1.24)

هذه هي الإصدارات التي راجعتها. أما تقرير ديسمبر فقد قاس إصدارات أحدث.

تمت مراجعة `wuchale` أعلاه، لكن لا توجد لها أرقام خاصة بـ Next.js في التقرير. وغياب زمن الـ hydration يعني أن المكتبة لم تعطِ قيمة موثوقة.

## اختبر تطبيقك

يفحص [ماسح i18n SEO](https://intlayer.org/i18n-seo-scanner) المجاني صفحاتك بحثًا عن هذه المشكلات.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

مقارنات أخرى: [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/tanstack.md)، [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/vue.md)، [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/solid.md)، [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/svelte.md). لمعرفة أصل هذه المكتبات، اقرأ [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md).
