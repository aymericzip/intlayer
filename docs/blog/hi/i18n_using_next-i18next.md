---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "Next.js 16 App Router में next-i18next: सेटअप गाइड"
description: "Next.js 16 App Router ऐप में next-i18next v16 सेट करें: proxy.ts, Server Components में getT, Client Components में useT, namespaces और SEO metadata।"
keywords:
  - next-i18next
  - next-i18next app router
  - i18next
  - i18next nextjs
  - nextjs i18n
  - अंतर्राष्ट्रीयकरण
  - ब्लॉग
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

# Next.js 16 App Router में next-i18next कैसे सेट करें

## विषय सूची

<TOC/>

## next-i18next क्या है?

[next-i18next](https://github.com/i18next/next-i18next), `i18next` और `react-i18next` के ऊपर एक पतली layer है जो Next.js की wiring संभालती है: proxy में locale detection, server और client के बीच बँटवारा, और लोड हुए अनुवादों को ब्राउज़र तक पहुँचाना।

वर्शन 16 से यह App Router को सपोर्ट करती है। Server Components `await getT()` कॉल करते हैं, Client Components `useT()` कॉल करते हैं, और `createProxy()` `proxy.ts` में भाषा पहचानता है। Pages Router API (`appWithTranslation`, `serverSideTranslations`) अभी भी `next-i18next/pages` में मौजूद है।

यह React Server Components के साथ काम करती है: कोई भी Server Component, layout या `generateMetadata` सीधे `await getT("namespace")` कर सकता है, `t` को props के रूप में नीचे पास किए बिना।

अभी लाइब्रेरी चुन रहे हैं? [next-i18next बनाम next-intl बनाम Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/next-i18next_vs_next-intl_vs_intlayer.md) पढ़ें, या [next-intl गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/i18n_using_next-intl.md) देखें।

## Next.js App Router में next-i18next सेट करें

यह गाइड Next.js 16 के साथ next-i18next 16 का उपयोग करती है, और locale URL में रहता है (`/en/about`, `/fr/about`)। आखिर में आपकी संरचना ऐसी होगी:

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
<Step number={1} title="next-i18next, i18next और react-i18next इंस्टॉल करें">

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
<Step number={2} title="हर namespace के लिए अनुवाद फ़ाइलें बनाएँ">

हर locale को हर namespace के लिए एक JSON फ़ाइल मिलती है। एक पेज केवल वही namespaces लोड करता है जिनका वह उपयोग करता है।

<Tabs group="locale">
 <Tab value='en' label='अंग्रेज़ी'>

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
 <Tab value='fr' label='फ़्रेंच'>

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

> `public/locales/` में रखी फ़ाइलें भी काम करती हैं, लेकिन केवल सामान्य Node server पर। Vercel या दूसरे serverless प्लेटफ़ॉर्म पर runtime के समय `public/` filesystem पर नहीं होता, इसलिए फ़ाइलें ऐप के अंदर रखें और उन्हें `resourceLoader` से लोड करें (अगला स्टेप)।

</Step>
<Step number={3} title="next-i18next कॉन्फ़िगर करें">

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

Type को `next-i18next/proxy` से import करें, ताकि config proxy में लोड करने के लिए सुरक्षित रहे। अगर default भाषा पर कोई prefix नहीं चाहिए (`/en/about` की जगह `/about`), तो `hideDefaultLocale: true` सेट करें।

</Step>
<Step number={4} title="proxy.ts में locale पहचानें (Next.js 16 middleware)">

Next.js 16 में `middleware.ts` की जगह `proxy.ts` आ गया है:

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

Proxy भाषा को पहले cookie से, फिर `Accept-Language` header से, फिर `fallbackLng` से पढ़ता है, और `/about` को `/en/about` पर redirect करता है। Next.js 15 या उससे पुराने वर्शन पर `middleware.ts` में `next-i18next/middleware` का `createMiddleware` इस्तेमाल करें।

</Step>
<Step number={5} title="Root layout में अनुवाद लोड करें">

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

`generateI18nStaticParams()` हर पेज का हर भाषा के लिए एक वर्शन prerender करता है। `getResources()` उन अनुवादों को serialize करता है जिनकी Client Components को ज़रूरत है। दूसरे और तीसरे argument के बिना यह हर supported भाषा का हर namespace HTML में भेज देता है, इसलिए वे namespaces सूचीबद्ध करें जिनका आपके Client Components उपयोग करते हैं, साथ में मौजूदा भाषा और fallback भी।

</Step>
<Step number={6} title="getT से Server Components में अनुवाद इस्तेमाल करें">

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

Next.js 16.3 और उसके बाद के वर्शन पर `getT()` route को dynamic बनाए बिना `[lng]` segment से भाषा पढ़ता है, इसलिए static prerendering काम करता रहता है। Route Handlers और Server Actions में कोई route segment नहीं होता: वहाँ भाषा खुद पास करें, `getT("home", { lng })` से।

किसी Server Component में `<Trans>` के लिए उसे `react-i18next/TransWithoutContext` से import करें और `t` व `i18n` दोनों पास करें।

</Step>
<Step number={7} title="useT से Client Components में अनुवाद इस्तेमाल करें">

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

`useT` इसलिए काम करता है क्योंकि root layout ऐप को `I18nProvider` में wrap करता है। Client Components के लिए `<Trans>`, `next-i18next/client` से export होता है।

</Step>
<Step number={8} title="अपनी अनुवाद keys को type करें">

`i18next` को अपनी अंग्रेज़ी फ़ाइलों की ओर point करें। तब TypeScript `t()` को पास की गई हर key को server और client दोनों पर जाँचता है।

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

यह सेट होने पर `t("counter.increment")` compile होता है और `t("counter.incremnt")` fail होता है। TypeScript यह नहीं जाँचता कि फ़्रेंच फ़ाइल में वही keys हैं या नहीं।

</Step>
<Step number={9} title="भाषा बदलें" isOptional={true}>

Locale URL में होने पर भाषा बदलने का मतलब है उसी path पर किसी दूसरे prefix के साथ navigate करना:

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
    <nav aria-label="भाषा चयनकर्ता">
      {supportedLngs.map((locale) => (
        <button key={locale} type="button" onClick={() => switchLocale(locale)}>
          {locale}
        </button>
      ))}
    </nav>
  );
}
```

Proxy अगली विज़िट के लिए नई भाषा को cookie में सेव करता है। अगर locale URL में नहीं है (`localeInPath: false`), तो इसकी जगह `next-i18next/client` का `useChangeLanguage()` hook इस्तेमाल करें।

</Step>
<Step number={10} title="Metadata का अनुवाद करें और hreflang जोड़ें" isOptional={true}>

`getT`, `generateMetadata` में भी काम करता है। `alternates.languages` जोड़ें ताकि Next.js `hreflang` links render करे:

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
<Step number={11} title="Sitemap में हर locale सूचीबद्ध करें" isOptional={true}>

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

इसी वजह से ऊपर वाला proxy matcher `sitemap.xml` और `robots.txt` को बाहर रखता है: वरना वे `/en/sitemap.xml` पर redirect हो जाते। `robots.txt` में private routes को हर prefix के अंतर्गत disallow करें (`/dashboard`, `/en/dashboard`, `/fr/dashboard`)। बाकी बातें [i18n और SEO गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/internationalization_and_SEO.md) में हैं।

</Step>
</Steps>

### Pages Router

Pages Router प्रोजेक्ट `next-i18next/pages` की v15 API रखते हैं: `_app` में `appWithTranslation`, `getStaticProps` में `serverSideTranslations`। Migration के दौरान दोनों routers एक ही ऐप में साथ रह सकते हैं; इसका सेटअप [next-i18next README](https://github.com/i18next/next-i18next) में बताया गया है।

## next-i18next के बारे में बेंचमार्क क्या कहता है

[Next.js i18n बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/nextjs.md) हर लाइब्रेरी के साथ एक ही 10-पेज, 10-locale Next.js ऐप बनाता है और मापता है कि ब्राउज़र तक क्या पहुँचता है। `next-i18next` को वर्शन 16.3.0 पर टेस्ट किया गया।

<I18nBenchmark framework="nextjs" packages="next-i18next,@intlayer/next-i18next,next-intlayer" vertical/>

| सेटअप (gzip)                       | लाइब्रेरी साइज़ | पेज JS औसत | दूसरे locale का leak | दूसरे पेज का leak |
| :-------------------------------- | -----------: | --------: | -----------------: | -------------: |
| बेस (i18n के बिना)                  |            - |  141.0 KB |               0.0% |           0.0% |
| `next-i18next`                    |      19.7 KB |  169.5 KB |              50.0% |          89.8% |
| `@intlayer/next-i18next` (compat) |       9.4 KB |  150.7 KB |               0.0% |           0.0% |
| `next-intlayer` (native Intlayer) |       5.5 KB |  141.3 KB |               0.0% |           0.0% |

मुख्य बातें:

- जब हर namespace root पर लोड होता है, तो किसी पेज को मिलने वाली अनुवादित सामग्री का 89.8% हिस्सा दूसरे पेजों का होता है। हर पेज पर `getT("namespace")` कॉल करें और `getResources()` को केवल वे namespaces पास करें जिनका आपके Client Components उपयोग करते हैं।
- दूसरे locales को HTML से बाहर रखने के लिए `getResources()` को मौजूदा भाषा और fallback पास करें, जैसा स्टेप 5 में है।
- Provider और hook का वज़न हर पेज पर लगभग 19.7 KB gzip है, सामग्री चाहे जो भी हो।

## पहले से next-i18next इस्तेमाल कर रहे हैं?

[`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/next-i18next.md) adapter `next.config.ts` के एक plugin से runtime बदल देता है और आपके next-i18next imports और components को जैसे हैं वैसे ही रखता है। ऊपर की टेबल में "compat" वाली row यही है। Plain i18next कोड के लिए [`@intlayer/i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/i18next.md) है। [Migration गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_next-i18next_to_intlayer.md) यह बदलाव स्टेप बाय स्टेप समझाती है।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या next-i18next, Next.js App Router को सपोर्ट करता है?">

हाँ, वर्शन 16 से। यह Server Components के लिए `getT()`, Client Components के लिए `useT()` और locale detection के लिए `createProxy()` देता है। Pages Router API `next-i18next/pages` में चली गई है।

</Question>

<Question title="Server Components में next-i18next कैसे इस्तेमाल करें?">

किसी भी Server Component, layout या `generateMetadata` में `const { t } = await getT("namespace")` कॉल करें। उससे पहले root layout में एक बार `initServerI18next(config)` कॉल करें। Route Handlers और Server Actions में भाषा `getT("namespace", { lng })` से पास करें।

</Question>

<Question title="किसी पेज के लिए केवल ज़रूरी namespaces कैसे लोड करें?">

Server पर `getT("home")` उस पेज के लिए `home` namespace लोड करता है। Client के लिए namespaces और भाषाओं की सूची `getResources(i18n, namespaces, languages)` को पास करें, वरना यह सभी को serialize कर देता है।

</Question>

<Question title="मुझे next-i18next इस्तेमाल करना चाहिए या next-intl?">

दोनों App Router और Server Components को सपोर्ट करती हैं। next-intl ICU मैसेज पढ़ती है। next-i18next i18next ecosystem को बनाए रखती है: उसके plugins, backends और `_one` / `_other` plural keys। [तुलना](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/next-i18next_vs_next-intl_vs_intlayer.md) bundle साइज़, types और routing को कवर करती है।

</Question>

<Question title="क्या मुझे अब भी middleware.ts की ज़रूरत है?">

Next.js 16 पर `createProxy` के साथ `proxy.ts` इस्तेमाल करें। `next-i18next/middleware` का `createMiddleware` Next.js 15 और उससे पुराने वर्शन के लिए रखा गया है।

</Question>

</FAQ>

## आगे पढ़ें

- [next-i18next बनाम next-intl बनाम Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/next-i18next_vs_next-intl_vs_intlayer.md)
- [Next.js में next-intl सेट करें](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/i18n_using_next-intl.md)
- [Next.js 16 में Intlayer सेट करें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_16.md)
- [i18next बनाम @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/i18next_vs_intlayer-i18next.md)
- [Next.js i18n बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/nextjs.md)
- [अंतर्राष्ट्रीयकरण और SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/internationalization_and_SEO.md)
- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)

<Sponsor startDate="2026-08-24" endDate="2027-08-24">

जब आप common.json और about.json जैसे namespaces को i18next के module augmentation से type कर लेते हैं, तो असल में आपने एक content schema परिभाषित कर दिया है। अगला सवाल यह है कि वह schema कहाँ रहता है और उसे कौन edit करता है। Sanity इसे first-class मानता है: आप fields, references और validation को कोड में model करते हैं, और editors हर locale का JSON हाथ से edit करने की बजाय Sanity Studio में उसी model पर काम करते हैं।

Content, Content Lake में structured JSON के रूप में रहता है, GROQ से query होता है और API से serve होता है, और locale एक folder नहीं बल्कि एक field होता है। Next.js App Router सेटअप में आप server पर एक namespace fetch कर सकते हैं, उसे ठीक इसी pattern के अनुसार अपने i18n provider में पास कर सकते हैं, और उसी source से apps, emails और agents को भी content दे सकते हैं। Locales और surfaces बढ़ने पर भी schema ही contract बना रहता है; delivery layer i18next ही रहती है।

</Sponsor>
