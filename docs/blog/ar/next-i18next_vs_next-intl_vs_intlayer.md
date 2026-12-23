---
createdAt: 2025-08-23
updatedAt: 2026-12-10
priority: 9
title: "next-intl مقابل next-i18next مقابل Intlayer (مقارنة 2026)"
description: "next-intl وnext-i18next 16 وIntlayer على App Router في Next.js 16: Server Components، وproxy.ts، وحجم الـ bundle، وتسرّب المحتوى، والمفاتيح الـ typed."
keywords:
  - next-intl مقابل i18next
  - next-intl مقابل next-i18next
  - next-intl
  - next-i18next
  - Intlayer
  - i18n في Next.js
  - Server Components
  - التدويل
  - مدونة
  - Next.js
  - React
slugs:
  - blog
  - next-i18next-vs-next-intl-vs-intlayer
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1465s
---

# next-intl مقابل next-i18next مقابل Intlayer: أي مكتبة i18n لـ Next.js في 2026؟

![next-intl مقابل next-i18next مقابل Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/compare/next-i18next_vs_next-intl_vs_intlayer.svg?raw=true)

تترجم المكتبات الثلاث تطبيق Next.js 16 بـ App Router، بما في ذلك Server Components و`proxy.ts`. وتختلف في مكان وجود المحتوى، وفي مقدار ما يصل منه إلى المتصفح، وفي مقدار الـ typing والتقسيم الذي تربطه بنفسك.

لإعداد كامل، اتبع [دليل next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/i18n_using_next-intl.md) أو [دليل next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/i18n_using_next-i18next.md).

- [دليل next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/i18n_using_next-intl.md)
- [دليل next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/i18n_using_next-i18next.md)

<TOC/>

## باختصار

- **تستخدم next-i18next أو i18next بالفعل**: احتفظ بـ next-i18next. يدعم الإصدار 16 الـ App Router (`getT()` في Server Components، و`useT()` في Client Components، و`createProxy()` لـ `proxy.ts`) مع منظومة plugins الخاصة بـ i18next كاملة.
- **تطبيق App Router جديد، والخيار الأكثر توثيقًا**: next-intl. تعمل `useTranslations` فيه في Client Components وفي Server Components التي ليست async، ويقرأ رسائل ICU بشكل أصلي.
- **صفحات ولغات كثيرة، ويهمّك ما تنزّله كل صفحة**: Intlayer. في benchmark الـ Next.js، وحدها `next-intlayer` ومحوّلا التوافق الخاصان بها أبقت كل صفحة عند 0% من محتوى الصفحات الأخرى و0% من اللغات الأخرى، دون تقسيم الرسائل يدويًا. ومع تحميل الرسائل في الـ layout، أرسلت next-intl وnext-i18next نحو 90% من محتوى ينتمي إلى صفحات أخرى.
- **مفاتيح typed لا تحتاج إلى صيانتها**: يولّد Intlayer الأنواع من ملفات المحتوى. أما next-intl (عبر `AppConfig`) وi18next (عبر `CustomTypeOptions`) فيحدّدان أنواع المفاتيح من تعريف (declaration) عليك أن تُبقيه متزامنًا.
- **ترجمات تصلك بصيغة ICU JSON من TMS أو من وكالة ترجمة**: next-intl. يحتاج next-i18next إلى الـ plugin `i18next-icu`. ويقرأ Intlayer صيغة ICU عبر `format: "icu"`، لكن ملفاته الموزعة على المكوّنات تحتاج إلى tooling قبل أن يتسلّم المترجم كتالوجًا واحدًا.

حدود Intlayer: يحتاج إلى build plugin، ومنظومته أصغر، والمحتوى الموزّع على المكوّنات أصعب في تسليمه إلى TMS. تحافظ محوّلات التوافق الخاصة به على واجهة next-intl أو next-i18next، فلا يبدأ الانتقال بإعادة كتابة (راجع الأسئلة الشائعة).

## مقارنة الميزات

| الميزة                     | `next-intl`                                         | `next-i18next` 16             | Intlayer (`next-intlayer`)                                |
| :------------------------- | :-------------------------------------------------- | :---------------------------- | :-------------------------------------------------------- |
| مكان المحتوى               | ملف JSON واحد لكل لغة                               | JSON لكل لغة ولكل namespace   | `.content.ts` (أو JSON أو Markdown) بجانب المكوّنات        |
| Server Components          | `useTranslations` (sync)، `getTranslations` (async) | `getT()` (مع await)           | `useIntlayer` (sync)                                      |
| Client Components          | `useTranslations`                                   | `useT()`                      | `useIntlayer`، بالاستيراد نفسه المستخدم على الخادم         |
| توجيه اللغات في `proxy.ts` | `createMiddleware(routing)`                         | `createProxy(config)`         | `intlayerProxy`                                           |
| تحميل المحتوى لكل صفحة     | يدوي: تمرير جزء من الرسائل لكل route                | يدوي: namespaces لكل صفحة     | تلقائي، يتولاه الـ build plugin                            |
| المفاتيح الـ typed         | اختياري (`AppConfig`)                               | اختياري (`CustomTypeOptions`) | مولّدة افتراضيًا                                            |
| الترجمات المفقودة          | بديل احتياطي وقت التشغيل                            | بديل احتياطي وقت التشغيل      | تحذيرات وقت الـ build، و`npx intlayer content test` في CI |
| رسائل ICU                  | أصلي                                                | الـ plugin `i18next-icu`      | `format: "icu"`                                           |
| النص الغني                 | `t.rich`                                            | `<Trans>`                     | JSX وMarkdown وHTML داخل المحتوى                          |
| hreflang / sitemap         | ترويسة `Link` بديلة، والـ sitemap يدويًا             | يدويًا                         | الدالة المساعدة `getMultilingualUrls`                     |
| الترجمة بالذكاء الاصطناعي   | غير مدمجة                                           | غير مدمجة                     | `intlayer fill` بمفتاح API الخاص بك                       |
| التحرير المرئي             | عبر TMS خارجي                                       | عبر TMS خارجي                 | محرر مرئي محلي، وCMS اختياري                              |
| المنظومة                   | كبيرة                                               | الأكبر (i18next)               | أصغر                                                      |

## حجم الـ bundle وتسرّب المحتوى

يبني [benchmark الـ Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/nextjs.md) تطبيق App Router نفسه المكوّن من 10 صفحات و10 لغات بكل مكتبة، ويقيس ما تنزّله الصفحة. الإصدارات في هذا التشغيل: Next.js 16.3.4، و`next-intl` 4.14.2، و`next-i18next` 16.3.0، وIntlayer 9.5.10.

- [benchmark الـ Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-i18next,next-intl,next-intlayer" vertical/>

الأرقام الرئيسية (gzip):

| الإعداد                            | حجم المكتبة | متوسط JS للصفحة | تسرّب اللغات الأخرى | تسرّب الصفحات الأخرى | متوسط المكوّن |
| :-------------------------------- | ----------: | --------------: | ----------------: | -----------------: | -----------: |
| الأساس (بدون i18n)                 |           - |        141.0 KB |              0.0% |               0.0% |       0.9 KB |
| `next-intl` (ثابت)                |     14.7 KB |        153.6 KB |              4.2% |              89.8% |      21.8 KB |
| `next-intl` (ديناميكي)            |     14.7 KB |        153.6 KB |              9.7% |              89.9% |      21.8 KB |
| `@intlayer/next-intl` (compat)    |      8.0 KB |        148.7 KB |              0.0% |               0.0% |       8.1 KB |
| `next-i18next` (ثابت)             |     19.7 KB |        218.5 KB |              0.0% |              89.8% |      78.5 KB |
| `next-i18next` (ديناميكي)         |     19.7 KB |        169.5 KB |             50.0% |              89.8% |      26.1 KB |
| `@intlayer/next-i18next` (compat) |      9.4 KB |        150.7 KB |              0.0% |               0.0% |       9.7 KB |
| `next-intlayer` (Intlayer الأصلي)  |      5.5 KB |        141.3 KB |              0.0% |               0.0% |       6.9 KB |

"تسرّب الصفحات الأخرى" هو نسبة المحتوى المترجم في الصفحة الذي ينتمي إلى routes أخرى. و"تسرّب اللغات الأخرى" هو النسبة المكتوبة بلغات أخرى. في تطبيق من 10 صفحات و10 لغات، يعني إرسال كل شيء أن الزيارة الواحدة تنزّل حتى 100 ضعف المحتوى الذي تعرضه.

![تسرّب المحتوى النظري حسب البنية](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

- **next-intl وnext-i18next**: مع تحميل الرسائل في الـ layout، ينتمي نحو 90% من المحتوى الذي تتلقاه الصفحة إلى صفحات أخرى. يزيله تقييد المحتوى لكل route (`pick` قبل `NextIntlClientProvider`، والـ namespaces في next-i18next)، لكن لا شيء يفرضه. ومكوّن مشترك يقرأ مفتاحًا من `common` يجعل `common` اعتمادية (dependency) لكل route.
- **next-i18next مع التحميل الديناميكي** أرسل رغم ذلك 50% من المحتوى بلغات أخرى في هذا التشغيل. في الـ layout، استدعِ `getResources(i18n, namespaces, languages)` بوسائط صريحة: بدونها، تُسلسَل كل اللغات داخل الـ HTML.
- **Intlayer** يحلّ المحتوى لكل مكوّن وقت الـ build، فتحمل الصفحة محتواها بلغتها فقط، ولا شيء غير ذلك. والثمن هو الـ build plugin (`@intlayer/swc` أو `@intlayer/babel`) و`importMode: "dynamic"` في الإعداد.

النتائج الخام موجودة في [مستودع الـ benchmark](https://github.com/intlayer-org/benchmark-i18n).

## Server Components وproxy.ts

تدعم المكتبات الثلاث Server Components في App Router بشكل أصلي. وتختلف في شكل الواجهة (API):

- **next-intl**: تعمل `useTranslations` في Server Components التي ليست async. وتغطي `getTranslations` المكوّنات الـ async و`generateMetadata`.
- **next-i18next 16**: يُستدعى `getT()` من `next-i18next/server` مع await في Server Components، ويخدم `useT()` من `next-i18next/client` الـ Client Components. والمكوّن المشترك بين الشجرتين عليه أن يختار واحدة منهما.
- **Intlayer**: `useIntlayer` متزامنة (sync) على الخادم. ومنذ الإصدار 9.4، يعمل الاستيراد نفسه من `next-intlayer` في مكوّنات الخادم والعميل.

مكوّن الخادم نفسه في كل مكتبة:

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```json fileName="messages/en.json"
{
  "about": {
    "counter": { "label": "Counter" }
  }
}
```

```tsx fileName="src/components/CounterLabel.tsx"
import { useTranslations } from "next-intl";

export const CounterLabel = () => {
  const t = useTranslations("about.counter");

  return <p>{t("label")}</p>;
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```json fileName="app/i18n/locales/en/about.json"
{
  "counter": { "label": "Counter" }
}
```

```tsx fileName="app/[lng]/about/CounterLabel.tsx"
import { getT } from "next-i18next/server";

export const CounterLabel = async () => {
  const { t } = await getT("about");

  return <p>{t("counter.label")}</p>;
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/components/CounterLabel/counter.content.ts"
import { t, type Dictionary } from "intlayer";

const counterContent = {
  key: "counter",
  content: {
    label: t({ ar: "العداد", en: "Counter", fr: "Compteur" }),
  },
} satisfies Dictionary;

export default counterContent;
```

```tsx fileName="src/components/CounterLabel/index.tsx"
import { useIntlayer } from "next-intlayer";

export const CounterLabel = () => {
  const { label } = useIntlayer("counter");

  return <p>{label}</p>;
};
```

  </Tab>
</Tabs>

أعاد Next.js 16 تسمية `middleware.ts` إلى `proxy.ts`. اكتشاف اللغة وإعادة التوجيه في كل مكتبة:

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr"],
  defaultLocale: "en",
});
```

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```ts fileName="proxy.ts"
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";

export const proxy = createProxy(i18nConfig);

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/proxy.ts"
export { intlayerProxy as proxy } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|_next|.*\\..*).*)",
};
```

تُضبط اللغات ونمط التوجيه في `intlayer.config.ts`.

  </Tab>
</Tabs>

## تنظيم المحتوى وسير العمل مع TMS

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```bash
.
├── messages
│   ├── en.json
│   └── fr.json
└── src
    ├── proxy.ts
    ├── i18n
    │   ├── routing.ts
    │   └── request.ts
    └── app
        └── [locale]
            ├── layout.tsx
            └── about
                └── page.tsx
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```bash
.
├── i18n.config.ts
├── proxy.ts
└── app
    ├── i18n
    │   └── locales
    │       ├── en
    │       │   ├── common.json
    │       │   └── about.json
    │       └── fr
    │           ├── common.json
    │           └── about.json
    └── [lng]
        ├── layout.tsx
        └── about
            └── page.tsx
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```bash
.
├── intlayer.config.ts
└── src
    ├── proxy.ts
    ├── app
    │   └── [locale]
    │       ├── layout.tsx
    │       └── about
    │           ├── page.tsx
    │           └── page.content.ts
    └── components
        └── Navbar
            ├── index.tsx
            └── index.content.ts
```

  </Tab>
</Tabs>

يسهل تصدير الكتالوجات المركزية (next-intl وnext-i18next) إلى TMS مثل Crowdin أو Phrase أو Lokalise، والتكاملات موجودة بالفعل. وتظهر التكلفة مع نمو التطبيق: ملف مشترك واحد لكل لغة، ومفاتيح لا يجرؤ أحد على حذفها، وتقييد المحتوى لكل route يُدار يدويًا.

يضع Intlayer كل قاموس بجانب مكوّنه، فيُنقل المحتوى ويُحذف مع الكود. والمقابل هو الـ TMS: الأداة التي تتوقع ملف JSON مسطحًا واحدًا لكل لغة تحتاج إلى خطوة تصدير. ويغطي Intlayer سير العمل هذا بنفسه عبر `intlayer fill` (ترجمة بالذكاء الاصطناعي بمفتاحك الخاص)، ومحرر مرئي، وCLI يبلّغ عن الترجمات المفقودة في CI.

## الشعبية والنشاط

[![مخطط Star History](https://api.star-history.com/chart?repos=i18next/next-i18next%2Camannn/next-intl%2Caymericzip/intlayer&type=date&legend=top-left)](https://star-history.com/#i18next/next-i18next&amannn/next-intl&aymericzip/intlayer)

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,aymericzip/intlayer" />

Intlayer عبارة عن monorepo، لذا يشمل عدد الـ commits فيه كل حزم الـ frameworks والـ CLI والوثائق. اقرأه كمؤشر على النشاط، لا على الجودة.

<NpmDownloads packages="next-i18next,next-intl,next-intlayer" period="last-6-months" />

تميل أرقام التنزيل لصالح المكتبات التي صدرت أولًا: كل مشروع اختارها قبل سنوات ما زال يثبّتها في كل تشغيل لـ CI. ويزيد مساعدو الذكاء الاصطناعي من ذلك، لأنهم يقترحون المكتبات التي رأوها أكثر أثناء التدريب.

## الخلاصة

تغطي المكتبات الثلاث App Router. يحافظ next-i18next على منظومة i18next وعادات الفريق المرتبطة بها. ويبقى next-intl الخيار الأبسط والموثّق جيدًا عندما يكون التطبيق صغيرًا أو متوسط الحجم والكتالوجات مركزية. أما Intlayer فيتولى بنفسه التقسيم لكل صفحة، وأنواع المفاتيح، والتحقق من الترجمات المفقودة، مقابل build plugin ومنظومة أحدث عهدًا.

## الأسئلة الشائعة

<FAQ>

<Question title="next-intl أم i18next لـ App Router في Next.js؟">

كلاهما يعمل. صُمّم next-intl لـ App Router: إعداد طلب واحد، و`useTranslations` على الجانبين، ورسائل ICU. أما i18next، عبر next-i18next 16، فيأتي بمنظومة plugins أكبر وبالواجهة نفسها التي يقدمها `react-i18next`. اختره إذا كان فريقك أو تطبيقاتك الأخرى تستخدم i18next بالفعل.

</Question>

<Question title="هل يدعم next-i18next الـ Server Components؟">

نعم، بشكل أصلي منذ الإصدار 16. استخدم `getT()` من `next-i18next/server` في Server Components، و`useT()` و`I18nProvider` من `next-i18next/client` في Client Components، و`createProxy()` من `next-i18next/proxy` للتوجيه. وانتقلت واجهة Pages Router إلى `next-i18next/pages`. الأدلة المكتوبة قبل الإصدار 16 تربط `i18next` و`react-i18next` يدويًا، وهذا لم يعد ضروريًا.

</Question>

<Question title="أيها له أصغر bundle؟">

في الـ benchmark أعلاه، بلغ وزن runtime الـ i18n نحو 5.5 KB لـ `next-intlayer`، و14.7 KB لـ next-intl، و19.7 KB لـ next-i18next (gzip). وبلغ متوسط الصفحات في أفضل الأحوال 141.3 KB و153.6 KB و169.5 KB، مقابل 141.0 KB دون i18n. تقييد المحتوى أهم من حجم الـ runtime: راجع أعمدة التسرّب.

</Question>

<Question title="هل يمكنني الانتقال من next-intl أو next-i18next دون إعادة كتابة المكوّنات؟">

في الغالب نعم. يُبقي `@intlayer/next-intl` على `useTranslations` و`getTranslations`، ويُبقي `@intlayer/next-i18next` على `getT` و`useT` و`createProxy`. كلاهما يقرأ رسائلك الحالية، وفي الـ benchmark وصل كلاهما إلى تسرّب 0% مع runtime أصغر من المكتبة الأصلية.

- [محوّل التوافق `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/next-intl.md)
- [محوّل التوافق `@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/next-i18next.md)

</Question>

<Question title="أي المكتبات تدعم proxy.ts في Next.js 16؟">

الثلاث كلها. يُصدَّر `createMiddleware` الخاص بـ next-intl من `proxy.ts` كما هو. ويوفر next-i18next 16 الدالة `createProxy`، ويحتفظ بـ `createMiddleware` لـ Next.js 15 وما قبله. ويصدّر Intlayer الدالة `intlayerProxy`.

</Question>

</FAQ>

## لمعرفة المزيد

<iframe title="كل شيء عن i18n: الدليل الكامل لتدويل الويب" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1465&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [نظرة عامة على benchmark الـ i18n، لكل الـ frameworks](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/index.md)
- [إعداد Intlayer في Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_16.md)
- [next-intl مقابل Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/next-intl_vs_intlayer.md)
- [i18next مقابل Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/i18next_vs_intlayer.md)
- [كيف تختار مكتبة i18n لـ React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/how_to_pick_react_i18n_library.md)
- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)
