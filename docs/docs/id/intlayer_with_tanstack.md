---
createdAt: 2025-09-09
updatedAt: 2026-12-23
priority: 10
title: "TanStack Start i18n - Panduan lengkap menerjemahkan aplikasi Anda"
description: "Siapkan Intlayer di TanStack Start: parameter locale di rute, konten terjemahan yang aman untuk SSR, metadata head terlokalisasi, hreflang, dan sitemap."
keywords:
  - Internasionalisasi
  - Dokumentasi
  - Intlayer
  - TanStack Start
  - React
  - i18n
  - TypeScript
  - Routing Locale
slugs:
  - doc
  - environment
  - tanstack-start
applicationTemplate: https://github.com/aymericzip/intlayer-tanstack-start-template
applicationShowcase: https://tanstack-start.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=_XTdKVWaeqg
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Menjawab awalan dan jalur yang tidak dikenal dengan status 404 yang sebenarnya. Gunakan aturan konten sebagai ganti `contentDir` dan `compiler.output`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Membaca metadata dengan `await getIntlayer`, pengganti `getIntlayerAsync` yang sudah deprecated. Gunakan `localize` untuk link dan navigasi yang dilokalkan"
  - version: 9.8.2
    date: 2026-11-17
    changes: "Pertahankan tujuan relatif dan reducer params di LocalizedLink, abaikan klik dengan tombol pengubah di pengalih bahasa"
  - version: 9.4.0
    date: 2026-08-25
    changes: "Membandingkan resolusi statis, dinamis, dan dinamis dengan cache untuk kamus metadata pada fungsi head rute"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Perbarui penggunaan API useIntlayer Solid ke akses properti langsung"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Tambahkan perintah init"
  - version: 7.4.0
    date: 2025-12-11
    changes: "Memperkenalkan validatePrefix dan menambah langkah 14: Menangani halaman 404 dengan rute terlokalisasi."
  - version: 7.3.9
    date: 2025-12-05
    changes: "Menambah langkah 13: Mengambil locale di server actions Anda (Opsional)"
  - version: 7.2.3
    date: 2025-11-18
    changes: "Menambah langkah 13: Adaptasi Nitro"
  - version: 7.1.0
    date: 2025-11-17
    changes: "Memperbaiki default prefix dengan menambahkan fungsi getPrefix, gunakan useLocalizedNavigate, LocaleSwitcher dan LocalizedLink."
  - version: 6.5.2
    date: 2025-10-03
    changes: "Perbarui dokumen"
  - version: 5.8.1
    date: 2025-09-09
    changes: "Ditambahkan untuk TanStack Start"
author: aymericzip
---

# Terjemahkan situs web TanStack Start Anda menggunakan Intlayer

## Daftar Isi

<TOC/>

Tambahkan Intlayer ke aplikasi TanStack Start: satu URL per bahasa (`/about`, `/fr/about`), halaman dan metadata yang diterjemahkan, pengalih bahasa, dan sitemap terlokalisasi. Konten memiliki tipe TypeScript.

## Mengapa Intlayer dibandingkan alternatif?

Yang dilakukan Intlayer secara berbeda dari `react-i18next`, `use-intl`, dan `paraglide`:

<AccordionGroup>
<Accordion header="Cakupan TanStack Start penuh">

Intlayer sepenuhnya dioptimalkan untuk TanStack Start, menyediakan **perutean multibahasa**, **manajemen cookie**, **pembuatan peta situs**, **pemuatan konten dinamis**, dan semua fitur yang diperlukan untuk meningkatkan upaya internasionalisasi Anda (i18n).

</Accordion>
<Accordion header="Ukuran bundle">

Sebuah halaman hanya memuat konten yang dipakai komponennya, bukan seluruh file JSON. Ini memperkecil ukuran bundle dan halaman Anda.

</Accordion>
<Accordion header="Kemudahan Pemeliharaan">

Mencakup konten aplikasi Anda **memfasilitasi pemeliharaan** untuk aplikasi berskala besar. Anda dapat menduplikasi atau menghapus satu folder fitur tanpa beban mental untuk meninjau seluruh basis kode konten Anda. Selain itu, Intlayer **fully typed** (memiliki type safety penuh) untuk memastikan keakuratan konten Anda.

</Accordion>
<Accordion header="Agen AI">

Menempatkan konten bersama **mengurangi konteks yang diperlukan** dengan Model Bahasa Besar (LLM). Intlayer juga dilengkapi dengan serangkaian alat, seperti **CLI** untuk menguji terjemahan yang hilang, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)**, dan **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)**, untuk menjadikan pengalaman pengembang (DX) lebih lancar bagi agen AI.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)

</Accordion>
<Accordion header="Otomatisasi">

`intlayer fill` menerjemahkan konten yang belum ada, termasuk di CI/CD, dengan LLM pilihan Anda: Anda hanya membayar penyedia AI Anda. Compiler mengekstrak teks komponen, dan Intlayer Studio menerjemahkan di latar belakang:

- [platform web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

</Accordion>
<Accordion header="Performa">

Menghubungkan file JSON berukuran besar ke komponen dapat menyebabkan masalah performa dan reaktivitas. Intlayer mengoptimalkan pemuatan konten Anda pada saat build.

</Accordion>
<Accordion header="Menskalakan tanpa pengembang">

Lebih dari sekedar solusi i18n, Intlayer menyediakan **[editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)** yang dihosting sendiri dan **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)** untuk membantu Anda mengelola konten multibahasa secara **real-time**, membuat kolaborasi dengan penerjemah, copywriter, dan anggota tim lainnya menjadi lancar. Konten dapat disimpan secara lokal dan/atau jarak jauh.

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

</Accordion>
</AccordionGroup>

![Ukuran library di TanStack Start (React), gzip: 4,8 KiB untuk react-intlayer, 3,7 untuk lingui, 13,0 untuk use-intl, dan 20,0 untuk react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

Diukur pada TanStack Start ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md)). Untuk perbandingan fitur demi fitur, lihat [mengapa Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/interest_of_intlayer.md).

## Panduan Langkah-demi-Langkah untuk Mengatur Intlayer dalam Aplikasi TanStack Start

<Tabs defaultTab="video">
  <Tab label="Video" value="video">

<iframe title="Solusi i18n terbaik untuk TanStack Start? Temukan Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/_XTdKVWaeqg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="Kode" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-tanstack-start-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Cara Menginternasionalisasi aplikasi Anda menggunakan Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://tanstack-start.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo - intlayer-tanstack-start-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Lihat [Template Aplikasi](https://github.com/aymericzip/intlayer-tanstack-start-template) di GitHub.

Mulailah dari aplikasi TanStack Start yang sudah ada, atau buat aplikasi baru dengan [panduan quick start TanStack Start](https://tanstack.com/start/latest/docs/framework/react/quick-start).

<Steps>
<Step number={1} title="Penyiapan cepat dengan `intlayer init`">

Jalankan perintah `init` di root proyek Anda:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

Perintah ini mendeteksi framework dan package manager Anda, lalu:

- menginstal paket Intlayer yang sesuai dengan stack Anda
- membuat file konfigurasi `intlayer.config.ts`
- menambahkan tipe Intlayer ke `tsconfig.json` dan `.intlayer` ke `.gitignore`
- menambahkan plugin `intlayer()` ke `vite.config.ts` dan mencegah TanStack Router menganggap file `.content` sebagai route
- membungkus dokumen root dengan `IntlayerProvider`, sekaligus memindahkan route ke `{-$locale}` jika locale menjadi bagian dari URL
- mendaftarkan plugin lint dan Prettier dari Intlayer jika proyek Anda memakai ESLint, oxlint, atau Prettier

Dengan `--interactive`, perintah ini juga menanyakan bagaimana locale muncul di URL Anda dan bagaimana Anda mendeklarasikan konten, lalu memungkinkan Anda menambahkan tool opsional: terjemahan AI, workflow GitHub Actions, skill untuk agent, server MCP, ekstensi VS Code, dan Studio.

> Agent AI dan job CI tidak dapat menjawab prompt: jalankan `npx intlayer init` tanpa `--interactive`.

Perintah ini melewati apa yang sudah disiapkan, jadi aman untuk dijalankan ulang. Lihat [referensi perintah `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/init.md) untuk semua opsi dan sub-perintah.

- [Referensi perintah `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/init.md)

Jika Anda menjalankan `init`, langkah 2 hingga 4 sudah selesai: periksa file yang dihasilkan dan tambahkan locale Anda di `intlayer.config.ts`, lalu lanjutkan ke langkah 5.

</Step>
<Step number={2} title="Instal paket Intlayer">

Instal paket dengan package manager Anda:

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add vite-intlayer --dev
```

- **intlayer**

  Paket inti yang menyediakan alat internasionalisasi untuk manajemen konfigurasi, terjemahan, [deklarasi konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md), transpiler, dan [perintah CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md).

- **react-intlayer**
  Paket yang mengintegrasikan Intlayer dengan aplikasi React. Ini menyediakan context provider dan hook untuk internasionalisasi React.

- **vite-intlayer**
  Termasuk plugin Vite untuk mengintegrasikan Intlayer dengan [Vite bundler](https://vite.dev/guide/why.html#why-bundle-for-production), serta middleware untuk mendeteksi locale yang disukai pengguna, mengelola cookie, dan menangani pengalihan URL.

</Step>
<Step number={3} title="Konfigurasi proyek Anda">

### Arsitektur

Dalam arsitektur ini, semua rute terlokalisasi berada di bawah segmen rute `{-$locale}`. Pendekatan ini memastikan setiap bahasa memiliki URL khusus sekaligus memungkinkan pemberian awalan lokal otomatis, validasi, dan pengoptimalan SEO.

```bash
.
├── src
│   ├── components
│   │   ├── Header.tsx
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   └── localized-link.tsx
│   ├── hooks
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── {-$locale}
│   │   │   ├── 404.content.ts
│   │   │   ├── 404.tsx
│   │   │   ├── about.content.ts
│   │   │   ├── about.tsx
│   │   │   ├── index.content.tsx
│   │   │   ├── index.tsx
│   │   │   └── route.tsx             # Locale layout & prefix validation
│   │   ├── __root.tsx                # Root route with IntlayerProvider
│   │   └── sitemap[.]xml.ts
│   ├── router.tsx
│   └── styles.css
├── intlayer.config.ts
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### Konfigurasi

Deklarasikan bahasa aplikasi Anda:

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

import { Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

> Melalui file konfigurasi ini, Anda dapat mengatur URL yang dilokalkan, pengalihan middleware, nama cookie, lokasi dan ekstensi deklarasi konten Anda, menonaktifkan log Intlayer di konsol, dan banyak lagi. Untuk daftar lengkap parameter yang tersedia, lihat [dokumentasi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md).

- [dokumentasi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)

</Step>
<Step number={4} title="Integrasikan Intlayer dalam Konfigurasi Vite Anda">

Tambahkan plugin `intlayer()`:

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config = defineConfig({
  plugins: [
    nitro(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});

export default config;
```

> Plugin Vite `intlayer()` digunakan untuk mengintegrasikan Intlayer dengan Vite. Ini memastikan pembuatan file deklarasi konten dan memantaunya dalam mode pengembangan. Plugin ini mendefinisikan variabel lingkungan Intlayer di dalam aplikasi Vite. Selain itu, ini menyediakan alias untuk mengoptimalkan kinerja.

</Step>
<Step number={5} title="Buat Layout Root">

`useParams` membaca locale dari URL, yang mengatur `lang` dan `dir` pada `<html>` serta diteruskan ke `IntlayerProvider`:

```tsx fileName="src/routes/__root.tsx"
import {
  createRootRouteWithContext,
  getRouteApi,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { defaultLocale, getHTMLTextDir, validatePrefix } from "intlayer";
import { type ReactNode } from "react";
import { IntlayerProvider } from "react-intlayer";

const localeRoute = getRouteApi("/{-$locale}");

export const Route = createRootRouteWithContext<{}>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        content: "width=device-width, initial-scale=1",
        name: "viewport",
      },
      {
        title: "TanStack Start Starter",
      },
    ],
  }),

  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: ReactNode }) {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      <head>
        <HeadContent />
      </head>
      <body>
        <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
        <Scripts />
      </body>
    </html>
  );
}
```

</Step>
<Step number={6} title="Buat Layout Locale">

Buat layout yang menangani awalan locale dan melakukan validasi.

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { validatePrefix } from "intlayer";

export const Route = createFileRoute("/{-$locale}")({
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // Bukan locale yang dideklarasikan (`/xx`, `/concept`): jawab 404 di tempat, tanpa pengalihan
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
});
```

> Di sini, `{-$locale}` adalah parameter rute dinamis yang digantikan dengan locale saat ini. Notasi ini membuat slot bersifat opsional, memungkinkannya bekerja dengan mode perutean seperti `'prefix-no-default'` dll.

> Sadari bahwa slot ini dapat menyebabkan masalah jika Anda menggunakan beberapa segmen dinamis dalam rute yang sama (misalnya, `/{-$locale}/other-path/$anotherDynamicPath/...`).
> Untuk mode `'prefix-all'`, Anda mungkin lebih suka mengganti slot menjadi `$locale` sebagai gantinya.
> Untuk mode `'no-prefix'` atau `'search-params'`, Anda dapat menghapus slot sepenuhnya.

</Step>
<Step number={7} title="Deklarasikan Konten Anda">

Buat dan kelola deklarasi konten Anda untuk menyimpan terjemahan:

```tsx fileName="src/contents/page.content.ts"
import type { Dictionary } from "intlayer";

import { t } from "intlayer";

const appContent = {
  content: {
    links: {
      about: t({
        en: "About",
        es: "Acerca de",
        fr: "À propos",
      }),
      home: t({
        en: "Home",
        es: "Inicio",
        fr: "Accueil",
      }),
    },
    meta: {
      title: t({
        en: "Welcome to Intlayer + TanStack Router",
        es: "Bienvenido a Intlayer + TanStack Router",
        fr: "Bienvenue à Intlayer + TanStack Router",
      }),
      description: t({
        en: "This is an example of using Intlayer with TanStack Router",
        es: "Este es un ejemplo de uso de Intlayer con TanStack Router",
        fr: "Ceci est un exemple d'utilisation d'Intlayer dengan TanStack Router",
      }),
    },
  },
  key: "app",
} satisfies Dictionary;

export default appContent;
```

> Deklarasi konten Anda dapat didefinisikan di mana saja dalam aplikasi: semua file `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` proyek dibaca. Untuk membatasi di mana file tersebut dicari, gunakan [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md).

> Untuk detail lebih lanjut, lihat [dokumentasi deklarasi konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md).

- [dokumentasi deklarasi konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md)

</Step>
<Step number={8} title="Buat Komponen dan Hook yang Menyadari Locale">

Pilih salah satu dari tiga pendekatan: komponen kecil (paling ringan), `localize()` (mempertahankan tipe router) atau opsi `navigation` dari plugin (tanpa mengubah import, untuk aplikasi yang sudah ada).

<Tabs group="localized-link">
  <Tab label="Komponen" value="component">

Komponen yang menambahkan segmen `{-$locale}` dan mengisi parameter `locale`:

```tsx fileName="src/components/localized-link.tsx"
import { Link, type LinkComponentProps } from "@tanstack/react-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "react-intlayer";

type LocalizedLinkProps = Omit<LinkComponentProps, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const LocalizedLink = ({ to, locale, ...props }: LocalizedLinkProps) => {
  const { locale: currentLocale } = useLocale();
  const { localePrefix } = getPrefix(locale ?? currentLocale);

  return (
    <Link
      {...props}
      to={`/{-$locale}${to}` as LinkComponentProps["to"]}
      params={{ locale: localePrefix } as LinkComponentProps["params"]}
    />
  );
};
```

Dari kode, lokalkan tujuan dengan cara yang sama. Dengan hook di bawah, `navigate({ to: "/about" })` menuju ke `/fr/about`:

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { type NavigateOptions, useNavigate } from "@tanstack/react-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "react-intlayer";

type LocalizedNavigateOptions = Omit<NavigateOptions, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale: currentLocale } = useLocale();

  return ({ to, locale, ...options }: LocalizedNavigateOptions) =>
    navigate({
      ...options,
      to: `/{-$locale}${to}` as NavigateOptions["to"],
      params: {
        locale: getPrefix(locale ?? currentLocale).localePrefix,
      } as NavigateOptions["params"],
    });
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Bungkus `Link` dan `navigate` dari TanStack Router dengan `localize` agar keduanya bernavigasi dalam locale saat ini:

```tsx fileName="src/components/localized-link.tsx"
import { Link } from "@tanstack/react-router";
import { localize } from "react-intlayer/navigation";

export const LocalizedLink = localize(Link, { prefix: "{-$locale}" });
```

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { useLocale } from "react-intlayer";
import { localize } from "react-intlayer/navigation";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return useMemo(
    () => localize(navigate, { locale, prefix: "{-$locale}" }),
    [navigate, locale]
  );
};
```

`localize` mempertahankan tipe TanStack, dan `prefix` membuat `to` menerima rute Anda dengan atau tanpa segmen `{-$locale}`: `to="/about"` dan `to="/{-$locale}/about"` sama-sama disarankan, dan rute yang tidak dikenal menjadi error tipe. Intlayer menambahkan prefix dan mengisi parameter `locale`: `/fr/about` dalam bahasa Prancis, `/about` dalam locale default.

- Berikan `locale` untuk menautkan ke locale lain: `<LocalizedLink to="/about" locale="es" />` menautkan ke `/es/about`, dan `navigate({ to: "/about", locale: "es" })` menuju ke sana.
- Path yang dihitung saat runtime, seperti `to={pathWithoutLocale}` pada pengalih bahasa, tetap diterima dan dilokalkan.
- `prefix` adalah segmen yang memuat locale di route Anda: `"$locale"` untuk segmen wajib (mode `prefix-all`). Dalam mode `no-prefix` dan `search-params`, opsi ini diabaikan: path tetap sama, dan `search-params` menambahkan `?locale=`.
- Dengan `prefix`, `params` dan `search` tidak diperiksa terhadap tujuan. Untuk mempertahankan pemeriksaan TanStack, gunakan `localize(Link)` tanpa `prefix` dan tulis pola rutenya: `to="/{-$locale}/about"`.
- Tujuan relatif (`.`, `..`), situs lain, dan file tetap apa adanya.

> `localize` bekerja dengan komponen atau hook router apa pun (`Link` dan `NavLink` dari React Router, `Link` dan `useRouter` dari Next.js...) dan tersedia di setiap paket framework Intlayer. Untuk melokalkan dengan cara lain, berikan mapper: `localize(Link, (props, { localizeHref }) => ({ ...props, to: localizeHref(props.to) }))`.

  </Tab>
  <Tab label="Plugin" value="plugin">

Opsi `navigation` melokalkan `Link`, `Navigate`, `useNavigate` (`@tanstack/react-router`) saat build, hanya di kode Anda: import tetap sama dan `<Link to="/{-$locale}/about">` menuju ke `/fr/about`.

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { tanstackRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [
    intlayer({
      navigation: tanstackRouterNavigation({ prefix: "{-$locale}" }),
    }),
    tanstackStart(),
    viteReact(),
  ],
});
```

`prefix` adalah segmen yang memuat locale di route Anda: `{-$locale}` dalam panduan ini, `$locale` untuk segmen wajib (mode `prefix-all`). Saat startup, Intlayer memberi peringatan jika route Anda tidak cocok dengannya atau dengan `routing.mode` Anda.

Dengan plugin, link mengikuti locale saat ini. Untuk link ke locale lain, seperti pada pengalih bahasa, gunakan `localize()` dan prop `locale`-nya (tab sebelumnya).

  </Tab>
</Tabs>

#### Pendekatan mana yang harus saya pilih?

|                    | Komponen                        | `localize()`                                                          | Plugin                              |
| ------------------ | ------------------------------- | --------------------------------------------------------------------- | ----------------------------------- |
| Bobot              | paling ringan                   | sedikit overhead runtime, bundle sedikit lebih besar                  | runtime ringan, dipasang saat build |
| Type safety        | seketat tipe yang Anda tulis    | rute diperiksa, `params` dan `search` tidak diperiksa dengan `prefix` | `{-$locale}` wajib di setiap `to`   |
| Kustomisasi        | penuh, kode milik Anda          | melalui mapper                                                        | hanya opsi preset                   |
| Import yang diubah | setiap `Link` dan `useNavigate` | setiap `Link` dan `useNavigate`                                       | tidak ada                           |
| Cocok untuk        | kontrol penuh                   | kode bersih dengan tipe TanStack                                      | migrasi codebase yang sudah ada     |

</Step>
<Step number={9} title="Manfaatkan Intlayer di Halaman Anda">

> Gunakan **`useIntlayer`** secara default: ini cara yang direkomendasikan untuk membaca konten di dalam komponen, dan compiler meresolusinya ke locale yang sedang dirender. Gunakan `getIntlayer` hanya di luar pohon React: `head` rute, loader, dan server function.

Akses kamus konten Anda di seluruh aplikasi Anda:

#### Halaman Beranda Terlokalisasi

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import { useIntlayer } from "react-intlayer";

import { LocaleSwitcher } from "@/components/locale-switcher";
import { LocalizedLink } from "@/components/localized-link";
import { useLocalizedNavigate } from "@/hooks/useLocalizedNavigate";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
});

function RouteComponent() {
  const content = useIntlayer("app");
  const navigate = useLocalizedNavigate();

  return (
    <div>
      <div>
        {content.meta.title}
        <LocaleSwitcher />
        <div>
          <LocalizedLink to="/">{content.links.home}</LocalizedLink>
          <LocalizedLink to="/about">{content.links.about}</LocalizedLink>
        </div>
        <div>
          <button onClick={() => navigate({ to: "/" })}>
            {content.links.home}
          </button>
          <button onClick={() => navigate({ to: "/about" })}>
            {content.links.about}
          </button>
        </div>
      </div>
    </div>
  );
}
```

> Jika Anda ingin menggunakan konten Anda dalam atribut `string`, seperti `alt`, `title`, `href`, `aria-label`, dll., Anda dapat menggunakan nilai dari fungsi, seperti:
>
> ```tsx
> <img src={content.image.src.value} alt={content.image.value} />
> <img src={content.image.src.toString()} alt={content.image.toString()} />
> <img src={String(content.image.src)} alt={String(content.image)} />
> ```

> Untuk mempelajari lebih lanjut tentang hook `useIntlayer`, lihat [dokumentasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/react-intlayer/useIntlayer.md).

- [Dokumentasi Hook useIntlayer | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/react-intlayer/useIntlayer.md)

</Step>
<Step number={10} title="Buat Komponen Locale Switcher">

Buat komponen untuk memungkinkan pengguna mengubah bahasa:

```tsx fileName="src/components/locale-switcher.tsx"
import { useLocation } from "@tanstack/react-router";
import {
  getHTMLTextDir,
  getLocaleName,
  getPathWithoutLocale,
  Locales,
} from "intlayer";
import type { FC } from "react";
import { useLocale } from "react-intlayer";

import { LocalizedLink } from "./localized-link";

export const LocaleSwitcher: FC = () => {
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeEl) => (
        <li key={localeEl}>
          <LocalizedLink
            aria-current={localeEl === locale ? "page" : undefined}
            onClick={() => setLocale(localeEl)}
            locale={localeEl}
            to={pathWithoutLocale}
          >
            <span>
              {/* Locale - misalnya FR */}
              {localeEl}
            </span>
            <span>
              {/* Bahasa dalam Locale saat ini - misalnya Francés dengan locale saat ini diatur ke Locales.SPANISH */}
              {getLocaleName(localeEl, locale)}
            </span>
            <span dir={getHTMLTextDir(localeEl)} lang={localeEl}>
              {/* Bahasa dalam Locale-nya sendiri - misalnya Français */}
              {getLocaleName(localeEl)}
            </span>
            <span dir="ltr" lang={Locales.ENGLISH}>
              {/* Bahasa dalam Bahasa Inggris - misalnya French */}
              {getLocaleName(localeEl, Locales.ENGLISH)}
            </span>
          </LocalizedLink>
        </li>
      ))}
    </ol>
  );
};
```

> Untuk mempelajari lebih lanjut tentang hook `useLocale`, lihat [dokumentasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/react-intlayer/useLocale.md).

- [Dokumentasi Hook useLocale | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/react-intlayer/useLocale.md)

</Step>
<Step number={11} title="Manajemen Atribut HTML">

Seperti pada langkah 5, komponen root membaca locale dari URL dan mengatur `lang` serta `dir` pada `<html>`, di server maupun di client:

```tsx fileName="src/routes/__root.tsx"
const localeRoute = getRouteApi("/{-$locale}");

function RootDocument({ children }: { children: ReactNode }) {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      {/* ... */}
    </html>
  );
}
```

</Step>
<Step number={12} title="Tambahkan middleware">

Sejak v9, plugin `intlayer()` sudah menyertakan proxy. Pada URL tanpa locale, proxy membaca cookie locale, lalu bahasa browser, dan mengalihkan ke bahasa yang tepat. Gunakan `ignore` agar rute API Anda tidak tersentuh. Proxy membaca locale dari URL dan menyetel cookie locale. Jika tidak ada locale yang terdeteksi, pengguna diarahkan ke locale default.

> Perhatikan bahwa untuk menggunakan `intlayerProxy` dalam produksi, Anda perlu memindahkan paket `vite-intlayer` dari `devDependencies` ke `dependencies`.

> Untuk mematikannya, atur `routing.enableProxy` ke `false` di `intlayer.config.ts`. Mendaftarkan `intlayerProxy()` secara terpisah bersifat opsional: ini dipertahankan untuk kompatibilitas mundur dan untuk setup yang perlu mengatur urutan plugin.

- [catatan rilis v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/releases/v9.md)

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    nitro(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});
```

</Step>
<Step number={13} title="Internasionalisasi Metadata Anda">

<Tabs>

<Tab label="Resolusi statis" value="static">

`getIntlayer` menyelesaikan secara sinkron terhadap kamus **merged**, yang memegang setiap locale yang dideklarasikan. `head` tetap sinkron dan tidak ada yang diharapkan, tetapi seluruh kamus multilingua ditarik ke dalam chunk rute yang dikirim ke browser.

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  head: ({ params }) => {
    const { locale = defaultLocale } = params;
    const path = "/"; // Path untuk rute ini

    const metaContent = getIntlayer("app", locale);

    return {
      links: [
        // Link canonical: Menunjuk ke halaman terlokalisasi saat ini
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: Beritahu Google tentang semua versi terlokalisasi
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: Untuk pengguna dalam bahasa yang tidak cocok
        // Tentukan locale fallback default (biasanya bahasa utama Anda)
        {
          rel: "alternate",
          hrefLang: "x-default",
          href: getLocalizedUrl(path, defaultLocale),
        },
      ],
      meta: [
        { title: metaContent.meta.title },
        { name: "description", content: metaContent.meta.description },
      ],
    };
  },
});
```

Terbaik untuk kamus metadata kecil, beberapa locale, atau saat prototyping.

</Tab>

<Tab label="Resolusi dinamis" value="dynamic">

Dengan `await`, `getIntlayer` (tersedia mulai **v9.11**) memuat chunk per-locale dari kamus alih-alih kamus gabungan, jika `importMode`-nya `dynamic` atau `fetch`. Dengan begitu sebuah halaman hanya mengirim locale yang dirender.

Selesaikan kamus di route `loader` dan baca kembali dari `loaderData` di `head`. Loader dari rute yang cocok berjalan secara paralel, dan `staleTime: Infinity` memberi tahu TanStack Router bahwa hasil tidak pernah basi, jadi chunk per-locale diselesaikan sekali dan disajikan dari cache router setelahnya, meninggalkan `head` sinkron.

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  // Diselesaikan secara paralel dengan rute yang cocok lainnya, lepas dari jalur penting head
  loader: async ({ params }) => {
    const { locale = defaultLocale } = params;

    return { metaContent: await getIntlayer("app", locale) };
  },
  // Kamus tidak pernah berubah untuk locale tertentu: selesaikan chunk sekali
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    const { locale } = params;
    const path = "/"; // Path untuk rute ini

    return {
      links: [
        // Link canonical: Menunjuk ke halaman terlokalisasi saat ini
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: Beritahu Google tentang semua versi terlokalisasi
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: Untuk pengguna dalam bahasa yang tidak cocok
        // Tentukan locale fallback default (biasanya bahasa utama Anda)
        {
          rel: "alternate",
          hrefLang: "x-default",
          href: getLocalizedUrl(path, defaultLocale),
        },
      ],
      meta: [
        { title: loaderData?.metaContent.meta.title },
        {
          name: "description",
          content: loaderData?.metaContent.meta.description,
        },
      ],
    };
  },
});
```

> `head` dapat dipanggil sebelum loader settles, jadi `loaderData` diketik sebagai kemungkinan `undefined`. Pertahankan rantai opsional, atau kembalikan judul fallback.

Anda menyimpan chunk per-locale tanpa membayar biayanya di jalur penting head. Harganya adalah pengalaman pengembang: konten harus dithread secara eksplisit dari loader ke `head` melalui `loaderData`.

> Mengapa tidak langsung `await getIntlayer` di dalam `head`? `head` dijalankan ulang setiap kali rute cocok sehingga memicu permintaan tambahan, dan memuat chunk di jalur kritis render dokumen sehingga menurunkan **LCP**.

</Tab>

</Tabs>

#### Resolusi mana yang harus saya pilih?

|                      | Resolusi statis                   | Resolusi dinamis                         |
| -------------------- | --------------------------------- | ---------------------------------------- |
| API                  | `getIntlayer`                     | `await getIntlayer` di `loader` (v9.11+) |
| Signature `head`     | sinkron                           | sinkron, membaca `loaderData`            |
| Locale yang dikirim  | semua locale yang dideklarasikan  | hanya locale yang diminta                |
| Navigasi klien       | tidak ada yang perlu diselesaikan | disajikan dari cache router              |
| Developer experience | paling sederhana                  | konten diteruskan lewat `loaderData`     |

</Step>
<Step number={14} title="Ambil locale di server actions Anda">

Di server function dan endpoint API, `getLocale` dari `intlayer` membaca locale dari request.

Berikut adalah contoh menggunakan TanStack Start's server functions:

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createServerFn } from "@tanstack/react-start";
import {
  getRequestHeader,
  getRequestHeaders,
} from "@tanstack/react-start/server";
import { getCookie, getIntlayer, getLocale } from "intlayer";

export const getLocaleServer = createServerFn().handler(async () => {
  const locale = await getLocale({
    // Ambil cookie dari request (default: 'INTLAYER_LOCALE')
    getCookie: (name) => {
      const cookieString = getRequestHeader("cookie");

      return getCookie(name, cookieString);
    },
    // Ambil header dari request (default: 'x-intlayer-locale')
    // Fallback menggunakan negosiasi Accept-Language
    getHeader: (name) => getRequestHeader(name),
  });

  // Ambil beberapa konten menggunakan getIntlayer()
  const content = getIntlayer("app", locale);

  return { locale, content };
});
```

</Step>
<Step number={15} title="Kelola halaman tidak ditemukan">

Ketika seorang pengguna mengunjungi halaman yang tidak ada, Anda dapat menampilkan halaman tidak ditemukan yang disesuaikan dan awalan locale dapat mempengaruhi cara halaman tidak ditemukan dipicu.

#### Memahami Penanganan 404 TanStack Router dengan Awalan Locale

Route terlokalisasi membutuhkan tiga bagian:

1. **Rute 404 khusus**: Rute khusus untuk menampilkan UI 404
2. **Validasi tingkat rute**: Memvalidasi awalan locale dan menjawab 404 untuk awalan yang tidak dikenal
3. **Rute catch-all**: Menangkap setiap jalur yang tidak cocok dalam segmen locale

```tsx fileName="src/routes/{-$locale}/404.tsx"
import { createFileRoute } from "@tanstack/react-router";

// Ini membuat rute /[locale]/404 khusus
// Ini digunakan baik sebagai rute langsung maupun diimpor sebagai komponen di file lain
export const Route = createFileRoute("/{-$locale}/404")({
  component: NotFoundComponent,
});

// Diekspor secara terpisah agar `route.tsx` dapat menggunakannya sebagai `notFoundComponent`
export function NotFoundComponent() {
  return (
    <div>
      <h1>404</h1>
    </div>
  );
}
```

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { validatePrefix } from "intlayer";
import { NotFoundComponent } from "./404";

export const Route = createFileRoute("/{-$locale}")({
  // beforeLoad berjalan sebelum rute merender (di server maupun klien)
  // Ini adalah tempat yang ideal untuk memvalidasi awalan locale
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // Bukan locale yang dideklarasikan (`/xx`, `/concept`): jawab 404 di tempat, tanpa pengalihan
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
  // notFoundComponent dipanggil ketika rute anak tidak ada
  // misal, /en/non-existent-page memicu ini dalam layout /en
  notFoundComponent: NotFoundComponent,
});
```

```tsx fileName="src/routes/{-$locale}/$.tsx"
import { createFileRoute, notFound } from "@tanstack/react-router";

// Rute $ (splat/catch-all) cocok dengan jalur mana pun yang tidak cocok dengan rute lain
// misal, /en/some/deeply/nested/invalid/path
// Ini memastikan SEMUA jalur yang tidak cocok dalam suatu locale menampilkan halaman 404
// Tanpa ini, jalur dalam yang tidak cocok mungkin menampilkan halaman kosong atau kesalahan
export const Route = createFileRoute("/{-$locale}/$")({
  // `notFound()` merender `notFoundComponent` milik layout dan mengirim status 404
  loader: () => {
    throw notFound();
  },
});
```

</Step>
<Step number={16} title="Ekstrak konten komponen Anda" isOptional={true}> isOptional={true}>

Jika Anda memiliki basis kode yang ada, mengubah ribuan file bisa memakan waktu lama.

`intlayer extract` mengeluarkannya dari komponen Anda dan menulis file `.content` di sebelah masing-masing. Compiler melakukan hal yang sama di setiap build.

- [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md)
- [extractor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md)

Opsinya ada di bagian `compiler` pada `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Sisa konfigurasi Anda
  compiler: {
    /**
     * Menunjukkan apakah compiler harus diaktifkan.
     */
    enabled: true,

    /**
     * Menunjukkan apakah komponen harus disimpan setelah diubah. Dengan begitu, compiler dapat dijalankan satu kali saja untuk mengubah aplikasi, lalu dapat dihapus.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value="Perintah ekstrak">

Jalankan extractor untuk mengubah komponen Anda dan mengekstrak kontennya

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

 </Tab>
 <Tab value="Compiler Babel">

 <Tabs>
 <Tab value='intlayer >= 9'>

> Since v9, the `intlayerCompiler` is included in the `intlayer` plugin. So you don't need to add it manually.

 </Tab>
 <Tab value='intlayer < 9'>

Perbarui `vite.config.ts` Anda untuk menyertakan plugin `intlayerCompiler`:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer, intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(),
    intlayerCompiler(), // Adds the compiler plugin
  ],
});
```

 </Tab>
 </Tabs>

Build aplikasi Anda untuk mentransformasi komponen Anda dan mengekstrak konten

```bash packageManager="npm"
npm run build # Atau npm run dev
```

```bash packageManager="pnpm"
pnpm run build # Or pnpm run dev
```

```bash packageManager="yarn"
yarn build # Or yarn dev
```

```bash packageManager="bun"
bun run build # Or bun run dev
```

 </Tab>
</Tabs>

</Step>
<Step number={17} title="Pre-render & Generate Sitemap">

Intlayer dilengkapi dengan pembuat sitemap bawaan untuk membantu Anda membuat sitemap untuk aplikasi Anda dengan mudah. Ini menangani rute yang dilokalisasi dan menambahkan metadata yang diperlukan untuk mesin pencari.

> Sitemap yang dihasilkan oleh Intlayer mendukung namespace `xhtml:link` (Hreflang XML Extensions). Berbeda dengan pembuat sitemap default yang hanya menampilkan URL mentah, Intlayer secara otomatis membuat tautan dua arah yang diperlukan antara semua versi bahasa dari sebuah halaman (misalnya, `/about`, `/fr/about`, dan `/es/about`). Ini memastikan mesin pencari dengan benar mengindeks dan melayani versi bahasa yang tepat kepada audiens yang tepat.

Untuk menggunakannya, pertama-tama Anda perlu mengonfigurasi `vite.config.ts` Anda untuk mengaktifkan pre-rendering untuk rute terlokalisasi Anda dan menonaktifkan pembuatan sitemap TanStack Start default.

```typescript fileName="vite.config.ts"
import { localeFlatMap } from "intlayer";
// ... import lainnya

export const pathList = ["", "/about", "/404"];

const localizedPages = localeFlatMap(({ urlPrefix }) =>
  pathList.map((path) => ({
    path: `${urlPrefix}${path}`,
    prerender: {
      enabled: true,
    },
  }))
);

export default defineConfig({
  plugins: [
    // ... plugin lainnya
    tanstackStart({
      // ... konfigurasi lainnya
      sitemap: {
        enabled: false,
      },
      prerender: {
        enabled: true,
        crawlLinks: false,
        concurrency: 10,
      },
      pages: localizedPages,
    }),
  ],
});
```

Kemudian, buat rute `src/routes/sitemap[.]xml.ts` yang menggunakan fungsi `generateSitemap`:

```typescript fileName="src/routes/sitemap[.]xml.ts"
import { createFileRoute } from "@tanstack/react-router";
import { generateSitemap } from "intlayer";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const sitemap = generateSitemap(
          [
            { path: "/", changefreq: "daily", priority: 1.0 },
            { path: "/about", changefreq: "monthly", priority: 0.8 },
          ],
          { siteUrl: "https://example.com" }
        );

        return new Response(sitemap, {
          headers: { "Content-Type": "application/xml" },
        });
      },
    },
  },
});
```

</Step>
<Step number={18} title="Konfigurasi TypeScript">

Intlayer menggunakan module augmentation untuk mendapatkan keuntungan dari TypeScript dan membuat codebase Anda lebih kuat. Sertakan tipe yang dihasilkan untuk mendapatkan autocompletion dan error tipe pada konten Anda.

`intlayer init` melakukannya untuk Anda:

```json5 fileName="tsconfig.json"
{
  // ... konfigurasi yang sudah ada
  include: [
    // ... include yang sudah ada
    ".intlayer/**/*.ts", // Sertakan tipe yang dibuat secara otomatis
  ],
}
```

</Step>

</Steps>

### Konfigurasi Git

Folder `.intlayer` dihasilkan dari file konten Anda, jadi jangan masukkan ke Git.

`intlayer init` melakukannya untuk Anda:

```plaintext fileName=".gitignore"
# Abaikan file yang dihasilkan oleh Intlayer
.intlayer
```

## Ekstensi VS Code

Untuk meningkatkan pengalaman pengembangan Anda dengan Intlayer, Anda dapat menginstal **Intlayer VS Code Extension** resmi.

- [Instal dari VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![F12 pada useIntlayer di Home.tsx membuka file konten home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Ekstensi ini menyediakan:

- **Autocompletion** untuk kunci terjemahan.
- **Deteksi kesalahan real-time** untuk terjemahan yang hilang.
- **Pratinjau inline** dari konten yang diterjemahkan.
- **Tindakan cepat** untuk dengan mudah membuat dan memperbarui terjemahan.

Untuk detail lebih lanjut tentang cara menggunakan ekstensi, lihat [dokumentasi Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md).

- [dokumentasi Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)

## Lanjutkan Lebih Jauh

Penerjemah dapat mengedit teks langsung di aplikasi yang berjalan, atau di luar kode di Intlayer Studio:

![Editor visual: teks yang dipilih di aplikasi, dengan nilainya dalam bahasa Inggris, Prancis, dan Spanyol di panel samping](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

## Referensi Dokumentasi

- [Dokumentasi Intlayer](https://intlayer.org)
- [Dokumentasi Tanstack Start](https://tanstack.com/start/latest)
- [hook useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/react-intlayer/useIntlayer.md)
- [hook useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/react-intlayer/useLocale.md)
- [Content Declaration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md)
- [Konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apa saja solusi berbeda yang tersedia untuk menginternasionalkan aplikasi TanStack Start?">

TanStack Start tidak memiliki lapisan i18n sendiri:

- **`i18next` / `react-i18next`** dan **`react-intl`**: library dengan pemuatan JSON di runtime.
- **`Intlayer`**: konten di samping setiap komponen atau [terpusat](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/per-component_vs_centralized_i18n.md), dikompilasi saat build, dengan key bertipe, routing terlokalisasi, sitemap, terjemahan AI, editor visual, dan Intlayer Studio.

Di TanStack Start, perbedaannya ada pada routing dan server rendering: Intlayer terhubung ke router berbasis file, `head`, dan pre-rendering. Lihat [mengapa Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/interest_of_intlayer.md) dan [benchmark i18n TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md). Anda tidak perlu merakit provider, pendeteksi locale, dan sitemap secara manual.

- [mengapa Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/interest_of_intlayer.md)
- [Solusi i18n terbaik untuk TanStack Start: benchmark 2027](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md)

</Question>
<Question title="Berapa banyak i18n menambah ukuran bundle TanStack Start saya?">

Halaman tidak mengunduh teks yang tidak ditampilkannya: compiler mengganti pemanggilan `useIntlayer` dengan entri yang dipakai komponen, dan [kamus dinamis](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/index.md) memecahnya per bahasa. Di TanStack Start, library ini berukuran 4,8 KB (gzip), dibanding 13,0 KB untuk `use-intl` dan 20,0 KB untuk `react-i18next` ([benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md)). Itu jauh lebih kecil daripada setup berbasis namespace: markup yang dirender di server menyelesaikan kontennya di server, serta key dan bahasa yang tidak terpakai dibuang. Lihat [optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md) dan [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md).

- [kamus dinamis](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/index.md)
- [optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md)
- [Solusi i18n terbaik untuk TanStack Start: benchmark 2027](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md)

</Question>
<Question title="Bisakah saya bermigrasi dari react-i18next atau react-intl tanpa menulis ulang komponen?">

Ya. [Adapter compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md) menyediakan API yang sama dengan `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n`, dan `Lingui`, tetapi membaca dictionary Intlayer. Komponen Anda tetap seperti semula. Untuk beralih ke `useIntlayer` secara bertahap, ikuti [panduan migrasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration.md). Hanya import yang berubah.

- [panduan migrasi react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_react-i18next_to_intlayer.md)
- [panduan migrasi i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_i18next_to_intlayer.md)
- [adapter kompatibilitas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md)

</Question>
<Question title="Bisakah saya menyimpan file terjemahan JSON yang sudah ada?">

Ya. Arahkan [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) ke file JSON atau gettext PO Anda, dan Intlayer membaca serta menulisnya di tempat. Di v9, gunakan plugin [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md) dan [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-po.md). File `.content` juga bisa dipisah [per bahasa](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md). Dengan plugin sync JSON, file `/messages/{locale}/{namespace}.json` Anda tetap menjadi sumber kebenaran, dua arah.

- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-po.md)
- [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md)

</Question>
<Question title="Apakah saya harus memindahkan konten saya key by key?">

Tidak. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md) mengambil teks dari komponen Anda dan menulis file `.content` di sebelah masing-masing. Anda meninjau diff, bukan menyalin string satu per satu ke katalog. Langkah 16 panduan ini menjelaskannya.

[Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md) melakukan hal yang sama di setiap build. Ia memindai sumber JSX, TSX, Vue, dan Svelte pada setiap perubahan, membuat kamus, dan menjaganya tetap sinkron lewat hot module replacement, sehingga tidak ada key yang dikelola manual.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md)

Keduanya mengandalkan analisis statis: teks yang hanya ada saat runtime, seperti kode error API atau field CMS, tetap harus dideklarasikan. Di codebase besar, compiler juga membutuhkan beberapa anotasi untuk membedakan teks yang terlihat dari logika seperti `className="active"`. Dengan [perintah extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md), Anda meninjau hasilnya.

- [Perintah extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md)

</Question>
<Question title="Apa tooling editor dan agen AI yang tersedia?">

Lima bagian, semuanya opsional:

- **[Ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)**: lompat dari kunci `useIntlayer` ke file konten yang mendeklarasikannya, ekstrak konten dari komponen, dan jalankan build, fill, test, push dan pull dari command palette atau tab Intlayer.
- **[Server LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)**: pengalaman yang sama di editor mana pun yang mendukung LSP, dengan go to definition, hover preview dari nilai terjemahan, autocompletion kunci, dan peringatan ketika kunci tidak dideklarasikan. Ini juga menyelesaikan panggilan `i18next`, `react-i18next`, `next-intl` dan `use-intl`. Tersedia juga find all references dan peringatan saat sebuah key tidak dideklarasikan di mana pun, yang membantu selama migrasi.
- **[Server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)**: mengekspos dokumentasi Intlayer dan CLI ke Cursor, VS Code, Claude Desktop, Claude Code dan ChatGPT. Dengan begitu asisten menjawab dari dokumentasi terbaru alih-alih menebak, dan bisa menjalankan sendiri perintah seperti `intlayer fill`.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)**: keahlian terfokus seperti `intlayer-config`, `intlayer-cli` dan `intlayer-content`. Ada juga satu skill per framework, dan skill ini mengajarkan agen setup routing Anda serta tipe node konten.
- **[Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/eslint.md)**: aturan `no-raw-text` menandai string hardcoded. Aturan lain memeriksa key kamus statis dan konten yang tidak terpakai.

</Question>
<Question title="Apakah Intlayer mendukung server side rendering dan prerender di TanStack Start?">

Ya. Konten diselesaikan selama SSR, dan langkah 17 melakukan pre-render satu dokumen statis per route terlokalisasi, beserta sitemap terlokalisasi. Opsi `prerender` diatur di `vite.config.ts`, dan sitemap berasal dari tabel route yang sama.

</Question>
<Question title="Bagaimana cara menambahkan tag hreflang dan sitemap terlokalisasi?">

Fungsi `generateSitemap`, di route `src/routes/sitemap[.]xml.ts`, menambahkan entri `xhtml:link` yang menghubungkan versi bahasa setiap halaman (langkah 17). Untuk metadata `head`, lihat langkah 13. Daftar URL biasa tidak melakukannya, dan lewat tautan inilah mesin pencari mengindeks versi yang tepat untuk setiap audiens.

</Question>
<Question title="Apakah saya harus mencantumkan locale di URL?">

Tidak. `routing.mode` menerima `"prefix-no-default"` (default: `/about` dan `/fr/about`), `"prefix-all"`, `"no-prefix"`, dan `"search-params"`. Setiap bahasa juga bisa memiliki [domainnya sendiri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/custom_domains.md). Apa pun pilihannya, `getMultilingualUrls` membuat tautan `hreflang`. Lihat [konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md). `prefix-all` menghasilkan `/en/about`, `search-params` menghasilkan `/about?locale=fr`, dan `no-prefix` menentukan bahasa dari cookie, header, atau domain. `routing.domains` memetakan bahasa ke domainnya. Di semua mode, locale disimpan dalam cookie.

- [referensi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)

</Question>
<Question title="Bagaimana cara membuat pengalih bahasa yang mempertahankan rute saat ini?">

`useLocale` memberikan locale saat ini, locale yang tersedia, dan `setLocale`, yang menyimpan pilihan. `LocalizedLink` dengan prop `locale` menaut ke halaman saat ini dalam bahasa tersebut (langkah 10). Pengguna tetap di halaman yang sama, bukan diarahkan ke beranda.

</Question>
<Question title="Bagaimana cara menangani halaman 404 pada rute terlokalisasi?">

Dijelaskan di langkah 15. `validatePrefix` memberi tahu apakah segmen locale adalah locale yang dideklarasikan, sehingga `/xx/about` mengembalikan 404 sungguhan. Tanpanya, prefiks tak dikenal tetap diproses dan mesin pencari mengindeks halaman duplikat.

</Question>
<Question title="Bagaimana cara menerjemahkan aplikasi TanStack Start secara otomatis dengan AI?">

Jalankan [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/fill.md). Perintah ini menerjemahkan konten yang belum ada dengan penyedia AI dan API key Anda sendiri. Di [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/CI_CD.md), tambahkan `--git-diff` untuk menerjemahkan hanya yang berubah di branch. Dengan begitu, proses CI tetap murah.

- [perintah fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/fill.md)
- [Integrasi CI/CD Intlayer untuk terjemahan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/CI_CD.md)

</Question>
<Question title="Apakah Intlayer mendukung bentuk jamak, gender dan rich text?">

Ya: [bentuk jamak (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/plurial.md), [konten berbasis gender](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/gender.md), kondisi, [penyisipan (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/markdown.md), dan [formatter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/formatters.md).

- [bentuk jamak (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/plurial.md)
- [konten berbasis gender](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/gender.md)
- [penyisipan (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/markdown.md)
- [formatter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/formatters.md)

</Question>
<Question title="Bagaimana penerjemah dapat mengedit konten tanpa menyentuh kode?">

Di [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md), mereka mengklik teks di aplikasi yang sedang berjalan, dan perubahannya ditulis ke file konten Anda. Di [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md), konten dikelola di luar kode, dan [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/live-sync.md) memperbarui aplikasi tanpa deployment. Anda dapat meng-host editor visual di infrastruktur Anda sendiri.

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

</Question>
<Question title="Berapa biaya dari visual editor? Apakah berlebihan jika saya tidak membutuhkannya?">

[Visual editor Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md) memiliki **biaya nol** pada aplikasi Anda jika tidak disiapkan. Logika tambahan hanya dimuat jika diaktifkan secara eksplisit dan dibutuhkan.

- [Visual editor Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)

Bahkan jika diaktifkan, bebannya sangat ringan (+5 KB, dimuat secara dinamis hanya saat diaktifkan) karena sebagian besar logika ditangani oleh server editor di [studio.intlayer.org](https://studio.intlayer.org) atau melalui paket `intlayer-editor`. Jika Anda hanya memerlukan solusi terjemahan sederhana tanpa pengeditan visual, Intlayer tidak menambahkan overhead apa pun ke aplikasi Anda.

</Question>
<Question title="Apakah Intlayer gratis dan open source?">

Ya, dengan lisensi Apache 2.0, termasuk untuk proyek komersial. Ini mencakup library, CLI, compiler, dan editor visual. Intlayer Studio versi hosted adalah layanan berbayar opsional, dan Anda bisa [menghostingnya sendiri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md).

- [di-host sendiri (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md)

</Question>

</FAQ>
