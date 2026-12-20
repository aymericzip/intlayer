---
createdAt: 2026-09-16
updatedAt: 2026-12-10
priority: 8
title: "i18n في Svelte وSvelteKit: أفضل مكتبة في 2027"
description: "مقارنة svelte-i18n وParaglide وTolgee وwuchale وIntlayer لـ Svelte 5 وSvelteKit: حجم الـ bundle، والتسرّب، وأنواع المفاتيح، وSSR، مع بيانات benchmark."
keywords:
  - أفضل مكتبة i18n لـ Svelte
  - svelte i18n
  - sveltekit i18n
  - تدويل Svelte
  - توطين تطبيق Svelte
  - svelte-i18n
  - Paraglide
  - Tolgee
  - typesafe-i18n
  - wuchale
  - Intlayer
  - مقارنة مكتبات i18n لـ Svelte
slugs:
  - blog
  - how-to-pick-svelte-i18n-library
author: aymericzip
---

# أفضل مكتبة i18n لـ Svelte مع SvelteKit وVite: كيف تختار في 2027

لا يأتي Svelte بأي شيء للـ i18n: لا `$t`، ولا primitive للغة، ولا صيغة للرسائل. كل الخيارات مكتبات خارجية (third-party)، ومنظومة Svelte هي المكان الذي ذهب فيه i18n وقت الـ compile إلى أبعد مدى، لذا تختلف المكتبات المرشحة بعضها عن بعض أكثر مما في React أو Vue.

يغطي هذا الدليل Vite + Svelte وSvelteKit. الأرقام مأخوذة من [benchmark الـ Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/svelte.md) الذي شُغّل في 5 ديسمبر 2026: تطبيق Vite + Svelte نفسه المكوّن من 10 صفحات و10 لغات، مبنيًا بكل مكتبة.

- [benchmark الـ Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/svelte.md)

## باختصار

تغطي هذه الخيارات الافتراضية معظم المشاريع.

- **لديك SPA بـ Vite على `svelte-i18n` وهو يعمل**: احتفظ به. إنه الخيار الأكثر توثيقًا ويقرأ ICU. لكن كتالوج كل لغة يُرسَل كاملًا: في الـ benchmark، كان 90% من النص المترجم في الصفحة ينتمي إلى صفحات أخرى.
- **تعمل على SvelteKit**: اختر مكتبة تحفظ اللغة لكل طلب، لا في store على مستوى الـ module. يتولى Paraglide وIntlayer ذلك. ومع `svelte-i18n` تربط ذلك بنفسك (راجع قسم SvelteKit أدناه).
- **تصلك الترجمات بصيغة ICU من TMS أو من وكالة ترجمة**: `svelte-i18n`، أو Tolgee إذا أردت التحرير في السياق (in-context editing). كلاهما يقرأ ICU بشكل أصلي.
- **تريد أصغر runtime وتقبل ملفات مولّدة في المستودع**: Paraglide. حجم مكتبته 1.8 KB، لكن كل لغات الرسالة الواحدة تُرسَل مع الصفحة.
- **تريد مفاتيح typed وأقل قدر من JavaScript في كل صفحة، دون ملفات مولّدة في المستودع**: Intlayer. في الوضع الديناميكي أضاف 11.2 KB لكل صفحة مقارنة بالتطبيق بدون i18n، وهو الأقل في المجموعة.

## جدول المحتويات

<TOC/>

## ستة أسئلة تجيب عنها قبل مقارنة المكتبات

1. **SPA بـ Vite أم SvelteKit؟** في الـ SPA لا بأس بـ store على مستوى الـ module. أما على SvelteKit فهو مشترك بين طلبات الخادم، وهذا يغيّر القائمة المختصرة (راجع قسم SvelteKit).
2. **من يكتب الترجمات؟** المطورون، أو TMS، أو وكالة تسلّم strings بصيغة ICU، أو pipeline ذكاء اصطناعي. يتكلم `svelte-i18n` وTolgee صيغة ICU. ويستخدم Paraglide و`typesafe-i18n` صيغتهما الخاصة. اختر ما يوافق مزوّد الترجمة.
3. **كم عدد اللغات والصفحات؟** بلغتين وخمس صفحات يمكنك إرسال كل شيء. أما بعشر لغات وأربعين route فلا، ويصبح الفرق بين كتالوجات الـ runtime والرسائل المحوّلة وقت الـ compile هو التكلفة الرئيسية.
4. **هل تحتاج إلى types على المفاتيح؟** يفشل `$_("cart.totl")` وقت الـ runtime في `svelte-i18n`. أما مكتبات الـ compile-time فتجعل منه خطأ type بحكم تصميمها.
5. **stores الخاصة بـ Svelte 4 أم runes الخاصة بـ Svelte 5؟** تغيّر الـ runes طريقة كتابة حالة اللغة، لا مشكلة المشاركة. لكن `$state` في ملف `.ts` يتحوّل عند الـ compile إلى متغير عادي، لذا يجب أن يكون runtime المكتبة متوافقًا مع الـ runes إذا كنت على Svelte 5.
6. **هل تقبل ملفات مولّدة في المستودع؟** يولّد كلٌّ من Paraglide و`typesafe-i18n` ملفات JavaScript أو TypeScript داخل شجرة الكود المصدري. بعض الفرق لا تمانع ذلك، وأخرى تواجه merge conflicts في كل branch موازٍ.

دوّن إجاباتك. كل ما يلي يعود إليها.

## المشهد في صورة واحدة

وصل i18n في Svelte متأخرًا عن React وVue، وقفز مباشرة إلى موجات الـ compile-time.

![تاريخ مكتبات i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="قواميس وقت التشغيل (2019 إلى 2020): svelte-i18n وsveltekit-i18n">

كتالوجات JSON، وتحليل ICU في المتصفح عبر `intl-messageformat`، واللغة في stores على مستوى الـ module (`$locale` و`$_`). الأكثر اعتمادًا، وموثّقة جيدًا، وربط الـ SSR عليك.

</Accordion>
<Accordion header="أنواع مولّدة (2020 إلى 2022): typesafe-i18n">

يراقب مولّدٌ كتالوجاتك ويُخرج دوال وصول typed (`$LL.cart.total()`). نموذج متين، وملفات مولّدة في المستودع، ولم يتحرك المستودع كثيرًا في الفترة الأخيرة.

</Accordion>
<Accordion header="الـ compiler والمحتوى بجانب المكوّن (2022 إلى 2026): Paraglide وwuchale وIntlayer">

يحوّل Paraglide كل رسالة إلى دالة مُصدَّرة، فيزيل الـ bundler بالـ tree-shaking ما لا يستدعيه الـ route أبدًا. ويستخرج `wuchale` الـ strings من الـ markup وقت الـ build. ويعرّف Intlayer المحتوى لكل مكوّن ويولّد الأنواع وقواميس خاصة بكل مكوّن.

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

يقع `svelte-i18n` افتراضيًا في الزاوية العليا اليسرى: يمنحك `register("fr", () => import("./fr.json"))` تحميلًا ديناميكيًا لكل لغة، لكن كتالوج اللغة كائن واحد، وتحميله يحمّل نصوص كل الصفحات. ويسلك Paraglide الطريق المعاكس: كل رسالة export مستقل، فيزيل الـ tree-shaking محور الصفحات، لكن لا يوجد تحميل لكل لغة. ويعالج Intlayer محور الصفحات عبر تعريفات لكل مكوّن، ومحور اللغات عبر الاستيراد الديناميكي.

إذا كانت إجابتك عن السؤال 3 "صفحات كثيرة"، فامنح هذا القسم وزنًا أكبر من أي تفضيل للـ API. ويغطي مقال [i18n لكل مكوّن مقابل i18n المركزي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/per-component_vs_centralized_i18n.md) جانب الصيانة من المفاضلة نفسها.

- [i18n لكل مكوّن مقابل i18n المركزي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/per-component_vs_centralized_i18n.md)

## المكتبات المرشحة

![منظومة مكتبات i18n في Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| المكتبة           | نموذج المحتوى                      | أنواع المفاتيح         | صيغة الرسائل                | حجم المكتبة (gzip) |
| :---------------- | :--------------------------------- | :--------------------- | :-------------------------- | :----------------- |
| `svelte-i18n`     | كتالوجات JSON لكل لغة              | لا (union مكتوب يدويًا)  | ICU                         | 16.6 KB            |
| `@tolgee/svelte`  | مركزي، مع تحرير في السياق          | لا                      | ICU                         | 13.0 KB            |
| `svelte-intlayer` | `.content.ts` بجانب المكوّن         | مولّدة، ومفعّلة افتراضيًا | Intlayer (+ ICU عبر المحوّل) | 3.8 KB             |
| Paraglide         | دوال رسائل مولّدة                   | مولّدة                  | خاصة بها                    | 1.8 KB             |
| `wuchale`         | مستخرَج من الـ markup وقت الـ build | غير مطلوبة (بلا مفاتيح) | خاصة بها                    | لم يُقَس             |
| `typesafe-i18n`   | modules TS مولّدة                   | مولّدة                  | خاصة بها                    | خارج الـ benchmark |

حجم المكتبة هو الـ store مع دالة الوصول في مكوّن فارغ، بعد الـ bundling والـ minification. وهو لا يقول الكثير وحده: runtime الخاص بـ Paraglide صغير لأن الكود يُولَّد داخل مستودعك. ما ينزّله المستخدمون هو المكتبة مع محتوى الصفحة، وهذا ما يقيسه الجدول التالي.

### ما تُرسله الصفحة فعلًا

التطبيق نفسه، مقيسًا لكل صفحة. حجم JavaScript في التطبيق بدون i18n هو 31.5 KB (gzip). و"JS الإضافي" هو أفضل نتيجة بلغتها كل مكتبة عبر أربع استراتيجيات تحميل. وتستخدم أعمدة التسرّب التحميل الديناميكي دون namespaces، أو الوضع الوحيد الذي تدعمه المكتبة.

| المكتبة          | JS الإضافي لكل صفحة (أفضل استراتيجية) | محتوى الصفحات الأخرى | محتوى اللغات الأخرى      |
| :--------------- | :----------------------------------- | :------------------ | :---------------------- |
| Intlayer         | +11.2 KB                             | 58.7%               | 19.3%                   |
| `@tolgee/svelte` | +17.5 KB                             | 90.0%               | 0%                      |
| `svelte-i18n`    | +24.4 KB                             | 90.0%               | 23.1%                   |
| Paraglide        | +29.4 KB                             | 63.1%               | 50.0% (بلا وضع ديناميكي) |
| `wuchale`        | +46.8 KB                             | 89.8%               | لم يُقَس                  |

الإصدارات: `svelte-i18n` 4.0.1، و`@tolgee/svelte` 7.4.0، وParaglide 3.5.0، و`wuchale` 0.26.7، و`svelte-intlayer` 9.10.0. نتائج Tolgee و`svelte-i18n` و`wuchale` جزئية في بعض الأوضاع. وتشمل [النتائج الخام](https://github.com/intlayer-org/benchmark-i18n/tree/main) كل صفحة وكل لغة.

- [النتائج الخام](https://github.com/intlayer-org/benchmark-i18n/tree/main)

اقرأ عمود الصفحات الأخرى مقارنة بحدّ أدنى: التطبيق بدون i18n يسجّل أصلًا 61.6%، لأن هذا الـ SPA المبني بـ Vite يجمع markup كل الصفحات معًا. يبقى Intlayer وParaglide عند هذا الحد، فلا يضيفان شيئًا يُذكر من الصفحات الأخرى. أما المكتبات القائمة على الكتالوجات فتصل إلى 90%. وعلى محور اللغات، كان Tolgee الوحيد عند 0%، ويرسل Paraglide كل لغات كل رسالة.

لا تُظهر الجداول تكاليف سير العمل. يولّد Paraglide كودًا داخل مستودعك، ما يعني خطوة إعادة توليد قبل كل commit، وmerge conflicts في الملفات المولّدة. ويتطلب Intlayer plugin للـ bundler (`vite-intlayer`)، فلا يعمل في إعداد بدون build.

## i18n في SvelteKit: لغة واحدة لكل طلب

في SPA مبني بـ Vite، الـ store على مستوى الـ module صحيح: تبويب واحد، ومستخدم واحد، ولغة واحدة. أما على SvelteKit فيعمل الـ module نفسه على الخادم لكل زائر، فاللغة التي يضبطها طلب ما يقرؤها الطلب التالي، ويُعرض الطلب B بلغة الطلب A. لا يظهر هذا الخطأ إلا تحت حركة مرور متزامنة، ولهذا يصل غالبًا إلى الـ production.

ما تفعله كل مكتبة حيال ذلك:

- **`svelte-i18n`**: الـ store على مستوى الـ module. تقرأ اللغة في `hooks.server.ts`، وتمرّرها عبر `locals` و`load`، ثم تضعها بنفسك عبر `setContext`.
- **Paraglide**: يأتي بتكامل مع SvelteKit يتولى التوجيه، ويقرأ اللغة عند كل استدعاء لرسالة بدلًا من قراءتها من store مشترك.
- **Intlayer**: مقطع route اختياري `[[locale=locale]]`، واكتشاف اللغة من الـ headers والـ cookies في `hooks.server.ts`، و`setupIntlayer(data.locale)` في الـ layout الجذري، الذي يضع اللغة في الـ context. ويشرح [دليل SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_svelte_kit.md) كل ملف على حدة.

- [دليل SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_svelte_kit.md)

احسم سؤالين عن التوجيه قبل اختيار المكتبة: هل تحصل اللغة الافتراضية على prefix (`/en/about` أم `/about`)، ومن أين يقرأ الطلب الأول اللغة (الـ URL أو cookie أو `Accept-Language`). كلاهما أهم للـ SEO من المكتبة نفسها.

## نشاط الـ commits

تُظهر الـ commits حجم العمل المبذول في كل مشروع. يحتسب الـ monorepo كل الحزم التي ينشرها، لذا اقرأ الرقم كمؤشر على النشاط، لا على الجودة.

<GithubCommits repositories="kaisermann/svelte-i18n,tolgee/tolgee-js,codingcommons/typesafe-i18n,opral/paraglide-js,wuchalejs/wuchale,aymericzip/intlayer" />

## تنزيلات npm

<NpmDownloads packages="svelte-i18n,@tolgee/svelte,typesafe-i18n,@inlang/paraglide-js,wuchale,svelte-intlayer" period="last-6-months" />

تقيس التنزيلات الجمود. المكتبة التي صدرت قبل سنوات ما زالت تُثبَّت في كل مشروع اختارها آنذاك وفي كل تشغيل لـ CI، ويقترح مساعدو الذكاء الاصطناعي المكتبات التي رأوها أكثر أثناء التدريب، ما يضيف مزيدًا من التنزيلات.

## طابِق إجاباتك مع مكتبة

<AccordionGroup>
<Accordion header="SPA بـ Vite، وفريق صغير، ولغات قليلة">

`svelte-i18n`. إنه الخيار الأكثر توثيقًا، ويُقرأ `$_` بشكل طبيعي في الـ markup، ويغطي `register` مع `waitLocale()` الـ lazy loading لكل لغة. أخّر الـ first paint حتى تنتهي `isLoading`، وإلا ستظهر المفاتيح الخام للحظة. وإذا كان التطبيق قد يحتاج إلى خادم لاحقًا، فضع اللغة في الـ context الخاص بـ Svelte من اليوم الأول بدلًا من الاعتماد على store الـ module: لا يكلّفك ذلك شيئًا الآن، ويجنّبك لاحقًا خطأ لا يظهر إلا في الـ production.

</Accordion>
<Accordion header="الترجمات تأتي من TMS أو من وكالة تسلّم ICU">

يدعم `svelte-i18n` صيغة ICU أصليًا عبر `intl-messageformat`، فيتصل مباشرة بمعظم مزوّدي الترجمة. ويقرأ Tolgee صيغة ICU أيضًا. أما Paraglide و`typesafe-i18n` فيستخدمان صيغتهما الخاصة ويحتاجان إلى تحويل. ويقرأ Intlayer صيغة ICU عبر محوّل `svelte-i18n` الخاص به، الذي يُبقي كتالوجاتك كما هي. أما صيغة `.content.ts` الخاصة به فلها صيغة جمع خاصة، لذا ينبغي أن يمر الـ pipeline القائم على ICU عبر المحوّل.

</Accordion>
<Accordion header="الـ type safety شرط لا تفاوض فيه">

أي شيء إلا إعداد `svelte-i18n` المجرّد، حيث الـ typing الوحيد union مكتوب يدويًا يبتعد عن الـ JSON فورًا. يولّد كلٌّ من `typesafe-i18n` وParaglide وIntlayer الأنواع من المحتوى. تحقّق من نشاط مستودع `typesafe-i18n` قبل أن تربط به codebase. ويقارن مقال [اكتشاف الترجمات المفقودة](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/detecting_missing_translations.md) ما تلتقطه كل مكتبة وقت الـ build.

- [اكتشاف الترجمات المفقودة](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/detecting_missing_translations.md)

</Accordion>
<Accordion header="لا تريد ملفات مولّدة في المستودع">

هذا يستبعد Paraglide و`typesafe-i18n`. يحتفظ `svelte-i18n` وIntlayer بمخرجاتهما في `node_modules` أو في مجلد build. ومع Intlayer، ملفات `.content.ts` كود مصدري مكتوب يدويًا، أما القواميس المحوّلة والأنواع فتوجد في `.intlayer/` ويتجاهلها git.

</Accordion>
<Accordion header="ستُنتَج الترجمات بالذكاء الاصطناعي">

عندها لا يبقى للـ JSON المركزي مستخدم يبرّر وجوده. المحتوى الموضوع بجانب المكوّن مع CLI يملأ اللغات المفقودة هو الطريق الأقصر. يعمل أمر `fill` في Intlayer بمفتاح API الخاص بك (OpenAI وAnthropic وMistral وGemini) أو بنموذج محلي، ولا يترجم إلا ما تغيّر. ويبيع Tolgee ترجمة مستضافة بالذكاء الاصطناعي، ويوجّه README الخاص بـ Paraglide الآن إلى General Translation للمهمة نفسها.

</Accordion>
</AccordionGroup>

## نقاط ضعف كل مكتبة

- **`svelte-i18n`**: أثقل runtime في المجموعة، ولا أنواع للمفاتيح، ولا تقسيم لكل صفحة، وstore على مستوى الـ module يتسرّب بين الطلبات على SvelteKit ما لم تربط الـ context بنفسك.
- **Tolgee**: لا أنواع للمفاتيح، ولا تقسيم لكل صفحة (90% من محتوى الصفحات الأخرى)، والتحرير في السياق هو ميزته الأساسية.
- **`typesafe-i18n`**: عملية watcher، وملفات مولّدة في المستودع، ومستودع لم يتحرك كثيرًا في الفترة الأخيرة.
- **Paraglide**: ملفات مولّدة تُرفع إلى المستودع ويُعاد توليدها قبل كل push، وmerge conflicts على الـ branches المتوازية، وكل لغات الرسالة تُرسَل معها، وتُحدَّد اللغة عند كل استدعاء بدلًا من قراءتها من store. ومنذ نوفمبر 2026 أصبح المشروع ملكًا لـ General Translation.
- **`wuchale`**: فكرة استخراج مثيرة للاهتمام، لكنها ما زالت في بدايتها. نتائج جزئية فقط في benchmark الـ Svelte، ومشاكل في الـ reactivity في benchmark الـ React، وتوثيق محدود.
- **Intlayer**: build plugin إلزامي، ومنظومة أصغر، وICU عبر المحوّل فقط، ومحتوى موزّع على الـ codebase بحكم التصميم، لذا يحتاج تصدير ملف JSON واحد لمترجم إلى tooling. وفي الوضع الديناميكي، وجد الـ benchmark مع ذلك 19.3% من محتوى لغات أخرى في الصفحة.

## كيف يبدو كل خيار في الكود

المكوّن نفسه، ملخص سلة تسوق بعنوان وصيغة جمع، مكتوبًا بكل مكتبة مرشحة. قارن أين يوجد المحتوى، وكيف تُخزَّن اللغة، وما يعرفه الـ type checker.

<Tabs defaultTab="svelte-i18n">
  <Tab label="svelte-i18n" value="svelte-i18n">

  <Tabs group="locale">
  <Tab value="en" label="الإنجليزية">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="الفرنسية">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { _ } from "svelte-i18n";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$_("cart.title")}</h2>
  <p>{$_("cart.items", { values: { count } })}</p>
</section>
```

صيغة ICU عبر `intl-messageformat`، واللغة في store على مستوى الـ module. يقبل `$_` أي string، والـ typing الوحيد union تكتبه يدويًا.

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
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { m } from "$lib/paraglide/messages.js";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{m.cart_title()}</h2>
  <p>{m.cart_items({ count })}</p>
</section>
```

كل رسالة دالة مولّدة وtyped، يزيلها الـ tree-shaking إن لم تُستدعَ أبدًا. يُولَّد المجلد `paraglide/` داخل مستودعك، وتُقرأ اللغة عند كل استدعاء بدلًا من قراءتها من store.

  </Tab>
  <Tab label="typesafe-i18n" value="typesafe-i18n">

  <Tabs group="locale">
  <Tab value="en" label="الإنجليزية">

```ts fileName="src/i18n/en/index.ts"
import type { BaseTranslation } from "../i18n-types";

const en = {
  cart: {
    title: "Your cart",
    items: "{count} item{{s}}",
  },
} satisfies BaseTranslation;

export default en;
```

  </Tab>
  <Tab value="fr" label="الفرنسية">

```ts fileName="src/i18n/fr/index.ts"
import type { Translation } from "../i18n-types";

const fr = {
  cart: {
    title: "Votre panier",
    items: "{count} article{{s}}",
  },
} satisfies Translation;

export default fr;
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import LL from "$i18n/i18n-svelte";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$LL.cart.title()}</h2>
  <p>{$LL.cart.items({ count })}</p>
</section>
```

دوال وصول typed تولّدها عملية watcher. النموذج متين، لكن الملفات المولّدة توجد في المستودع، والمشروع هادئ في الفترة الأخيرة.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/lib/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({ ar: "سلة التسوق", en: "Your cart", fr: "Votre panier" }),
    items: t({
      ar: plural({ one: "{{count}} عنصر", other: "{{count}} عناصر" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  let { count }: { count: number } = $props();
  const content = useIntlayer("cart-summary");
</script>

<section>
  <h2>{$content.title}</h2>
  <p>{$content.items(count)}</p>
</section>
```

كل اللغات في ملف واحد بجانب المكوّن. تُرجع `useIntlayer` قيمة readable store، لذا فإن `$content` هو الـ auto-subscription الذي تعرفه بالفعل، وتُحفظ اللغة في الـ context (آمن مع SSR) بدلًا من singleton على مستوى الـ module.

  </Tab>
</Tabs>

تستخدم `svelte-i18n` بالفعل؟ يُنشئ [محوّل التوافق `@intlayer/svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/svelte-i18n.md) alias للحزمة على مستوى الـ bundler، فيستمر عمل `$_` و`$date` و`$number` ومفاتيحك المسطّحة بينما يقدّم Intlayer المحتوى.

- [محوّل التوافق `@intlayer/svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/svelte-i18n.md)

## قبل أن تلتزم بمكتبة

**تحقّق من نشاط المستودع.**

الـ commits، وسرعة الرد على الـ issues، وهل صدر آخر إصدار minor هذا العام. التصميم المتين بلا maintainer هو انتقال (migration) مؤجَّل.

**لا تختر بناءً على تنزيلات npm.**

المكتبة الأكثر تثبيتًا هي التي صدرت أولًا، لا التي تناسب codebase بـ Svelte في 2027. تقيس التنزيلات التاريخ، لا الملاءمة.

![تصنيف مكتبات i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**اسأل من يموّل الـ maintainer، وماذا يبيع.**

تقود اثنتان من مكتبات Svelte المرشحة إلى شركة تبيع الترجمة:

- Paraglide: انضم إلى General Translation في 16 نوفمبر 2026، ويوصي README الخاص به الآن بـ GT لترجمة ملفات الرسائل.
- Tolgee: المكتبة هي بوابة الدخول إلى منصة Tolgee نفسها.

يحتاج الـ maintainers إلى تمويل، والرعاية هي ما يُبقي معظم المشاريع مفتوحة المصدر حية. لكنها تؤثر في الـ roadmap مع ذلك: الشركة التي تفوتر على كل كلمة مستضافة أو معالَجة ليس لديها سبب يُذكر لجعل الترجمة مجانية داخل الـ toolchain الخاص بك. لا يفرض Intlayer رسومًا على الكلمة. يستدعي `intlayer fill` النموذج بمفتاحك الخاص، و[الـ CMS المستضاف ذاتيًا](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md) بلا حدود على المقاعد أو الكلمات أو المشاريع.

- [الـ CMS المستضاف ذاتيًا](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md)

**هل هي جاهزة لوكلاء الذكاء الاصطناعي؟**

ما زال الوكلاء يتعثرون مع i18n: ينسون لغات، ويخترعون مفاتيح، ويخلطون بين صيغ الرسائل. هل توفّر المكتبة [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md) أو [خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md) حتى يتمكن الوكيل من سرد المحتوى وملئه واختباره؟ وهل تحميل المحتوى محسَّن افتراضيًا، أم على أحدهم مراجعة الـ namespaces والـ lazy imports كل ثلاثة أشهر؟

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)
- [خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)

**اكتشاف المحتوى غير المستخدم.**

الكتالوجات لا تفعل إلا أن تكبر. يزيل الـ build في Intlayer الحقول غير المستخدمة ويسجّلها (`build.purge`). ويصل Paraglide إلى ذلك بحكم بنيته، لأن دالة الرسالة التي لا تُستدعى يزيلها الـ tree-shaking. وكل ما عدا ذلك يترك التنظيف لك.

**تجربة المطوّر.**

الوقت حتى أول string مترجم، ودعم المحرر ([إضافة VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md) مع hover وgo-to-definition)، و[compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md) يستخرج الـ strings المكتوبة مباشرة في مكوّناتك، وطريقة تتيح لغير المطورين تعديل المحتوى ([المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)) دون pull request.

- [إضافة VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)
- [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)
- [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)

## الأسئلة الشائعة

<FAQ>

<Question title="هل ما زال svelte-i18n الخيار الافتراضي المناسب في 2027؟">

لـ SPA مبني بـ Vite مع كتالوج صغير، نعم. إنه الخيار الأكثر توثيقًا، والتوافق مع ICU مهم لكثير من الفرق. أما على SvelteKit أو بعد بضع عشرات من الصفحات، فتبدأ تكاليفه (لا أنواع، ولا حصر للمحتوى، وstore مشترك) بالتراكم.

</Question>

<Question title="أي مكتبة i18n لـ Svelte آمنة مع SSR في SvelteKit؟">

المكتبة التي تحفظ اللغة لكل طلب: يحدّدها Paraglide عند كل استدعاء، ويحفظها Intlayer في الـ context الخاص بـ Svelte. ويعمل `svelte-i18n` أيضًا، بعد أن تمرّر اللغة بنفسك عبر `locals` و`load` و`setContext`.

</Question>

<Question title="هل الـ tree-shaking في Paraglide حقيقي؟">

بالنسبة للصفحات، نعم: في الـ benchmark لم يُضف Paraglide شيئًا يُذكر من الصفحات الأخرى. لكنه لا يقسّم حسب اللغة، فكل لغات الرسالة تُرسَل مع الصفحة. تحقّق من الأمرين في الـ stack الخاص بك.

</Question>

<Question title="هل يؤثر اختيار المكتبة على الـ SEO؟">

بشكل غير مباشر. تهتم الـ crawlers بالتوجيه، و`hreflang`، و`<html lang>`، وبوجود النص في الـ HTML المعروض من الخادم. راجع [دليل hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/hreflang_guide_multilingual_seo.md).

- [دليل hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## لمعرفة المزيد

- [benchmark الـ i18n في Svelte: حجم الـ bundle، والتسرّب، وتوقيتات تبديل اللغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/svelte.md)
- [محوّل توافق جاهز للاستبدال المباشر لـ `svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/svelte-i18n.md)
- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)
- [i18n بالـ compiler مقابل i18n التصريحي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/compiler_vs_declarative_i18n.md)
- [i18n لكل مكوّن مقابل i18n المركزي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/per-component_vs_centralized_i18n.md)
- [كيف يعمل تحسين الـ bundle وقت الـ build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md)
- [إعداد i18n في تطبيق Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vite+svelte.md)
- [تطبيق SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_svelte_kit.md)

الدليل نفسه لـ

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/how_to_pick_react_i18n_library.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/how_to_pick_vue_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/how_to_pick_solid_i18n_library.md)
