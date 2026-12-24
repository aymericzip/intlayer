---
createdAt: 2025-09-04
updatedAt: 2026-12-23
priority: 10
title: "React Router v7 i18n - Panduan lengkap menerjemahkan aplikasi Anda"
description: "Siapkan Intlayer di React Router v7: segmen rute terlokalisasi, loader dan komponen terjemahan, hreflang, dan sitemap multibahasa."
keywords:
  - Internasionalisasi
  - Dokumentasi
  - Intlayer
  - React Router v7
  - React
  - i18n
  - TypeScript
  - Routing Locale
slugs:
  - doc
  - environment
  - vite-and-react
  - react-router-v7
applicationTemplate: https://github.com/aymericzip/intlayer-react-router-v7-template
applicationShowcase: https://react-router-v7.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=dS9L7uJeak4
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Gunakan aturan konten sebagai ganti `contentDir` dan `compiler.output`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Gunakan `localize` untuk link dan navigasi yang dilokalkan"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Perbarui penggunaan API useIntlayer Solid ke akses properti langsung"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Tambahkan perintah init"
  - version: 7.5.6
    date: 2025-12-27
    changes: "Perbarui Layout dan tangani 404"
  - version: 6.1.5
    date: 2025-10-03
    changes: "Memperbarui dokumen"
  - version: 5.8.2
    date: 2025-09-04
    changes: "Ditambahkan untuk React Router v7"
author: aymericzip
---

# Terjemahkan situs web React Router v7 Anda menggunakan Intlayer

Tambahkan Intlayer ke aplikasi React Router v7: satu URL per bahasa (`/about`, `/fr/about`), halaman dan metadata terjemahan, serta pengalih bahasa.

Setiap langkah mencakup routing berbasis konfigurasi (`routes.ts`) dan routing berbasis sistem file (`@react-router/fs-routes`).

## Daftar Isi

<TOC/>

## Mengapa Intlayer dibandingkan alternatif?

Yang dilakukan Intlayer secara berbeda dari `react-i18next` dan `i18next`:

<AccordionGroup>
<Accordion header="Cakupan React Router Penuh">

React Router menangani URL, bukan teks: untuk itu Anda menambahkan library i18n. Dengan Intlayer, locale hanyalah segmen `/:locale?` biasa, dan fungsi yang sama melokalkan tautan, `meta`, dan sitemap Anda. Teks sebuah rute ada di file di sebelahnya, jadi Anda memindahkan atau menghapus keduanya sekaligus.

</Accordion>
<Accordion header="Ukuran bundle">

Sebuah halaman hanya memuat konten yang dipakai komponennya, bukan seluruh file JSON.

</Accordion>
<Accordion header="Kemudahan Pemeliharaan">

Setiap fitur menyimpan kontennya di foldernya sendiri. Duplikat atau hapus folder itu, dan terjemahannya ikut. Konten memiliki tipe: kunci yang salah muncul sebagai error tipe.

</Accordion>
<Accordion header="Agen AI">

Agen Anda menemukan komponen dan teksnya berdampingan, sehingga butuh lebih sedikit konteks. CLI memeriksa terjemahan yang belum ada, dan alat berikut memberi agen dokumentasi serta perintahnya:

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)

</Accordion>
<Accordion header="Otomatisasi">

`intlayer fill` menerjemahkan konten yang belum ada, termasuk di CI/CD, dengan LLM pilihan Anda: Anda hanya membayar penyedia AI Anda. Compiler mengekstrak teks komponen, dan Intlayer Studio menerjemahkan di latar belakang:

- [platform web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

</Accordion>
<Accordion header="Performa">

File JSON besar yang terhubung ke komponen dapat memperlambat pemuatan dan re-render. Intlayer menyiapkan konten saat build.

</Accordion>
<Accordion header="Menskalakan tanpa pengembang">

Penerjemah dan copywriter mengedit teks di editor visual, yang bisa Anda host sendiri, atau di Intlayer Studio. Konten bisa disimpan di repository, secara remote, atau keduanya.

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

</Accordion>
</AccordionGroup>

![Ukuran library di TanStack Start (React), gzip: 4,8 KiB untuk react-intlayer, 3,7 untuk lingui, 13,0 untuk use-intl, dan 20,0 untuk react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

Diukur di TanStack Start, dengan paket `react-intlayer` yang sama ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md)). Untuk perbandingan fitur demi fitur, lihat [mengapa Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/interest_of_intlayer.md).

## Panduan Langkah demi Langkah untuk Mengatur Intlayer dalam Aplikasi React Router v7

<Tabs defaultTab="video">
  <Tab label="Video" value="video">

<iframe title="How to translate a React Router v7 app using Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="Kode (berbasis konfigurasi)" value="code-config">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-router-v7-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer (Config-based)"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Kode (rute sistem file)" value="code-fs">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-router-v7-fs-routes-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer (File-System Routes)"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo (berbasis konfigurasi)" value="demo">

<iframe
  src="https://react-router-v7.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo Intlayer React Router v7 Template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Lihat [template routing berbasis konfigurasi](https://github.com/aymericzip/intlayer-react-router-v7-template) atau [template routing berbasis sistem file](https://github.com/aymericzip/intlayer-react-router-v7-fs-routes-template) di GitHub.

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
- menambahkan plugin `intlayer()` ke `vite.config.ts`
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

  Konfigurasi, [file konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md), terjemahan, dan [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md).

- **react-intlayer**
  Provider dan hook untuk React.

- **vite-intlayer**
  Plugin Vite, yang juga mendeteksi bahasa pengunjung dan mengalihkannya.

</Step>
<Step number={3} title="Konfigurasi proyek Anda">

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

### Arsitektur

Rute dideklarasikan di `app/routes.ts`, dengan segmen opsional `/:locale?`:

```bash
.
├── app
│   ├── components
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   ├── localized-link.tsx
│   │   ├── navbar.content.ts
│   │   └── navbar.tsx
│   ├── hooks
│   │   ├── useI18nHTMLAttributes.tsx
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── about
│   │   │   ├── page.content.ts
│   │   │   └── page.tsx
│   │   ├── page.content.ts
│   │   └── page.tsx
│   ├── root.tsx                      # Root layout for IntlayerProvider
│   └── routes.ts                     # Route definition file
├── intlayer.config.ts
├── package.json
├── react-router.config.ts
├── tsconfig.json
└── vite.config.ts
```

### Konfigurasi

Deklarasikan bahasa aplikasi Anda:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

### Arsitektur

`flatRoutes` membaca rute dari nama file: titik memisahkan dua segmen URL, dan `($locale)` adalah locale opsional:

```bash
.
├── app
│   ├── components
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   ├── localized-link.tsx
│   │   ├── navbar.content.ts
│   │   └── navbar.tsx
│   ├── hooks
│   │   ├── useI18nHTMLAttributes.tsx
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── ($locale)._index.content.ts
│   │   ├── ($locale)._index.tsx
│   │   ├── ($locale).about.content.ts
│   │   └── ($locale).about.tsx
│   ├── root.tsx                      # Root layout for IntlayerProvider
│   └── routes.ts                     # Route definition file using flatRoutes
├── intlayer.config.ts
├── package.json
├── react-router.config.ts
├── tsconfig.json
└── vite.config.ts
```

### Konfigurasi

Deklarasikan bahasa aplikasi Anda:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

</Tab>
</Tabs>

> File yang sama mengatur mode routing, URL terjemahan, nama cookie, dan opsi lainnya:

- [dokumentasi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)

</Step>
<Step number={4} title="Integrasikan Intlayer dalam Konfigurasi Vite Anda">

Tambahkan plugin `intlayer()`:

```typescript fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [reactRouter(), intlayer()],
});
```

> Plugin ini mengompilasi file konten Anda dan memantaunya selama pengembangan.

</Step>
<Step number={5} title="Konfigurasikan Rute React Router v7">

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

Awali setiap rute dengan segmen opsional `/:locale?`:

```typescript fileName="app/routes.ts"
import { route, type RouteConfig } from "@react-router/dev/routes";

export default [
  route("/:locale?", "routes/page.tsx"), // Halaman beranda yang dilokalkan
  route("/:locale?/about", "routes/about/page.tsx"), // Halaman about yang dilokalkan
] satisfies RouteConfig;
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

Biarkan `flatRoutes` membaca nama file:

```typescript fileName="app/routes.ts"
import type { RouteConfig } from "@react-router/dev/routes";
import { flatRoutes } from "@react-router/fs-routes";

const routes: RouteConfig = flatRoutes({
  // Ignore content declaration files from being treated as routes
  ignoredRouteFiles: ["**/*.content.*"],
});

export default routes;
```

> `ignoredRouteFiles` mencegah file konten menjadi rute.

</Tab>
</Tabs>

</Step>
<Step number={6} title="Buat Komponen Layout">

Loader root membaca locale dari URL, dan `Layout` meneruskannya ke `IntlayerProvider`.

#### Layout Root

```tsx fileName="app/root.tsx"
import { getLocaleFromPath } from "intlayer";
import { IntlayerProvider } from "react-intlayer";
import {
  data,
  Links,
  Meta,
  Scripts,
  ScrollRestoration,
  useLoaderData,
} from "react-router";
import type { Route } from "./+types/root";

// ... Unchanged App, links and ErrorBoundary code

export async function loader({ request }: Route.LoaderArgs) {
  const locale = getLocaleFromPath(request.url);

  if (!locale) {
    throw data("Language not supported", { status: 404 });
  }

  return { locale };
}

export function Layout({
  children,
}: { children: React.ReactNode } & Route.ComponentProps) {
  const data = useLoaderData<typeof loader>();
  const { locale } = data ?? {};

  return (
    <html lang={locale}>
      <head>
        <meta charSet="utf-8" />
        <meta content="width=device-width, initial-scale=1" name="viewport" />
        <Meta />
        <Links />
      </head>
      <body>
        <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
```

</Step>
<Step number={7} title="Deklarasikan Konten Anda">

Deklarasikan teks halaman dalam file di sebelahnya, dalam setiap bahasa:

```tsx fileName="app/routes/[lang]/page.content.ts"
import { t, type Dictionary } from "intlayer";

const pageContent = {
  key: "page",
  content: {
    title: t({
      en: "Welcome to React Router v7 + Intlayer",
      es: "Bienvenido a React Router v7 + Intlayer",
      fr: "Bienvenue sur React Router v7 + Intlayer",
    }),
    description: t({
      en: "Bangun aplikasi multibahasa dengan mudah menggunakan React Router v7 dan Intlayer.",
      es: "Cree aplicaciones multilingües fácilmente usando React Router v7 y Intlayer.",
      fr: "Créez des applications multilingues facilement avec React Router v7 et Intlayer.",
    }),
    aboutLink: t({
      en: "Pelajari Tentang Kami",
      es: "Aprender Sobre Nosotros",
      fr: "En savoir plus sur nous",
    }),
    homeLink: t({
      en: "Beranda",
      es: "Inicio",
      fr: "Accueil",
    }),
  },
} satisfies Dictionary;

export default pageContent;
```

> File konten bisa berada di mana saja di proyek: [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) menentukan di mana Intlayer mencarinya.

> Dengan routing berbasis sistem file, beri nama file ini `app/routes/($locale)._index.content.ts`.

> Untuk detail lebih lanjut, lihat [dokumentasi deklarasi konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md).

- [dokumentasi deklarasi konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md)

</Step>
<Step number={8} title="Buat Komponen yang Menyadari Locale">

Pilih salah satu dari tiga pendekatan: komponen kecil (paling ringan), `localize()` (mempertahankan tipe router) atau opsi `navigation` dari plugin (tanpa mengubah import, untuk aplikasi yang sudah ada).

<Tabs group="localized-link">
  <Tab label="Komponen" value="component">

Komponen yang melokalkan tujuannya dengan `localizeHref`:

```tsx fileName="app/components/localized-link.tsx"
import { localizeHref } from "intlayer";
import { useLocale } from "react-intlayer";
import { Link, type LinkProps } from "react-router";

export const LocalizedLink = ({ to, ...props }: LinkProps) => {
  const { locale } = useLocale();

  return <Link {...props} to={localizeHref(to, locale)} />;
};
```

- Link eksternal, path relatif (`#faq`, `../`) dan file (`/logo.png`) tetap apa adanya.

Dari kode, lokalkan tujuan dengan cara yang sama. Dengan hook di bawah, `navigate("/about")` menuju ke `/fr/about`:

```tsx fileName="app/hooks/useLocalizedNavigate.ts"
import { localizeHref } from "intlayer";
import { useLocale } from "react-intlayer";
import { type NavigateOptions, type To, useNavigate } from "react-router";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return (to: To, options?: NavigateOptions) =>
    navigate(localizeHref(to, locale), options);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Bungkus `Link` (`react-router`) dengan `localize`: props dan tipenya tetap sama, dan URL internal dilokalkan untuk locale saat ini. Pengguna berbahasa Prancis yang mengklik `/about` akan sampai di `/fr/about`.

```tsx fileName="app/components/localized-link.tsx"
import { localize } from "react-intlayer/navigation";
import { Link } from "react-router";

export const LocalizedLink = localize(Link);
```

- Link eksternal, path relatif (`#faq`, `../`) dan file (`/logo.png`) tetap apa adanya.
- Berikan `locale` untuk menautkan ke locale lain: `<LocalizedLink to="/about" locale="es">` menautkan ke `/es/about`.

`localize` juga membungkus hook navigasi. Dengan hook di bawah, `navigate("/about")` menuju ke `/fr/about`:

```tsx fileName="app/hooks/useLocalizedNavigate.ts"
import { localize } from "react-intlayer/navigation";
import { useNavigate } from "react-router";

export const useLocalizedNavigate = localize(useNavigate);
```

  </Tab>
  <Tab label="Plugin" value="plugin">

Opsi `navigation` melokalkan `Link`, `NavLink`, `Navigate`, `useNavigate` (`react-router`) saat build, hanya di kode Anda: import tetap sama dan `<Link to="/about">` menuju ke `/fr/about`.

```ts fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { reactRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [reactRouter(), intlayer({ navigation: reactRouterNavigation() })],
});
```

Dengan plugin, link mengikuti locale saat ini. Untuk link ke locale lain, seperti pada pengalih bahasa, gunakan `localize()` dan prop `locale`-nya (tab sebelumnya).

  </Tab>
</Tabs>

</Step>
<Step number={9} title="Gunakan Intlayer di Halaman Anda">

Baca konten dengan `useIntlayer` di komponen, dan dengan `getIntlayer` di `meta`. Berkat `validatePrefix`, loader mengembalikan 404 untuk bahasa yang tidak Anda dukung, seperti `/xx`.

#### Halaman Beranda yang Dilokalkan

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

```tsx fileName="app/routes/page.tsx"
import { getIntlayer, validatePrefix } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { data } from "react-router";

import { LocalizedLink } from "~/components/localized-link";
import type { Route } from "./+types/page";

export const loader = ({ params }: Route.LoaderArgs) => {
  const { locale } = params;

  const { isValid } = validatePrefix(locale);

  if (!isValid) {
    throw data("Locale not supported", { status: 404 });
  }
};

export const meta: Route.MetaFunction = ({ params }) => {
  const content = getIntlayer("page", params.locale);

  return [
    { title: content.title },
    { content: content.description, name: "description" },
  ];
};

export default function Page() {
  const { title, description, aboutLink } = useIntlayer("page");

  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
      <nav>
        <LocalizedLink to="/about">{aboutLink}</LocalizedLink>
      </nav>
    </div>
  );
}
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

```tsx fileName="app/routes/($locale)._index.tsx"
import { getIntlayer, validatePrefix } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { data } from "react-router";

import { LocalizedLink } from "~/components/localized-link";
import type { Route } from "./+types/($locale)._index";

export const loader = ({ params }: Route.LoaderArgs) => {
  const { locale } = params;

  const { isValid } = validatePrefix(locale);

  if (!isValid) {
    throw data("Locale not supported", { status: 404 });
  }
};

export const meta: Route.MetaFunction = ({ params }) => {
  const content = getIntlayer("page", params.locale);

  return [
    { title: content.title },
    { content: content.description, name: "description" },
  ];
};

export default function Page() {
  const { title, description, aboutLink } = useIntlayer("page");

  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
      <nav>
        <LocalizedLink to="/about">{aboutLink}</LocalizedLink>
      </nav>
    </div>
  );
}
```

</Tab>
</Tabs>

> Untuk mempelajari lebih lanjut tentang hook `useIntlayer`, lihat [dokumentasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/react-intlayer/useIntlayer.md).

- [Dokumentasi Hook useIntlayer | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/react-intlayer/useIntlayer.md)

> Jika aplikasi Anda sudah ada, compiler dan perintah `extract` mengeluarkan teks dari komponen Anda (langkah 13):

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md)
- [perintah extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md)

</Step>
<Step number={10} title="Buat Komponen Locale Switcher">

Setiap tautan membuka halaman saat ini dalam bahasa lain, dan `setLocale` menyimpan pilihan untuk kunjungan berikutnya. Komponen ini membaca file konten `locale-switcher` dengan satu field, `localeSwitcherLabel`:

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

```tsx fileName="app/components/locale-switcher.tsx"
import type { FC } from "react";

import {
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
  getPathWithoutLocale,
  defaultLocale,
} from "intlayer";
import { useIntlayer, useLocale } from "react-intlayer";
import { Link, useLocation } from "react-router";

export const LocaleSwitcher: FC = () => {
  const { localeSwitcherLabel } = useIntlayer("locale-switcher");
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeItem) => (
        <li key={localeItem}>
          <Link
            aria-current={localeItem === locale ? "page" : undefined}
            aria-label={`${localeSwitcherLabel.value} ${getLocaleName(localeItem)}`}
            onClick={() => setLocale(localeItem)}
            to={getLocalizedUrl(pathWithoutLocale, localeItem)}
          >
            <span>
              {/* Locale - misal FR */}
              {localeItem}
            </span>
            <span>
              {/* Bahasa dalam Locale saat ini - misalnya Francés dengan locale saat ini disetel ke Locales.SPANISH */}
              {getLocaleName(localeItem, locale)}
            </span>
            <span dir={getHTMLTextDir(localeItem)} lang={localeItem}>
              {/* Bahasa dalam Locale-nya sendiri - misalnya Français */}
              {getLocaleName(localeItem)}
            </span>
            <span dir="ltr" lang={defaultLocale}>
              {/* Bahasa dalam Bahasa Inggris - misalnya French */}
              {getLocaleName(localeItem, defaultLocale)}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
};
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

```tsx fileName="app/components/locale-switcher.tsx"
import type { FC } from "react";

import {
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
  getPathWithoutLocale,
  defaultLocale,
} from "intlayer";
import { useIntlayer, useLocale } from "react-intlayer";
import { Link, useLocation } from "react-router";

export const LocaleSwitcher: FC = () => {
  const { localeSwitcherLabel } = useIntlayer("locale-switcher");
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeItem) => (
        <li key={localeItem}>
          <Link
            aria-current={localeItem === locale ? "page" : undefined}
            aria-label={`${localeSwitcherLabel.value} ${getLocaleName(localeItem)}`}
            onClick={() => setLocale(localeItem)}
            reloadDocument // Reload the page to apply the new locale
            to={getLocalizedUrl(pathWithoutLocale, localeItem)}
          >
            <span>
              {/* Locale - misal FR */}
              {localeItem}
            </span>
            <span>
              {/* Bahasa dalam Locale saat ini - misalnya Francés dengan locale saat ini disetel ke Locales.SPANISH */}
              {getLocaleName(localeItem, locale)}
            </span>
            <span dir={getHTMLTextDir(localeItem)} lang={localeItem}>
              {/* Bahasa dalam Locale-nya sendiri - misalnya Français */}
              {getLocaleName(localeItem)}
            </span>
            <span dir="ltr" lang={defaultLocale}>
              {/* Bahasa dalam Bahasa Inggris - misalnya French */}
              {getLocaleName(localeItem, defaultLocale)}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
};
```

</Tab>
</Tabs>

> Untuk mempelajari lebih lanjut tentang hook `useLocale`, lihat [dokumentasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/react-intlayer/useLocale.md).

- [Dokumentasi Hook useLocale | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/react-intlayer/useLocale.md)

</Step>
<Step number={11} title="Tambahkan Manajemen Atribut HTML">

Hook ini memperbarui `lang` dan `dir` pada tag `<html>` saat bahasa berubah. `dir` penting untuk bahasa yang ditulis dari kanan ke kiri, seperti bahasa Arab:

```tsx fileName="app/hooks/useI18nHTMLAttributes.tsx"
import { getHTMLTextDir } from "intlayer";
import { useEffect } from "react";
import { useLocale } from "react-intlayer";

export const useI18nHTMLAttributes = () => {
  const { locale } = useLocale();

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = getHTMLTextDir(locale);
  }, [locale]);
};
```

Panggil hook ini di komponen `App` pada `app/root.tsx`:

```tsx fileName="app/root.tsx"
import { Outlet } from "react-router";
import { useI18nHTMLAttributes } from "./hooks/useI18nHTMLAttributes";

export default function App() {
  useI18nHTMLAttributes();

  return <Outlet />;
}
```

</Step>
<Step number={12} title="Tambahkan middleware">

Sejak v9, plugin `intlayer()` sudah menyertakan proxy. Pada URL tanpa locale, proxy membaca cookie locale, lalu bahasa browser, dan mengalihkan ke bahasa yang tepat. Gunakan `ignore` agar rute API Anda tidak tersentuh.

> `react-router-serve` tidak menjalankan proxy: URL yang dilokalkan tetap berfungsi, tetapi pengunjung tidak dialihkan. Untuk mengalihkan pengunjung di production juga, gunakan build Nitro, yang sudah menyertakan proxy. Di server Node.js Anda sendiri, pasang [`createIntlayerProxyHandler()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/vite-intlayer/intlayerProxy.md) dari `vite-intlayer` sebagai middleware, dan pindahkan paketnya ke `dependencies`.

> Untuk mematikannya, atur `routing.enableProxy` ke `false` di `intlayer.config.ts`.

- [catatan rilis v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/releases/v9.md)

```typescript {9,10,11} fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    reactRouter(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

</Step>
<Step number={13} title="Ekstrak konten komponen Anda" isOptional={true}>

Di aplikasi yang sudah ada, Anda tidak perlu memindahkan teks secara manual.

`intlayer extract` mengeluarkannya dari komponen Anda dan menulis file `.content` di sebelah masing-masing. Compiler melakukan hal yang sama di setiap build.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md)
- [`intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md)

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
 <Tab value='Perintah ekstrak'>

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
 <Tab value='Compiler Babel'>

 <Tabs>
 <Tab value='intlayer >= 9'>

> Compiler adalah bagian dari plugin `intlayer()`: tidak ada yang perlu ditambahkan.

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

Lalu build aplikasi, atau jalankan dalam mode pengembangan:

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

</Steps>

## Konfigurasi TypeScript

Sertakan tipe yang dihasilkan untuk mendapatkan autocompletion dan error tipe pada konten Anda.

`intlayer init` melakukannya untuk Anda:

```json5 fileName="tsconfig.json"
{
  // ... konfigurasi yang ada
  include: [
    // ... include yang ada
    ".intlayer/**/*.ts", // Sertakan tipe yang dibuat otomatis
  ],
}
```

## Konfigurasi Git

Folder `.intlayer` dihasilkan dari file konten Anda, jadi jangan masukkan ke Git.

`intlayer init` melakukannya untuk Anda:

```plaintext fileName=".gitignore"
# Abaikan file yang dihasilkan oleh Intlayer
.intlayer
```

## Ekstensi VS Code

Instal ekstensi Intlayer untuk VS Code:

- [Instal dari VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![F12 pada useIntlayer di Home.tsx membuka file konten home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Ekstensi ini menyediakan:

- **Autocompletion** untuk kunci terjemahan.
- **Deteksi kesalahan real-time** untuk terjemahan yang hilang.
- **Pratinjau inline** dari konten yang diterjemahkan.
- **Tindakan cepat** untuk membuat dan memperbarui terjemahan dengan mudah.

Ekstensi ini juga mengekstrak teks sebuah komponen, dan menjalankan `build`, `fill`, dan `test` dari tabnya sendiri. Di editor lain, [server LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md) menyediakan navigasi dan autocompletion.

- [Dokumentasi Ekstensi VS Code Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)

## Melangkah Lebih Jauh

Penerjemah dapat mengedit teks langsung di aplikasi yang berjalan, atau di luar kode di Intlayer Studio:

![Editor visual: teks yang dipilih di aplikasi, dengan nilainya dalam bahasa Inggris, Prancis, dan Spanyol di panel samping](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

## Referensi Dokumentasi

- [Dokumentasi Intlayer](https://intlayer.org)
- [Dokumentasi React Router v7](https://reactrouter.com/)
- [useIntlayer hook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/react-intlayer/useIntlayer.md)
- [useLocale hook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/react-intlayer/useLocale.md)
- [Deklarasi Konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md)
- [Konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)

Aplikasi React Router v7 Anda kini memiliki satu URL per bahasa, konten bertipe, dan pengalih bahasa.

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apa saja solusi berbeda yang tersedia untuk menginternasionalkan aplikasi React Router v7?">

React Router v7 tidak menyertakan lapisan pesan, jadi Anda memasangkannya dengan library i18n:

- **`react-i18next`**: Matang, tetapi secara default tanpa tipe dan dimuat per namespace utuh.
- **`react-intl`**: Bundle lebih ringan dan sebagian bertipe, tetapi katalog tetap terpusat.
- **`Intlayer`**: Tipe, tree shaking, dan alat edit memakai file konten yang sama.

Lihat [mengapa Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/interest_of_intlayer.md) dan [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/index.md).

- [mengapa Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/interest_of_intlayer.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/index.md)

</Question>
<Question title="Berapa banyak i18n menambah ukuran bundle React Router saya?">

Di TanStack Start, library ini berukuran 4,8 KB (gzip), dibanding 13,0 KB untuk `use-intl` dan 20,0 KB untuk `react-i18next` ([benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md)). Sisanya adalah teks Anda: muat satu bahasa saja dengan [dictionary dinamis](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/index.md), dan hapus field yang tidak dipakai dengan opsi `purge` ([optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md)).

- [Kamus dinamis: koleksi dan varian](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/index.md)
- [optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md)
- [Benchmark library i18n: bundle dan performa](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/index.md)

</Question>
<Question title="Bisakah saya bermigrasi dari react-i18next atau react-intl tanpa menulis ulang komponen saya?">

Ya. [Adapter compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md) menyediakan API yang sama dengan `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n`, dan `Lingui`, tetapi membaca dictionary Intlayer. Komponen Anda tetap seperti semula. Untuk beralih ke `useIntlayer` secara bertahap, ikuti [panduan migrasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration.md).

- [panduan migrasi react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_react-i18next_to_intlayer.md)
- [Migrasi dari i18next ke Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_i18next_to_intlayer.md)
- [Adaptor kompatibilitas Intlayer untuk library i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md)

</Question>
<Question title="Bisakah saya menyimpan file terjemahan JSON yang sudah ada?">

Ya. Arahkan [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) ke file JSON atau gettext PO Anda, dan Intlayer membaca serta menulisnya di tempat. Di v9, gunakan plugin [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md) dan [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-po.md). File `.content` juga bisa dipisah [per bahasa](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md).

- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-po.md)
- [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md)

</Question>
<Question title="Apakah saya harus memindahkan konten saya key by key?">

Tidak. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md) mengambil teks dari komponen Anda dan menulis file `.content` di sebelah masing-masing.

[Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md) melakukan hal yang sama di setiap build.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md)

Teks yang hanya ada saat runtime, seperti pesan dari API, tetap harus dideklarasikan.

- [Perintah extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md)

</Question>
<Question title="Apa tooling editor dan agen AI yang tersedia?">

Lima bagian, semuanya opsional:

- **[Ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)**: membuka file konten dari kunci `useIntlayer`, mengekstrak teks komponen, dan menjalankan `build`, `fill`, dan `test`.
- **[Server LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)**: navigasi yang sama di editor lain, dengan pratinjau dan autocompletion kunci.
- **[Server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)**: memungkinkan asisten AI Anda membaca dokumentasi terkini dan menjalankan perintah seperti `intlayer fill`.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)**: mengajarkan pengaturan routing dan jenis konten kepada agen AI Anda.
- **[Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/eslint.md)**: aturan `no-raw-text` menandai teks yang di-hardcode.

</Question>
<Question title="Bagaimana cara menambahkan segmen locale ke rute saya?">

Awali rute dengan `/:locale?`, atau beri nama file `($locale).about.tsx` dengan routing berbasis sistem file (langkah 5). Di loader, `validatePrefix` memungkinkan Anda mengembalikan 404 untuk bahasa yang tidak Anda dukung (langkah 9).

</Question>
<Question title="Apakah saya harus mencantumkan locale di URL?">

Tidak. `routing.mode` menerima `"prefix-no-default"` (default: `/about` dan `/fr/about`), `"prefix-all"`, `"no-prefix"`, dan `"search-params"`. Setiap bahasa juga bisa memiliki [domainnya sendiri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/custom_domains.md). Apa pun pilihannya, `getMultilingualUrls` membuat tautan `hreflang`. Lihat [konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md).

- [referensi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)

</Question>
<Question title="Apakah ini bekerja dalam mode framework di React Router dengan SSR dan loaders?">

Ya. Konten ada di HTML yang dikirim server. Di loader atau action, teruskan `params.locale` ke `getIntlayer`, seperti yang dilakukan `meta` di langkah 9. Pada navigasi sisi klien, `LocalizedLink` mempertahankan bahasa.

</Question>
<Question title="Bagaimana cara menambahkan tag hreflang untuk SEO?">

Buat URL dengan `getMultilingualUrls`, lalu kembalikan dari fungsi `meta` rute bersama entri `x-default`. Untuk sitemap, `generateSitemap` menulis tautan yang sama. Deklarasikan rutenya dengan `route("/sitemap.xml", "routes/sitemap.ts")`.

</Question>
<Question title="Bagaimana cara membuat pengalih bahasa yang tetap berada di halaman saat ini?">

Hapus locale dari path saat ini dengan `getPathWithoutLocale`, lalu teruskan path itu ke `getLocalizedUrl` (langkah 10). Untuk mempertahankan query string, tambahkan `search` dari `useLocation` ke path. Untuk mempertahankan posisi scroll, tambahkan `preventScrollReset` ke `Link`.

</Question>
<Question title="Bagaimana cara menerjemahkan aplikasi secara otomatis dengan AI?">

Jalankan [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/fill.md). Perintah ini menerjemahkan konten yang belum ada dengan penyedia AI dan API key Anda sendiri. Di [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/CI_CD.md), tambahkan `--git-diff` untuk menerjemahkan hanya yang berubah di branch.

- [perintah fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/fill.md)
- [integrasi CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/CI_CD.md)

</Question>
<Question title="Apakah Intlayer mendukung bentuk jamak, gender dan rich text?">

Ya: [bentuk jamak (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/plurial.md), [konten berbasis gender](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/gender.md), kondisi, [penyisipan (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/markdown.md), dan [formatter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/formatters.md) untuk angka, tanggal, dan mata uang.

- [bentuk jamak (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/plurial.md)
- [konten berbasis gender](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/gender.md)
- [penyisipan (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/markdown.md)
- [formatter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/formatters.md)

</Question>
<Question title="Bagaimana penerjemah dapat mengedit konten tanpa menyentuh kode?">

Di [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md), mereka mengklik teks di aplikasi yang sedang berjalan, dan perubahannya ditulis ke file konten Anda. Di [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md), konten dikelola di luar kode, dan [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/live-sync.md) memperbarui aplikasi tanpa deployment.

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

</Question>
<Question title="Berapa biaya dari visual editor? Apakah berlebihan jika saya tidak membutuhkannya?">

Tidak ada jika Anda tidak mengaktifkan [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md).

- [Visual editor Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)

Setelah diaktifkan, editor menambah sekitar 5 KB, yang hanya dimuat saat editor aktif. Antarmukanya sendiri berjalan di aplikasi terpisah.

</Question>
<Question title="Apakah Intlayer gratis dan open source?">

Ya, dengan lisensi Apache 2.0, termasuk untuk proyek komersial. Ini mencakup library, CLI, compiler, dan editor visual. Intlayer Studio versi hosted adalah layanan berbayar opsional, dan Anda bisa [menghostingnya sendiri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md).

- [di-host sendiri (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md)

</Question>

</FAQ>
