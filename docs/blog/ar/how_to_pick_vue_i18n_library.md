---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "أفضل مكتبة Vue i18n وNuxt i18n في 2027"
description: "مقارنة vue-i18n و@nuxtjs/i18n وfluent-vue وTolgee وParaglide وIntlayer لـ Vue 3 وNuxt: حجم الـ bundle، وأنواع المفاتيح، وSSR، مع بيانات benchmark."
keywords:
  - أفضل مكتبة i18n لـ Vue
  - vue i18n
  - nuxt i18n
  - vue 3 i18n
  - تدويل Vue
  - vue-i18n
  - "@nuxtjs/i18n"
  - fluent-vue
  - Tolgee
  - Paraglide
  - Intlayer
  - مقارنة مكتبات i18n لـ Vue
slugs:
  - blog
  - how-to-pick-vue-i18n-library
author: aymericzip
---

# أفضل مكتبة Vue i18n وNuxt i18n: كيف تختار في 2027

"Vue i18n" مصطلح عام، وهو أيضًا اسم المكتبة التي يثبّتها الجميع تقريبًا. `vue-i18n` خيار افتراضي جيد، لكنه ليس الخيار الوحيد، ونادرًا ما تُطرح الأسئلة التي يجب أن تقود الاختيار (SSR أم لا، وكم صفحة، ومن يكتب الترجمات) قبل `npm install`.

يغطي هذا الدليل Vite + Vue 3 وNuxt. الأرقام مأخوذة من [benchmark الـ Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/vue.md) الذي شُغّل في 5 ديسمبر 2026: تطبيق Vite + Vue نفسه المكوّن من 10 صفحات، مبنيًا بكل مكتبة.

- [benchmark الـ Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/vue.md)

## باختصار

تغطي هذه الخيارات الافتراضية معظم مشاريع Vue وNuxt.

- **تطبيق Vite + Vue 3 بلغات قليلة**: `vue-i18n` في وضع Composition API، مع `@intlify/unplugin-vue-i18n` لبناء runtime-only. لديه أكبر منظومة، ويكفي الـ lazy loading لكل لغة عبر `import()` عند هذا الحجم.
- **تطبيق Nuxt يحتاج إلى routes مترجمة و`hreflang` ووسوم SEO**: `@nuxtjs/i18n`. يغلّف `vue-i18n` ويتولى التوجيه واكتشاف اللغة ووسوم الـ head دون كود.
- **تصلك الترجمات بصيغة ICU من TMS أو من وكالة ترجمة**: يقرأ Tolgee صيغة ICU بشكل أصلي. أما `vue-i18n` فيستخدم صيغة جمع خاصة به ويحتاج إلى message compiler مخصص لقراءة ICU.
- **تريد مفاتيح typed دون صيانة schema**: Paraglide أو Intlayer. كلاهما يولّد الأنواع من المحتوى.
- **محتواك يتجاوز نصوص الواجهة (markdown، وروابط داخل الجمل) أو يُترجَم بالذكاء الاصطناعي**: Intlayer. تقبل عُقد المحتوى فيه markdown وHTML، ويترجم `intlayer fill` اللغات المفقودة بمفتاح API الخاص بك.

## جدول المحتويات

<TOC/>

## ستة أسئلة تجيب عنها قبل مقارنة المكتبات

1. **SPA بـ Vite + Vue 3 أم Nuxt؟** في الـ SPA، تكلفة الكتالوج مشكلة في الـ bundle الخاص بـ JS. أما في Nuxt فهي أيضًا مشكلة في الـ payload الخاص بـ HTML، لأن الرسائل تُسلسَل داخل حالة الـ SSR ثم يحدث لها hydration. لهذا السبب تأتي معظم الشكاوى من أن "vue-i18n بطيء" من تطبيقات Nuxt.
2. **من يكتب الترجمات؟** المطورون، أو TMS، أو وكالة تسلّم strings بصيغة ICU، أو pipeline ذكاء اصطناعي. يستخدم `vue-i18n` صيغة جمع خاصة به مفصولة بـ pipe، لا ICU. وهذا مهم إذا كانت الـ strings تأتي من الخارج.
3. **كم عدد اللغات والصفحات؟** بلغتين وخمس صفحات يمكنك إرسال كل شيء. أما بعشر لغات وأربعين route فلا، وتصبح استراتيجية التحميل هي التكلفة الرئيسية.
4. **هل تحتاج إلى types على المفاتيح؟** يمرّ `t("cart.totl")` في الـ compile مع `vue-i18n` ما لم تمرّر generic لـ schema الرسائل، وهذا الـ schema يتعارض مع الكتالوجات المحمّلة بشكل lazy.
5. **ماذا يحتوي المحتوى؟** نصوص واجهة فقط، أم markdown، وروابط داخل الجمل، وكتل خاصة بكل لغة. في المحتوى الغني تصبح `t()` التي تُرجع string غير عملية.
6. **هل الـ CSP قيد لديك؟** يحوّل الـ build الافتراضي لـ `vue-i18n` الرسائل في المتصفح عبر `new Function`. وتحتاج builds الـ runtime-only إلى `@intlify/unplugin-vue-i18n` لتحويلها مسبقًا وقت الـ build.

دوّن إجاباتك. كل ما يلي يعود إليها.

## المشهد في صورة واحدة

تضم منظومة Vue عددًا أقل من مكتبات i18n مقارنة بـ React، وهي تنتمي إلى موجات معمارية مختلفة.

![تاريخ مكتبات i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="قواميس وقت التشغيل (2015 إلى 2019): vue-i18n و@nuxt/i18n">

ظهر `vue-i18n` في 2015 وبقي الخيار الافتراضي منذ ذلك الحين. ويغلّفه `@nuxt/i18n` بتوجيه حسب اللغة، ووسوم SEO، وlazy loading لكل لغة. تُحوَّل الرسائل إلى render functions، وقت الـ build إذا أضفت الـ unplugin، وفي المتصفح خلاف ذلك.

</Accordion>
<Accordion header="صيغ بديلة (2020): fluent-vue">

جاءت ملفات `.ftl` من Mozilla Fluent بصيغة رسائل أسهل، مع متغيرات تراعي القواعد النحوية. لا أنواع للمفاتيح، ويحمّل الـ plugin الخاص بـ Vite كل اللغات في كل صفحة.

</Accordion>
<Accordion header="الـ compiler والمحتوى بجانب المكوّن (2024 إلى 2026): Paraglide وIntlayer">

يولّد Paraglide دالة واحدة لكل رسالة ويترك للـ bundler إزالة الباقي بالـ tree-shaking. ويعرّف Intlayer المحتوى لكل مكوّن في ملفات `.content.ts` ويولّد الأنواع منه.

</Accordion>
</AccordionGroup>

يغطي مقال [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md) كل موجة بالتفصيل.

- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)

## القرار الأهم: أين يوجد المحتوى ومتى يُحمَّل

يفسّر خياران بنيويان معظم الفرق في الـ bundle بين الإعدادات:

- **محتوى مركزي أو محصور بالمكوّن (scoped).** ملف `locales/en.json` واحد للتطبيق، أو تعريف واحد لكل مكوّن.
- **استيراد ثابت أو ديناميكي.** كل شيء عند بدء التشغيل، أو جلب اللغة النشطة (والـ route النشط في أفضل الأحوال) عند الطلب.

يقدّر الرسم البياني الـ payload لتطبيق نظري من 1 إلى 10 صفحات، مترجم إلى 1 إلى 10 لغات، مع نحو 30 KB من النص لكل صفحة.

![تسرّب المحتوى النظري حسب البنية](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

يدعم `vue-i18n` المحور الديناميكي: استدعاء `setLocaleMessage` بعد `import()` يعني أنك تتوقف عن إرسال تسع لغات لا يقرؤها أحد. ما لا يمنحك إياه هو محور الصفحات. كتالوج اللغة كائن واحد، وتحميله يحمّل نصوص كل الصفحات. في الـ SPA لا يلاحظ أحد ذلك. أما في Nuxt، مع `@nuxtjs/i18n` وأكثر من عشر صفحات، فيحمل كل route الـ strings الخاصة بكل route آخر، مرتين: في الـ chunk الخاص بـ JS وفي الـ payload الخاص بـ SSR.

يقيس [benchmark الـ Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/vue.md) ذلك تحت اسم "التسرّب من الـ routes الأخرى" و"التسرّب من اللغات الأخرى". إذا كانت إجابتك عن السؤال 3 "صفحات كثيرة"، فهذا القسم أهم من أي تفضيل للـ API. ويغطي مقال [i18n لكل مكوّن مقابل i18n المركزي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/per-component_vs_centralized_i18n.md) جانب الصيانة من المفاضلة نفسها.

- [benchmark الـ Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/vue.md)
- [i18n لكل مكوّن مقابل i18n المركزي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/per-component_vs_centralized_i18n.md)

## المكتبات المرشحة

![منظومة مكتبات i18n في Vue](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| المكتبة        | نموذج المحتوى                                       | أنواع المفاتيح            | صيغة الرسائل                            | حجم المكتبة (gzip)       |
| :------------- | :-------------------------------------------------- | :------------------------ | :-------------------------------------- | :----------------------- |
| Paraglide      | دوال رسائل مولّدة                                    | مولّدة                     | خاصة بها                                | 59.2 KB                  |
| `fluent-vue`   | ملفات `.ftl` (Mozilla Fluent)                       | لا                         | Fluent                                  | 29.5 KB                  |
| `vue-i18n`     | كتالوجات مركزية لكل لغة، وكتل SFC `<i18n>` اختيارية | اختيارية (schema generic) | خاصة بها (جمع بالـ pipe)                | 27.3 KB                  |
| `@nuxtjs/i18n` | مثل `vue-i18n`، مع التوجيه ووسوم SEO                | مثل `vue-i18n`            | مثل `vue-i18n`                          | `vue-i18n` مع الـ module |
| `@tolgee/vue`  | مركزي، مع تحرير في السياق                           | لا                         | ICU                                     | 13.7 KB                  |
| `vue-intlayer` | `.content.ts` لكل مكوّن                              | مولّدة، ومفعّلة افتراضيًا    | Intlayer (+ ICU وvue-i18n عبر `format`) | 5.3 KB                   |

حجم المكتبة هو الـ plugin مع الـ composable في مكوّن فارغ، بعد الـ bundling والـ minification. اقرأ رقم Paraglide بحذر: كوده يُولَّد داخل مستودعك، فالحد بين المكتبة والمحتوى ليس هو نفسه كما في المكتبات الأخرى.

الإصدارات: `vue-i18n` 11.4.25، و`fluent-vue` 3.8.3، و`@tolgee/vue` 7.4.0، وParaglide 3.5.0، و`vue-intlayer` 9.10.0. أما `@nuxtjs/i18n` فليس ضمن الـ benchmark.

### ما تُرسله الصفحة فعلًا

حجم المكتبة لا يقول الكثير وحده. ما ينزّله المستخدمون هو المكتبة مع محتوى الصفحة. وفي التشغيل نفسه، يحمّل التطبيق بدون i18n مقدار 43.4 KB من JavaScript لكل صفحة (gzip).

- **`vue-i18n`**: 65.3 KB لكل صفحة مع namespaces لكل route وتحميل ديناميكي، و0% من محتوى الصفحات الأخرى أو اللغات الأخرى. وبدون namespaces، ينتمي 90% من المحتوى المترجم في bundle الصفحة إلى صفحات أخرى.
- **`@tolgee/vue`**: 60.8 KB مع التحميل الديناميكي. ينخفض محتوى اللغات الأخرى إلى 0%، ويبقى محتوى الصفحات الأخرى عند 90%.
- **`fluent-vue`**: 174.0 KB بإعداده الافتراضي، مع كل اللغات وكل الصفحات في كل bundle، وهي أثقل صفحة في التشغيل.
- **Intlayer**: جاء قياس الـ build الديناميكي مطابقًا للـ build الثابت، 141.4 KB مع كل الصفحات واللغات في الـ bundle، في الإصدارات الأربعة التي اختُبرت منذ سبتمبر. لم يؤكد الـ benchmark بعدُ التقسيم لكل route على Vue، لذا قِسه على تطبيقك.
- **Paraglide**: تشغيل غير مكتمل، بلا رقم على مستوى الصفحة.

لم تعمل عدة تطبيقات Vue إلا جزئيًا، وتشير [النتائج الخام](https://github.com/intlayer-org/benchmark-i18n/tree/main) إلى ذلك لكل مقياس.

- [النتائج الخام](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## نشاط الـ commits

تُظهر الـ commits حجم العمل المبذول في كل مشروع. يحتسب الـ monorepo كل الحزم التي ينشرها، لذا اقرأ الرقم كمؤشر على النشاط، لا على الجودة.

<GithubCommits repositories="intlify/vue-i18n,nuxt-modules/i18n,fluent-vue/fluent-vue,opral/paraglide-js,aymericzip/intlayer" />

## تنزيلات npm

<NpmDownloads packages="vue-i18n,@nuxtjs/i18n,fluent-vue,@inlang/paraglide-js,vue-intlayer" period="last-6-months" />

تكافئ التنزيلات الحلول الأقدم، لا الأفضل. المكتبة التي صدرت قبل سنوات ما زالت تُثبَّت في كل مشروع اختارها آنذاك، وفي كل تشغيل لـ CI، وفي كل حزمة تعتمد عليها. يقيس العدد الجمود أكثر مما يقيس اختيارًا جديدًا. ويزيد مساعدو الذكاء الاصطناعي من ذلك: يقترحون `vue-i18n` افتراضيًا لأنه يملأ الكود الذي تدرّبوا عليه.

## طابِق إجاباتك مع مكتبة

<AccordionGroup>
<Accordion header="SPA بـ Vite، وفريق صغير، ولغات قليلة">

`vue-i18n` في وضع Composition (`legacy: false`)، مع `@intlify/unplugin-vue-i18n` لبناء runtime-only، ولغات تُحمَّل بشكل lazy عبر `import()`. تضع كتل SFC `<i18n>` الرسائل بجانب المكوّن، لكن الـ tooling الخاص بالاستخراج والـ TMS حولها أضعف منه حول كتالوجات JSON، لذا قرّر مبكرًا أيهما سيستخدم الفريق.

</Accordion>
<Accordion header="الترجمات تأتي من TMS أو من وكالة تسلّم ICU">

صيغة الجمع في `vue-i18n` (`"no item | one item | {count} items"`) ليست ICU وليست قابلة للنقل. لن يُنتجها تصدير من TMS، ويجب إخبار المترجمين بها. يستطيع `vue-i18n` قراءة ICU عبر message compiler مخصص، ويقرؤها Tolgee بشكل أصلي، ويقرأ Intlayer صيغة ICU أو strings بصيغة `vue-i18n` عبر الخيار `format`. اتفق على الصيغة قبل إنشاء أول كتالوج.

</Accordion>
<Accordion header="تطبيق كبير، وroutes كثيرة، وميزانية للـ bundle أو للـ payload الخاص بـ SSR">

خطّط للمحتوى المحصور بالمكوّن وللتحميل الديناميكي من اليوم الأول. وصل `vue-i18n` إلى تسرّب 0% في الـ benchmark، لكن فقط مع namespaces لكل route تضبطها يدويًا، ولا شيء يفرضها: مكوّن مشترك يستورد namespace عامًا يُلغي التقسيم بصمت. ويعرّف Intlayer المحتوى لكل مكوّن بحيث لا يستورد الـ route إلا القواميس التي يستخدمها، وإن لم يؤكد benchmark الـ Vue ذلك بعد. ويعتمد Paraglide على الـ tree-shaking للدوال المولّدة، ولا يوفّر تحميلًا لكل لغة.

</Accordion>
<Accordion header="الـ type safety شرط لا تفاوض فيه">

يمكن إضافة الأنواع إلى `vue-i18n` بتمرير schema generic إلى `createI18n`. يعمل ذلك، ثم ينكسر لحظة تحميل الكتالوجات بشكل lazy، لأن الـ schema يصف رسائل قد لا تكون موجودة بعد. إذا لم ترد صيانة ذلك، فاختر مكتبة تُولَّد أنواعها من المحتوى: Paraglide أو Intlayer. ويقارن مقال [اكتشاف الترجمات المفقودة](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/detecting_missing_translations.md) ما تلتقطه كل مكتبة وقت الـ build.

- [اكتشاف الترجمات المفقودة](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/detecting_missing_translations.md)

</Accordion>
<Accordion header="المحتوى أكثر من نصوص واجهة">

صفحات Markdown، وجمل في وسطها `<RouterLink>`، ومكوّنات خاصة بكل لغة. لدى `vue-i18n` المكوّن `<i18n-t>` لإدراج المكوّنات (component interpolation)، وهو يعمل لكنه مُسهِب. أما عُقد المحتوى في Intlayer فتقبل markdown وHTML والكائنات المتداخلة مباشرة، وهذا أنسب عندما يكون التطبيق غنيًا بالمحتوى.

</Accordion>
<Accordion header="ستُنتَج الترجمات بالذكاء الاصطناعي">

عندها لا يبقى للـ JSON المركزي مستخدم يبرّر وجوده. المحتوى الموضوع بجانب المكوّن مع CLI يملأ اللغات المفقودة هو الطريق الأقصر. يعمل أمر `fill` في Intlayer بمفتاح API الخاص بك (OpenAI وAnthropic وMistral وGemini) ولا يعيد ترجمة إلا ما تغيّر.

</Accordion>
</AccordionGroup>

## Nuxt i18n: ما يضيفه @nuxtjs/i18n

`@nuxtjs/i18n` هو `vue-i18n` مضافًا إليه ما يحتاجه موقع Nuxt حوله:

- الـ routes المترجمة: استراتيجية توجيه (`prefix` أو `prefix_except_default` أو `prefix_and_default` أو `no_prefix`) ودوال مساعدة مثل `useLocalePath` و`useSwitchLocalePath` و`<NuxtLinkLocale>`.
- اكتشاف اللغة من المتصفح، مع حفظها في cookie.
- وسوم SEO: يُخرج `useLocaleHead` روابط `hreflang` و`og:locale` و`<html lang>`.
- ملفات اللغات تُحمَّل لكل لغة على حدة بدلًا من تحميلها كلها عند بدء التشغيل.

هذا وحده يبرّر الـ module لموقع محتوى بعدد قليل من الصفحات. لكنه يشترك مع `vue-i18n` في حدّه: الكتالوج يغطي لغة كاملة، فبعد نحو عشر صفحات يحمل الـ payload الخاص بـ SSR نصوص كل الـ routes. وتقسيمه يعني ربط رسائل لكل route يدويًا، أو الانتقال إلى محتوى محصور بالمكوّن.

للإبقاء على الـ API الخاص بـ `@nuxtjs/i18n` بينما يقدّم Intlayer المحتوى، يحاكي [محوّل التوافق `@intlayer/nuxt-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/nuxtjs-i18n.md) الـ composables الخاصة بالتوجيه فيه. ويغطي [دليل Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nuxt.md) الإعداد من الصفر.

- [محوّل التوافق `@intlayer/nuxt-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/nuxtjs-i18n.md)
- [دليل Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nuxt.md)

## نقاط ضعف كل مكتبة

- **`vue-i18n`**: runtime ثقيل، وصيغة جمع خاصة، وأنواع اختيارية وهشّة مع الـ lazy loading، ولا حصر للمحتوى لكل route افتراضيًا، ومفاتيح ميتة تتراكم بصمت. وترك `legacy: true` في تطبيق Vue 3 يُبقي طبقة التوافق مع Vue 2 ويُفقدك الـ typing في `useI18n()`.
- **`fluent-vue`**: صيغة رسائل جميلة، ولا أنواع للمفاتيح، والإعداد الافتراضي مع Vite يضع كل اللغات في bundle كل صفحة.
- **`@tolgee/vue`**: لا أنواع للمفاتيح، والتحرير في السياق هو السبب الرئيسي لاختياره.
- **Paraglide**: ملفات مولّدة تُرفع إلى المستودع، وإعادة توليد قبل كل push، وتُحدَّد اللغة عند كل استدعاء لرسالة بدلًا من قراءتها من store تفاعلي. انضم المشروع إلى General Translation في نوفمبر 2026.
- **Intlayer**: build plugin إلزامي، ومنظومة أصغر، وصيغته الأصلية ليست ICU (تمر ICU عبر الخيار `format` أو محوّلات التوافق)، والتقسيم لكل route لم يؤكده benchmark الـ Vue بعد، ومحتوى موزّع على الـ codebase بحكم التصميم، لذا يحتاج تصدير ملف JSON واحد لمترجم إلى tooling.

## كيف يبدو كل خيار في الكود

المكوّن نفسه، ملخص سلة تسوق بعنوان وصيغة جمع، مكتوبًا بكل مكتبة مرشحة. الجزء المهم ليس الـ template، بل أين يوجد المحتوى وما يعرفه `vue-tsc` عنه.

<Tabs defaultTab="vue-i18n">
  <Tab label="vue-i18n" value="vue-i18n">

  <Tabs group="locale">
  <Tab value="en" label="الإنجليزية">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "no item | one item | {count} items"
  }
}
```

  </Tab>
  <Tab value="fr" label="الفرنسية">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "aucun article | un article | {count} articles"
  }
}
```

  </Tab>
  <Tab value="es" label="الإسبانية">

```json fileName="src/locales/es.json"
{
  "cart": {
    "title": "Tu carrito",
    "items": "ningún artículo | un artículo | {count} artículos"
  }
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ count: number }>();
const { t } = useI18n();
</script>

<template>
  <section>
    <h2>{{ t("cart.title") }}</h2>
    <p>{{ t("cart.items", { count: props.count }, props.count) }}</p>
  </section>
</template>
```

صيغ الجمع المفصولة بـ pipe صيغة خاصة بـ vue-i18n، لا ICU، و`{count}` interpolation مُسمّى. ويمكن للـ templates أيضًا استدعاء `$t` العامة. تقبل `t` أي string ما لم تمرّر generic لـ schema الرسائل إلى `createI18n`.

  </Tab>
  <Tab label="fluent-vue" value="fluent-vue">

  <Tabs group="locale">
  <Tab value="en" label="الإنجليزية">

```ftl fileName="src/locales/en.ftl"
cart-title = Your cart
cart-items = { $count ->
    [one] { $count } item
   *[other] { $count } items
}
```

  </Tab>
  <Tab value="fr" label="الفرنسية">

```ftl fileName="src/locales/fr.ftl"
cart-title = Votre panier
cart-items = { $count ->
    [one] { $count } article
   *[other] { $count } articles
}
```

  </Tab>
  <Tab value="es" label="الإسبانية">

```ftl fileName="src/locales/es.ftl"
cart-title = Tu carrito
cart-items = { $count ->
    [one] { $count } artículo
   *[other] { $count } artículos
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useFluent } from "fluent-vue";

const props = defineProps<{ count: number }>();
const { $t } = useFluent();
</script>

<template>
  <section>
    <h2>{{ $t("cart-title") }}</h2>
    <p>{{ $t("cart-items", { count: props.count }) }}</p>
  </section>
</template>
```

تتعامل صيغة Fluent جيدًا مع صيغ الجمع والمتغيرات النحوية. معرّفات الرسائل strings غير typed، ويضع الـ plugin الخاص بـ Vite كل اللغات في bundle كل صفحة.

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

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { m } from "../paraglide/messages.js";

const props = defineProps<{ count: number }>();
</script>

<template>
  <section>
    <h2>{{ m.cart_title() }}</h2>
    <p>{{ m.cart_items({ count: props.count }) }}</p>
  </section>
</template>
```

كل رسالة دالة مولّدة وtyped، فالمفتاح المفقود يصبح خطأ import. يُولَّد المجلد `paraglide/` داخل مستودعك ويُعاد توليده عند كل تغيير.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({
      ar: "سلة التسوق",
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

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const props = defineProps<{ count: number }>();
const { title, items } = useIntlayer("cart-summary");
</script>

<template>
  <section>
    <h2><title /></h2>
    <p>{{ items(props.count) }}</p>
  </section>
</template>
```

كل اللغات في ملف واحد بجانب المكوّن. تُولَّد الأنواع وقت الـ build، فيحصل `title` على الإكمال التلقائي، ويُفشل أي خطأ إملائي فحص `vue-tsc`. يعرض `<title />` عقدة يستطيع المحرر المرئي استهدافها، بينما يعطي `{{ items(props.count) }}` الـ string العادي.

  </Tab>
</Tabs>

تستخدم `vue-i18n` بالفعل؟ يُنشئ [محوّل التوافق `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/vue-i18n.md) alias للحزمة على مستوى الـ bundler، فيستمر عمل `useI18n()` و`$t` وصيغ الجمع بالـ pipe و`v-t` بينما يقدّم Intlayer المحتوى. ويشرح [دليل الانتقال](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_vue-i18n_to_intlayer.md) كيفية الاستغناء عن المحوّل لاحقًا، وهناك أيضًا [دليل خاص بـ Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_nuxtjs_i18n_to_intlayer.md).

- [محوّل التوافق `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/vue-i18n.md)
- [دليل الانتقال](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_vue-i18n_to_intlayer.md)
- [دليل خاص بـ Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_nuxtjs_i18n_to_intlayer.md)

## قبل أن تلتزم بمكتبة

يخبرك جدول الميزات بما تفعله المكتبة اليوم. وتخبرك هذه النقاط بما سيكون عليه العمل معها على المدى الطويل.

**تحقّق من نشاط المستودع.**

الـ commits، وسرعة الرد على الـ issues، وهل صدر آخر إصدار minor هذا العام. التصميم المتين بلا maintainer هو انتقال (migration) مؤجَّل.

![تصنيف مكتبات i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**اسأل من يموّل الـ maintainer، وماذا يبيع.**

ترتبط عدة مكتبات i18n لـ Vue بشركة تبيع إدارة الترجمة:

- `vue-i18n`: تُعد Crowdin من رعاة الـ maintainer الخاص به على GitHub.
- `@tolgee/vue`: المكتبة هي بوابة الدخول إلى منصة Tolgee نفسها.
- Paraglide: انضم إلى General Translation في 16 نوفمبر 2026، ويوصي README الخاص به الآن بـ GT لترجمة ملفات الرسائل.

يحتاج الـ maintainers إلى تمويل، والرعاية هي ما يُبقي معظم المشاريع مفتوحة المصدر حية. لكنها تؤثر في الـ roadmap مع ذلك: الشركة التي تفوتر على كل كلمة مستضافة أو معالَجة ليس لديها سبب يُذكر لجعل الترجمة مجانية داخل الـ toolchain الخاص بك. لا يفرض Intlayer رسومًا على الكلمة. يستدعي `intlayer fill` النموذج بمفتاحك الخاص، و[الـ CMS المستضاف ذاتيًا](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md) بلا حدود على المقاعد أو الكلمات أو المشاريع.

- [الـ CMS المستضاف ذاتيًا](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md)

**هل هي جاهزة لوكلاء الذكاء الاصطناعي؟**

ما زال الوكلاء يتعثرون مع i18n: ينسون لغات، ويخترعون مفاتيح، ويخلطون بين صيغ الرسائل. هل توفّر المكتبة [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md) أو [خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md) حتى يتمكن الوكيل من سرد المحتوى وملئه واختباره؟ وهل تحميل المحتوى محسَّن افتراضيًا، أم على أحدهم مراجعة الـ namespaces والـ lazy imports كل ثلاثة أشهر؟

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)
- [خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)

**اكتشاف المحتوى غير المستخدم.**

الكتالوجات لا تفعل إلا أن تكبر. يزيل الـ build في Intlayer الحقول غير المستخدمة ويسجّلها (`build.purge`). ويصل Paraglide إلى ذلك بحكم بنيته، لأن دالة الرسالة التي لا تُستدعى يزيلها الـ tree-shaking. وكل ما عدا ذلك يترك التنظيف لك.

**تجربة المطوّر.**

ابحث عن [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md) أو [إضافة VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md) تعرض الترجمات عند الـ hover، و[CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md) لملء المحتوى واختباره، و[compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md) يستخرج الـ strings المكتوبة مباشرة في الكود، وطريقة تتيح لغير المطورين تعديل المحتوى ([المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md) أو [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)) دون pull request.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)
- [إضافة VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)
- [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)
- [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

## الأسئلة الشائعة

<FAQ>

<Question title="هل ما زال vue-i18n الخيار الافتراضي المناسب في 2027؟">

لمعظم تطبيقات Vue، نعم. منظومته الأكبر، وتوثيقه شامل، وتكاليفه متوقعة: runtime ثقيل، وصيغة جمع خاصة، وحصر للمحتوى لكل route عليك أن تبنيه وتحميه بنفسك.

</Question>

<Question title="أي إصدار من vue-i18n يعمل مع Vue 3؟">

الإصدار 9 وما بعده يستهدف Vue 3، والإصدار 8 مخصص لـ Vue 2. على Vue 3، استخدم Composition API (`legacy: false`) و`useI18n()` داخل `<script setup>`.

</Question>

<Question title="هل أستخدم @nuxtjs/i18n أم أربط vue-i18n يدويًا في Nuxt؟">

استخدم الـ module ما لم يكن توجيهك غير معتاد أو كان تطبيقك قليل الصفحات. الربط اليدوي يعني أن تعيد بناء routes اللغات، والـ middleware، و`hreflang`، والـ sitemap بنفسك، وهذه أكثر تعقيدًا مما تبدو.

</Question>

<Question title="هل أحتاج إلى مكتبة قائمة على compiler؟">

فقط إذا كان حجم الـ bundle، أو الـ payload الخاص بـ SSR، أو الأنواع المولّدة، أو فحص المفاتيح المفقودة وقت الـ build متطلبات فعلية. يشرح مقال [i18n بالـ compiler مقابل i18n التصريحي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/compiler_vs_declarative_i18n.md) ما تمنحك إياه الـ compilers وأين قد تخطئ.

- [i18n بالـ compiler مقابل i18n التصريحي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/compiler_vs_declarative_i18n.md)

</Question>

<Question title="هل يؤثر اختيار المكتبة على الـ SEO؟">

بشكل غير مباشر. تهتم الـ crawlers بالتوجيه، و`hreflang`، و`<html lang>`، وبوجود النص في الـ HTML المعروض من الخادم. راجع [دليل hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/hreflang_guide_multilingual_seo.md).

- [دليل hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## لمعرفة المزيد

- [benchmark الـ i18n في Vue: حجم الـ bundle، والتسرّب، وتوقيتات تبديل اللغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/vue.md)
- [vue-i18n مقابل Intlayer، ميزة بميزة](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/vue-i18n_vs_intlayer.md)
- [هل أصبح vue-i18n قديمًا؟](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/is_vue-i18n_outdated.md)
- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)
- [i18n بالـ compiler مقابل i18n التصريحي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/compiler_vs_declarative_i18n.md)
- [i18n لكل مكوّن مقابل i18n المركزي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/per-component_vs_centralized_i18n.md)
- [إعداد i18n في تطبيق Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vite+vue.md)
- [تطبيق Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nuxt.md)

الدليل نفسه لـ

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/how_to_pick_react_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/how_to_pick_solid_i18n_library.md)
