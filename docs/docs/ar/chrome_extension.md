---
createdAt: 2026-09-22
updatedAt: 2026-12-27
priority: 6
title: إضافة Chrome و Firefox، ماسح i18n و SEO
description: افحص إعداد i18n لأي موقع ويب باستخدام إضافة Chrome من Intlayer. اكتشف إطار العمل ومكتبة i18n واللغات وعلامات hreflang و SEO، وقم بإجراء تدقيق كامل لـ i18n SEO.
keywords:
  - إضافة Chrome
  - ماسح i18n
  - فاحص hreflang
  - سيو متعدد اللغات
  - Intlayer
  - التوطين
  - أدوات التطوير
slugs:
  - doc
  - chrome-extension
history:
  - version: 10.0.0
    date: 2026-12-24
    changes: "اختبار ميزات Intlayer في موقع (التحليلات، المحتوى المباشر، أعلام الميزات، اختبارات A/B، قاعدة البيانات)، وتغيير أعلام ميزاته، والاتصال بـ Studio مستضاف ذاتيًا"
  - version: 9.5.13
    date: 2026-09-30
    changes: "إضافة دعم WebMCP لوكلاء الذكاء الاصطناعي في المتصفح"
  - version: 9.5.6
    date: 2026-09-22
    changes: "بدء السجل"
author: aymericzip
---

# إضافة Chrome و Firefox: ماسح i18n و SEO

## نظرة عامة

[**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) هي إضافة Chrome الرسمية لـ **Intlayer**. افتحها على أي موقع ويب لمعرفة كيفية تعامل الموقع مع التدويل: ما هو إطار العمل ومكتبة i18n المستخدمة، وما هي اللغات المدعومة، وما إذا كانت علامات SEO متعددة اللغات قد تم إعدادها بشكل صحيح.

تعمل الإضافة على جميع مواقع الويب، سواء كانت تستخدم Intlayer أم لا.

![إضافة Intlayer لـ Chrome](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension.webp?raw=true)

[رابط إضافة Chrome](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)

[رابط إضافة Firefox](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/)

## الميزات

- **اكتشاف التقنيات**: تحديد إطار العمل (Next.js, Nuxt, Astro, SvelteKit, Angular, Vue.js, Qwik, React, Gatsby, WordPress) ومكتبة i18n (Intlayer, i18next, Vue I18n, @nuxtjs/i18n, Angular @angular/localize, next-intl / next-i18next, Weglot, Localize, WPML, Polylang). تُظهر كل عملية اكتشاف الأدلة التي أدت إليها، مثل متغير عام أو ملف تعريف ارتباط (cookie) أو علامة DOM.
- **اللغات (Locales)**: عرض قائمة اللغات الموجودة في سمة `lang`، وعلامات hreflang و `og:locale`، والبادئة اللغوية في عنوان URL، وملفات تعريف الارتباط أو مدخلات التخزين الخاصة باللغة.
- **علامات SEO i18n**: فحص `html lang` و `html dir`، والرابط الأساسي (canonical)، وعلامات hreflang، و `x-default`، و `og:locale`، ونسبة الروابط الداخلية المترجمة.
- **التنقل بين اللغات**: ينقل الصفحة الحالية بنقرة واحدة إلى أي من نسخها المترجمة، استنادًا إلى وسوم hreflang الخاصة بها.
- **البحث في خريطة الموقع**: يبحث في جميع الصفحات المدرجة في خريطة الموقع ويفتحها في علامة التبويب الحالية.
- **تدقيق كامل**: تشغيل نفس التدقيق المتاح في [i18n SEO Scanner](https://intlayer.org/i18n-seo-scanner) وعرض النتيجة بشكل مباشر.
- **ميزات Intlayer**: على موقعك المبني بـ Intlayer، تختبر تحليلاته ومحتواه المباشر، وتغيّر أعلام ميزاته، وتعاين اختبارات A/B، وتعرض جداول قاعدة بياناته.
- **أدوات لوكلاء الذكاء الاصطناعي (WebMCP)**: تتيح لوكيل ذكاء اصطناعي يعمل في المتصفح فحص الموقع الحالي والتنقل فيه وتدقيقه نيابةً عنك.

## التثبيت

<Tabs group="browser">
  <Tab label="Chrome" value="chrome">

قم بتثبيت [**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) من سوق Chrome الإلكتروني، ثم قم بتثبيتها في شريط الأدوات الخاص بك.

تعمل الإضافة في متصفح Chrome وفي أي متصفح يعتمد على Chromium ويدعم إضافات سوق Chrome الإلكتروني (مثل Edge و Brave و Arc و Opera).

  </Tab>
  <Tab label="Firefox" value="firefox">

قم بتثبيت [**Intlayer i18n Scanner**](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/) من متجر إضافات Firefox، ثم قم بتثبيتها في شريط الأدوات الخاص بك.

  </Tab>
</Tabs>

## الاستخدام

### فحص صفحة

1. افتح موقع الويب الذي ترغب في فحصه.
2. انقر على أيقونة **Intlayer i18n Scanner** في شريط الأدوات.
3. تعرض النافذة المنبثقة أقسام **التقنيات المكتشفة** و **اللغات** و **علامات SEO i18n** للصفحة الحالية.

يعمل الاكتشاف محلياً في متصفحك، وعلى علامة التبويب الحالية فقط.

### التنقل بين اللغات

![التنقل في إضافة Intlayer لـ Chrome](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_navigation.webp?raw=true)

يعرض قسم **التنقل** **النسخ المترجمة** من الصفحة الحالية، المقروءة من وسوم hreflang الخاصة بها. انقر على لغة لفتح تلك النسخة في علامة التبويب الحالية.

في **صفحات خريطة الموقع**، اكتب للبحث في عناوين URL الموجودة في خريطة الموقع، ثم انقر على نتيجة لفتحها.

### تشغيل تدقيق كامل

![درجة تدقيق إضافة Intlayer لـ Chrome](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_audit_score.webp?raw=true)

قم بالتمرير إلى قسم **تدقيق كامل** وانقر على **تشغيل تدقيق i18n كامل**. تظهر النتائج تباعاً مع اكتمال كل فحص، مقسمة إلى:

- **الصفحة**: سمات `html lang` و `dir`، واللغة الحالية، وعلامات hreflang، و `x-default`، والرابط الأساسي، والروابط الداخلية المترجمة، ومحدد اللغة، وأيقونات الأعلام، ومحتوى اللغة غير المستخدم والمضمن في حزمة JavaScript.
- **Robots.txt**: وجود الملف، وما إذا كانت مسارات اللغات تظل قابلة للزحف بواسطة محركات البحث.
- **خريطة الموقع (Sitemap)**: وجود الملف، وسرد كل اللغات، والروابط البديلة و `x-default`.
- **النطاق**: عدد اللغات المكتشفة في الموقع بأكمله.

يتم تمييز كل فحص على أنه ناجح أو تحذير أو فاشل، وتلخص النتيجة الحالة العامة لـ i18n SEO للصفحة.

### اختبار ميزات Intlayer في موقعك

عند اكتشاف Intlayer في الصفحة، يظهر قسم **ميزات Intlayer** تحت التقنيات المكتشفة.

1. انقر على **اختبار ميزات Intlayer**، ثم **تسجيل الدخول إلى Studio** إذا لم تكن مسجلاً. بالنسبة إلى Studio مستضاف ذاتيًا، [حدّد عنوانه أولًا](#الاتصال-بـ-studio-مستضاف-ذاتيًا).
2. ارجع إلى اللوحة. تبحث عن مشاريعك التي يغطي `auth.applicationURL` الخاص بها الموقع، وتعرض الميزات التي تستخدمها إعداداتها.
3. اختر المشروع والبيئة إذا كان لديك أكثر من واحد، ثم اختبر كل ميزة.

يعرض خيار **عرض الميزات غير المستخدمة** بقية الميزات مع رابط إلى توثيقها. إذا ظهرت هناك ميزة تستخدمها، فشغّل `npx intlayer config push` مرة أخرى: تقرأ الإضافة الإعدادات المخزنة في Studio.

#### التحليلات

انقر على **التحقق من التحليلات**. يزور خادم Intlayer عنوان `auth.applicationURL` الخاص بك ليتحقق من وجود الـ SDK ومن مفتاح الوصول الذي يستخدمه. قد يستغرق التحقق دقيقة، ولا تُحتسب الزيارة في إحصاءاتك. تعرض اللوحة وقت تلقّي Studio لآخر مشاهدة صفحة، أو ما يجب إصلاحه. راجع [التحليلات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/analytics.md#التحقق-من-أن-كل-شيء-يعمل).

#### المحتوى المباشر

انقر على **اختبار الخادم المباشر**. يرسل Studio اختبارًا إلى خادم [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/live-sync.md) الخاص بك، وتُظهر اللوحة ما إذا كانت كل وصلة تعمل: من Studio إلى `intlayer live`، وبين `intlayer live` وخادم الويب، ثم إلى الصفحة. يعمل ذلك في وضع الوكيل (proxy) وعلى منفذه الخاص.

ثم تعرض اللوحة الـ feature flags التي يتلقاها الموقع. غيّر flag أو محتوى في Studio: يظهر اسمه عندما يصل التغيير إلى الموقع.

#### أعلام الميزات

انقر على **اختبار** لعرض [أعلام الميزات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/feature_flags.md) الخاصة بالبيئة، ثم غيّر قيمها كما في Studio. ينطبق التغيير على كل زوار البيئة، ويطلب تأكيدًا في الإنتاج. يُظهر العلم ذو القواعد عدد القواعد المطبقة قبل قيمته. يجب أن يسمح دورك في المشروع بتعديل الأعلام، وإلا تكون القائمة للقراءة فقط.

#### اختبارات A/B

انقر على **اختبار** لعرض [التجارب](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/ab_testing.md) ومتغيراتها، ثم انقر على متغير لرؤيته في علامة التبويب الحالية. تتغير هذه العلامة فقط، ولا تُحتسب هذه الزيارات في النتائج. يعيدك **إيقاف المعاينة** إلى المتغير المخصص لك.

#### قاعدة البيانات

انقر على **اختبار** لعرض جداول [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_database.md)، مع عدد سجلاتها وما إذا كان بإمكان الزوار قراءتها.

### الاتصال بـ Studio مستضاف ذاتيًا

افتح قائمة الحساب، ووسّع **مثيل Studio**، وأدخل `STUDIO_URL` و`BACKEND_URL` الخاصين بـ[المثيل المستضاف ذاتيًا](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md)، ثم انقر على **اتصال**. يطلب المتصفح إذن الوصول إلى مضيف API. يستخدم الحساب وميزات Intlayer بعد ذلك مثيلك، بينما تستمر عمليات التدقيق الكاملة على `back.intlayer.org`.

### الاستخدام مع وكيل ذكاء اصطناعي (WebMCP)

تدعم الإضافة [WebMCP](https://webmachinelearning.github.io/webmcp/)، وهو معيار للمتصفح يتيح للمواقع والإضافات توفير أدوات لوكلاء الذكاء الاصطناعي الذين يعملون في المتصفح. ما دامت النافذة المنبثقة مفتوحة، يمكن للوكيل استخدام الإضافة كما تستخدمها أنت، على سبيل المثال من أجل:

- شرح كيفية تعامل الموقع الحالي مع التدويل، وأي دليل ترحيل إلى Intlayer يناسب مكتبة i18n التي يستخدمها.
- تصفح الموقع: الانتقال إلى نسخة مترجمة من الصفحة، أو العثور على صفحة مدرجة في خريطة الموقع وفتحها.
- تشغيل تدقيق كامل وتلخيص الفحوصات الفاشلة واقتراح طرق إصلاحها.
- الإجابة عن الأسئلة المتعلقة بـ Intlayer استنادًا إلى وثائقه.

## الخصوصية والأذونات

تطلب الإضافة الحد الأدنى من الأذونات:

- **activeTab** و **scripting**: يعمل الكاشف فقط على علامة التبويب التي تشاهدها، وفقط عند فتح النافذة المنبثقة.
- **back.intlayer.org**: يستقبل عنوان URL للصفحة المفحوصة مع التقنيات المكتشفة فيها، وعنوان URL المطلوب فحصه عند تشغيل تدقيق كامل، وأصل الموقع (origin) عند اختبار ميزات Intlayer فيه. كما يقرأ جلسة Studio الخاصة بك، ويغيّر علم ميزة عندما تطلب ذلك. ويحل المثيل المستضاف ذاتيًا محله للجلسة وميزات Intlayer.
- **mcp.intlayer.org**: لا يتم الاتصال به إلا عند توفر وكيل متصفح يدعم WebMCP، لتحميل أدوات وثائق Intlayer.

لا يتم جمع أي سجل تصفح ولا يعمل أي شيء في الخلفية.

## الأسئلة الشائعة

<FAQ>

<Question title="هل يحتاج موقع الويب إلى استخدام Intlayer؟">

لا. تفحص الإضافة أي موقع ويب، بغض النظر عن إطار العمل أو مكتبة i18n المستخدمة.

</Question>
<Question title="لماذا لم يتم اكتشاف تقنية معينة؟">

يعتمد الاكتشاف على ما تكشفه الصفحة في المتصفح: المتغيرات العامة، وملفات تعريف الارتباط، والعلامات الوصفية، وعلامات DOM. تقوم بعض إصدارات الإنتاج بإزالة هذه العلامات، وبالتالي قد تكون المكتبة قيد الاستخدام دون ترك أثر مرئي.

</Question>
<Question title="كيف يمكنني إصلاح المشكلات التي وجدها التدقيق؟">

ترتبط معظم عمليات الفحص بإعدادات التوجيه أو البيانات الوصفية. مع Intlayer، يتم إنشاء علامات hreflang، والرابط الأساسي، و `x-default`، والروابط المترجمة، وخريطة الموقع، و robots.txt تلقائياً من [ملف التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md). راجع دليل التكامل لإطار العمل الخاص بك، مثل [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_16.md) أو [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nuxt.md) أو [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_tanstack.md).

- [ملف التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_16.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nuxt.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_tanstack.md)

</Question>

</FAQ>

## أدوات ذات صلة

- [ملحق VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)
- [خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)
- [خادم LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)
