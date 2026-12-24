---
createdAt: 2026-12-03
updatedAt: 2026-12-23
priority: 8
title: "تحسين التحميل - عرض الترجمات الديناميكية دون انتظار"
description: "تعرّف على كيفية تحميل Intlayer للقواميس الديناميكية مبكرًا لعرض النص فورًا عند التحميل الأول والتنقل وتبديل اللغة، دون واجهة تحميل بديلة."
keywords:
  - تحسين التحميل
  - القواميس الديناميكية
  - Suspense
  - الترطيب
  - التحميل المسبق
  - Intlayer
  - Next.js
  - TanStack Start
  - React Router
  - Nuxt
  - SolidStart
  - Vite
  - React
slugs:
  - doc
  - concept
  - load-optimization
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "تنتظر صفحات Svelte وLit وvanilla وSolid قواميسها قبل الترطيب، وتُحمَّل المجموعات والمتغيرات مسبقًا"
  - version: 9.10.0
    date: 2026-12-03
    changes: "إضافة التحميل المسبق للأجزاء الذي يعلنه الخادم في TanStack Start وReact Router وNuxt وSolidStart. إنشاء المستند: تجميع الأجزاء والتحميل المبكر وانتظار التنقل ونقل القواميس من الخادم إلى العميل في Next.js"
author: aymericzip
---

# تحسين التحميل: عرض الترجمات الديناميكية دون انتظار

يحدد [تحسين الحزمة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md) **ما** ينزله المستخدمون: محتوى الصفحة الحالية فقط بإعدادها المحلي الحالي. ويحدد تحسين التحميل **متى** يصل المحتوى كي لا تضطر الصفحة إلى انتظاره.

- [تحسين الحزمة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md)

**لا تحتاج إلى أي إعداد.** كل ما هنا يُطبّق تلقائيًا في إصدارات الإنتاج. استخدم استدعاء `useIntlayer` نفسه من الاستيراد نفسه، دون سرد القواميس التي تحتاجها الصفحة.

## جدول المحتويات

<TOC />

## أهمية التحميل في الوضع الديناميكي

مع `importMode: 'static'` (الافتراضي)، يُضمّن محتوى المكوّن في جزء JavaScript الخاص به. ويكون النص جاهزًا عند العرض.

مع `importMode: 'dynamic'`، يُقسّم كل قاموس إلى جزء JSON صغير لكل إعداد محلي. قارئ الموقع بالإنجليزية لا ينزل المحتوى الفرنسي. لكن يجب تنزيل الجزء قبل أن يتمكن المكوّن من عرض النص.

دون تحسين، لا يبدأ التنزيل إلا عند عرض المكوّن. تمر الصفحة بهذه الخطوات:

<Steps spacing="sm">
<Step number={1}>

يُنزّل JavaScript الخاص بالمسار ويُنفّذ.

</Step>
<Step number={2}>

يُعرض المكوّن ويطلب قاموسه.

</Step>
<Step number={3}>

القاموس غير جاهز بعد، فيُعلّق المكوّن وتظهر واجهة تحميل بديلة (أو لا يظهر شيء).

</Step>
<Step number={4}>

يصل القاموس ويُعرض المكوّن مجددًا، وهذه المرة مع النص.

</Step>
</Steps>

الخطوة 3 مرئية للمستخدم. في React 19 تكلف **300 مللي ثانية** على الأقل: بعد إظهار بديل Suspense، يؤخر React ظهور المحتوى 300 مللي ثانية لتجنب الوميض، حتى لو وصل القاموس بعد 10 مللي ثانية.

قد يظهر الانتظار في ثلاث حالات:

| التوقيت                          | دون تحسين التحميل                                                                                                      |
| :------------------------------- | :--------------------------------------------------------------------------------------------------------------------- |
| **التحميل الأول (SSR + الترطيب)** | عرض الخادم النص في HTML بالفعل، لكن المتصفح لا يكتشف القواميس إلا بعد تنفيذ JavaScript الخاص به، ثم ينتظرها قبل الترطيب. |
| **التنقل من جهة العميل**         | يؤدي النقر إلى عرض الصفحة الجديدة قبل وصول قواميسها، فتظهر واجهة بديلة.                                                |
| **تبديل الإعداد المحلي**          | يجب تنزيل قواميس الإعداد الجديد قبل تغيير النص.                                                                         |

يزيل تحسين التحميل الانتظار في الحالتين الأوليين ويختصر الثالثة قدر الإمكان.

![بدون تحسين التحميل يُنزَّل القاموس بعد تصيير المكوّن، ويظهر fallback أثناء ذلك. ومع التحسين يُنزَّل بالتوازي مع JavaScript الخاص بالمسار دون أي fallback](https://github.com/aymericzip/intlayer/blob/main/docs/assets/how_works/load_timeline.svg?raw=true)

## ما الذي يفعله Intlayer

يطبق Intlayer ثلاث أفكار في جميع أطر العمل:

1. **بدء التنزيل مبكرًا** فور تحميل الكود الذي يحتاج القاموس، لا عند عرض المكوّن.
2. **انتظار المحتوى قبل إظهار الصفحة** كي لا تُعرض دون نص.
3. **الاستفادة مما يعرفه الخادم**: الخادم عرض الصفحة، فيمكنه إرسال القواميس التي قرأها (Next.js) أو إبلاغ المتصفح بالقواميس التي يجب تنزيلها فورًا (أطر الخادم المبنية على Vite).

تنطلق هذه الآليات من الملفات التي يولدها لكل قاموس ديناميكي: ملف JSON لكل إعداد محلي، وملف دخول يربط كل إعداد بدالة تحميله.

```js fileName=".intlayer/dynamic_dictionary/about-page.mjs (generated, simplified)"
const content = {
  en: () =>
    import("./json/about-page/en.json").then((module) => module.default),
  fr: () =>
    import("./json/about-page/fr.json").then((module) => module.default),
};

export default content;
```

أثناء البناء، يُعاد كتابة استدعاء `useIntlayer` لقراءة ملف الدخول:

```tsx
// Your code
const content = useIntlayer("about-page");

// After the build (simplified)
import aboutPage from ".intlayer/dynamic_dictionary/about-page.mjs";

const content = useDictionaryDynamic(aboutPage, "about-page");
```

يحدد إطار العمل موعد استدعاء دوال التحميل وعرض الصفحة. وهنا تختلف الأساليب.

<Tabs>
 <Tab label="Vite" value="vite">

### Vite (تطبيقات الصفحة الواحدة)

ينطبق على تطبيقات React وVue وSvelte وSolid وPreact وLit وJavaScript العادية المبنية باستخدام Vite.

**1. طلب واحد لكل قسم من الصفحة.** أثناء البناء، يجمع Intlayer قواميس كل صفحة تُحمّل عند الحاجة في جزء واحد لكل إعداد محلي. القواميس المشتركة تذهب للجزء الرئيسي أو جزء مشترك بين الصفحات المعنية فقط، فلا تنزل صفحة محتوى أخرى.

```bash
# Without grouping: one request per dictionary
assets/about-page.en-a1b2.js
assets/about-hero.en-c3d4.js
assets/about-team.en-e5f6.js

# With grouping: one request for the whole page
assets/about.en-g7h8.js
```

**2. يبدأ التنزيل مع تحميل كود الصفحة.** يبدأ كل ملف دخول للقاموس تحميل الإعداد المحلي للزائر فور تقييمه:

```js fileName="about-page.mjs (after the Intlayer build, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// Starts loading the current locale now, without blocking the module
registerDictionaryPreload(import.meta.url, content);

export default content;
```

**3. ينتظر الموجّه المحتوى.** يغلّف Intlayer استدعاءات `import()` في التطبيق: يُحمّل الصفحة وقواميسها، ولا يكتمل الوعد إلا بعد وصولها إلى الذاكرة:

```tsx
// Your code
const AboutPage = lazy(() => import("./pages/AboutPage"));

// After the build (simplified)
const AboutPage = lazy(() =>
  awaitDictionaryPreloads(
    import("./pages/AboutPage"), // the page code
    aboutPageDictionaryChunks // its dictionary chunks, per locale
  )
);
```

تُطلب أجزاء القواميس مع كود الصفحة. وتُعرض حين يجهز الاثنان، دون واجهة بديلة. وإذا كان الموجّه يجلب الصفحات مسبقًا عند تمرير المؤشر، يجلب القواميس أيضًا.

**4. التحميل المسبق للصفحة الأولى من HTML.** يضيف Intlayer سكربتًا صغيرًا إلى `index.html` يحدد الإعداد المحلي ويحمّل القواميس الأولية بالتوازي مع JavaScript الرئيسي:

```html fileName="dist/index.html (simplified)"
<script>
  // Resolves the locale (URL, cookie, browser language), then:
  // <link rel="modulepreload" href="/assets/home.fr-k9l0.js">
</script>
<script type="module" src="/assets/index-m1n2.js"></script>
```

**5. تنتظر Svelte وLit وvanilla وSolid قبل العرض الأول.** تُبقي React وPreact وVue نص الخادم على الشاشة أثناء تحميل القاموس. أما الأطر الأخرى فكانت ستمحوه، لذلك ينتظر ملفك الرئيسي قواميس الصفحة الأولى التي طلبها HTML مسبقًا:

```js fileName="src/main.ts (after the Intlayer build, simplified)"
await awaitStartupDictionaries(); // dictionaries of the first page

mount(App, { target: document.getElementById("app") });
```

يستخدم هذا الانتظار `await` على المستوى الأعلى، وتدعمه قيمة `build.target` الافتراضية في Vite. مع target أقدم (مثل `es2020`)، تُعرض الصفحة فورًا ويظهر نصها عند وصول القواميس.

**6. تُحمَّل المجموعات والمتغيرات مسبقًا أيضًا.** لكل مدخل جزء (chunk) خاص به. في تطبيقات Svelte وLit وvanilla وSolid، يحمّل Intlayer مسبقًا المدخلات التي يسمّيها الكود، مثل `useIntlayer("hero", { variant: "promo" })`. وعندما لا يُعرف المحدِّد إلا وقت التشغيل، مثل `() => ({ variant })`، فإنه يحمّل مسبقًا:

- المتغير `default` إن وُجد؛
- وإلا فجميع المتغيرات، بحد أقصى خمسة؛
- لا شيء لعنصر من مجموعة، حتى لا يؤدي عنصر واحد إلى تنزيل المجموعة كاملة.

 </Tab>
 <Tab label="TanStack Start" value="tanstack-start">

### TanStack Start

يعتمد TanStack Start على Vite ويحصل على تحسينات تبويب **Vite** نفسها: التجميع، وبدء التنزيل مع الكود، واستدعاءات `import()` التي تنتظر القواميس.

يقسم TanStack Router المسارات إلى أجزاء منفصلة ويحمّلها عبر `import()`. يغلّف Intlayer هذا الاستدعاء كي لا يكتمل المسار إلا بعد تحميل قواميسه:

```tsx fileName="src/routes/{-$locale}/about.tsx"
export const Route = createFileRoute("/{-$locale}/about")({
  component: AboutPage,
});

const AboutPage = () => {
  const content = useIntlayer("about-page"); // read synchronously, no Suspense
  return <h1>{content.title}</h1>;
};
```

```tsx fileName="Generated by the router, after the Intlayer build (simplified)"
const AboutPage = lazyRouteComponent(() =>
  awaitDictionaryPreloads(
    import("./about.tsx?tsr-split=component"),
    aboutRouteDictionaryChunks
  )
);
```

**التنقل من جهة العميل.** مع `defaultPreload: "intent"`، يؤدي تمرير المؤشر على الرابط إلى تحميل كود المسار وقواميسه مسبقًا. وتظهر الصفحة فور النقر.

```tsx fileName="src/router.tsx"
export const getRouter = () =>
  createRouter({
    routeTree,
    defaultPreload: "intent", // preloads code and dictionaries on hover
  });
```

**التحميل الأول.** يعرض الخادم الصفحة مع النص، ويعلن في `<head>` عن أجزاء القواميس التي قرأتها الصفحة، بالإعداد المحلي للزائر:

```html fileName="HTML sent by the server (simplified)"
<head>
  <link
    rel="modulepreload"
    href="/assets/intlayer-about-194f8g-fr-Cm4jlUiY.js"
  />
  <link
    rel="modulepreload"
    href="/assets/index-ntXB9wJr.js"
    fetchpriority="low"
  />
</head>
```

ينزّلها المتصفح بالتوازي مع كود المسار، فتجدها الـ hydration جاهزة: لا round trip إضافي ولا fallback. الكلفة وسم HTML واحد لكل chunk، دون أي JavaScript في المتصفح.

 </Tab>
 <Tab label="React Router, Nuxt, SolidStart" value="vite-ssr">

### React Router وNuxt وSolidStart

هذه الأطر مبنية على Vite، فتحصل على تحسينات البناء نفسها في تبويب **Vite**: التجميع، وبدء التنزيل فور تحميل كود الصفحة.

**التحميل الأول.** كما في TanStack Start، يعلن الخادم عن أجزاء القواميس التي قرأتها الصفحة، بالإعداد المحلي للزائر، عبر آلية head الخاصة بإطار العمل:

| إطار العمل       | القناة                                               |
| :--------------- | :--------------------------------------------------- |
| **React Router** | `preloadModule` في React 19، يُرفع إلى `<head>`       |
| **Nuxt**         | مدير head في Nuxt، مع `cdnURL` أو `app.baseURL` لديك |
| **SolidStart**   | أصول الخادم في Solid، تُحقن في `<head>`               |

ينزل المتصفح الأجزاء مع JavaScript الصفحة، فلا ينتظرها الترطيب.

**التنقل من جهة العميل.** يحمّل Nuxt وSolidStart كل صفحة عبر `import()` يغلّفه Intlayer، فتُصيَّر الصفحة مع قواميسها. أما React Router فيحمّل وحدات المسارات من runtime الخاص به، لذا تُطلب القواميس عند تشغيل وحدة المسار. يضيف ذلك round trip واحدًا تبقى خلاله الصفحة السابقة على الشاشة: دون fallback.

> يبني Astro الخادم قبل العميل، فلا يعرف الخادم أسماء أجزاء العميل: تُرطَّب صفحاته كما في السابق، وتُنزَّل القواميس بعد تنفيذ كود الجزيرة. وليس لدى SvelteKit إعلان من جهة الخادم بعد، لكن صفحاته تنتظر قواميسها قبل الترطيب: يكلّف ذلك رحلة ذهاب وإياب إضافية، ويبقى النص على الشاشة.

 </Tab>
 <Tab label="Next.js" value="nextjs">

### Next.js

يضبط `withIntlayer` كل شيء. لا حاجة إلى إضافة شيء للمكوّنات أو التخطيطات.

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({/* your config */});
```

**1. التنقل من جهة العميل.** في حزمة المتصفح فقط، يجعل Intlayer ملف دخول القاموس ينتظر الإعداد المحلي الحالي قبل اكتمال التحميل:

```js fileName="about-page.mjs (browser bundle, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// The module finishes loading once the current locale is in memory
await awaitDynamicEntry(content, "about-page");

export default content;
```

ينتظر Next.js وحدات الصفحة التالية قبل عرضها، بما في ذلك الجلب المسبق. تظهر الصفحة بنصها دون واجهة بديلة. مع الجلب المسبق في `<Link>`، تُنزّل القواميس قبل النقر.

**2. التحميل الأول (النقل من الخادم إلى العميل).** يقرأ الخادم قواميس مكوّنات العميل لإنتاج HTML. يرسلها Intlayer داخل تدفق HTML كي لا يعيد المتصفح تنزيلها:

1. أثناء العرض في الخادم، يسجل Intlayer كل قاموس ديناميكي يقرأه مكوّن عميل للإعداد المحلي الحالي.
2. يكتبها في سكربت مضمّن صغير يسبق ترميز الصفحة الذي يستخدمها.
3. تقرأ مكوّنات المتصفح المحتوى من السكربت. يبدأ الترطيب دون طلبات قواميس.

```html fileName="HTML sent by the server (simplified)"
<script>
  (self.__INTLAYER_DICTIONARIES__ ||= []).push({
    "about-page.fr": { title: "À propos", description: "..." },
  });
</script>
<h1>À propos</h1>
```

لا يحتوي السكربت إلا على ما قرأته الصفحة فعليًا بإعدادها الحالي. تُستثنى قواميس مكوّنات الخادم لأن نصها موجود في HTML. ما توفره هو الطلبات، وليس البايتات.

> تتطلب هذه التحسينات Next.js 15 مع webpack، أو Next.js 16 مع webpack أو Turbopack. أما Next.js 14، وNext.js 15 مع Turbopack، فلا يحصلان على أي منها.

 </Tab>
</Tabs>

## الدعم حسب إطار العمل

| إطار العمل                                                           | التجميع | التنزيل المبكر | التنقل دون واجهة بديلة  | التحميل الأول دون انتظار |
| :------------------------------------------------------------------- | :-----: | :------------: | :---------------------: | :---------------------: |
| **Vite** (React وVue وSvelte وSolid وPreact وLit وJavaScript العادي) |   ✅    |       ✅       |           ✅            |           ➖            |
| **TanStack Start**                                                   |   ✅    |       ✅       |           ✅            | ✅ (تحميل مسبق للأجزاء)  |
| **React Router**                                                     |   ✅    |       ✅       | ✅ (+1 رحلة ذهاب وإياب) | ✅ (تحميل مسبق للأجزاء)  |
| **Nuxt**                                                             |   ✅    |       ✅       |           ✅            | ✅ (تحميل مسبق للأجزاء)  |
| **SolidStart**                                                       |   ✅    |       ✅       |           ✅            | ✅ (تحميل مسبق للأجزاء)  |
| **Astro**                                                            |   ✅    |       ✅       |           ➖            |           ❌            |
| **Next.js 16** (Turbopack وwebpack)                                  |   ➖    |       ✅       |           ✅            |  ✅ (المحتوى في HTML)   |
| **Next.js 15** (webpack)                                             |   ➖    |       ✅       |           ✅            |  ✅ (المحتوى في HTML)   |
| **Next.js 14**، و**15** مع Turbopack                                 |   ➖    |       ❌       |           ❌            |           ❌            |

- ➖: لا ينطبق. تطبيقات Vite أحادية الصفحة لا تُعرض في الخادم، ومواقع Astro تتنقل بين صفحات كاملة، ويتولى Next.js تجميع أجزائه بنفسه.
- يحصل SvelteKit على تحسينات البناء في تبويب **Vite**، وتُرطَّب صفحاته بعد وصول قواميسها إلى الذاكرة. ولم يُقَس الوقت اللازم لذلك بعد.
- **تحميل مسبق للأجزاء**: يعلن الخادم عن أجزاء قواميس الصفحة، فينزلها المتصفح مع JavaScript الصفحة. **المحتوى في HTML**: يرسل الخادم المحتوى نفسه، فلا يرسل المتصفح أي طلب.

## النتائج المقاسة

قياسات على إصدارات الإنتاج مع زمن استجابة للشبكة قدره 50 مللي ثانية:

| السيناريو                        | قبل                                 | بعد                                     |
| :------------------------------- | :---------------------------------- | :-------------------------------------- |
| Next.js 16، التنقل من جهة العميل | 307 مللي ثانية، مع واجهة بديلة      | 4 إلى 10 مللي ثانية، دون واجهة بديلة    |
| Next.js 16، ترطيب صفحة SSR       | نحو 345 مللي ثانية، مع طلبات قواميس | نحو 262 مللي ثانية، دون طلب             |
| تطبيق Vite أحادي الصفحة، التنقل  | 361 مللي ثانية، مع واجهة بديلة      | 58 مللي ثانية، دون واجهة بديلة          |
| TanStack Start، الترطيب          | 210 مللي ثانية                      | 168 مللي ثانية (الثابت: 170 مللي ثانية) |
| React Router، الترطيب            | 181 مللي ثانية                      | 137 مللي ثانية (الثابت: 135 مللي ثانية) |
| Nuxt، الترطيب                    | 241 مللي ثانية                      | 185 مللي ثانية (الثابت: 184 مللي ثانية) |
| SolidStart، الترطيب              | 192 مللي ثانية                      | 133 مللي ثانية (الثابت: 128 مللي ثانية) |

قيس ترطيب أطر الخادم المبنية على Vite عبر HTTP/2. تكلفة وقت التشغيل نحو **100 إلى 170 بايت** من JavaScript لكل صفحة في الوضع الديناميكي، و**صفر** في الوضع الثابت. لا يضيف التحميل المسبق للأجزاء في أطر الخادم المبنية على Vite أي JavaScript، بل وسم `<link>` واحد لكل جزء في HTML.

## تبديل الإعداد المحلي

عند تبديل الإعداد المحلي، ينزل Intlayer قواميس الإعداد الجديد للصفحة الحالية، بطلب واحد لكل قسم، ثم يحدّث النص.

لا تُحمّل الإعدادات المحلية الأخرى مسبقًا. معظم الزوار لا يغيرون اللغة. تحميل الجميع سيُلغي ميزة الوضع الديناميكي الأساسية: تنزيل إعداد الزائر فقط.

في Next.js يبقى المحتوى المنقول للـ locale السابقة في HTML لكنه لا يُعرض أبدًا: يُخزَّن كل قاموس تحت مفتاحه **و** الـ locale الخاصة به (`about-page.fr`، `about-page.es`)، لذا لا يقرأ المكوّن الإسباني إلا المحتوى الإسباني.

## أفضل الممارسات

- **جمّع المحتوى حسب قسم الصفحة، لا المكوّن الصغير.** قاموس لكل قسم (الترويسة، الأسعار، الأسئلة الشائعة) يقلل الطلبات ويكوّن أجزاء مفيدة. يدمج Intlayer ملفات `.content` ذات المفتاح نفسه.
- **أبقِ المحتوى الصغير المشترك ثابتًا.** شريط التنقل والتذييل في كل الصفحات لا يستفيدان كثيرًا من الوضع الديناميكي. استخدم `importMode: 'static'` لهما و`'dynamic'` للمحتوى الطويل والتطبيقات متعددة اللغات.
- **دع الموجّه يجلب مسبقًا.** الجلب عند تمرير المؤشر أو الظهور يحمّل القواميس أيضًا، فيكون العرض فوريًا عند النقر.
- **افحص تبويب الشبكة.** في الإنتاج، يجب تنزيل أجزاء القواميس مع JavaScript الصفحة أثناء التنقل. ويجب ترطيب صفحة Next.js المعروضة في الخادم دون طلب قواميس، ويجب أن يسرد HTML صفحة TanStack Start أو React Router أو Nuxt أو SolidStart أجزاء قواميسها بصيغة `<link rel="modulepreload">`.
- **قدّم الموقع عبر HTTP/2.** عبر HTTP/1.1، تفتح المتصفحات ستة اتصالات لكل مضيف. الصفحة التي تحمّل مسبقًا ستة سكربتات (كما يحدث غالبًا في Nuxt) تؤخر الطلب السابع، أيًّا كان، رحلة ذهاب وإياب واحدة.

## الأسئلة الشائعة

<FAQ>

<Question title="هل يجب تغيير الكود أو الإعدادات؟">

لا. استمر باستدعاء `useIntlayer` من الحزمة نفسها. في Next.js يكفي تغليف الإعدادات باستخدام `withIntlayer` لتفعيل كل ما وُصف هنا.

</Question>
<Question title="هل ينطبق ذلك أثناء التطوير؟">

لا. هذه التحسينات لإصدارات الإنتاج. أثناء التطوير، تُحمّل القواميس عند الطلب للحفاظ على سرعة إعادة البناء.

</Question>
<Question title="هل يزيد النقل من الخادم إلى العميل حجم HTML؟">

قليلًا، بمقدار المحتوى الذي كان المتصفح سينزله على أي حال. تُدرج فقط القواميس الديناميكية للإعداد الحالي التي قرأتها مكوّنات العميل أثناء العرض في الخادم. قواميس مكوّنات خادم Next.js مستثناة لأن نصها موجود في HTML.

</Question>
<Question title="لماذا لا تزال صفحة Nuxt أو TanStack Start تطلب قواميسها عند التحميل الأول؟">

يعلن الخادم عنها لكنه لا يرسل محتواها. تُنزَّل بالتوازي مع JavaScript الخاص بالصفحة، فلا تنتظرها الـ hydration. إرسال المحتوى داخل HTML كما يفعل Next.js يستلزم أن يملك الخادم الـ chunk نفسه الذي يقرأه المتصفح، بينما تقرأ builds الخادم في Vite القاموس كاملًا.

</Question>
<Question title="هل يشبه ذلك `getStaticProps`؟">

الفكرة نفسها: يسلم الخادم البيانات المستخدمة إلى المتصفح لمنع تكرار جلبها. لكنك لا تكتب شيئًا. يكتشف Intlayer القواميس المقروءة أثناء العرض ويرسلها وحدها.

</Question>
<Question title="هل يفيد في الوضع الثابت؟">

لا يحتاج الوضع الثابت إلى ذلك: المحتوى موجود في JavaScript المكوّن ولا انتظار. يجعل تحسين التحميل الوضع الديناميكي يبدو كالثابت على الشاشة مع الحفاظ على تنزيلات أصغر.

</Question>

</FAQ>
