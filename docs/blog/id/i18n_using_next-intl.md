---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-intl di Next.js 16: Panduan Setup App Router"
description: "Setup next-intl di Next.js 16 langkah demi langkah: getRequestConfig, routing locale dengan proxy.ts, NextIntlClientProvider, useTranslations vs getTranslations, SEO."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - i18n Next.js
  - internasionalisasi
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

# Cara setup next-intl di Next.js 16 (App Router)

`next-intl` adalah library i18n yang dibuat untuk Next.js App Router. Library ini menangani routing locale, pesan ICU, dan terjemahan di Server Components maupun Client Components.

Panduan ini memasangnya di aplikasi Next.js 16 dengan kode dari [template next-intl](https://github.com/aymericzip/next-intl-template) (Next.js 16, next-intl 4). Masih memilih library? Baca dulu [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/next-i18next_vs_next-intl_vs_intlayer.md).

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/next-i18next_vs_next-intl_vs_intlayer.md)

## Daftar Isi

<TOC/>

## Mulai cepat

1. Install package `next-intl` dari npm.
2. Buat `src/i18n.ts` berisi locale Anda, request config (`getRequestConfig`), dan helper routing.
3. Daftarkan file tersebut di `next.config.ts` dengan `createNextIntlPlugin("./src/i18n.ts")`.
4. Ekspor middleware next-intl dari `src/proxy.ts`. Next.js 16 mengganti `middleware.ts` dengan `proxy.ts`.
5. Pindahkan route Anda ke bawah `app/[locale]`, panggil `setRequestLocale` di layout, dan bungkus Client Components dengan `NextIntlClientProvider`.

## Setup langkah demi langkah

<iframe
  src="https://ide.intlayer.org/aymericzip/next-intl-template?file=src/i18n.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Cara Menginternasionalisasi aplikasi Anda menggunakan Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

Struktur proyek:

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
    │       ├── (home) # / (Route Group, menjaga resource home tetap di luar halaman lain)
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
<Step number={1} title="Install next-intl">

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
<Step number={2} title="Buat request config dengan getRequestConfig">

`src/i18n.ts` berisi locale, loader pesan, dan helper routing. Default export-nya adalah request config: next-intl memanggilnya di setiap request untuk mendapatkan locale dan pesan yang bisa dibaca Server Components.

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

// File JSON setiap locale menjadi chunk tersendiri
async function loadMessages(locale: Locale) {
  const [common, home, about] = await Promise.all([
    import(`../locales/${locale}/common.json`).then((m) => m.default),
    import(`../locales/${locale}/home.json`).then((m) => m.default),
    import(`../locales/${locale}/about.json`).then((m) => m.default),
  ]);

  return { common, home, about } as const;
}

// Membangun URL terlokalisasi: /about untuk locale default, /fr/about untuk lainnya
export function localizedPath(locale: string, path: string) {
  return locale === defaultLocale ? path : `/${locale}${path}`;
}

// Request config: dijalankan di setiap request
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
    `Max-Age=${60 * 60 * 24 * 365}`, // 1 tahun
    "SameSite=Lax",
  ].join("; ");
}

const routingOptions = {
  locales,
  defaultLocale,
  localePrefix: "as-needed", // /about alih-alih /en/about
  // Opsional: pathname terlokalisasi
  // pathnames: {
  //   '/': '/',
  //   '/about': {en: '/about', fr: '/a-propos', es: '/acerca-de'},
  // }
} as const;

// Link, redirect, usePathname dan useRouter yang sadar locale
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routingOptions);

export const proxy = createMiddleware(routingOptions);
```

> Rilis next-intl terbaru menandai `requestLocale` dan `setRequestLocale` sebagai deprecated dan menyarankan `next/root-params` dari Next.js. Keduanya masih berfungsi, dan template ini memakainya.

</Step>
<Step number={3} title="Daftarkan plugin di next.config.ts">

Plugin ini memberi tahu next-intl lokasi request config. Tanpa path, plugin akan mencari `i18n/request.ts` atau `src/i18n/request.ts`.

```ts fileName="next.config.ts"
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n.ts");

const nextConfig: NextConfig = {};

export default withNextIntl(nextConfig);
```

</Step>
<Step number={4} title="Routing locale dengan proxy.ts (createMiddleware)">

Next.js 16 menjadikan `middleware.ts` deprecated dan menggantinya dengan `proxy.ts`. File ini harus mengekspor fungsi bernama `proxy` atau default function. `proxy` yang diekspor dari `src/i18n.ts` berasal dari `createMiddleware`. Ia mengambil locale dari prefix URL, lalu dari cookie `NEXT_LOCALE`, lalu dari header `Accept-Language`, lalu locale default, dan mengarahkan request ke locale tersebut. Di Next.js 15, taruh kode yang sama di `middleware.ts`.

```ts fileName="src/proxy.ts"
import { proxy } from "@/i18n";

export default proxy;

export const config = {
  // Lewati route API, internal Next.js, dan file yang memiliki ekstensi
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
```

</Step>
<Step number={5} title="Tambahkan layout [locale]">

Setiap route berada di bawah `app/[locale]`, sehingga setiap locale mendapat segmen URL sendiri (`/about`, `/fr/about`). Layout ini mengatur `lang` dan `dir` pada `<html>` dan melakukan pre-render untuk setiap locale.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import { isRTL, locales } from "@/i18n";

// Pre-render setiap locale saat build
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

  // Memberi tahu getTranslations() locale mana yang dipakai saat rendering statis
  setRequestLocale(locale);

  return (
    <html lang={locale} dir={isRTL(locale) ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
```

</Step>
<Step number={6} title="Buat file terjemahan Anda">

Satu file JSON per locale dan per namespace, agar setiap halaman hanya memuat apa yang dipakainya.

<Tabs group="locale">
 <Tab value='en' label='Inggris'>

```json fileName="locales/en/common.json"
{
  "welcome": "Welcome",
  "greeting": "Hello, world!"
}
```

 </Tab>
 <Tab value='fr' label='Prancis'>

```json fileName="locales/fr/common.json"
{
  "welcome": "Bienvenue",
  "greeting": "Bonjour le monde!"
}
```

 </Tab>
</Tabs>

<Tabs group="locale">
 <Tab value='en' label='Inggris'>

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
 <Tab value='fr' label='Prancis'>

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
<Step number={7} title="Kirim hanya pesan yang dibutuhkan dengan NextIntlClientProvider">

Client Components membaca pesannya dari `NextIntlClientProvider`. Jika provider di-render dari Server Component dan Anda tidak mengisi `messages`, provider mengambilnya dari request config, artinya semua namespace dikirim ke browser. Sebagai gantinya, kirim sebagian saja dengan `pick`. Server Components tidak membutuhkan provider.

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

  // Hanya namespace yang dipakai Client Components di route ini
  const clientMessages = pick(messages, ["common", "about"]);

  return (
    <NextIntlClientProvider locale={locale} messages={clientMessages}>
      {children}
    </NextIntlClientProvider>
  );
}
```

</Step>
<Step number={8} title="useTranslations vs getTranslations">

Kedua API mengembalikan fungsi `t` yang sama. Pakai yang sesuai dengan komponennya:

- `getTranslations` (dari `next-intl/server`) bersifat async. Pakai di Server Components async seperti page dan layout, di `generateMetadata`, dan di Server Actions.
- `useTranslations` (dari `next-intl`) adalah hook. Pakai di Client Components di dalam `NextIntlClientProvider`, dan di Server Components yang tidak async.

`getFormatter` dan `useFormatter` mengikuti pembagian yang sama.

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
  // Membaca dari NextIntlClientProvider, dibatasi ke key bersarang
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
// Menerima string yang sudah diterjemahkan, jadi tidak perlu import next-intl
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

Template ini mengirim string sebagai props ke `ServerComponent`. Karena komponen itu tidak async, ia juga bisa memanggil `useTranslations("about.counter")` sendiri.

</Step>
<Step number={9} title="Tambahkan pemilih locale dan link terlokalisasi" isOptional={true}>

Pemilih ini menautkan ke path yang sama di locale lain dan menyimpan pilihan di cookie `NEXT_LOCALE`.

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

  // Hapus prefix locale untuk mendapatkan path dasar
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
    <nav aria-label="Pemilih bahasa">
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

Untuk link di dalam halaman Anda, gunakan `Link` yang dikembalikan oleh `createNavigation` di `src/i18n.ts`. Komponen ini menambahkan prefix locale aktif untuk Anda:

```tsx fileName="src/components/AboutLink.tsx"
import { useTranslations } from "next-intl";
import { Link } from "@/i18n";

export const AboutLink = () => {
  const t = useTranslations("about");

  return <Link href="/about">{t("title")}</Link>;
};
```

</Step>
<Step number={10} title="Baca locale di Server Actions" isOptional={true}>

`getLocale` dari `next-intl/server` berfungsi di Server Actions dan Route Handlers, misalnya untuk memilih template email.

```ts fileName="src/app/actions/contact.ts"
"use server";

import { getLocale } from "next-intl/server";

export async function handleContactForm(formData: FormData) {
  const locale = await getLocale();

  console.log(`Contact form received in locale ${locale}`);
}
```

</Step>
<Step number={11} title="Lokalkan metadata, sitemap, dan robots.txt" isOptional={true}>

Mesin pencari membutuhkan judul dan deskripsi yang diterjemahkan, ditambah alternate `hreflang` yang menunjuk ke setiap versi locale dari halaman tersebut.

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

// ... AboutLayout dari langkah 7
```

Sitemap mencantumkan setiap halaman sekali, dengan versi locale-nya sebagai alternate:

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

`robots.txt` harus memblokir route privat di setiap locale, bukan hanya di locale default:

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
<Step number={12} title="Beri tipe pada key Anda" isOptional={true}>

Perluas `AppConfig` milik next-intl untuk mendapatkan autocompletion dan error tipe pada key:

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

Setiap file JSON baru harus ditambahkan ke `loadMessages` dan ke tipe ini.

</Step>
</Steps>

## Apa kata benchmark tentang next-intl

[Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/nextjs.md) membangun aplikasi yang sama, 10 halaman dan 10 locale, dengan setiap setup (`next-intl` 4.14.2) lalu mengukur apa yang dikirim ke browser.

- [Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

Angka kunci (gzip):

| Setup                             | Ukuran library | Rata-rata JS halaman | Kebocoran locale lain | Kebocoran halaman lain |
| :-------------------------------- | -------------: | -------------------: | --------------------: | ---------------------: |
| Dasar (tanpa i18n)                |              - |             141.0 KB |                  0.0% |                   0.0% |
| `next-intl`                       |        14.7 KB |             153.6 KB |                  4.2% |                  89.8% |
| `@intlayer/next-intl` (compat)    |         8.0 KB |             148.7 KB |                  0.0% |                   0.0% |
| `next-intlayer` (Intlayer native) |         5.5 KB |             141.3 KB |                  0.0% |                   0.0% |

- Ketika semua pesan dimuat di layout bersama, sekitar 89.8% konten terjemahan yang dikirim ke browser milik halaman lain. `pick` per route (langkah 7) menghilangkannya, tetapi Anda harus memperbarui daftar namespace secara manual.
- Runtime `next-intl` menambahkan sekitar 14.7 KB ke setiap halaman.

> Jika Anda sudah memakai next-intl, adapter compat [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/next-intl.md) mempertahankan `useTranslations`, `getTranslations`, `useFormatter`, dan `next-intl/navigation`, lalu mengganti runtime di bawahnya. Adapter ini membutuhkan `npx intlayer init` dan satu plugin di `next.config.ts`. Di benchmark, bobotnya 8.0 KB dengan kebocoran 0%.

- [Adapter compat `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/next-intl.md)

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apakah next-intl berfungsi dengan Next.js 16 dan proxy.ts?">

Ya. Next.js 16 menjadikan `middleware.ts` deprecated dan menggantinya dengan `proxy.ts`. Ekspor middleware yang dibuat oleh `createMiddleware` dari `src/proxy.ts`, sebagai default export atau sebagai fungsi bernama `proxy`, dan pertahankan `matcher` yang sama.

</Question>

<Question title="Apakah saya membutuhkan NextIntlClientProvider?">

Hanya untuk Client Components yang memanggil hook next-intl seperti `useTranslations` atau `useFormatter`. Server Components membaca request config secara langsung. Jika di-render dari Server Component tanpa prop `messages`, provider meneruskan semua pesan dari request, jadi kirim hasil `pick` dari namespace yang Anda pakai.

</Question>

<Question title="Sebaiknya pakai useTranslations atau getTranslations?">

`getTranslations` di Server Components async, `generateMetadata`, dan Server Actions. `useTranslations` di Client Components dan di Server Components yang tidak async.

</Question>

<Question title="Bagaimana cara memuat hanya pesan yang dibutuhkan sebuah halaman?">

Pecah JSON Anda menjadi beberapa namespace, lalu kirim hanya namespace yang dipakai sebuah route ke `NextIntlClientProvider` dengan `pick`. Tanpa itu, benchmark menemukan bahwa sekitar 89.8% konten yang dikirim ke browser milik halaman lain.

</Question>

<Question title="next-intl atau next-i18next?">

Keduanya berfungsi dengan App Router. next-intl memakai pesan ICU, next-i18next memakai format dan plugin i18next. Perbandingan [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/next-i18next_vs_next-intl_vs_intlayer.md) membahas ukuran bundle, tipe, dan Server Components.

</Question>

</FAQ>

## Lebih lanjut

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/next-i18next_vs_next-intl_vs_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/next-intl_vs_intlayer-next-intl.md)
- [Setup next-i18next di Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/i18n_using_next-i18next.md)
- [Intlayer dengan Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md)
- [Internasionalisasi dan SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/internationalization_and_SEO.md)
- [Rangkaian benchmark i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/index.md)
- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)
