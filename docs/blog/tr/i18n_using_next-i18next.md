---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "Next.js 16 App Router ile next-i18next: Kurulum Rehberi"
description: "next-i18next v16'yı bir Next.js 16 App Router uygulamasına kurun: proxy.ts, Server Components'te getT, Client Components'te useT, namespace'ler ve SEO metadata."
keywords:
  - next-i18next
  - next-i18next app router
  - i18next
  - i18next nextjs
  - nextjs i18n
  - Uluslararasılaştırma
  - Blog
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

# Next.js 16 App Router ile next-i18next nasıl kurulur?

## İçindekiler

<TOC/>

## next-i18next nedir?

[next-i18next](https://github.com/i18next/next-i18next), `i18next` ve `react-i18next` üzerinde ince bir katmandır ve Next.js bağlantılarını üstlenir: proxy'de locale tespiti, sunucu ile istemci arasındaki ayrım ve yüklenen çevirilerin tarayıcıya aktarılması.

16. sürümden beri App Router'ı destekler. Server Components `await getT()`, Client Components `useT()` çağırır ve `createProxy()` dili `proxy.ts` içinde tespit eder. Pages Router API'si (`appWithTranslation`, `serverSideTranslations`) `next-i18next/pages` altında hâlâ mevcuttur.

React Server Components ile çalışır: herhangi bir Server Component, layout veya `generateMetadata`, `t`'yi props olarak aşağı geçirmeden doğrudan `await getT("namespace")` çağırabilir.

Hâlâ kütüphane mi seçiyorsunuz? [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/next-i18next_vs_next-intl_vs_intlayer.md) yazısını ya da [next-intl rehberini](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/i18n_using_next-intl.md) okuyun.

## Next.js App Router'da next-i18next kurulumu

Rehber, Next.js 16 ile next-i18next 16'yı ve URL'deki locale'i (`/en/about`, `/fr/about`) kullanır. Sonunda elde edeceğiniz yapı:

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
<Step number={1} title="next-i18next, i18next ve react-i18next'i yükleyin">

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
<Step number={2} title="Namespace başına çeviri dosyaları oluşturun">

Her locale, namespace başına bir JSON dosyası alır. Bir sayfa yalnızca kullandığı namespace'leri yükler.

<Tabs group="locale">
 <Tab value='en' label='İngilizce'>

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
 <Tab value='fr' label='Fransızca'>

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

> `public/locales/` içindeki dosyalar da çalışır, ama yalnızca normal bir Node sunucusunda. Vercel veya diğer serverless platformlarda `public/` runtime'da dosya sisteminde bulunmaz; bu yüzden dosyaları uygulamanın içinde tutun ve `resourceLoader` ile yükleyin (sonraki adım).

</Step>
<Step number={3} title="next-i18next'i yapılandırın">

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

Config'in proxy'de yüklenmesi güvenli kalsın diye tipi `next-i18next/proxy`'den import edin. Varsayılan dilin prefix'i olmaması gerekiyorsa (`/en/about` yerine `/about`) `hideDefaultLocale: true` ayarlayın.

</Step>
<Step number={4} title="Locale'i proxy.ts içinde tespit edin (Next.js 16 middleware)">

Next.js 16, `middleware.ts` yerine `proxy.ts` kullanır:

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

Proxy, dili sırasıyla cookie'den, `Accept-Language` header'ından ve `fallbackLng`'den okur, ardından `/about`'u `/en/about`'a yönlendirir. Next.js 15 veya öncesinde, `middleware.ts` içinde `next-i18next/middleware`'den gelen `createMiddleware`'i kullanın.

</Step>
<Step number={5} title="Çevirileri root layout'ta yükleyin">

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

`generateI18nStaticParams()`, her sayfanın her dil için bir sürümünü önceden render eder. `getResources()`, Client Components'in ihtiyaç duyduğu çevirileri serialize eder. İkinci ve üçüncü argümanlar olmadan, desteklenen her dilin her namespace'ini HTML'e koyar; bu yüzden Client Components'inizin kullandığı namespace'leri ve mevcut dil ile fallback dilini listeleyin.

</Step>
<Step number={6} title="Server Components'te çevirileri getT ile kullanın">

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

Next.js 16.3 ve sonrasında `getT()`, dili route'u dinamik yapmadan `[lng]` segmentinden okur; böylece statik prerender çalışmaya devam eder. Route Handlers ve Server Actions'ın route segmenti yoktur: dili kendiniz `getT("home", { lng })` ile geçin.

Bir Server Component'te `<Trans>` için onu `react-i18next/TransWithoutContext`'ten import edin ve hem `t`'yi hem `i18n`'i geçin.

</Step>
<Step number={7} title="Client Components'te çevirileri useT ile kullanın">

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

`useT` çalışır çünkü root layout uygulamayı `I18nProvider` ile sarar. Client Components için `<Trans>`, `next-i18next/client`'tan export edilir.

</Step>
<Step number={8} title="Çeviri anahtarlarınızı tipleyin">

`i18next`'i İngilizce dosyalarınıza yönlendirin. TypeScript bundan sonra `t()`'ye geçirilen her anahtarı sunucuda ve istemcide kontrol eder.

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

Bu yapılandırmayla `t("counter.increment")` derlenir, `t("counter.incremnt")` ise hata verir. TypeScript, Fransızca dosyanın aynı anahtarlara sahip olup olmadığını kontrol etmez.

</Step>
<Step number={9} title="Dili değiştirin" isOptional={true}>

Locale URL'de olduğunda, dil değiştirmek aynı path'e başka bir prefix altında gitmek demektir:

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
    <nav aria-label="Dil seçici">
      {supportedLngs.map((locale) => (
        <button key={locale} type="button" onClick={() => switchLocale(locale)}>
          {locale}
        </button>
      ))}
    </nav>
  );
}
```

Proxy, yeni dili bir sonraki ziyaret için bir cookie'de saklar. Locale URL'de değilse (`localeInPath: false`), bunun yerine `next-i18next/client`'taki `useChangeLanguage()` hook'unu kullanın.

</Step>
<Step number={10} title="Metadata'yı çevirin ve hreflang ekleyin" isOptional={true}>

`getT`, `generateMetadata` içinde de çalışır. Next.js'in `hreflang` linklerini render etmesi için `alternates.languages` ekleyin:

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
<Step number={11} title="Sitemap'te her locale'i listeleyin" isOptional={true}>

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

Yukarıdaki proxy matcher'ının `sitemap.xml` ve `robots.txt`'yi hariç tutmasının nedeni budur: aksi halde `/en/sitemap.xml`'e yönlendirilirlerdi. `robots.txt` içinde private route'ları her prefix altında engelleyin (`/dashboard`, `/en/dashboard`, `/fr/dashboard`). Gerisini [i18n ve SEO rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/internationalization_and_SEO.md) ele alır.

</Step>
</Steps>

### Pages Router

Pages Router projeleri, `next-i18next/pages`'tan gelen v15 API'sini korur: `_app` içinde `appWithTranslation`, `getStaticProps` içinde `serverSideTranslations`. Bir migration sırasında iki router aynı uygulamada birlikte yaşayabilir; kurulum [next-i18next README](https://github.com/i18next/next-i18next) dosyasında anlatılır.

## Benchmark next-i18next hakkında ne söylüyor?

[Next.js i18n benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/nextjs.md), aynı 10 sayfalı ve 10 locale'li Next.js uygulamasını her kütüphaneyle build eder ve tarayıcıya ulaşanı ölçer. `next-i18next` 16.3.0 sürümüyle test edildi.

<I18nBenchmark framework="nextjs" packages="next-i18next,@intlayer/next-i18next,next-intlayer" vertical/>

| Kurulum (gzip)                    | Kütüphane boyutu | Ort. sayfa JS | Diğer locale sızıntısı | Diğer sayfa sızıntısı |
| :-------------------------------- | ---------------: | ------------: | ---------------------: | --------------------: |
| Temel (i18n yok)                  |                - |      141.0 KB |                   0.0% |                  0.0% |
| `next-i18next`                    |          19.7 KB |      169.5 KB |                  50.0% |                 89.8% |
| `@intlayer/next-i18next` (compat) |           9.4 KB |      150.7 KB |                   0.0% |                  0.0% |
| `next-intlayer` (yerel Intlayer)  |           5.5 KB |      141.3 KB |                   0.0% |                  0.0% |

Akılda tutulması gerekenler:

- Tüm namespace'ler root'ta yüklendiğinde, bir sayfanın aldığı çevrilmiş içeriğin %89.8'i başka sayfalara aittir. Her sayfada `getT("namespace")` çağırın ve `getResources()`'a yalnızca Client Components'inizin kullandığı namespace'leri geçin.
- Diğer locale'leri HTML'in dışında tutmak için, 5. adımdaki gibi `getResources()`'a mevcut dili ve fallback dilini geçin.
- Provider ve hook, içerik ne olursa olsun her sayfada yaklaşık 19.7 KB gzip ağırlığındadır.

## Zaten next-i18next mi kullanıyorsunuz?

[`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/next-i18next.md) adaptörü, `next.config.ts` içindeki bir plugin aracılığıyla runtime'ı değiştirir ve next-i18next import'larınızı ve bileşenlerinizi olduğu gibi bırakır. Yukarıdaki tablodaki "compat" satırı odur. Düz i18next kodu için [`@intlayer/i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/i18next.md) mevcuttur. [Migration rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_next-i18next_to_intlayer.md) geçişi adım adım anlatır.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="next-i18next, Next.js App Router'ı destekliyor mu?">

Evet, 16. sürümden beri. Server Components için `getT()`, Client Components için `useT()` ve locale tespiti için `createProxy()` sağlar. Pages Router API'si `next-i18next/pages` altına taşındı.

</Question>

<Question title="next-i18next'i Server Components'te nasıl kullanırım?">

Herhangi bir Server Component, layout veya `generateMetadata` içinde `const { t } = await getT("namespace")` çağırın. Önce root layout'ta bir kez `initServerI18next(config)` çağırın. Route Handlers ve Server Actions içinde dili `getT("namespace", { lng })` ile geçin.

</Question>

<Question title="Bir sayfanın yalnızca ihtiyaç duyduğu namespace'leri nasıl yüklerim?">

Sunucuda `getT("home")`, o sayfa için `home` namespace'ini yükler. İstemci için namespace ve dil listesini `getResources(i18n, namespaces, languages)`'e geçin, aksi halde hepsini serialize eder.

</Question>

<Question title="next-i18next mi, next-intl mi kullanmalıyım?">

İkisi de App Router'ı ve Server Components'i destekler. next-intl ICU mesajlarını okur. next-i18next ise i18next ekosistemini korur: plugin'leri, backend'leri ve `_one` / `_other` çoğul anahtarları. [Karşılaştırma](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/next-i18next_vs_next-intl_vs_intlayer.md) bundle boyutunu, tipleri ve routing'i inceler.

</Question>

<Question title="Hâlâ middleware.ts'e ihtiyacım var mı?">

Next.js 16'da `createProxy` ile `proxy.ts` kullanın. `next-i18next/middleware`'deki `createMiddleware`, Next.js 15 ve öncesi için korunur.

</Question>

</FAQ>

## Daha fazlası

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/next-i18next_vs_next-intl_vs_intlayer.md)
- [Next.js'te next-intl kurulumu](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/i18n_using_next-intl.md)
- [Next.js 16'da Intlayer kurulumu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_16.md)
- [i18next vs @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/i18next_vs_intlayer-i18next.md)
- [Next.js i18n benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/nextjs.md)
- [Uluslararasılaştırma ve SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/internationalization_and_SEO.md)
- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)

<Sponsor startDate="2026-08-24" endDate="2027-08-24">

common.json ve about.json gibi namespace'leri i18next'in module augmentation'ı ile tiplediğinizde, aslında bir içerik şeması tanımlamış olursunuz. Sıradaki soru, bu şemanın nerede yaşadığı ve onu kimin düzenlediğidir. Sanity onu birinci sınıf bir öğe olarak ele alır: alanları, referansları ve doğrulamayı kodda modellersiniz, editörler de her locale için JSON'u elle düzenlemek yerine Sanity Studio'da aynı model üzerinde çalışır.

İçerik, Content Lake'te yapılandırılmış JSON olarak durur; GROQ ile sorgulanabilir, API üzerinden sunulur ve locale bir klasör değil bir alandır. Bir Next.js App Router kurulumunda bir namespace'i sunucuda çekebilir, bu desenin beklediği şekilde i18n provider'ınıza geçebilir ve aynı kaynağın uygulamaları, e-postaları ve agent'ları beslemesine izin verebilirsiniz. Locale'ler ve yüzeyler çoğaldıkça şema sözleşme olarak kalır; dağıtım katmanı i18next olarak kalır.

</Sponsor>
