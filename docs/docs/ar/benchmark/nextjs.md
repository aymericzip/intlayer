---
createdAt: 2026-04-20
updatedAt: 2026-12-26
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

## جدول المحتويات

<Toc/>

## مقارنة تفاعلية

<I18nBenchmark framework="nextjs" vertical/>

## مرجع النتائج:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md"
width="100%"
height="600px"
style="border:none;"
/>

- [شاهد بيانات المقارنة الكاملة](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md) (5 ديسمبر 2026)
- [شاهد مستودع المقارنة الكامل](https://github.com/intlayer-org/benchmark-i18n)

## مقدمة

مكتبات التدويل لها تأثير كبير على تطبيقك. الخطر الرئيسي هو تحميل المحتوى لجميع الصفحات وجميع اللغات بينما يزور المستخدم صفحة واحدة فقط.

على سبيل المثال، بالنسبة لأسوأ الحالات، يمكن أن تصبح صفحتك بعد تدويلها أكبر بمرتين تقريبًا.

تأثير آخر لمكتبات i18n هو بطء التطوير. تحويل المكونات إلى محتوى متعدد اللغات يستغرق وقتًا طويلاً.

بما أن المشكلة صعبة، توجد العديد من الحلول: بعضها يركز على تجربة المطور (DX)، والبعض الآخر على الأداء أو القابلية للتوسع، وهكذا. يحاول Intlayer التحسين عبر هذه الأبعاد.

> لفهم أصل هذه المكتبات، اقرأ تاريخ i18n في JavaScript.

- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)

## TL;DR

- **أخف الصفحات**: `next-intlayer` و `next-translate` تضيفان من 1 إلى 2 كيلوبايت إلى التطبيق بدون i18n.
- **الأكثر رواجًا**: `next-intl`. مكتبة ثقيلة (حوالي 2.6 ضعف حجم `next-intlayer`) وتحسينها معقد في التطبيقات الكبيرة.
- **شائعة وغنية بالإضافات**: `next-i18next`. هذه المكتبة ثقيلة أيضًا (حوالي 4.1 أضعاف `next-intlayer`).
- **تجنب**: `gt-next` و `lingo.dev` بسبب مشكلات أداء خطيرة، والارتباط بالبائع (vendor lock-in)، وأخطاء تعطل الـ build.

![حجم JavaScript المنزّل لكل صفحة مع 13 إعداد i18n لـ Next.js، بوضعي static و scoped dynamic: من 145.2 كيلوبايت مع next-intlayer إلى 281.4 كيلوبايت مع tolgee، مقابل 144.3 كيلوبايت بدون i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## اختبر تطبيقك

يفحص [ماسح i18n SEO](https://intlayer.org/i18n-seo-scanner) المجاني صفحاتك بحثًا عن هذه المشكلات.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## المشكلة

هناك طريقتان رئيستان للحد من تأثير التطبيق متعدد اللغات على حجم الحزمة الخاص بك:

- تقسيم ملفات JSON (أو المحتوى) عبر ملفات / متغيرات / مساحات أسماء (namespaces) حتى يتمكن المجمع (bundler) من إزالة المحتوى غير المستخدم لصفحة معينة عبر Tree-shaking.
- تحميل محتوى الصفحة ديناميكيًا بلغة المستخدم فقط.

القيود الفنية لهذه الأساليب:

**التحميل الديناميكي**

لا يتعامل Next.js مع `locale` كثابت أثناء الـ build، حتى مع `[locale]/page.tsx` و `generateStaticParams`. لذلك قد يضع Webpack و Turbopack كل اللغات في كل صفحة. الطريقة الأساسية للحد من ذلك هي الاستيراد الديناميكي (مثلاً `import(`./locales/${locale}.json`)`).

عندها ينشئ Next.js ملف JS واحدًا لكل لغة، ويجلبه المتصفح بطلب HTTP إضافي.

> تكلّف `Tolgee` (`fetch()` لملفات JSON في `/public`) و `next-translate` (`getStaticProps`) أيضًا طلبًا إضافيًا واحدًا.

**تقسيم المحتوى**

مع `t('my-object.my-key')`، تحتاج المكتبة عادةً إلى ملف JSON بالكامل للعثور على المفتاح، فيُرسل المحتوى غير المستخدم أيضًا.

للتخفيف من ذلك، تطلب منك بعض المكتبات الإعلان لكل صفحة عن مساحات الأسماء التي يجب تحميلها - مثل `next-i18next` و `next-intl` و `lingui` و `next-translate` و `next-international`.

في المقابل، يضيف `Paraglide` خطوة إضافية قبل البناء لتحويل JSON إلى رموز مسطحة مثل `const en_my_var = () => 'my value'`. نظريًا، يتيح ذلك إزالة المحتوى غير المستخدم في الصفحة. وكما سنرى، لا تزال لهذه الطريقة عيوب.

أخيرًا، يطبق `Intlayer` تحسينًا في وقت البناء بحيث يتم استبدال `useIntlayer('my-key')` بالمحتوى المقابل مباشرة.

## المنهجية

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

يعمل التطبيق على Next.js `16.5.0` مع App Router.

قمت ببناء تطبيق متعدد اللغات يحتوي على **10 صفحات** و **10 لغات**.

قارنت بين **أربع استراتيجيات تحميل**:

| الاستراتيجية            | بدون مساحات أسماء (عام)                  | مع مساحات أسماء (محدد)                                             |
| :--------------------- | :--------------------------------------- | :----------------------------------------------------------------- |
| **التحميل الستاتيكي**  | **Static**: كل شيء في الذاكرة عند البدء. | **Scoped static**: تقسيم حسب مساحة الأسماء؛ تحميل كل شيء عند البدء. |
| **التحميل الديناميكي** | **Dynamic**: التحميل عند الطلب لكل لغة.  | **Scoped dynamic**: تحميل دقيق حسب مساحة الأسماء واللغة.            |

![التسرب النظري للمحتوى لعشر صفحات بعشر لغات: 30 كيلوبايت عندما يكون المحتوى مقسّمًا وديناميكيًا، و300 كيلوبايت مع أحدهما فقط، و3000 كيلوبايت بدون أي منهما](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

## ملخص الاستراتيجيات

- **Static**: بسيط؛ لا يوجد تأخير في الشبكة بعد التحميل الأولي. الجانب السلبي: حجم حزمة كبير.
- **Dynamic**: يقلل الوزن الأولي (التحميل الكسول). مثالي عندما يكون لديك العديد من اللغات.
- **Scoped static**: يحافظ على تنظيم الكود (فصل منطقي) بدون طلبات شبكة إضافية معقدة.
- **Scoped dynamic**: أفضل نهج لتقسيم الكود والأداء. يقلل استهلاك الذاكرة عن طريق تحميل ما تحتاجه الرؤية الحالية واللغة النشطة فقط.

### ما قمت بقياسه:

فُتحت كل صفحة في متصفح حقيقي، والأحجام بصيغة gzip.

- **حجم مكتبة التدويل**: بعد التجميع والضغط، حجم مكتبة i18n هو حجم المزودين (مثل `NextIntlClientProvider`) + كود الخطافات (مثل `useTranslations`) في مكون فارغ. لا يتضمن تحميل ملفات الترجمة.
- **JavaScript لكل صفحة**: لكل مسار في المقارنة، مقدار السكربت الذي يسحبه المتصفح لزيارة تلك الصفحة، محسوبًا كمتوسط عبر صفحات الاختبار (وعبر اللغات).
- **التسرب من اللغات الأخرى**: هو محتوى نفس الصفحة ولكن بلغة أخرى يتم تحميله عن طريق الخطأ في الصفحة التي يتم فحصها. هذا المحتوى غير ضروري ويجب تجنبه (مثل محتوى صفحة `/fr/about` في حزمة صفحة `/en/about`).
- **التسرب من المسارات الأخرى**: نفس الفكرة لـ **الشاشات الأخرى** في التطبيق: ما إذا كانت نصوصها تظهر عندما فتحت صفحة واحدة فقط (مثل محتوى صفحة `/en/about` في حزمة صفحة `/en/contact`). تشير النتيجة العالية إلى ضعف التقسيم أو حزم واسعة بشكل مفرط.
- **متوسط حجم حزمة المكون**: يتم قياس مكونات واجهة المستخدم الشائعة **واحدًا تلو الآخر** بدلاً من الاختباء داخل رقم واحد ضخم للتطبيق. يوضح ما إذا كان التدويل يضخم المكونات اليومية بهدوء. على سبيل المثال، إذا أعيد رندرة المكون الخاص بك، فسيقوم بتحميل كل تلك البيانات من الذاكرة.
- **سرعة تبديل اللغة**: أقوم بتبديل اللغة باستخدام عنصر التحكم الخاص بالتطبيق ذاته وأحسب الوقت الذي يستغرقه حتى تتبدل الصفحة بوضوح - وهو ما يلاحظه الزائر.
- **جهد الرندرة بعد تغيير اللغة**: مراقبة أدق: مقدار الجهد الذي بذلته الواجهة لإعادة الرسم باللغة الجديدة بمجرد بدء التبديل. مفيد عندما يختلف الوقت "المحسوس" عن تكلفة إطار العمل.
- **وقت تحميل الصفحة الأولي**: من الانتقال حتى اعتبار المتصفح أن الصفحة محملة بالكامل للسيناريوهات التي اختبرتها.
- **وقت الهيدرة (Hydration)**: عندما يوفره التطبيق، الوقت الذي يقضيه العميل في تحويل كود HTML من الخادم إلى شيء يمكنك النقر عليه فعليًا. تعني الشرطة في الجداول أن تلك المكتبة لم توفر رقمًا موثوقًا للهيدرة في هذه المقارنة.

## نجوم GitHub

تعد نجوم GitHub مؤشرًا قويًا على شعبية المشروع وثقة المجتمع وأهميته على المدى الطويل. على الرغم من أنها ليست مقياسًا مباشرًا للجودة التقنية، إلا أنها تعكس عدد المطورين الذين يجدون المشروع مفيدًا ويتابعون تقدمه ومن المحتمل أن يتبنوه.

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

## نشاط الالتزامات (commits)

تعكس النجوم الشعبية، بينما تعكس الالتزامات حجم العمل المبذول في المشروع. عند كتابة هذا المقال، يضم Intlayer نحو 8,700 التزام، أي أكثر من معظم المكتبات المقارنة هنا، ونحو 5 أضعاف `next-intl` أو `next-i18next`.

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

> Intlayer مستودع أحادي (monorepo)، لذا يشمل هذا العدد كل حزم أطر العمل وأداة CLI والتوثيق. اقرأ الالتزامات كمؤشر على النشاط، لا على الجودة.

## تنزيلات npm

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

تصب التنزيلات في صالح أقدم المكتبات، إذ ما زال يثبّتها كل مشروع اختارها قبل سنوات وكل تشغيل لـ CI.

ويضخّم مساعدو الذكاء الاصطناعي ذلك: يقترحون `next-intl` أو `i18next` افتراضيًا لأنهم رأوها أكثر من غيرها أثناء التدريب. قارن بناءً على نتائج القياس لا على التنزيلات.

## النتائج بالتفصيل

### 1 - حلول يجب تجنبها

بعض الحلول، مثل `gt-next` أو `lingo.dev` ، يجب تجنبها بوضوح. فهي تجمع بين الارتباط الكامل بالبائع (vendor lock-in) وتشويه الكود الخاص بك. على الرغم من قضاء ساعات عديدة في محاولة تنفيذها، لم أتمكن أبدًا من جعلها تعمل - لا على TanStack Start ولا على Next.js.

المشكلات التي تمت مواجهتها:

<Tabs>

<Tab label="gt-next" value="gt-next">

**(General Translation)** (`gt-next@11.1.24`):

- تضيف حوالي 55 كيلوبايت إلى صفحة بحجم 144 كيلوبايت.
- `Quota Exceeded, please upgrade your plan` (تم تجاوز الحصة، يرجى ترقية خطتك) في أول بناء للمشروع.
- لا يتم عرض الترجمات: `Error: <T> used on the client-side outside of <GTProvider>`، ويبدو أنه خلل في المكتبة.
- تعطل التطبيق بسبب `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`. أصلح المشرف على المكتبة المشكلة خلال 24 ساعة من [بلاغي](https://github.com/generaltranslation/gt/issues/1210#event-24510646961).
- تمنع العرض الثابت (static rendering) لصفحات Next.js.

</Tab>
<Tab label="lingo.dev" value="lingo.dev">

**(Lingo.dev)** (`@lingo.dev/compiler@0.4.12`):

- تجاوز حصة الذكاء الاصطناعي يوقف الـ build، فلا يمكنك النشر في بيئة الإنتاج بدون دفع.
- أغفل المترجم البرمجي (compiler) ما يقارب 40% من المحتوى. اضطررت إلى إعادة كتابة كل `.map` ككتل مكونات مسطحة.
- الـ CLI مليئة بالأخطاء وكانت تعيد ضبط ملف الإعدادات بدون سبب.
- كانت إضافة محتوى تمحو ملفات JSON المولّدة أثناء الـ build: يمكن لعدد قليل من المفاتيح الجديدة أن يمحو أكثر من 300 مفتاح موجود.

</Tab>
</Tabs>

### 2 - حلول تجريبية

<Tabs>

<Tab label="wuchale" value="wuchale">

**(Wuchale)** (`wuchale@0.26.6`):

الفكرة مثيرة للاهتمام لكنها غير قابلة للتطبيق بعد. واجهت مشكلات في التفاعلية واضطررت إلى إجبار الـ provider على إعادة العرض. التوثيق غير واضح إلى حد كبير، مما يصعّب البداية. لا يتضمن التقرير أرقامًا خاصة بـ Next.js لهذه المكتبة.

</Tab>
<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.15.1`):

النهج مبتكر ومدروس جيدًا، لكن الـ tree-shaking المعلن عنه لم يعمل في إعداداتي مع Next.js و TanStack Start. كما أن سير العمل أكثر تعقيدًا من الخيارات الأخرى، وتبدو الأداة أكثر تركيزًا على Vite من Next.js.

لا أحب الاضطرار إلى إعادة توليد ملفات JS قبل كل push: إنه خطر دائم لحدوث تعارضات عند الدمج.

تبقى كل اللغات في الـ bundle، ولا توجد طريقة لتحميلها عند الحاجة (lazy loading)، لذلك تكبر الصفحات مع كل لغة تضيفها.

لا يوجد store (مثل React context) للغة الحالية. تقرأها كل عقدة من الـ cookie أو localStorage، وهو عمل غير ضروري يضر بتفاعلية المكونات.

> حجم المكتبة قريب من الصفر لأن الكود يُولّد داخل الـ codebase الخاص بك، بالمنطق الذي تستخدمه فقط. يصل Intlayer إلى نتيجة مشابهة بمتغيرات بيئة تُحقن أثناء الـ build. وفي النهاية تكون كلتاهما أخف من `next-intl` و `next-i18next` بما بين 2.6 و9 مرات.

</Tab>
</Tabs>

### 3 - حلول مقبولة

<Tabs>

<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/react@7.2.0`):

تحل كثيرًا من المشكلات المذكورة أعلاه، لكني وجدت اعتمادها أصعب من الأدوات المشابهة. لا توفر type safety: اضطررت إلى تغليف دوالها لاكتشاف المفاتيح المفقودة. المكتبة ثقيلة نسبيًا (14.3 كيلوبايت، حوالي 2.8 ضعف `next-intlayer`).

</Tab>
<Tab label="next-intl" value="next-intl">

**(Next Intl)** (`next-intl@4.14.2`):

الخيار الأكثر رواجًا والأكثر ترشيحًا من وكلاء الذكاء الاصطناعي، وهذا خطأ في رأيي. البداية سهلة، لكن الحد من التسرب معقد: الجمع بين التحميل الديناميكي والـ namespaces وأنواع TypeScript يبطئ التطوير كثيرًا. يبلغ حجم `NextIntlClientProvider` و `useTranslations` معًا 13.2 كيلوبايت (حوالي 2.6 ضعف `next-intlayer`). كانت تمنع العرض الثابت سابقًا. يبدو أن الدالة المساعدة `setRequestLocale()` تحل ذلك للملفات المركزية مثل `en.json`، لكن العرض الثابت ما زال يتعطل عند تقسيم المحتوى إلى namespaces مثل `en/shared.json`.

</Tab>
<Tab label="next-i18next" value="next-i18next">

**(Next I18next)** (`next-i18next@16.3.0`):

على الأرجح الخيار الأكثر شعبية، لأنها كانت من أوائل الحلول، مع إضافات كثيرة من المجتمع. لها العيوب الرئيسية نفسها الموجودة في `next-intl`، ويبلغ حجم `I18nProvider` مع `useTranslation` ما مقداره 21.3 كيلوبايت (حوالي 4.1 أضعاف `next-intlayer`).

تختلف تنسيقات الرسائل أيضًا: يستخدم `next-intl` خدمة ICU MessageFormat، بينما يستخدم `i18next` تنسيقه الخاص.

</Tab>
<Tab label="next-international" value="next-international">

**(Next International)** (`next-international@1.3.1`):

لا تختلف كثيرًا عن `next-intl` أو `next-i18next`. الدالة `scopedT()`، الخاصة بترجمات namespace واحد، ليس لها عمليًا أي تأثير على حجم الـ bundle.

</Tab>
<Tab label="lingui" value="lingui">

**(Lingui)** (`@lingui/core@6.6.0`):

كثيرًا ما تُمدح. وجدت سير عمل `lingui extract` / `lingui compile` أكثر تعقيدًا من البدائل، بدون ميزة واضحة. كما أن صيغها غير المتسقة (`t()`، `t''`، `i18n.t()`، `<Trans>`) تربك أدوات الذكاء الاصطناعي.

</Tab>
</Tabs>

### 4 - التوصيات

<Tabs>

<Tab label="next-translate" value="next-translate">

**(Next Translate)** (`next-translate@3.2.0`):

توصيتي الرئيسية إن كنت تفضّل واجهة API بأسلوب `t()`، ومن أخف المكتبات (3.2 كيلوبايت). يحمّل `next-translate-plugin` الـ namespaces عبر `getStaticProps`. والتصريح بها لكل صفحة في ملف الإعدادات أسهل في الصيانة مما هو عليه في `next-intl` أو `next-i18next`. في الإصدار `3.1.2` لم يكن العرض الثابت يعمل: كان Next.js يعود إلى العرض الديناميكي.

</Tab>
<Tab label="next-intlayer" value="next-intlayer">

**(Intlayer)** (`next-intlayer@9.5.10`):

هذا الحل من تطويري، لذلك لن أقيّمه.

</Tab>
</Tabs>

### ملاحظة شخصية

هذه الملاحظة شخصية ولا تؤثر على نتائج المقارنة. تتفق معظم مكتبات i18n على `const t = useTranslation('xx')` و `<>{t('xx.xx')}</>`.

في React، حقن دالة كـ `ReactNode` هو في رأيي نمط مضاد (anti-pattern). فهو يضيف تعقيدًا يمكن تجنبه وبعض تنفيذ JavaScript، حتى لو كان بالكاد ملحوظًا.

## الأسئلة الشائعة

<FAQ>

<Question title="ما أفضل مكتبة i18n لـ Next.js App Router؟">

يعتمد ذلك على ما تريد تحسينه. في تقرير ديسمبر 2026، ينتج `next-intlayer` و`next-translate` أخف الصفحات، إذ يضيفان من 1 إلى 2 KB إلى التطبيق نفسه بدون i18n. يُعد `next-translate` خيارًا جيدًا لمن يفضّل واجهة بنمط `t()`. أما `next-intl` و`next-i18next` فشائعان، لكن مكتبتيهما أثقل من `next-intlayer` بنحو 2.6 و4.1 مرة. للعلم، أنا مؤلف Intlayer.

</Question>

<Question title="ما الفرق بين next-intl وnext-i18next؟">

كلاهما يوفر دالة `t()` ويعتمد على فضاءات أسماء تصرّح بها لكل صفحة للحد من المحتوى غير المستخدم. الفروق الأساسية هي صيغة الرسائل والحجم: يستخدم `next-intl` صيغة ICU MessageFormat، بينما يستخدم `next-i18next` صيغة i18next. ويبلغ حجم الـ provider والـ hook في هذا القياس 13.2 KB لـ `next-intl` و21.3 KB لـ `next-i18next`.

</Question>

<Question title="لماذا تُحمّل صفحة Next.js الخاصة بي ترجمات كل اللغات؟">

لا يعامل Next.js القيمة `locale` كثابت في وقت البناء، حتى مع `[locale]/page.tsx` و`generateStaticParams`، لذا قد يحزم Webpack أو Turbopack كل اللغات في كل صفحة. حمّل الرسائل باستيراد ديناميكي للغة الحالية، مقابل طلب إضافي واحد. ومع Intlayer، اضبط `dictionary.importMode` على `'dynamic'` وثبّت `@intlayer/swc`. راجع [تحسين الحزمة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md).

</Question>

</FAQ>
