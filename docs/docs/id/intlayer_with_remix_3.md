---
createdAt: 2026-09-09
updatedAt: 2026-12-26
priority: 9
title: "Remix 3 i18n - Panduan Lengkap Menerjemahkan Aplikasi Anda"
description: "Siapkan Intlayer di Remix 3: deteksi locale di middleware router, handler rute dan view terjemahan, serta URL terlokalisasi."
keywords:
  - Internasionalisasi
  - Dokumentasi
  - Intlayer
  - Remix 3
  - Remix
  - JavaScript
  - TypeScript
  - Standar Web
slugs:
  - doc
  - environment
  - remix-3
applicationTemplate: https://github.com/aymericzip/intlayer-remix-3-template
applicationShowcase: https://remix-3.intlayer.org
history:
  - version: 9.12.0
    date: 2026-12-12
    changes: "Tambahkan link yang dilokalkan: `localizeHref`, `localize(redirect)`, dan runtime JSX `remix-intlayer`"
  - version: 9.5.5
    date: 2026-09-19
    changes: "Menggunakan middleware dan hook remix-intlayer"
  - version: 9.5.0
    date: 2026-09-09
    changes: "Dokumentasi awal untuk Remix 3"
author: aymericzip
---

# Terjemahkan Situs Web Remix 3 Anda Menggunakan Intlayer

Siapkan i18n di aplikasi **Remix 3** dengan **Intlayer**: perutean sadar lokal, deklarasi konten yang type-safe, dan komponen JSX yang dirender di server, pada Node.js, Bun, Deno, dan Cloudflare Workers.

## Apa itu Remix 3?

**Remix 3** adalah **framework web yang dapat disusun, tidak bergantung pada runtime, dan dibangun sepenuhnya di atas standar web**. Ia tidak terikat pada bundler atau API server proprieter, dan didistribusikan sebagai paket bertujuan tunggal:

- **`remix/fetch-router`** (atau `remix/router`): Perutean ringan yang mematuhi standar dan dibangun di atas Fetch API (`Request` dan `Response`).
- **`remix/component`**: Model komponen JSX (`jsxImportSource: "remix/component"`). Sebuah komponen adalah fungsi setup yang mengembalikan fungsi render, menerima props melalui handle bertipe.
- **`remix/middleware/render`**: Memasang `context.render(<Page />)` pada setiap permintaan, mengalirkan (streaming) pohon JSX ke HTML `Response`.
- **`remix/node-fetch-server`**: Adapter server untuk Node.js dengan dukungan bawaan untuk Bun, Deno, dan runtime edge.
- **`remix/cookie`**: Penguraian dan serialisasi cookie yang ditandatangani secara kriptografis.

**`remix-intlayer`** menambahkan middleware lokal serta hook `useIntlayer` / `useDictionary` / `useLocale` milik `react-intlayer`, yang terikat pada konteks permintaan Remix. Dengan **Intlayer**, Anda mendapat keamanan saat kompilasi, terjemahan otomatis AI, rendering server tanpa beban tambahan, dan perutean lokal.

## Daftar Isi

<TOC/>

## Mengapa Memilih Intlayer Dibandingkan Alternatif Lain?

Dibandingkan `i18next` atau loader terjemahan buatan sendiri, Intlayer menawarkan:

<AccordionGroup>
<Accordion header="Cakupan Penuh Remix 3 & Standar Web">

`remix-intlayer` terpasang pada router Fetch Remix 3 sebagai middleware berbasis standar web (`Request`, `Response`, `Headers`, `URL`). Ia membaca lokal dari path URL, cookie, atau header `Accept-Language` dan menyediakannya bagi handler, tampilan, dan komponen `remix/component`, tanpa perlu diteruskan manual atau mengunci Anda pada satu runtime.

</Accordion>
<Accordion header="Deklarasi Konten yang Aman Secara Tipe">

Tidak ada key JSON longgar atau crash saat runtime akibat key hilang. TypeScript memeriksa setiap lokal yang dideklarasikan dan memperingatkan saat build bila terjemahan hilang atau tidak valid.

![Error TypeScript di home.content.ts: terjemahan en hilang](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

</Accordion>
<Accordion header="Nol Overhead Bundle di Server">

Remix 3 merender JSX di server dan men-stream HTML, sehingga hanya teks lokal yang diminta yang sampai ke output. Bundle hidrasi atau katalog terjemahan tidak diperlukan kecuali komponen ditandai sebagai `clientEntry`.

</Accordion>
<Accordion header="Siap untuk Agen AI & Otomasi">

Deklarasi konten (`.content.ts`) berada di samping logika rute Anda, sehingga mengurangi konteks yang dibutuhkan Large Language Model (LLM). `intlayer fill` dan `intlayer test` mengotomatiskan terjemahan di CI/CD, dengan biaya penyedia AI Anda sendiri.

</Accordion>
<Accordion header="Editor Visual & Intlayer Studio">

[Editor Visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md) mandiri dan [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md) memungkinkan editor non-teknis, penerjemah, dan copywriter memperbarui konten tanpa menerapkan ulang kode.

![Editor visual: teks yang dipilih di aplikasi, dengan nilainya dalam bahasa Inggris, Prancis, dan Spanyol di panel samping](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [Editor Visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Panduan Langkah demi Langkah

<Tabs defaultTab="code">
  <Tab label="Kode" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-remix-3-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Cara Menginternasionalkan Aplikasi Anda Menggunakan Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://remix-3.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo Template Remix 3 Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Lihat [Template Aplikasi](https://github.com/aymericzip/intlayer-remix-3-template) di GitHub.

<Steps>
<Step number={1} title="Instal Dependensi">

Instal `intlayer`, `remix-intlayer`, dan `remix` (versi 3) menggunakan pengelola paket pilihan Anda:

```bash packageManager="npm"
npm install intlayer remix-intlayer remix
```

```bash packageManager="pnpm"
pnpm add intlayer remix-intlayer remix
```

```bash packageManager="yarn"
yarn add intlayer remix-intlayer remix
```

```bash packageManager="bun"
bun add intlayer remix-intlayer remix
```

- **`intlayer`**: Mesin inti internasionalisasi yang menyediakan manajemen konfigurasi, deklarasi kamus (`t()`, `Dictionary`), alat CLI, dan penerjemah runtime.
- **`remix-intlayer`**: Integrasi Remix 3: middleware perute `intlayer()` yang menyelesaikan lokal setiap permintaan, dan hook `useIntlayer`, `useDictionary`, dan `useLocale` yang membacanya di mana pun setelahnya.
- **`remix`**: Paket kerangka kerja terpadu Remix 3 yang mengekspor `remix/router`, `remix/routes`, `remix/component`, `remix/middleware/render`, dan `remix/node-fetch-server`.

</Step>
<Step number={2} title="Konfigurasikan Intlayer">

### Arsitektur

`intlayer()` didaftarkan di `createRouter()` sebelum `render()`. Ia menghapus prefiks lokal sebelum router mencocokkan, sehingga `src/routes.ts` mendeklarasikan tiap rute sekali, tanpa segmen `:locale`. Sisa permintaan berjalan dalam cakupan `AsyncLocalStorage`, sehingga `useIntlayer` / `useLocale` membaca lokal tanpa argumen. Deklarasi konten berada di samping tampilan Anda di `src/`:

```bash
.
├── src
│   ├── home.content.ts               # Home page content declaration
│   ├── router.tsx                    # createRouter() with the intlayer() and render() middleware
│   ├── routes.ts                     # Type-safe routes, declared once without locale segment
│   ├── server.ts                     # fetch handler (Node.js, Bun, Deno, Cloudflare Workers)
│   └── views
│       ├── document.tsx              # HTML shell setting <html lang dir> from the locale
│       └── home.tsx                  # Localized page using useIntlayer / useLocale
├── intlayer.config.ts
├── package.json
└── tsconfig.json
```

### Konfigurasi

Buat file `intlayer.config.ts` di root proyek Anda untuk mendeklarasikan bahasa yang didukung dan pengaturan internasionalisasi:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.INDONESIAN,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.mjs" codeFormat="esm"
import { Locales } from "intlayer";

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.INDONESIAN,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.cjs" codeFormat="commonjs"
const { Locales } = require("intlayer");

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.INDONESIAN,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

module.exports = config;
```

> Untuk pengaturan konfigurasi tambahan, silakan merujuk ke [dokumentasi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md).

- [dokumentasi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)

</Step>
<Step number={3} title="Deklarasikan Konten Multibahasa Anda">

Deklarasikan konten lokal Anda dalam file `.content.ts`:

```typescript fileName="src/home.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      id: "Selamat datang di Remix 3",
      en: "Welcome to Remix 3",
      fr: "Bienvenue sur Remix 3",
      es: "Bienvenido a Remix 3",
    }),
    description: t({
      id: "Aplikasi modular berbasis standar web dengan dukungan i18n bawaan.",
      en: "A composable, web-standard application with native i18n.",
      fr: "Une application composable basée sur les standards web avec i18n native.",
      es: "Una aplicación componible basada en estándares web con i18n nativa.",
    }),
    switchLanguage: t({
      id: "Ganti bahasa:",
      en: "Switch language:",
      fr: "Changer de langue :",
      es: "Cambiar idioma:",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

> Intlayer juga mendukung format JSON, YAML, dan CommonJS. Lihat [Dokumentasi Deklarasi Konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md).

- [Dokumentasi Deklarasi Konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md)

![F12 pada useIntlayer di Home.tsx membuka file konten home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

</Step>
<Step number={4} title="Bangun Kamus Intlayer">

Kompilasi definisi kamus untuk menghasilkan tipe TypeScript dan registri runtime:

```bash packageManager="npm"
npx intlayer build
```

```bash packageManager="pnpm"
pnpm dlx intlayer build
```

```bash packageManager="yarn"
yarn dlx intlayer build
```

```bash packageManager="bun"
bun x intlayer build
```

Ini mengompilasi konten Anda ke dalam direktori artefak `.intlayer`, memungkinkan pelengkapan otomatis TypeScript penuh dan pencarian kamus yang cepat.

</Step>
<Step number={5} title="Tambahkan Middleware Intlayer">

Remix 3 menyediakan pipa middleware yang dapat disusun melalui `createRouter({ middleware: [...] })`.

`remix-intlayer` menyediakan middleware `intlayer()`, padanan Remix untuk proxy `next-intlayer` dan `vite-intlayer`. Untuk setiap permintaan masuk, ia:

1. **Merutekan lokal**, mengikuti `routing.mode` (bawaan `prefix-no-default`). URL tanpa prefiks lokal dialihkan ke URL terlokalisasi dari lokal yang terdeteksi (cookie penyimpanan `INTLAYER_LOCALE` atau header kustom `x-intlayer-locale`, lalu negosiasi standar `Accept-Language`, lalu `defaultLocale` Anda) kecuali lokal tersebut tidak memerlukan prefiks. URL berprefiks seperti `/fr/about` dilayani **dari rute `/about`** dalam bahasa Prancis, `/en/about` dialihkan ke `/about`, dan aturan `routing.rewrite` diterapkan dua arah (`/fr/about` → `/fr/a-propos`). Dalam mode `search-params`, URL membawa lokal sebagai `?locale=`. Aset statis dan, pada penyiapan `routing.domains`, domain lokal ditangani seperti pada integrasi lain.
2. **Menentukan lokal** di konteks permintaan Remix sebagai `context.intlayer` (atau `context.get(Intlayer)`), dengan `locale`, `defaultLocale`, dan `availableLocales`.
3. **Menyimpan lokal** melalui cookie / header yang dikonfigurasi, sehingga permintaan berikutnya menentukan lokal yang sama.

Karena itu rute dideklarasikan sekali, tanpa segmen `:locale`, di semua mode perutean. Sisa permintaan berjalan dalam cakupan `AsyncLocalStorage` yang terikat pada konteks permintaan, sehingga hook membaca lokal tanpa argumen di penangan rute, tampilan, dan komponen `remix/component`:

```typescript
import { useIntlayer, useLocale } from "remix-intlayer";

// Di mana saja setelah middleware
const { locale, availableLocales } = useLocale();
const { title } = useIntlayer("home");
```

`useIntlayer("home", "fr")` atau `useIntlayer("faq", { item: 2 })` mengganti lokal permintaan untuk satu panggilan, dan `useDictionary(homeContent)` membaca kamus yang diimpor alih-alih kunci. Di luar permintaan, hook kembali ke lokal default.

> Middleware juga menyiapkan kamus Intlayer saat server dimulai, sehingga `intlayer build` yang terlewat tidak membiarkan registri kosong.

> Atur `routing.enableProxy: false` di `intlayer.config.ts` untuk hanya mempertahankan resolusi locale dan menangani routing sendiri. `intlayer({ ignore })` membiarkan permintaan yang cocok tidak tersentuh (misalnya prefiks API), dan `intlayer({ isDevServer })` mengontrol apakah locale yang tersimpan menentukan redirect dalam mode otomatis default `enableProxy`.

</Step>
<Step number={6} title="Definisikan Rute yang Aman Secara Tipe">

Definisikan rute aplikasi dengan `route()` dari `remix/routes`. Deklarasikan sekali, tanpa segmen lokal. Middleware melayani semua bahasa dari rute tersebut:

```typescript fileName="src/routes.ts" codeFormat={["typescript", "esm"]}
import { route } from "remix/routes";

export const routes = route({
  home: "/",
});
```

`route()` memberi pembuatan URL yang type-safe di seluruh aplikasi, dan `getLocalizedPath` menerapkan mode perutean padanya:

```typescript
import { getLocalizedPath } from "intlayer";

routes.home.href(); // "/"
getLocalizedPath(routes.home.href(), "fr"); // "/fr"
getLocalizedPath(routes.home.href(), "en"); // "/" (default locale)
```

</Step>
<Step number={7} title="Render Halaman Terlokalisasi dengan JSX">

Remix 3 menggunakan `remix/component` untuk komponen JSX. Sebuah komponen adalah **fungsi setup** yang mengembalikan **fungsi render**. Props diteruskan melalui `handle` yang bertipe (misalnya, `handle.props.locale`):

Mulailah dengan shell `Document` bersama yang menyetel atribut `<html lang="..." dir="...">` dari lokal yang diselesaikan oleh middleware:

```tsx fileName="src/views/document.tsx" codeFormat={["typescript", "esm"]}
import { getHTMLTextDir } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, RemixNode } from "remix/component";

type DocumentProps = {
  title: string;
  children?: RemixNode;
};

export const Document = (handle: Handle<DocumentProps>) => () => {
  const { title, children } = handle.props;
  const { locale } = useLocale();

  return (
    <html lang={locale} dir={getHTMLTextDir(locale)}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
      </head>
      <body>{children}</body>
    </html>
  );
};
```

Kemudian buat halaman beranda. Halaman ini membaca kamus yang dilokalkan dengan `useIntlayer` dan merender pengalih bahasa dari prop `pathname`, yang diteruskan router pada langkah 8:

```tsx fileName="src/views/home.tsx" codeFormat={["typescript", "esm"]}
import { getLocaleName, getLocalizedUrl, getPathWithoutLocale } from "intlayer";
import { useIntlayer, useLocale } from "remix-intlayer";
import type { Handle } from "remix/component";
import { Document } from "./document";

export const HomePage = (handle: Handle<{ pathname: string }>) => () => {
  const { locale, availableLocales } = useLocale();
  const home = useIntlayer("home");
  const pathWithoutLocale = getPathWithoutLocale(handle.props.pathname);

  return (
    <Document title={home.title}>
      <header>
        <nav aria-label="Languages">
          <span>{home.switchLanguage}</span>
          <ul>
            {availableLocales.map((localeItem) => {
              const isActive = localeItem === locale;

              return (
                <li key={localeItem} class="p-1">
                  <a
                    href={getLocalizedUrl(pathWithoutLocale, localeItem)}
                    hreflang={localeItem}
                    class={isActive ? "active" : undefined}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {getLocaleName(localeItem, locale)}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>
      <main>
        <h1>{home.title}</h1>
        <p>{home.description}</p>
      </main>
    </Document>
  );
};
```

> Remix JSX bukanlah React: `class` ditulis apa adanya (`className` juga diterima), dan render ulang dipicu secara eksplisit dengan `handle.update()`. Nilai yang diinterpolasi otomatis lolos (escaped). Hook Intlayer adalah fungsi biasa yang membaca cakupan permintaan, sehingga dapat dipanggil dari fungsi setup atau fungsi render.

</Step>
<Step number={8} title="Hubungkan Router dan Server">

Buat `src/router.tsx` untuk mendaftarkan middleware dan menentukan aksi rute. Gunakan `remix/middleware/render` untuk memasang utilitas `context.render()`, dan teruskan komponen JSX Anda secara langsung:

```tsx fileName="src/router.tsx" codeFormat={["typescript", "esm"]}
import { intlayer } from "remix-intlayer";
import { render } from "remix/middleware/render";
import { createRouter } from "remix/router";
import { routes } from "./routes";
import { HomePage } from "./views/home";

// 1. Initialize router with Intlayer + render middleware
export const router = createRouter({
  middleware: [intlayer(), render()],
});

// 2. Map route handlers: `/`, `/fr`, `/es`… → `home`
router.map(routes, {
  actions: {
    home(context) {
      return context.render(<HomePage pathname={context.url.pathname} />);
    },
  },
});
```

> `context.render` menerima `ResponseInit` opsional sebagai argumen kedua, mis. `context.render(<NotFoundPage />, { status: 404 })`. Lokal yang diselesaikan tetap dapat dijangkau dari penangan sebagai `context.intlayer.locale`, misalnya untuk membangun respons `Response.json`.

Sekarang hubungkan `src/server.ts` menggunakan `remix/node-fetch-server` untuk Node.js (atau ekspor handler `fetch` secara langsung untuk Bun, Deno, atau Cloudflare Workers):

```typescript fileName="src/server.ts" codeFormat={["typescript", "esm"]}
import * as http from "node:http";
import { createRequestListener } from "remix/node-fetch-server";
import { router } from "./router";

const PORT = Number(process.env.PORT || 3000);

// Server HTTP Node.js
if (!process.versions.bun) {
  const server = http.createServer(
    createRequestListener((request) => router.fetch(request))
  );

  server.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
  });
}

// Ekspor Bun / Deno / Cloudflare Workers
export default {
  port: PORT,
  fetch(request: Request) {
    return router.fetch(request);
  },
};
```

</Step>
<Step number={9} title="Tautan Internasionalisasi" isOptional={true}>

Middleware mengalihkan pengunjung Prancis dari `/about` ke `/fr/about`. Tautkan langsung ke URL yang dilokalkan: Anda menghemat redirect dan mesin pencari mendapat URL yang benar. Komponen ini melokalkan `href`-nya untuk locale request:

```tsx fileName="src/views/localized-link.tsx" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, Props } from "remix/component";

export const LocalizedLink =
  (handle: Handle<Props<"a"> & { href: string }>) => () => {
    const { locale } = useLocale();

    return (
      <a {...handle.props} href={localizeHref(handle.props.href, locale)} />
    );
  };
```

Link eksternal, path relatif (`#faq`, `../`) dan file (`/logo.png`) tetap apa adanya.

<Tabs group="localized-link">
  <Tab label="Komponen" value="component">

Di route handler, lokalkan redirect dengan cara yang sama. Dengan fungsi di bawah, `localizedRedirect("/about")` mengalihkan ke `/fr/about`:

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = (
  location: string,
  init?: ResponseInit | number
) => {
  const { locale } = useLocale();

  return redirect(localizeHref(location, locale), init);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Di route handler, bungkus `redirect` (`remix/response/redirect`) dengan `localize`: `localizedRedirect("/about")` mengalihkan ke `/fr/about`.

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localize } from "remix-intlayer/navigation";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = localize(redirect);
```

- Berikan `locale` untuk mengalihkan ke locale lain: `localize(redirect, { locale: "es" })("/about")` mengalihkan ke `/es/about`.

  </Tab>
  <Tab label="Plugin" value="plugin">

Gunakan `remix-intlayer` sebagai sumber import JSX, bukan `remix/component`: elemen `<a>` di view Anda dilokalkan saat dirender, tanpa `LocalizedLink`, dan `<a href="/about">` menuju ke `/fr/about`.

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "remix-intlayer"
  }
}
```

Dengan plugin, link mengikuti locale request. Link ke locale lain, seperti pada pengalih bahasa, menyebutkannya dengan `hreflang`: `<a href="/about" hreflang="es">` menuju ke `/es/about`. Untuk redirect, gunakan `localize(redirect)` (tab sebelumnya).

  </Tab>
</Tabs>

</Step>
<Step number={10} title="Audit dan Isi Terjemahan Otomatis">

Intlayer menyediakan CLI untuk mengaudit terjemahan yang hilang dan mengisinya secara otomatis menggunakan AI:

```bash packageManager="npm"
# Audit terjemahan yang hilang
npx intlayer test

# Isi terjemahan yang hilang menggunakan AI
npx intlayer fill
```

```bash packageManager="pnpm"
# Audit terjemahan yang hilang
pnpm dlx intlayer test

# Isi terjemahan yang hilang menggunakan AI
pnpm dlx intlayer fill
```

```bash packageManager="yarn"
# Audit terjemahan yang hilang
yarn dlx intlayer test

# Isi terjemahan yang hilang menggunakan AI
yarn dlx intlayer fill
```

```bash packageManager="bun"
# Audit terjemahan yang hilang
bun x intlayer test

# Isi terjemahan yang hilang menggunakan AI
bun x intlayer fill
```

</Step>
</Steps>

## Konfigurasi TypeScript

Konfigurasikan `tsconfig.json` untuk mengarahkan JSX ke runtime `remix/component` dan menyertakan tipe `.intlayer` yang dihasilkan:

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "moduleResolution": "Bundler",
    "module": "ESNext",
    "target": "ESNext",
    "jsx": "react-jsx",
    "jsxImportSource": "remix/component",
    "skipLibCheck": true,
    "strict": true
  },
  "include": ["src/**/*", ".intlayer/**/*.ts"]
}
```

> `jsxImportSource: "remix/component"` adalah apa yang membuat `<HomePage />` diselesaikan ke `createElement` milik Remix dan bukan React. Tidak ada runtime React yang dimuat.

## Kesimpulan

Remix 3 dan Intlayer memberi Anda stack yang ramping, bertipe penuh, portabel antar runtime, dan dibangun di atas standar web terbuka, dari halaman pemasaran terlokalisasi hingga layanan terdistribusi global yang dirender di edge.

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bagaimana cara mendeteksi bahasa user di Remix 3?">

Daftarkan `intlayer()` di `createRouter()`, sebelum `render()`. Dalam routing mode default, prefix URL dipakai lebih dulu. Tanpa prefix, locale dibaca dari yang tersimpan (cookie `INTLAYER_LOCALE` atau header `x-intlayer-locale`), lalu `Accept-Language`, lalu `defaultLocale` Anda. Baca hasilnya dengan `useLocale()` di mana saja dalam request, atau sebagai `context.intlayer.locale` di handler.

</Question>

<Question title="Bagaimana cara menambahkan tag hreflang ke aplikasi Remix 3?">

Render satu `<link rel="alternate">` per locale di `<head>` komponen document Anda. `getMultilingualUrls` dari `intlayer` mengembalikan URL yang dilokalkan dari sebuah path untuk setiap locale yang dideklarasikan:

```tsx
{
  Object.entries(getMultilingualUrls(pathWithoutLocale)).map(([lang, url]) => (
    <link rel="alternate" hreflang={lang} href={url} />
  ));
}
```

Tambahkan origin situs Anda di depan setiap URL, karena mesin pencari mengharapkan link `hreflang` absolut.

</Question>

<Question title="Apakah Intlayer berfungsi dengan Remix 3 di Cloudflare Workers atau Bun?">

Ya. `remix-intlayer` adalah middleware Fetch router, sehingga router yang sama berjalan di Node.js, Bun, Deno, dan Cloudflare Workers. Locale request disimpan di `AsyncLocalStorage` dari `node:async_hooks`. Di Cloudflare Workers, aktifkan compatibility flag `nodejs_compat` di konfigurasi Wrangler agar module ini tersedia.

</Question>

</FAQ>
