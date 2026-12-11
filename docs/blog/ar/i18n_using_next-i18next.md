---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-i18next مع App Router في Next.js 16: دليل الإعداد"
description: "إعداد next-i18next v16 في تطبيق Next.js 16 بـ App Router: proxy.ts، وgetT في Server Components، وuseT في Client Components، والـ namespaces، وبيانات SEO الوصفية."
keywords:
  - next-i18next
  - next-i18next app router
  - i18next
  - i18next nextjs
  - i18n في Next.js
  - التدويل
  - مدونة
  - Next.js
  - JavaScript
  - React
slugs:
  - blog
  - nextjs-internationalization-using-next-i18next
applicationTemplate: https://github.com/aymericzip/next-i18next-template
history:
  - version: 7.0.6
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# كيفية إعداد next-i18next مع App Router في Next.js 16

## جدول المحتويات

<TOC/>

## ما هو next-i18next؟

[next-i18next](https://github.com/i18next/next-i18next) طبقة خفيفة فوق `i18next` و`react-i18next` تتولى الربط مع Next.js: اكتشاف اللغة في الـ proxy، والفصل بين الخادم والعميل، وتمرير الترجمات المحمّلة إلى المتصفح.

منذ الإصدار 16، يدعم App Router. تستدعي Server Components الدالة `await getT()`، وتستدعي Client Components الدالة `useT()`، وتكتشف `createProxy()` اللغة في `proxy.ts`. وما زالت واجهة Pages Router (`appWithTranslation` و`serverSideTranslations`) موجودة تحت `next-i18next/pages`.

يعمل مع React Server Components: يمكن لأي Server Component أو layout أو `generateMetadata` تنفيذ `await getT("namespace")` مباشرة، دون تمرير `t` عبر الـ props.

ما زلت تختار مكتبة؟ اقرأ [next-i18next مقابل next-intl مقابل Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/next-i18next_vs_next-intl_vs_intlayer.md)، أو [دليل next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/i18n_using_next-intl.md).

## إعداد next-i18next في App Router لـ Next.js

يستخدم الدليل next-i18next 16 مع Next.js 16، مع وضع اللغة في عنوان URL (`/en/about`، `/fr/about`). هذا هو الهيكل الذي ستنتهي إليه:

```bash
.
├── i18n.config.ts
├── proxy.ts
├── types
│   └── i18next.d.ts
├── components
│   ├── Counter.tsx
│   └── LanguageSwitcher.tsx
└── app
    ├── sitemap.ts
    ├── i18n
    │   └── locales
    │       ├── en
    │       │   ├── common.json
    │       │   └── home.json
    │       └── fr
    │           ├── common.json
    │           └── home.json
    └── [lng]
        ├── layout.tsx
        └── page.tsx
```

<Steps>
<Step number={1} title="تثبيت next-i18next وi18next وreact-i18next">

```bash packageManager="npm"
npm install next-i18next i18next react-i18next
```

```bash packageManager="pnpm"
pnpm add next-i18next i18next react-i18next
```

```bash packageManager="yarn"
yarn add next-i18next i18next react-i18next
```

</Step>
<Step number={2} title="إنشاء ملفات الترجمة لكل namespace">

لكل لغة ملف JSON واحد لكل namespace. تحمّل الصفحة الـ namespaces التي تستخدمها فقط.

<Tabs group="locale">
 <Tab value='en' label='الإنجليزية'>

```json fileName="app/i18n/locales/en/common.json"
{
  "appTitle": "Next.js i18n App"
}
```

```json fileName="app/i18n/locales/en/home.json"
{
  "title": "Home",
  "description": "Home page description",
  "counter": {
    "label": "Counter",
    "increment": "Increment"
  }
}
```

 </Tab>
 <Tab value='fr' label='الفرنسية'>

```json fileName="app/i18n/locales/fr/common.json"
{
  "appTitle": "Application Next.js i18n"
}
```

```json fileName="app/i18n/locales/fr/home.json"
{
  "title": "Accueil",
  "description": "Description de la page d'accueil",
  "counter": {
    "label": "Compteur",
    "increment": "Incrémenter"
  }
}
```

 </Tab>
</Tabs>

> تعمل الملفات في `public/locales/` أيضًا، لكن على خادم Node عادي فقط. على Vercel أو منصات serverless أخرى، لا يكون `public/` موجودًا في نظام الملفات وقت التشغيل (runtime)، لذا أبقِ الملفات داخل التطبيق وحمّلها عبر `resourceLoader` (الخطوة التالية).

</Step>
<Step number={3} title="إعداد next-i18next">

```ts fileName="i18n.config.ts"
import type { I18nConfig } from "next-i18next/proxy";

const i18nConfig: I18nConfig = {
  supportedLngs: ["en", "fr"],
  fallbackLng: "en",
  defaultNS: "common",
  ns: ["common", "home"],
  resourceLoader: (language, namespace) =>
    import(`./app/i18n/locales/${language}/${namespace}.json`),
};

export default i18nConfig;
```

استورد النوع من `next-i18next/proxy` حتى يبقى تحميل الإعداد آمنًا داخل الـ proxy. اضبط `hideDefaultLocale: true` إذا أردت أن تكون اللغة الافتراضية بلا بادئة (`/about` بدل `/en/about`).

</Step>
<Step number={4} title="اكتشاف اللغة في proxy.ts (الـ middleware في Next.js 16)">

يستبدل Next.js 16 الملف `middleware.ts` بـ `proxy.ts`:

```ts fileName="proxy.ts"
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";

export const proxy = createProxy(i18nConfig);

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|assets|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
```

يقرأ الـ proxy اللغة من الـ cookie، ثم من الترويسة `Accept-Language`، ثم من `fallbackLng`، ويعيد توجيه `/about` إلى `/en/about`. في Next.js 15 أو ما قبله، استخدم `createMiddleware` من `next-i18next/middleware` في `middleware.ts`.

</Step>
<Step number={5} title="تحميل الترجمات في الـ layout الجذري">

```tsx fileName="app/[lng]/layout.tsx"
import {
  initServerI18next,
  getT,
  getResources,
  generateI18nStaticParams,
} from "next-i18next/server";
import { I18nProvider } from "next-i18next/client";
import i18nConfig from "../../i18n.config";

initServerI18next(i18nConfig);

export async function generateStaticParams() {
  return generateI18nStaticParams();
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lng: string }>;
}) {
  const { lng } = await params;
  const { i18n } = await getT();
  const resources = getResources(i18n, ["common", "home"], [lng, "en"]);

  return (
    <html lang={lng} dir={i18n.dir(lng)}>
      <body>
        <I18nProvider language={lng} resources={resources}>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
```

يُصيّر `generateI18nStaticParams()` مسبقًا نسخة من كل صفحة لكل لغة. ويُسلسِل `getResources()` الترجمات التي تحتاجها Client Components. وبدون الوسيطين الثاني والثالث، يرسل كل namespace لكل لغة مدعومة داخل الـ HTML، لذا حدّد الـ namespaces التي تستخدمها Client Components، واللغة الحالية مع اللغة الاحتياطية (fallback).

</Step>
<Step number={6} title="استخدام الترجمات في Server Components عبر getT">

```tsx fileName="app/[lng]/page.tsx"
import { getT } from "next-i18next/server";
import Counter from "../../components/Counter";

export default async function HomePage() {
  const { t } = await getT("home");

  return (
    <main>
      <h1>{t("title")}</h1>
      <Counter />
    </main>
  );
}
```

في Next.js 16.3 وما بعده، يقرأ `getT()` اللغة من المقطع `[lng]` دون أن يجعل الـ route ديناميكيًا، فيبقى التصيير المسبق الثابت ممكنًا. أما Route Handlers وServer Actions فلا مقطع route لها: مرّر اللغة بنفسك عبر `getT("home", { lng })`.

لاستخدام `<Trans>` في Server Component، استورده من `react-i18next/TransWithoutContext` ومرّر إليه `t` و`i18n` معًا.

</Step>
<Step number={7} title="استخدام الترجمات في Client Components عبر useT">

```tsx fileName="components/Counter.tsx"
"use client";

import { useState } from "react";
import { useT } from "next-i18next/client";

export default function Counter() {
  const { t, i18n } = useT("home");
  const [count, setCount] = useState(0);

  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      {t("counter.increment")}:{" "}
      {new Intl.NumberFormat(i18n.language).format(count)}
    </button>
  );
}
```

يعمل `useT` لأن الـ layout الجذري يغلّف التطبيق بـ `I18nProvider`. ويُصدَّر `<Trans>` الخاص بـ Client Components من `next-i18next/client`.

</Step>
<Step number={8} title="إضافة الأنواع (types) إلى مفاتيح الترجمة">

اربط `i18next` بملفاتك الإنجليزية. سيتحقق TypeScript حينها من كل مفتاح يُمرَّر إلى `t()`، على الخادم وعلى العميل.

```ts fileName="types/i18next.d.ts"
import "i18next";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    resources: {
      common: typeof import("../app/i18n/locales/en/common.json");
      home: typeof import("../app/i18n/locales/en/home.json");
    };
  }
}
```

مع هذا الإعداد، يمر `t("counter.increment")` دون أخطاء، بينما يفشل `t("counter.incremnt")`. لكن TypeScript لا يتحقق من أن الملف الفرنسي يحتوي على المفاتيح نفسها.

</Step>
<Step number={9} title="تبديل اللغة" isOptional={true}>

مع وضع اللغة في عنوان URL، يعني تبديل اللغة الانتقال إلى المسار نفسه تحت بادئة أخرى:

```tsx fileName="components/LanguageSwitcher.tsx"
"use client";

import { usePathname, useRouter } from "next/navigation";

export default function LanguageSwitcher({
  supportedLngs,
}: {
  supportedLngs: string[];
}) {
  const pathname = usePathname();
  const router = useRouter();

  const switchLocale = (locale: string) => {
    const segments = pathname.split("/");
    segments[1] = locale;
    router.push(segments.join("/"));
  };

  return (
    <nav aria-label="محدد اللغة">
      {supportedLngs.map((locale) => (
        <button key={locale} type="button" onClick={() => switchLocale(locale)}>
          {locale}
        </button>
      ))}
    </nav>
  );
}
```

يحفظ الـ proxy اللغة الجديدة في cookie للزيارة التالية. وإذا لم تكن اللغة في عنوان URL (`localeInPath: false`)، فاستخدم بدلًا من ذلك الـ hook `useChangeLanguage()` من `next-i18next/client`.

</Step>
<Step number={10} title="ترجمة الـ metadata وإضافة hreflang" isOptional={true}>

يعمل `getT` أيضًا في `generateMetadata`. أضف `alternates.languages` ليُصيّر Next.js روابط `hreflang`:

```tsx fileName="app/[lng]/page.tsx"
import type { Metadata } from "next";
import { getT } from "next-i18next/server";
import i18nConfig from "../../i18n.config";

const origin = "https://example.com";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lng: string }>;
}): Promise<Metadata> {
  const { lng } = await params;
  const { t } = await getT("home", { lng });

  const languages = Object.fromEntries(
    i18nConfig.supportedLngs.map((language) => [
      language,
      `${origin}/${language}`,
    ])
  );

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `${origin}/${lng}`,
      languages: {
        ...languages,
        "x-default": `${origin}/${i18nConfig.fallbackLng}`,
      },
    },
  };
}
```

</Step>
<Step number={11} title="إدراج كل اللغات في الـ sitemap" isOptional={true}>

```ts fileName="app/sitemap.ts"
import type { MetadataRoute } from "next";
import i18nConfig from "../i18n.config";

const origin = "https://example.com";
const paths = ["", "/about"];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({
    url: `${origin}/${i18nConfig.fallbackLng}${path}`,
    lastModified: new Date(),
    alternates: {
      languages: Object.fromEntries(
        i18nConfig.supportedLngs.map((language) => [
          language,
          `${origin}/${language}${path}`,
        ])
      ),
    },
  }));
}
```

لهذا السبب يستثني الـ matcher الخاص بالـ proxy أعلاه `sitemap.xml` و`robots.txt`: وإلا لأُعيد توجيههما إلى `/en/sitemap.xml`. في `robots.txt`، احجب الـ routes الخاصة تحت كل بادئة (`/dashboard`، `/en/dashboard`، `/fr/dashboard`). ويغطي [دليل i18n وSEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/internationalization_and_SEO.md) بقية التفاصيل.

</Step>
</Steps>

### Pages Router

تحتفظ مشاريع Pages Router بواجهة الإصدار 15 من `next-i18next/pages`: `appWithTranslation` في `_app`، و`serverSideTranslations` في `getStaticProps`. ويمكن تشغيل الـ routers الاثنين في التطبيق نفسه أثناء الانتقال (migration)؛ والإعداد موضّح في [README الخاص بـ next-i18next](https://github.com/i18next/next-i18next).

## ماذا يقول الـ benchmark عن next-i18next

يبني [benchmark الـ i18n في Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/nextjs.md) تطبيق Next.js نفسه المكوّن من 10 صفحات و10 لغات بكل مكتبة، ويقيس ما يصل إلى المتصفح. اختُبر `next-i18next` في الإصدار 16.3.0.

<I18nBenchmark framework="nextjs" packages="next-i18next,@intlayer/next-i18next,next-intlayer" vertical/>

| الإعداد (gzip)                     | حجم المكتبة | متوسط JS للصفحة | تسرّب اللغات الأخرى | تسرّب الصفحات الأخرى |
| :-------------------------------- | ----------: | --------------: | ----------------: | -----------------: |
| الأساس (بدون i18n)                 |           - |        141.0 KB |              0.0% |               0.0% |
| `next-i18next`                    |     19.7 KB |        169.5 KB |             50.0% |              89.8% |
| `@intlayer/next-i18next` (compat) |      9.4 KB |        150.7 KB |              0.0% |               0.0% |
| `next-intlayer` (Intlayer الأصلي)  |      5.5 KB |        141.3 KB |              0.0% |               0.0% |

ما يجب استخلاصه:

- عندما تُحمَّل كل الـ namespaces في الجذر، ينتمي 89.8% من المحتوى المترجم الذي تتلقاه الصفحة إلى صفحات أخرى. استدعِ `getT("namespace")` في كل صفحة، ومرّر إلى `getResources()` الـ namespaces التي تستخدمها Client Components فقط.
- لإبقاء اللغات الأخرى خارج الـ HTML، مرّر اللغة الحالية واللغة الاحتياطية إلى `getResources()`، كما في الخطوة 5.
- يزن الـ provider والـ hook نحو 19.7 KB gzip في كل صفحة، أيًا كان المحتوى.

## هل تستخدم next-i18next بالفعل؟

يستبدل المحوّل [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/next-i18next.md) الـ runtime عبر plugin في `next.config.ts`، ويُبقي استيرادات next-i18next ومكوّناتك كما هي. وهو الصف "compat" في الجدول أعلاه. ولكود i18next العادي، يوجد [`@intlayer/i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/i18next.md). ويشرح [دليل الانتقال](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_next-i18next_to_intlayer.md) التبديل خطوة بخطوة.

## الأسئلة الشائعة

<FAQ>

<Question title="هل يدعم next-i18next الـ App Router في Next.js؟">

نعم، منذ الإصدار 16. يوفر `getT()` لـ Server Components، و`useT()` لـ Client Components، و`createProxy()` لاكتشاف اللغة. وانتقلت واجهة Pages Router إلى `next-i18next/pages`.

</Question>

<Question title="كيف أستخدم next-i18next في Server Components؟">

استدعِ `const { t } = await getT("namespace")` في أي Server Component أو layout أو `generateMetadata`. واستدعِ قبل ذلك `initServerI18next(config)` مرة واحدة في الـ layout الجذري. وفي Route Handlers وServer Actions، مرّر اللغة عبر `getT("namespace", { lng })`.

</Question>

<Question title="كيف أحمّل فقط الـ namespaces التي تحتاجها الصفحة؟">

على الخادم، يحمّل `getT("home")` الـ namespace `home` لتلك الصفحة. أما للعميل، فمرّر قائمة الـ namespaces واللغات إلى `getResources(i18n, namespaces, languages)`، وإلا فإنه يُسلسِلها كلها.

</Question>

<Question title="هل أستخدم next-i18next أم next-intl؟">

كلاهما يدعم App Router وServer Components. يقرأ next-intl رسائل ICU. ويحافظ next-i18next على منظومة i18next: الـ plugins والـ backends ومفاتيح الجمع `_one` / `_other`. وتستعرض [المقارنة](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/next-i18next_vs_next-intl_vs_intlayer.md) حجم الـ bundle والأنواع والتوجيه.

</Question>

<Question title="هل ما زلت أحتاج إلى middleware.ts؟">

في Next.js 16، استخدم `proxy.ts` مع `createProxy`. أما `createMiddleware` من `next-i18next/middleware` فباقٍ لـ Next.js 15 وما قبله.

</Question>

</FAQ>

## لمعرفة المزيد

- [next-i18next مقابل next-intl مقابل Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/next-i18next_vs_next-intl_vs_intlayer.md)
- [إعداد next-intl في Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/i18n_using_next-intl.md)
- [إعداد Intlayer في Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_16.md)
- [i18next مقابل @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/i18next_vs_intlayer-i18next.md)
- [benchmark الـ i18n في Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/nextjs.md)
- [التدويل وSEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/internationalization_and_SEO.md)
- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)

<Sponsor startDate="2026-08-24" endDate="2027-08-24">

بمجرد أن تصبح لديك namespaces مثل common.json وabout.json بأنواع محددة عبر الـ module augmentation في i18next، تكون فعليًا قد عرّفت schema للمحتوى. السؤال التالي هو أين يوجد هذا الـ schema ومن يعدّله. يتعامل Sanity معه كعنصر أساسي: تصمّم الحقول والمراجع وقواعد التحقق في الكود، ويعمل المحررون على النموذج نفسه في Sanity Studio بدل تعديل JSON يدويًا لكل لغة.

يوجد المحتوى في Content Lake على شكل JSON منظم، يمكن الاستعلام عنه عبر GROQ ويُقدَّم عبر API، وتكون اللغة فيه حقلًا لا مجلدًا. في إعداد Next.js بـ App Router، يمكنك جلب namespace على الخادم، وتمريره إلى الـ provider الخاص بـ i18n كما يتوقع هذا النمط تمامًا، وترك المصدر نفسه يغذّي التطبيقات ورسائل البريد الإلكتروني والـ agents. ومع ازدياد اللغات والواجهات، يبقى الـ schema هو العقد، وتبقى طبقة التسليم i18next.

</Sponsor>
