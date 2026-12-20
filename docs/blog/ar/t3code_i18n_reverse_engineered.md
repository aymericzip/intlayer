---
createdAt: 2026-11-27
updatedAt: 2026-12-01
title: "i18n في T3 Code: ‏370 كيلوبايت قبل ظهور أول بكسل"
description: "يقول T3 Code إن الأداء هو الشيء الوحيد الذي لا يتنازل عنه أبدًا. ثم أطلق الترجمات. فككتُ حزم الإنتاج: 370 كيلوبايت من i18n قبل ظهور أول بكسل لمستخدم فرنسي، و63% من الكتالوج لشاشات لم يفتحها، وكل نص يُشحن مرتين، و18,000 استدعاء للمكتبة، ورابط مستثمر لم يذكره أحد."
keywords:
  - T3 Code
  - General Translation
  - gt-react
  - gt-react-native
  - i18next
  - التدويل
  - i18n
  - حجم الحزمة
  - مدونة
slugs:
  - blog
  - t3code-i18n-reverse-engineered
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=F47ebkFwBKE
---

# قمنا بهندسة عكسية لـ i18n في T3 Code: الجودة لم تعد مجرد وعد

قبل أقل من أسبوع، كان الجميع ينظرون إلى القياس عن بُعد (telemetry) في T3 Code ([ملخص جيد هنا](https://news.sulat.com/2026/11/25/t3-code-telemetry/)). T3 Code هو تطبيق مفتوح المصدر من Theo Browne لوكلاء البرمجة. كانت مسألة القياس عن بُعد تتعلق بالبيانات التي تغادر جهازك. لذلك تعمقتُ في الكود أنا أيضًا. هذا المقال يتناول البيانات التي تدخل.

في 12 نوفمبر، دمج T3 Code الطلبين [#31313](https://github.com/pingdotgg/t3code/pull/31313) و[#33169](https://github.com/pingdotgg/t3code/pull/33169) وأصبح متعدد اللغات: الويب وسطح المكتب والجوال. بعد أسبوعين: 10 لغات و10,298 نصًا. بنيتُ حزم الإنتاج وفككتها.

<iframe title="قمنا بهندسة عكسية لـ i18n في T3 Code: الجودة لم تعد مجرد وعد" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/F47ebkFwBKE?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

ما يحصل عليه المستخدم الفرنسي:

- **370 كيلوبايت** من i18n بصيغة gzip قبل ظهور أول بكسل: بيئة تشغيل بحجم 39 كيلوبايت وكتالوج بحجم 331 كيلوبايت.
- **أكثر من نصفها** لشاشات لم يفتحها.
- **كل نص مرتين**: مرة بالإنجليزية ومرة بالفرنسية.
- بيئة تشغيل i18n بحجم **38 كيلوبايت**، أي ضعف react-i18next، حتى للمستخدمين الإنجليز.
- مكوّن `<T>` يجوب شجرة JSX ويحوّلها إلى JSON ويحسب لها hash ويعيد بناءها عند كل عرض: **نحو 29 ضعف** كلفة JSX العادي. إضافة إلى **ثلاثة patches مكتوبة يدويًا** على الكود المترجم للمكتبة، خلال أسبوعين، لمنع استدعاءات أخرى من إعادة حساب الـ hash وإعادة تحليل النصوص عند كل عرض.
- **18,000 استدعاء** للمكتبة في أنحاء قاعدة الكود، مفهرسة بـ hash ينكسر عندما يصحح أحدهم خطأً إملائيًا.
- على الجوال، **اللغات التسع كلها** في كل تثبيت (3.6 ميغابايت من bytecode). أقل دراماتيكية، لكنها تظل وزنًا زائدًا.

Theo أيضًا أحد مستثمري الشركة التي تقف وراء تلك المكتبة. سأصل إلى ذلك.

> "Lots of apps have gotten bogged down with bad tech decisions and 'slop'. We have not, and we're proud of the performance of T3 Code."
>
> ملف `AGENTS.md` الخاص بـ T3 Code، تحت عنوان "Performance without compromise"

[![ملف AGENTS.md الخاص بـ T3 Code مع تمييز: "the things we can never compromise on", "2. Performance without compromise", "We have not, and we're proud of the performance of T3 Code", "Make sure all changes are considerate of performance impact"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_performance.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L33)

هذا ادعاء جريء أن يُكتب في مستودعك. الأداء ضمن قائمة الأشياء التي "لا يمكن لـ T3 Code أن يتنازل عنها أبدًا". لذلك أخذتُهم على كلمتهم.

ترك Theo أيضًا قاعدة في الملف نفسه:

[![ملاحظة من Theo في AGENTS.md الخاص بـ T3 Code مع تمييز: Channel both "measure twice, cut once" and "yagni"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_note_from_theo.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L15)

قِس مرتين، واقطع مرة واحدة. فلنقس إذن.

> **إفصاح:** أنا من بنى [Intlayer](https://intlayer.org)، وهي مكتبة i18n منافسة. اقرأ هذا المقال كملاحظة تنافسية، وليس كمراجعة محايدة.

<TOC/>

## المكتبة التي اختارها T3 Code: GT

اختار T3 Code مكتبة [General Translation](https://github.com/generaltranslation/gt) (GT): ‏`gt-react` على الويب وسطح المكتب، و`gt-react-native` على الجوال.

GT شركة أكثر منها مكتبة. حزم SDK مرخصة بـ MIT ومجانية. المال في الترجمة بالذكاء الاصطناعي: يرسل `gt translate` نصوصك إلى خوادم GT ويقدمها لك من CDN الخاص بها. الـ SDK هو بوابة الدخول.

العرض هو "بلا مفاتيح": النص الإنجليزي _هو_ المفتاح. تلف JSX داخل `<T>`، والنصوص داخل `gt()`، والثوابت داخل `msg()`:

```tsx
const gt = useGT();

<button title={gt("Discard draft")}>…</button>

<T>Clone <Var>{repo}</Var> and bring the local files git does not track.</T>
```

ثم يحسب `gt generate` الـ hash لكل نص إنجليزي ويكتب كتالوجًا كبيرًا واحدًا لكل لغة، مفهرسًا بذلك الـ hash:

```json
{
  "6c6e16b9488f8b91": "Faites défiler pour tout lire.",
  "4bcfa3b976a421cf": "Discussion annexe"
}
```

T3 Code لا يستخدم خدمة الترجمة من GT إطلاقًا. _"There is no GT cloud"_، كما يقول دليل i18n الخاص به. يكتب الفريق الترجمات مباشرة في ملفات JSON. تذكّر هذا لقسم الارتهان لاحقًا.

## #1 بيئة التشغيل: 38 كيلوبايت، والجميع يدفع

تُشحن بيئة التشغيل إلى كل مستخدم، عند كل تحميل للصفحة. مكتبة i18n تكتشف اللغة، وتحمّل الترجمات المناسبة، وتعود إلى لغة بديلة عند غياب إحداها، وتنسّق صيغ الجمع والتواريخ والأرقام. المكتبات الشائعة تفعل ذلك في **5 إلى 20 كيلوبايت بصيغة gzip**.

تضع GT سبع حزم على مسار بدء تشغيل T3 Code: **117 كيلوبايت مصغّرة، نحو 39 كيلوبايت بصيغة gzip**. حتى للمستخدمين الإنجليز.

| الحزمة                           |   مصغّرة |
| -------------------------------- | ------: |
| `@generaltranslation/react-core` | 23.4 KB |
| `gt-i18n`                        | 23.4 KB |
| `@generaltranslation/icu`        | 20.1 KB |
| `generaltranslation`             | 16.2 KB |
| `@generaltranslation/format`     | 15.9 KB |
| `@generaltranslation/api`        | 12.4 KB |
| `gt-react`                       |  5.7 KB |

`@generaltranslation/api` هو عميل سحابة GT، بما فيها نقاط النهاية. لا يستخدم T3 Code هذه السحابة، ومع ذلك يُشحن العميل عند بدء التشغيل.

هذه أثقل بيئة تشغيل في المقارنة: ضعف react-i18next، وأكثر من عشرة أضعاف Lingui.

[![كلفة بيئة التشغيل لمكتبة i18n وحدها (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_library_size.webp?raw=true)](https://github.com/intlayer-org/benchmark-i18n)

### النص أثقل من المكتبة

المكتبة الأكبر ليست بالضرورة أكثر اكتمالًا. ثم إن المكتبة نادرًا ما تكون الجزء الثقيل.

خذ أي تطبيق. مكتبة i18n نموذجية تزن نحو 20 كيلوبايت. والنص المعروض في صفحة، نحو 30 كيلوبايت. الآن كدّس النص نفسه لكل لغة: 30 بالإنجليزية، و30 بالفرنسية، و30 بالإسبانية، وهكذا. هذا التكديس هو ما يصنع الوزن.

في T3 Code، الفجوة أوسع: 39 كيلوبايت من المكتبة مقابل 331 كيلوبايت من النص الفرنسي. احتفظ بهذا في ذهنك للقسم التالي.

### الفريق كان يعلم

كان الفريق يعلم. يذكر الطلب الأصلي الرقم:

[![طلب T3 Code رقم #31313: "gt-react adds 35.7 kB gzip (109 kB raw) to the startup closure"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_pr_31313_cost.webp?raw=true)](https://github.com/pingdotgg/t3code/pull/31313)

قاسوه وقبلوه. حسنًا. أما الكتالوجات فقصة أخرى.

## #2 الكتالوج: 331 كيلوبايت قبل أول بكسل

قاس الطلب نفسه الكتالوجات أيضًا: _"loaded with a lazy `import()` per locale (3.6 kB each)"_. كان ذلك صحيحًا حينها، حين كانت صفحة الإعدادات وحدها مترجمة.

بعد أسبوعين و10,000 نص، أصبحت كل لغة قطعة (chunk) واحدة بحجم **705 كيلوبايت إلى 1.16 ميغابايت**. الفرنسية **842 كيلوبايت خام، 331 كيلوبايت بصيغة gzip**. لا يمكنك تفويتها في محلل الحزمة: الكتل العشر الضخمة (المحاطة بالأحمر) ليست ميزات، بل لغات.

![خريطة شجرية لبناء ويب T3 Code، مع إحاطة كتالوجات اللغات العشر](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_gt_treemap.webp?raw=true)

ولن يعرض التطبيق شيئًا حتى يصبح الكتالوج جاهزًا:

```ts fileName="apps/web/src/main.tsx"
export const startup = Promise.all([
  managedAuthShellModule?.then((module) => module.default) ?? null,
  // Chained so settings have usually hydrated; English resolves without a chunk load.
  router.load().then(whenLocaleReady),
]);
```

النية حسنة: لا أحد يريد وميض الإنجليزية. لكن قبل الإطار الأول، يحمّل المستخدم الإنجليزي 39 كيلوبايت من i18n. أما الفرنسي: **370 كيلوبايت**.

![جافاسكربت i18n المحمّل قبل أول رسم، تطبيق الويب (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_first_paint.webp?raw=true)

هذه **زيادة 18% في جافاسكربت gzip قبل الإطار الأول** للمستخدم الفرنسي.

على سطح المكتب، يقرأه Electron من القرص، فلا يلاحظ أحد. على الويب، يلاحظ الجميع: app.t3.codes، إضافة إلى كل متصفح يتصل بخادم T3 عبر Tailscale أو نفق T3 Connect، وهو ما يسميه المشروع "جوهريًا للمنتج". وغالبًا من هاتف، عبر الشبكة.

### 63% منها لشاشات أخرى

إذن ماذا في هذه الـ 331 كيلوبايت؟ طابقتُ كل إدخال من الإدخالات الفرنسية البالغة 10,298 مع قطع جافاسكربت التي تحتوي مصدره الإنجليزي:

![من يحتاج النصوص البالغة 10,298 في الكتالوج الفرنسي لـ T3 Code؟](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_catalog_usage.webp?raw=true)

**35% فقط تُستخدم عند بدء التشغيل. و63% لشاشات لم تفتحها بعد**: عرض المحادثة (1,014 نصًا)، وعناصر التحكم بتخطيط اللوحات (630)، وإعدادات الاتصال (510)، وحوار "add provider" (392)… و177 نصًا لا يستخدمها العميل إطلاقًا.

لكي أكون منصفًا، كثير من أطر التطبيقات تحمّل صفحة مسبقًا بمجرد تمرير المؤشر على رابطها. موجّه T3 Code (TanStack Router، مع `defaultPreload: "intent"`) يفعل ذلك لقطع المسارات، والشريط الجانبي للإعدادات يحمّل أقسامه مسبقًا بالطريقة نفسها. لذا حتى مع نص لكل صفحة، ستحمّل جزءًا منه على أي حال، لكن في الخلفية، بعد الإطار الأول، ولصفحات تشير إليها فقط. هنا، كله يحجب أول رسم.

هذا هو العيب في وجود كتالوج واحد لكل لغة. إنه مخزن عام عملاق، موصول بكل مكوّن. كل `<T>` و`gt()` يقرأ من الكائن نفسه، فلا تستطيع أي صفحة تحميل نصها فقط. لعرض صفحة واحدة، تحمّلها كلها.

### حُذِّروا في يناير

في يناير، غرّد Theo بأن General Translation جعلت التدويل ينتقل من "f\*\*\* this" إلى "trivial". رددنا بأن السحر له ثمن: ملف JSON ضخم، يُحمّل في كل صفحة.

[![سلسلة تغريدات Theo في يناير 2026 يمتدح فيها General Translation، وردّنا حول JSON المحمّل في كل صفحة، وجواب GT](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_tweet_thread_jan_2026.webp?raw=true)](https://x.com/aymericzip/status/2008882180194492774)

جواب GT: _"Actually this doesn't happen (zero json loads) when you visit English pages, and we put a lot of work into optimizing translated pages too!"_

صفر تحميلات JSON في الصفحات الإنجليزية. صحيح. وجهد كبير في تحسين الصفحات المترجمة؟ بعد عشرة أشهر، ما زال المستخدم الفرنسي يحمّل 331 كيلوبايت قبل أول بكسل.

### كل نص، مرتين

تجد GT الترجمات عبر حساب hash النص الإنجليزي، في وقت التشغيل. لذا يجب أن يُشحن الإنجليزي أيضًا:

```tsx
// What the component contains (English, inside the JS):
<button>{gt("Discard draft")}</button>

// What the runtime does: hash("Discard draft") → "4bcfa3b9…" → look it up in fr.json
<button>Abandonner le brouillon</button>
```

يحمّل المستخدم الفرنسي كل نص مرتين: بالإنجليزية داخل المكوّنات، وبالفرنسية في الكتالوج.

![المحتوى مقابل المكتبة مقابل محلل ICU، بدء تشغيل الويب (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_icu_share.webp?raw=true)

**39 كيلوبايت من الإنجليزية** للجميع عند بدء التشغيل (162 كيلوبايت خام). و**331 كيلوبايت من الفرنسية** فوقها. مقارنةً بذلك، باقي المكتبة كلها 32 كيلوبايت. الوزن في المحتوى.

## #3 patches عند كل عرض

الحجم ليس الكلفة الوحيدة. بعد اثني عشر يومًا من اعتماد GT، اضطر طلب أداء ([#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f)، "thread switches paint the timeline in their first frame") إلى عمل patch لملفات `dist/` المترجمة في GT. تشرح تعليقات الـ patches السبب.

في `patches/gt-i18n@1.0.40.patch`:

> `// T3 patch: msg() hashes its template on every render; the hash ignores variable values.`

> `// T3 patch: text without ICU syntax formats to itself, so skip parsing it on every render.`

في `patches/@generaltranslation__format@0.1.9.patch`:

> `// T3 patch: validity is a pure function of the locale and mapping, and useGT asks on every render.`

إلى أن أصلحها T3 Code بـ patches، كانت GT تحسب الـ hash وتحلّل وتتحقق عند كل عرض. (patch رابع، من [#38982](https://github.com/pingdotgg/t3code/pull/38982)، تصلح مُعيِّن اللغة في `gt-react-native` على Android.)

الـ patches مثبّتة على إصدارات محددة، وGT تصدر بسرعة: **694 إصدارًا من `gt-react` منذ يوليو 2024**، منها 20 في الشهر الأخير، والإصدار 12 في مرحلة ما قبل الإصدار. مع كل ترقية، يعيد أحدهم صنعها يدويًا.

### ما يفعله `<T>` عند العرض

عند عرض `<T>Clone <Var>{repo}</Var> and bring the local files.</T>`، على المكوّن أن:

<Steps spacing="xs">
<Step number={1} title="يجوب">

يجوب شجرة JSX التي أعطيتها إياه.

</Step>
<Step number={2} title="يحوّلها">

يحوّلها إلى JSON (`["Clone ", { k: "repo" }, …]`).

</Step>
<Step number={3} title="يحسب الـ hash">

يحسب hash ذلك الـ JSON (ما لم تُمرَّر `$_hash` محسوبة مسبقًا).

</Step>
<Step number={4} title="يبحث">

يبحث عن الـ hash في الكتالوج.

</Step>
<Step number={5} title="يعيد بناء">

يعيد بناء نسخة مترجمة من عناصرك باستخدام `cloneElement`.

</Step>
</Steps>

في كل مرة تتغير فيها عناصره الأبناء.

أجريتُ اختبار أداء: 2,000 فقرة مُعرَضة بـ `react-dom/server`، والناتج الفرنسي نفسه في الحالتين.

![عرض 2,000 فقرة مترجمة: JSX العادي 1.1 مللي ثانية مقابل مكوّن T بزمن 32 مللي ثانية](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_t_render_cost.webp?raw=true)

نحو **16 ميكروثانية لكل `<T>`، أي قرابة 30 ضعف JSX العادي.** ليست كارثية: يحفظ `<T>` النتيجة مؤقتًا حسب اللغة والمعاملات والأبناء، ويبني T3 Code باستخدام React Compiler الذي يتخطى جزءًا منها، ويظل التطبيق قابلًا للاستخدام. هذا حد أعلى: عرض أول، أو إعادة عرض تغيّر فيها الأبناء.

تتخطى Intlayer وParaglide وi18next هذا العمل. تعلن المحتوى مسبقًا، ويقرأه المكوّن دون أن يجوب الشجرة أو يحسب hash.

### ICU: معيار، لكنه ثقيل

لماذا نحتاج إلى محلل أصلًا؟ الكتالوج مجرد JSON: نص بلا منطق. لا بد من شيء يحوّل صيغة جمع مكتوبة مثل `{count, plural, one {# file} other {# files}}` إلى شيء يستطيع الـ SDK تنفيذه، كي تُرجع `t.myKey({ count: 2 })` النص "2 files". هذا هو دور المحلل: الجسر بين صيغة الرسائل ومنطق الـ SDK.

المحلل وراء تلك الرسائل هو ICU MessageFormat. نعم، أصبح ICU معيارًا. لكنه ثقيل: `@generaltranslation/icu` نحو **7 كيلوبايت بصيغة gzip** (20 كيلوبايت مصغّرة) في بناء T3 Code. وقد صُمم لـ Java وC (ICU4J وICU4C)، وليس لتطبيقات جافاسكربت التي تشحن كودها عبر شبكات العالم. ثقيل، وليس بالضرورة فعّالًا: لهذا السبب اختارت عدة مكتبات أخرى (i18next وvue-i18n وParaglide وIntlayer) صيغة رسائل خاصة بها. كتبتُ المزيد عن ذلك:

- [لماذا ICU خيار غير مناسب لجافاسكربت من جهة العميل](https://intlayer.org/blog/why-icu-is-not-made-for-js)

حين يحتاج فريق إلى ثلاثة patches في أسبوعين ليمنع مكتبة i18n الخاصة به من حرق المعالج، فالمشكلة في تصميم المكتبة.

## الجوال: تسع لغات في جيبك (وهذا مقبول في الغالب)

على الجوال، تُحمَّل الكتالوجات "عند الطلب" عبر require:

```ts fileName="apps/mobile/src/i18n/I18nProvider.tsx"
// Required on demand: Metro runs every statically imported module at startup, and only one
// locale's catalog is ever used.
const CATALOGS = {
  es: () => require("./translations/es.json"),
  zh: () => require("./translations/zh.json"),
  // …7 more
};
```

يؤجل `require()` الكسول وقت _تشغيلها_، لكنها _تُشحن_ رغم ذلك: Metro لا يقسّم الكود، لذا فالكتالوجات التسعة كلها داخل التطبيق.

![كتالوجات الترجمة داخل حزمة iOS الخاصة بـ T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_mobile_catalogs.webp?raw=true)

- **21.7% من حزمة جافاسكربت** (4.86 ميغابايت من 22.4 ميغابايت) هي ترجمات.
- كـ Hermes bytecode، **+3.61 ميغابايت** (28.53 ← 32.14 ميغابايت). بنيتُه بها وبدونها للتحقق.
- المستخدم الإنجليزي لا يقرأ منها شيئًا. وبقية المستخدمين يقرؤون التُّسع.

على الجوال، هذه مشكلة صغيرة. يُثبَّت التطبيق مرة واحدة وكل شيء موجود على الجهاز مسبقًا، فلا شيء يحجب الإطار الأول، وتبديل اللغة فوري. والتحميل الكسول لكل صفحة لن يغيّر الكثير أيضًا، إذ يشحن Metro حزمة واحدة على أي حال.

الكلفة الحقيقية الوحيدة هي الحجم: 3.6 ميغابايت إضافية في كل تثبيت، وفي كل تحديث عبر الهواء (`expo-updates`، `frequentUpdates: true`). مزعجة، لكنها ليست فضيحة. كثير من تطبيقات الهاتف متعددة اللغات تعاني المشكلة نفسها.

أحد الحلول: **أن يُنزّل المستخدم لغته من داخل التطبيق ويخزّنها محليًا**.

ثم هناك Hermes، الذي يفتقر إلى `Intl.Locale` و`Intl.DisplayNames` و`Intl.PluralRules`. تحتاجها GT، فتدخل polyfills من FormatJS. بيئة التشغيل مع الـ polyfills: **609 كيلوبايت مصغّرة، 178 كيلوبايت بصيغة gzip**. و`@formatjs/intl-getcanonicallocales` وحدها 162 كيلوبايت.

## #4 مقيَّدون: 18,000 استدعاء

### "بلا مفاتيح" لا تعني بلا عمل

`<T>` يترجم فقط [النص المكتوب مباشرة بين وسومه](https://github.com/generaltranslation/gt). كل placeholder وتسمية وإشعار ورسالة خطأ يحتاج استدعاء دالة خاصًا به:

```tsx
const gt = useGT();
<input placeholder={gt("Search threads")} />
<button aria-label={gt("Close panel")} />
toast(gt("Copied to clipboard"));
throw new Error(msg("Connection lost"));
<T>Clone <Var>{repo}</Var> locally</T>
```

عددتُها: **18,087 استدعاءً لـ GT في 1,279 ملفًا**، موزعة على الويب (11,576) والجوال (4,934) والحزم المشتركة مع سطح المكتب (1,577). أي **8,954 `gt()` و6,888 `msg()` و2,245 `<T>`**، إضافة إلى قاعدة lint مخصصة لاصطياد ما ينساه الناس.

### صحّح خطأً إملائيًا، تفقد تسع ترجمات

ثم الصيانة. دليل i18n الخاص بـ T3 Code نفسه فيه التحذيرات:

> "The English text in the source must not change by one character: the hash is the key, and tests assert on it."

> "A re-export through a local module hides every string behind it, and the next `gt generate` deletes their keys."

الإنجليزية هي المفتاح. صحّح "recieve"، فيتغير الـ hash. تضيع الترجمة الفرنسية، وتضيع معها الثماني الأخرى. لا خطأ ولا تحذير: يعود التطبيق إلى الإنجليزية.

### مفاتيح ميتة

تتراكم المفاتيح الميتة على أي حال. تفحص واجهة سطر الأوامر مجلدات كاملة، بدل تتبّع ما يستورده التطبيق. بعد أسبوعين، **177 إدخالًا (1.7%)** تنتمي إلى كود لا يشحنه تطبيق الويب أبدًا، مثل "Enter a project path." يحمّلها الجميع، بكل اللغات. سأتحقق مجددًا بعد ستة أشهر. أكاد أجزم أن ما بين 5 و10% من المحتوى المُحمَّل سيصبح يتيمًا.

### صعب المغادرة

تذكّر: T3 Code لا يستخدم سحابة GT. لقد تخطى الشيء الوحيد الذي تبيعه GT. وما تبقى هو الجزء الذي يحتاجه أقل: أثقل بيئة تشغيل في المقارنة، ملفوفة حول **18,000 موضع استدعاء**.

والمغادرة لن تكون رخيصة. الكتالوجات مفهرسة بدالة الـ hash الخاصة بـ GT، والكود مليء بـ `<T>` و`gt()` و`msg()`.

## اتبع المال

إذن لماذا GT؟

في فبراير، [رعت](https://www.youtube.com/watch?v=RYWrK2hsIB8) General Translation فيديو على قناة Theo ("Never mind (OpenAI won again)"، 6 فبراير 2026: _"Thank you General Translation for sponsoring!"_).

[![موقع General Translation في المقطع المموَّل من فيديو Theo](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/theo_gt_sponsored_video.webp?raw=true)](https://youtu.be/RYWrK2hsIB8?t=100)

في 10 نوفمبر، [أعلنت](https://slator.com/general-translation-raises-27-million/) GT عن جمع 27 مليون دولار (Seed وSeries A، وقادت a16z الجولة A). بعد ستة أيام، أعلنت في مدونتها أن Paraglide JS "is now part of General Translation". يُوجَّه مستخدمو Paraglide في الاتجاه نفسه: تعد GT بـ "new, optional paths to GT inference"، ويوصي paraglidejs.com الآن باستخدام GT لترجمة الرسائل.

قفز `gt-react` من 3,300 تنزيل أسبوعيًا قبل عام إلى **443,000** الأسبوع الماضي:

[![تنزيلات gt-react الأسبوعية على npm](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_npm_downloads.webp?raw=true)](https://www.npmjs.com/package/gt-react)

نموذج العمل؟ بيع الترجمة بالذكاء الاصطناعي. وواجهة سطر الأوامر لديهم تقبل فقط مفتاح GT (`GT_API_KEY`). لا إمكانية لاستخدام مفتاح OpenAI أو Anthropic الخاص بك.

لكن انظر إلى الصورة الأوسع. خلال الاثني عشر شهرًا الماضية، نُزّل react-i18next قرابة **700 مليون** مرة. أما `gt-react`: **3.4 مليون**. أي أقل بمئتي ضعف.

![تنزيلات npm خلال آخر 12 شهرًا](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/i18n_npm_downloads_yearly.webp?raw=true)

التمويل رهان على خدمة الترجمة. أما ما إذا كان الـ SDK سيصمد فسؤال مختلف. T3 Code هو أكبر إجابة علنية حتى الآن.

والآن، الجزء الذي لمّحتُ إليه. إعلان التمويل نفسه يشكر المستثمرين الملائكة لدى GT، و**Theo Browne** على القائمة. Theo لم يكتب الطلبات التي أدخلت GT إلى T3 Code، بل فعلها أحد أعضاء الفريق، والمنشور لا يذكر متى استثمر. لكنه تطبيقه، وقاعدته ("قِس مرتين")، وماله في GT.

إذن، هل قاسه أحد على النطاق الكامل قبل شحنه؟

## هل يجب تجنب General Translation؟

على الأرجح نعم. تخطي تسمية المفاتيح مغرٍ، لكن فاتورته في T3 Code كانت:

<AccordionGroup>
<Accordion header="أثقل runtime">

أثقل بيئة تشغيل قستها: 38 كيلوبايت gzip، مع عميل سحابي لا يستخدمه التطبيق.

</Accordion>
<Accordion header="عمل في كل render">

حساب الـ hash والتحليل عند كل عرض، أُصلح بـ patches يدوية خلال أسبوعين.

</Accordion>
<Accordion header="كتالوج يحجب أول رسم">

كتالوج بحجم 331 كيلوبايت يحجب أول رسم، في أغلبه لشاشات لم تفتحها.

</Accordion>
<Accordion header="نصوص تُرسل مرتين">

كل نص يُشحن مرتين لغير الناطقين بالإنجليزية.

</Accordion>
<Accordion header="18,000 استدعاء يدوي">

18,000 استدعاء يدوي.

</Accordion>
<Accordion header="ترجمات تختفي بسبب خطأ إملائي">

ترجمات تختفي بسبب خطأ إملائي.

</Accordion>
<Accordion header="صعوبة المغادرة">

قاعدة كود يصعب مغادرتها، ملحومة بالـ hash الخاص بـ GT.

</Accordion>
<Accordion header="التكلفة على الهاتف">

على الجوال، كلفة أصغر: +3.6 ميغابايت من bytecode للغات لا تقرؤها، إضافة إلى polyfills لـ Intl.

</Accordion>
</AccordionGroup>

GT ليست عديمة الفائدة. تخطي أسماء المفاتيح يوفر الوقت، وICU معيار حقيقي، والترجمة المستضافة مفيدة إن اشتريتها. لكن GT تُسقط المفاتيح وتُبقي العمل اليدوي. يمكن لمترجم (compiler) أن يستخرج ذلك النص وقت البناء، ويشحن لكل صفحة محتواها فقط، بلغتها فقط. هذا يكلّف وقت بناء، نعم. وأفضّل أن أدفع على جهاز البناء لا في متصفح كل مستخدم.

استخدام النص المصدر كمفتاح ليس جديدًا، بالمناسبة. Lingui تفعله أيضًا، لكنها تحسب الـ hash وتترجم وقت البناء، بحجم بيئة تشغيل 3.4 كيلوبايت. أما GT فتؤدي ذلك العمل في المتصفح، عند العرض.

المقاربات الثلاث جنبًا إلى جنب:

|                              | i18next (+ react-i18next)              | GT (gt-react)                                 | Intlayer (react-intlayer)                                                           |
| ---------------------------- | -------------------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------- |
| وسم النصوص                   | استبدل كل نص بـ `t("key")`، واكتب JSON | لف كل نص في `<T>` أو `gt()` أو `msg()`        | لا شيء مع المترجم، الذي يستخرج نص JSX العادي وقت البناء. أو `useIntlayer("key")`     |
| المفتاح                      | اسم تختاره: `t("thread.scrollHint")`   | hash للنص الإنجليزي                            | يبنيه المترجم من الكلمات الأولى، وقابل للتعديل بعد أن يكتبه المترجم في الكود المصدري |
| تخطيط الكتالوج               | مساحات أسماء، يمكن تحميلها لكل مسار    | ملف واحد لكل لغة، تولّده واجهة سطر الأوامر      | قاموس واحد لكل مكوّن ولكل لغة؛ والمشتركة تُجمَّع حسب الصفحات التي تستخدمها              |
| صيغة الرسائل                 | صيغة `{{var}}` خاصة، وICU عبر إضافة    | ICU MessageFormat، يُحلَّل وقت التشغيل           | دوال محتوى مُنمَّطة (`insert` و`enu` و`cond`…)، وICU اختياري                           |
| كلفة بيئة التشغيل (gzip)     | 18.3 KB                                | 38.0 KB                                       | 4.8 KB                                                                              |
| العمل عند العرض              | يقرأ مفتاحًا                            | يجوب JSX ويحوّله ويحسب تجزئته                  | يقرأ مفتاحًا                                                                         |
| الترجمة التلقائية            | غير مدمجة: استخدم أي أداة أو TMS       | خدمة GT                                       | واجهة سطر أوامر تستخدم مفتاح مزوّد الذكاء الاصطناعي الخاص بك. تعمل محليًا أو في CI     |
| النضج                        | منذ 2012                               | حديثة، تدعمها شركة ترجمة                      | منذ 2024                                                                            |
| الـ commits (30 نوفمبر 2026) | 2,804 + 2,085 (مستودعان)               | 4,053 (مستودع `generaltranslation/gt` الموحّد) | 8,040 (مستودع `aymericzip/intlayer` الموحّد)                                         |

قاس T3 Code فعلًا GT. مرة واحدة، على صفحة إعدادات، بكتالوج 3.6 كيلوبايت. لم يقس أحد مجددًا بعد ترجمة التطبيق كله. ذلك القياس الثاني هو جزء "قِس مرتين".

## من يكتب الكود الآن؟

يقول دليل T3 Code نفسه إن معظم المساهمات تأتي الآن من T3 Code نفسه:

> "Of note: Most T3 Code contributions will come from T3 Code itself, often controlled remotely."
>
> ملف `AGENTS.md` الخاص بـ T3 Code، "A note from Theo"

أي وكلاء برمجة. هل ما زال الفريق حريصًا على كوده كما كان، أم أن الكود المولَّد بالذكاء الاصطناعي وأموال رأس المال المخاطر يجعلان البرمجيات أسوأ؟

في 2026، هل تريد شركة مدعومة برأس مال مخاطر مسؤولة عن ترجماتك؟

## التطبيق نفسه، على Intlayer (النتائج الأولى)

لذلك نقلتُ تطبيق الويب الخاص بـ T3 Code إلى Intlayer، فوق الـ commit نفسه: [`030974a`](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3).

قيست مع Intlayer 9.9.4، بالإنجليزية (اللغات الأخرى لم تُملأ بعد). باختصار:

<AccordionGroup>
<Accordion header="حجم runtime">

بيئة التشغيل أخف بست مرات مع Intlayer.

</Accordion>
<Accordion header="i18n قبل الإطار الأول">

قبل الإطار الأول، يحمّل المستخدم الإنجليزي 44 كيلوبايت من i18n مع Intlayer، مقابل 78 كيلوبايت مع GT. المستخدم الفرنسي: لا يزال 44 كيلوبايت، مقابل 409 كيلوبايت.

</Accordion>
<Accordion header="وزن الصفحات وزمن العرض">

كل صفحة تحمّل جافاسكربت أقل (من 2.0 إلى 2.1 ميغابايت، مقابل 2.2 ميغابايت). لكن بالإنجليزية، لا يزال GT يعرض أولًا: الشاشة الرئيسية جاهزة خلال 578 ms مقابل 948 ms، وصفحات الإعدادات أسرع بنسبة 4 إلى 17%. تخميني: قواميس Intlayer عند بدء التشغيل هي 19 ملفًا منفصلًا، بينما إنجليزية GT موجودة داخل المكوّنات نفسها.

</Accordion>
<Accordion header="زمن البناء">

يستغرق البناء 33 ثانية مع مترجم Intlayer، مقابل 19 ثانية مع GT. هذه هي الخطوة الإضافية: عند كل بناء، يحلل المترجم كل مكوّن ويستخرج نصه ويحقن استدعاءات `useIntlayer()`، في الذاكرة. (خيار `compiler.saveComponents` يكتب هذا التحويل في ملفات المصدر بدلًا من ذلك. شغّله مرة واحدة، أو من حين لآخر عند وصول نص جديد: تتحوّل المكوّنات نهائيًا، وتختفي الخطوة الإضافية.)

</Accordion>
</AccordionGroup>

<Columns>
  <Column className="flex flex-col justify-between">

[![بايتات i18n قبل أول رسم، تطبيق الويب (gzip): General Translation مقابل Intlayer، مستخدم إنجليزي وفرنسي](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_first_paint_by_language.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_بايتات i18n قبل أول رسم، تطبيق الويب (gzip)_

  </Column>
  <Column className="flex flex-col justify-between">

[![خريطة شجرية لبناء ويب T3 Code على Intlayer، مع إحاطة قطع القواميس المحمّلة عند بدء التشغيل](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_intlayer_treemap.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_Intlayer: قطع القواميس المحمّلة عند بدء التشغيل_

  </Column>
</Columns>

> **ملاحظة:** أرقام Intlayer للفرنسية تعيد استخدام قياس الإنجليزية. في Intlayer، الإنجليزية قاموس بين قواميس أخرى، بلا طبقة ترجمة فوقها، لذا يحمّل المستخدم الفرنسي القواميس الفرنسية تمامًا كما يحمّل المستخدم الإنجليزي القواميس الإنجليزية.

## الخلاصة

Intlayer ليس مثاليًا أيضًا. بعد سنوات من العمل الهندسي على هذه المشكلة، أنا مقتنع بأنه لا توجد طريقة مثالية لتنفيذ i18n على الويب في ديسمبر 2026. تدفع الثمن دائمًا في مكان ما: في طلبات وعمل إضافي وقت التشغيل، أو في وقت build إضافي لمعالجة كل شيء لاحقًا. Intlayer يدفع في الغالب على جهاز الـ build.

لكن GT من أسوأ التطبيقات التي رأيتها. تذكّرني بـ [Lingo.dev](https://github.com/lingodotdev/lingo.dev)، بائع ترجمة آخر يتخذ من SDK مولَّد بالذكاء الاصطناعي بوابةً للدخول. ما زال Lingo.dev يصدر إصلاحات، لكنه يبدو في طريقه إلى الأفول: حزمته `lingo.dev` تحذّر الآن عند كل تشغيل من أنها ستُستبدل، وأن الدعم ينتهي بنهاية 2026.

للإنصاف، GT ما زالت شابة. مع الأموال الجديدة، ومع ما يغيّره الذكاء الاصطناعي، قد يتحسن الـ SDK. من الناحية التجارية، 27 مليون دولار رقم مثير للإعجاب، وهي من أكبر الجولات في أدوات التوطين:

![جولات التمويل في أدوات التوطين: Smartling 160 مليون دولار، Lokalise 50 مليون دولار، Weglot 45 مليون يورو، Smartcat 43 مليون دولار، General Translation 27 مليون دولار، Lingo.dev 4.2 مليون دولار](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/localization_funding_rounds.webp?raw=true)

أعتقد أن GT قدّمت المال على الـ SDK. ثم إن بيع الترجمة نموذج عمل غريب اليوم، حين يستطيع أي نموذج ذكاء اصطناعي ترجمة نصوصك (مرة أخرى، الـ CLI في Intlayer يعمل بمفتاح مزوّد الذكاء الاصطناعي الخاص بك).

نعم، جزء من هذا المقال هو منافس محبط ينتقد مكتبة أساءت فهم التحدي.

والجزء الآخر موجّه إلى Theo، وكتابته أصعب. كان مرجعًا لي لسنوات. اليوم نهتم بأشياء مختلفة: ينشر فيديوهات أكثر فأكثر، ويلاحق مشاهدات وإيرادات أكبر، ويولي اهتمامًا أقل لجودة ما يُطلقه. الـ i18n في T3 Code أوضح حالة وجدتها.

**إخلاء مسؤولية:** لم أستخدم قط تطبيق الويب الخاص بـ GT لإدارة الترجمات. من الخارج، يبدو مصنوعًا بإتقان.

## المصادر

- طلبات T3 Code: [#31313](https://github.com/pingdotgg/t3code/pull/31313) (i18n للويب)، [#33169](https://github.com/pingdotgg/t3code/pull/33169) (i18n للجوال)، [#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f) (patches GT)
- وثائق T3 Code: [`AGENTS.md`](https://github.com/pingdotgg/t3code/blob/09f27413eb7832f01aba8dfac8cbbf9ae611cfa1/AGENTS.md)، `docs/internals/14_i18n.md`، `docs/user/telemetry.md`
- القياس عن بُعد: [ملخص Sulat](https://news.sulat.com/2026/11/25/t3-code-telemetry/)
- [الشيفرة المصدرية لـ General Translation SDK](https://github.com/generaltranslation/gt)
- سلسلة تغريدات Theo حول GT والردود، 5 إلى 7 يناير 2026 (X)
- الفيديو المموَّل: ["Never mind (OpenAI won again)"](https://youtu.be/RYWrK2hsIB8?si=yAXU1jjkDuHzuWuh&t=100)، Theo - t3.gg، 2026-02-06
- تمويل GT: مدونة GT، "Raising $27m to localize the world's best companies" (2026-11-10)، [Slator](https://slator.com/general-translation-raises-27-million/)
- تنزيلات npm: [api.npmjs.org](https://api.npmjs.org/downloads/range/2025-11-27:2026-11-26/gt-react)، [gt-react على npm](https://www.npmjs.com/package/gt-react)
- Lingo.dev: إشعار الاستبدال في [lingodotdev/lingo.dev#2272](https://github.com/lingodotdev/lingo.dev/pull/2272)
- [اختبار أداء مكتبات i18n](https://github.com/intlayer-org/benchmark-i18n)
- [قياس Intlayer على T3 Code](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)
