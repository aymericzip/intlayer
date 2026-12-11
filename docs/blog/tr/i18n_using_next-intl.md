---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "Next.js 16'da next-intl: App Router Kurulum Rehberi"
description: "Next.js 16'da next-intl'i adım adım kurun: getRequestConfig, proxy.ts ile locale routing, NextIntlClientProvider, useTranslations ve getTranslations farkı, SEO."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - Next.js i18n
  - Uluslararasılaştırma
slugs:
  - blog
  - nextjs-internationalization-using-next-intl
applicationTemplate: https://github.com/aymericzip/next-intl-template
history:
  - version: 7.0.0
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# Next.js 16'da (App Router) next-intl nasıl kurulur?

`next-intl`, Next.js App Router için geliştirilmiş bir i18n kütüphanesidir. Locale routing'i, ICU mesajlarını ve hem Server hem Client Components içindeki çevirileri yönetir.

Bu rehber, [next-intl şablonunun](https://github.com/aymericzip/next-intl-template) koduyla (Next.js 16, next-intl 4) onu bir Next.js 16 uygulamasına kurar. Hâlâ kütüphane mi seçiyorsunuz? Önce [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/next-i18next_vs_next-intl_vs_intlayer.md) yazısını okuyun.

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/next-i18next_vs_next-intl_vs_intlayer.md)

## İçindekiler

<TOC/>

## Hızlı başlangıç

1. `next-intl` paketini npm'den yükleyin.
2. Locale'lerinizi, request config'i (`getRequestConfig`) ve routing yardımcılarını içeren `src/i18n.ts` dosyasını oluşturun.
3. Bu dosyayı `next.config.ts` içinde `createNextIntlPlugin("./src/i18n.ts")` ile kaydedin.
4. next-intl middleware'ini `src/proxy.ts` dosyasından export edin. Next.js 16, `middleware.ts` yerine `proxy.ts` kullanır.
5. Route'larınızı `app/[locale]` altına taşıyın, layout'ta `setRequestLocale` çağırın ve Client Components'i `NextIntlClientProvider` ile sarın.

## Adım adım kurulum

<iframe
  src="https://ide.intlayer.org/aymericzip/next-intl-template?file=src/i18n.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Intlayer ile uygulamanızı nasıl uluslararasılaştırırsınız"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

Proje yapısı:

```bash
.
├── global.ts
├── next.config.ts
├── locales
│   ├── en
│   │  ├── common.json
│   │  └── about.json
│   ├── fr
│   │  ├── common.json
│   │  └── about.json
│   └── es
│      ├── common.json
│      └── about.json
└── src
    ├── i18n.ts
    ├── proxy.ts
    ├── app
    │   └── [locale]
    │       ├── layout.tsx
    │       ├── (home) # / (Route Group, ana sayfa kaynaklarını diğer sayfalardan ayrı tutar)
    │       │   ├── layout.tsx
    │       │   └── page.tsx
    │       └── about # /about
    │           ├── layout.tsx
    │           └── page.tsx
    └── components
        ├── ClientComponent.tsx
        └── ServerComponent.tsx
```

<Steps>
<Step number={1} title="next-intl'i yükleyin">

```bash packageManager="npm"
npm install next-intl
```

```bash packageManager="pnpm"
pnpm add next-intl
```

```bash packageManager="yarn"
yarn add next-intl
```

</Step>
<Step number={2} title="getRequestConfig ile request config'i oluşturun">

`src/i18n.ts`; locale'leri, mesaj yükleyicisini ve routing yardımcılarını barındırır. Default export'u request config'dir: next-intl, Server Components'in okuyabileceği locale'i ve mesajları almak için onu her istekte çağırır.

```tsx fileName="src/i18n.ts"
import { notFound } from "next/navigation";
import createMiddleware from "next-intl/middleware";
import { createNavigation } from "next-intl/navigation";

export const locales = ["en", "fr", "es"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export function isRTL(locale: Locale | (string & {})) {
  return /^(ar|fa|he|iw|ur|ps|sd|ug|yi|ckb|ku)(-|$)/i.test(locale);
}

// Her locale'in JSON dosyaları kendi chunk'ına dönüşür
async function loadMessages(locale: Locale) {
  const [common, home, about] = await Promise.all([
    import(`../locales/${locale}/common.json`).then((m) => m.default),
    import(`../locales/${locale}/home.json`).then((m) => m.default),
    import(`../locales/${locale}/about.json`).then((m) => m.default),
  ]);

  return { common, home, about } as const;
}

// Yerelleştirilmiş URL'ler üretir: varsayılan locale için /about, diğerleri için /fr/about
export function localizedPath(locale: string, path: string) {
  return locale === defaultLocale ? path : `/${locale}${path}`;
}

// Request config: her istekte çalışır
export default async function getRequestConfig({
  requestLocale,
}: {
  requestLocale: Promise<string | undefined>;
}) {
  const requested: Locale = ((await requestLocale) as Locale) ?? defaultLocale;

  if (!locales.includes(requested)) notFound();

  return {
    locale: requested,
    messages: await loadMessages(requested),
  };
}

export function getCookie(locale: Locale) {
  return [
    `NEXT_LOCALE=${locale}`,
    "Path=/",
    `Max-Age=${60 * 60 * 24 * 365}`, // 1 yıl
    "SameSite=Lax",
  ].join("; ");
}

const routingOptions = {
  locales,
  defaultLocale,
  localePrefix: "as-needed", // /en/about yerine /about
  // Opsiyonel: yerelleştirilmiş pathname'ler
  // pathnames: {
  //   '/': '/',
  //   '/about': {en: '/about', fr: '/a-propos', es: '/acerca-de'},
  // }
} as const;

// Locale'e duyarlı Link, redirect, usePathname ve useRouter
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routingOptions);

export const proxy = createMiddleware(routingOptions);
```

> Güncel next-intl sürümleri, `requestLocale` ve `setRequestLocale`'i Next.js'in `next/root-params` API'si lehine deprecated olarak işaretliyor. İkisi de hâlâ çalışıyor ve şablon bunları kullanıyor.

</Step>
<Step number={3} title="Plugin'i next.config.ts içinde kaydedin">

Plugin, next-intl'e request config'in nerede olduğunu söyler. Yol verilmezse `i18n/request.ts` veya `src/i18n/request.ts` dosyasını arar.

```ts fileName="next.config.ts"
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n.ts");

const nextConfig: NextConfig = {};

export default withNextIntl(nextConfig);
```

</Step>
<Step number={4} title="Locale'leri proxy.ts ile yönlendirin (createMiddleware)">

Next.js 16, `middleware.ts`'i `proxy.ts` lehine deprecated ilan eder. Dosya, `proxy` adında bir fonksiyon ya da bir default fonksiyon export etmelidir. `src/i18n.ts` dosyasından export edilen `proxy`, `createMiddleware`'den gelir. Locale'i sırasıyla URL prefix'inden, `NEXT_LOCALE` cookie'sinden, `Accept-Language` header'ından ve son olarak varsayılan locale'den alır, ardından isteği o locale'e yönlendirir. Next.js 15'te aynı kodu `middleware.ts` içine koyun.

```ts fileName="src/proxy.ts"
import { proxy } from "@/i18n";

export default proxy;

export const config = {
  // API route'larını, Next.js iç dosyalarını ve uzantılı dosyaları atla
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
```

</Step>
<Step number={5} title="[locale] layout'unu ekleyin">

Her route `app/[locale]` altında yer alır, böylece her locale kendi URL segmentini alır (`/about`, `/fr/about`). Layout, `<html>` üzerinde `lang` ve `dir` değerlerini ayarlar ve her locale'i önceden render eder.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import { isRTL, locales } from "@/i18n";

// Her locale'i build sırasında önceden render et
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // getTranslations()'a statik render sırasında hangi locale'i kullanacağını söyler
  setRequestLocale(locale);

  return (
    <html lang={locale} dir={isRTL(locale) ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
```

</Step>
<Step number={6} title="Çeviri dosyalarınızı oluşturun">

Her locale ve namespace için bir JSON dosyası; böylece her sayfa yalnızca kullandığını yükleyebilir.

<Tabs group="locale">
 <Tab value='en' label='İngilizce'>

```json fileName="locales/en/common.json"
{
  "welcome": "Welcome",
  "greeting": "Hello, world!"
}
```

 </Tab>
 <Tab value='fr' label='Fransızca'>

```json fileName="locales/fr/common.json"
{
  "welcome": "Bienvenue",
  "greeting": "Bonjour le monde!"
}
```

 </Tab>
</Tabs>

<Tabs group="locale">
 <Tab value='en' label='İngilizce'>

```json fileName="locales/en/about.json"
{
  "title": "About",
  "description": "About page description",
  "counter": {
    "label": "Counter",
    "increment": "Increment"
  }
}
```

 </Tab>
 <Tab value='fr' label='Fransızca'>

```json fileName="locales/fr/about.json"
{
  "title": "À propos",
  "description": "Description de la page À propos",
  "counter": {
    "label": "Compteur",
    "increment": "Incrémenter"
  }
}
```

 </Tab>
</Tabs>

</Step>
<Step number={7} title="NextIntlClientProvider ile yalnızca gereken mesajları gönderin">

Client Components mesajlarını `NextIntlClientProvider`'dan okur. Provider bir Server Component'ten render edildiğinde `messages` vermezseniz, mesajları request config'den alır; yani her namespace tarayıcıya gider. Bunun yerine `pick` ile bir alt küme geçin. Server Components'in provider'a ihtiyacı yoktur.

```tsx fileName="src/app/[locale]/about/layout.tsx"
import pick from "lodash/pick";
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";

export default async function AboutLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = await getMessages();

  // Yalnızca bu route'un Client Components'inin kullandığı namespace'ler
  const clientMessages = pick(messages, ["common", "about"]);

  return (
    <NextIntlClientProvider locale={locale} messages={clientMessages}>
      {children}
    </NextIntlClientProvider>
  );
}
```

</Step>
<Step number={8} title="useTranslations ve getTranslations farkı">

İki API de aynı `t` fonksiyonunu döndürür. Bileşene uygun olanı kullanın:

- `getTranslations` (`next-intl/server`'dan) async'tir. Sayfa ve layout gibi async Server Components'te, `generateMetadata` içinde ve Server Actions'ta kullanın.
- `useTranslations` (`next-intl`'den) bir hook'tur. `NextIntlClientProvider` içindeki Client Components'te ve async olmayan Server Components'te kullanın.

`getFormatter` ve `useFormatter` da aynı ayrımı izler.

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getFormatter, getTranslations } from "next-intl/server";
import ClientComponent from "@/components/ClientComponent";
import ServerComponent from "@/components/ServerComponent";

export default async function AboutPage() {
  const tAbout = await getTranslations("about");
  const tCounter = await getTranslations("about.counter");
  const format = await getFormatter();

  return (
    <main>
      <h1>{tAbout("title")}</h1>
      <ClientComponent />
      <ServerComponent
        formattedCount={format.number(0)}
        label={tCounter("label")}
        increment={tCounter("increment")}
      />
    </main>
  );
}
```

```tsx fileName="src/components/ClientComponent.tsx"
"use client";

import { useState } from "react";
import { useFormatter, useTranslations } from "next-intl";

const ClientComponent = () => {
  // NextIntlClientProvider'dan okur, iç içe bir anahtarla sınırlandırılmış
  const t = useTranslations("about.counter");
  const format = useFormatter();
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>{format.number(count)}</p>
      <button aria-label={t("label")} onClick={() => setCount((c) => c + 1)}>
        {t("increment")}
      </button>
    </div>
  );
};

export default ClientComponent;
```

```tsx fileName="src/components/ServerComponent.tsx"
// Çevrilmiş string'leri alır, bu yüzden next-intl import'una ihtiyaç duymaz
type ServerComponentProps = {
  formattedCount: string;
  label: string;
  increment: string;
};

const ServerComponent = ({
  formattedCount,
  label,
  increment,
}: ServerComponentProps) => (
  <div>
    <p>{formattedCount}</p>
    <button aria-label={label}>{increment}</button>
  </div>
);

export default ServerComponent;
```

Şablon, `ServerComponent`'e string'leri props olarak geçer. Async olmadığı için `useTranslations("about.counter")`'ı kendisi de çağırabilirdi.

</Step>
<Step number={9} title="Locale switcher ve yerelleştirilmiş linkler ekleyin" isOptional={true}>

Switcher, aynı path'in başka bir locale'deki sürümüne link verir ve seçimi `NEXT_LOCALE` cookie'sinde saklar.

```tsx fileName="src/components/LocaleSwitcher.tsx"
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { defaultLocale, getCookie, type Locale, locales } from "@/i18n";

const getLocaleLabel = (locale: Locale): string => {
  try {
    const displayNames = new Intl.DisplayNames([locale], { type: "language" });
    return displayNames.of(locale) ?? locale.toUpperCase();
  } catch {
    return locale.toUpperCase();
  }
};

export default function LocaleSwitcher() {
  const activeLocale = useLocale();
  const pathname = usePathname();

  // Temel path'i almak için locale prefix'ini kaldır
  const getBasePath = (path: string) => {
    for (const locale of locales) {
      if (path.startsWith(`/${locale}`)) {
        return path.slice(locale.length + 1) || "/";
      }
    }
    return path;
  };

  const basePath = getBasePath(pathname);

  return (
    <nav aria-label="Dil seçici">
      {(locales as readonly Locale[]).map((locale) => {
        const href =
          locale === defaultLocale ? basePath : `/${locale}${basePath}`;
        return (
          <Link
            key={locale}
            href={href}
            aria-current={locale === activeLocale ? "page" : undefined}
            onClick={() => {
              document.cookie = getCookie(locale);
            }}
          >
            {getLocaleLabel(locale)}
          </Link>
        );
      })}
    </nav>
  );
}
```

Sayfalarınızdaki linkler için `src/i18n.ts` içinde `createNavigation`'ın döndürdüğü `Link`'i kullanın. Aktif locale prefix'ini sizin yerinize ekler:

```tsx fileName="src/components/AboutLink.tsx"
import { useTranslations } from "next-intl";
import { Link } from "@/i18n";

export const AboutLink = () => {
  const t = useTranslations("about");

  return <Link href="/about">{t("title")}</Link>;
};
```

</Step>
<Step number={10} title="Server Actions içinde locale'i okuyun" isOptional={true}>

`next-intl/server`'dan gelen `getLocale`, Server Actions ve Route Handlers içinde çalışır; örneğin bir e-posta şablonu seçmek için.

```ts fileName="src/app/actions/contact.ts"
"use server";

import { getLocale } from "next-intl/server";

export async function handleContactForm(formData: FormData) {
  const locale = await getLocale();

  console.log(`İletişim formu ${locale} locale'inde alındı`);
}
```

</Step>
<Step number={11} title="Metadata, sitemap ve robots.txt'yi yerelleştirin" isOptional={true}>

Arama motorlarının çevrilmiş başlık ve açıklamalara, ayrıca sayfanın her locale sürümüne işaret eden `hreflang` alternatiflerine ihtiyacı vardır.

```tsx fileName="src/app/[locale]/about/layout.tsx"
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locales, localizedPath } from "@/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });

  const url = "/about";
  const languages = Object.fromEntries(
    locales.map((locale) => [locale, localizedPath(locale, url)])
  );

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: localizedPath(locale, url),
      languages: { ...languages, "x-default": url },
    },
  };
}

// ... 7. adımdaki AboutLayout
```

Sitemap her sayfayı bir kez listeler, locale sürümlerini de alternatif olarak verir:

```tsx fileName="src/app/sitemap.ts"
import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/i18n";

const origin = "https://example.com";

const formatterLocalizedPath = (locale: string, path: string) =>
  locale === defaultLocale ? `${origin}${path}` : `${origin}/${locale}${path}`;

// { en: "https://example.com/about", fr: "https://example.com/fr/about", ..., "x-default": ... }
const getLocalizedMap = (path: string) =>
  Object.fromEntries([
    ...locales.map((locale) => [locale, formatterLocalizedPath(locale, path)]),
    ["x-default", formatterLocalizedPath(defaultLocale, path)],
  ]);

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/about"].map((path) => ({
    url: formatterLocalizedPath(defaultLocale, path),
    lastModified: new Date(),
    alternates: { languages: getLocalizedMap(path) },
  }));
}
```

`robots.txt`, private route'ları yalnızca varsayılan locale'de değil, her locale'de engellemelidir:

```tsx fileName="src/app/robots.ts"
import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/i18n";

const origin = "https://example.com";

// /admin, /fr/admin, /es/admin
const withAllLocales = (path: string) => [
  path,
  ...locales
    .filter((locale) => locale !== defaultLocale)
    .map((locale) => `/${locale}${path}`),
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/"],
      disallow: [...withAllLocales("/dashboard"), ...withAllLocales("/admin")],
    },
    host: origin,
    sitemap: `${origin}/sitemap.xml`,
  };
}
```

</Step>
<Step number={12} title="Anahtarlarınızı tipleyin" isOptional={true}>

Anahtarlarda otomatik tamamlama ve tip hataları almak için next-intl'in `AppConfig`'ini genişletin:

```ts fileName="global.ts"
import type { locales } from "@/i18n";

type Messages = {
  common: typeof import("./locales/en/common.json");
  home: typeof import("./locales/en/home.json");
  about: typeof import("./locales/en/about.json");
};

declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof locales)[number];
    Messages: Messages;
  }
}
```

Her yeni JSON dosyası hem `loadMessages`'a hem de bu tipe eklenmelidir.

</Step>
</Steps>

## Benchmark next-intl hakkında ne söylüyor?

[Next.js benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/nextjs.md), aynı 10 sayfalı ve 10 locale'li uygulamayı her kurulumla (`next-intl` 4.14.2) build eder ve tarayıcıya gönderilen kodu ölçer.

- [Next.js benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

Temel rakamlar (gzip):

| Kurulum                          | Kütüphane boyutu | Ort. sayfa JS | Diğer locale sızıntısı | Diğer sayfa sızıntısı |
| :------------------------------- | ---------------: | ------------: | ---------------------: | --------------------: |
| Temel (i18n yok)                 |                - |      141.0 KB |                   0.0% |                  0.0% |
| `next-intl`                      |          14.7 KB |      153.6 KB |                   4.2% |                 89.8% |
| `@intlayer/next-intl` (compat)   |           8.0 KB |      148.7 KB |                   0.0% |                  0.0% |
| `next-intlayer` (yerel Intlayer) |           5.5 KB |      141.3 KB |                   0.0% |                  0.0% |

- Tüm mesajlar paylaşılan bir layout'ta yüklendiğinde, tarayıcıya gönderilen çevrilmiş içeriğin yaklaşık %89.8'i başka sayfalara aittir. Route başına bir `pick` (7. adım) bunu ortadan kaldırır, ama namespace listelerini elle güncel tutmanız gerekir.
- `next-intl` runtime'ı her sayfaya yaklaşık 14.7 KB ekler.

> Zaten next-intl kullanıyorsanız, [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/next-intl.md) compat adaptörü `useTranslations`, `getTranslations`, `useFormatter` ve `next-intl/navigation`'ı korur ve alttaki runtime'ı değiştirir. `npx intlayer init` ve tek bir `next.config.ts` plugin'i gerektirir. Benchmark'ta %0 sızıntıyla 8.0 KB ağırlığındadır.

- [`@intlayer/next-intl` compat adaptörü](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/next-intl.md)

## Sıkça Sorulan Sorular

<FAQ>

<Question title="next-intl, Next.js 16 ve proxy.ts ile çalışır mı?">

Evet. Next.js 16, `middleware.ts`'i `proxy.ts` lehine deprecated ilan eder. `createMiddleware` ile oluşturulan middleware'i `src/proxy.ts` dosyasından default export olarak ya da `proxy` adında bir fonksiyon olarak export edin ve aynı `matcher`'ı koruyun.

</Question>

<Question title="NextIntlClientProvider'a ihtiyacım var mı?">

Yalnızca `useTranslations` veya `useFormatter` gibi next-intl hook'larını çağıran Client Components için. Server Components request config'i doğrudan okur. Bir Server Component'ten `messages` prop'u olmadan render edilen provider, isteğin tüm mesajlarını iletir; bu yüzden kullandığınız namespace'lerin bir `pick`'ini geçin.

</Question>

<Question title="useTranslations mı, getTranslations mı kullanmalıyım?">

Async Server Components, `generateMetadata` ve Server Actions içinde `getTranslations`. Client Components ve async olmayan Server Components içinde `useTranslations`.

</Question>

<Question title="Bir sayfanın yalnızca ihtiyaç duyduğu mesajları nasıl yüklerim?">

JSON'unuzu namespace'lere bölün, ardından bir route'un kullandığı namespace'leri `pick` ile `NextIntlClientProvider`'a geçin. Bu olmadan benchmark, tarayıcıya gönderilen içeriğin yaklaşık %89.8'inin başka sayfalara ait olduğunu tespit etti.

</Question>

<Question title="next-intl mi, next-i18next mi?">

İkisi de App Router ile çalışır. next-intl ICU mesajlarını kullanır, next-i18next ise i18next'in formatını ve plugin'lerini. [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/next-i18next_vs_next-intl_vs_intlayer.md) karşılaştırması bundle boyutunu, tipleri ve Server Components'i ele alır.

</Question>

</FAQ>

## Daha fazlası

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/next-i18next_vs_next-intl_vs_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/next-intl_vs_intlayer-next-intl.md)
- [Next.js'te next-i18next kurulumu](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/i18n_using_next-i18next.md)
- [Next.js 16 ile Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_16.md)
- [Uluslararasılaştırma ve SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/internationalization_and_SEO.md)
- [i18n benchmark paketi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/index.md)
- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)
