---
createdAt: 2025-11-20
updatedAt: 2026-12-30
priority: 9
title: "SvelteKit i18n - Panduan lengkap menerjemahkan aplikasi Anda"
description: "Siapkan Intlayer di SvelteKit: routing locale dengan hooks, konten terjemahan di fungsi load dan komponen, hreflang, dan sitemap."
keywords:
  - Internasionalisasi
  - Dokumentasi
  - Intlayer
  - SvelteKit
  - JavaScript
  - SSR
slugs:
  - doc
  - environment
  - sveltekit
applicationTemplate: https://github.com/aymericzip/intlayer-sveltekit-template
applicationShowcase: https://sveltekit.intlayer.org
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Menjalankan proxy locale di `hooks.server.ts` dengan `createIntlayerWebProxyHandler` dan memperbarui panduan ke SvelteKit 3. Gunakan aturan konten sebagai ganti `contentDir` dan `compiler.output`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Gunakan `localize` untuk link dan navigasi yang dilokalkan"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Menambahkan tab SvelteKit 3 / SvelteKit 2 dan memperbarui contoh ke sintaks Svelte 5"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Perbarui penggunaan API useIntlayer Solid ke akses properti langsung"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Tambahkan perintah init"
  - version: 7.1.10
    date: 2025-11-20
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Terjemahkan situs web SvelteKit Anda menggunakan Intlayer

<Tabs defaultTab="code">
  <Tab label="Kode" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-sveltekit-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://sveltekit.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo - intlayer-sveltekit-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## Daftar Isi

<TOC/>

## Mengapa Intlayer dibandingkan alternatif?

Dibandingkan dengan solusi utama seperti `svelte-i18n` atau `i18next`, Intlayer adalah solusi yang hadir dengan pengoptimalan terintegrasi seperti:

<AccordionGroup>
<Accordion header="Cakupan penuh SvelteKit">

**Routing multibahasa**, **dukungan SSR**, dan semua yang dibutuhkan untuk menskalakan internasionalisasi (i18n) di SvelteKit.

</Accordion>
<Accordion header="Ukuran bundle">

Sebuah halaman hanya memuat konten yang dipakai komponennya, bukan seluruh file JSON. Ukuran library yang diukur pada Svelte, gzip ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/svelte.md)): 3,8 KiB untuk `svelte-intlayer`, 16,6 KiB untuk `svelte-i18n`, 1,8 KiB untuk `paraglide-js`.

![Ukuran library yang diukur pada Svelte, gzip: 3,8 KiB untuk svelte-intlayer, 16,6 KiB untuk svelte-i18n, 1,8 KiB untuk paraglide-js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-svelte.svg?raw=true)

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

## Panduan Langkah demi Langkah untuk Mengatur Intlayer dalam Aplikasi SvelteKit

Lihat [Application Template](https://github.com/aymericzip/intlayer-sveltekit-template) di GitHub.

Untuk memulai, buat proyek SvelteKit baru. Berikut adalah struktur akhir yang akan kita buat:

```bash
.
├── intlayer.config.ts
├── package.json
├── src
│   ├── app.d.ts
│   ├── app.html
│   ├── hooks.server.ts
│   ├── lib
│   │   └── components
│   │       ├── LanguageSwitcher.svelte
│   │       └── LocalizedLink.svelte
│   ├── params.ts                 # SvelteKit 2: params/locale.ts
│   └── routes
│       ├── [[locale=locale]]
│       │   ├── +layout.svelte
│       │   ├── +layout.ts
│       │   ├── +page.svelte
│       │   ├── +page.ts
│       │   ├── about
│       │   │   ├── +page.svelte
│       │   │   ├── +page.ts
│       │   │   └── page.content.ts
│       │   ├── Header.content.ts
│       │   ├── Header.svelte
│       │   ├── home.content.ts
│       │   └── layout.content.ts
│       ├── +layout.svelte
│       └── layout.css
├── static
│   ├── favicon.svg
│   └── robots.txt
├── tsconfig.json
└── vite.config.ts
```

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
npm install intlayer svelte-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer svelte-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer svelte-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer svelte-intlayer
bun add vite-intlayer --save-dev
```

- **intlayer**: Paket inti i18n.
- **svelte-intlayer**: Menyediakan context providers dan stores untuk Svelte/SvelteKit.
- **vite-intlayer**: Plugin Vite untuk mengintegrasikan deklarasi konten dengan proses build.

</Step>
<Step number={3} title="Konfigurasi proyek Anda">

Buat file konfigurasi di root proyek Anda:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

</Step>
<Step number={4} title="Integrasikan Intlayer dalam Konfigurasi Vite Anda">

Tambahkan plugin Intlayer ke `vite.config.ts`. Plugin ini men-transpile file konten Anda.

```typescript fileName="vite.config.ts"
import adapter from "@sveltejs/adapter-node";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(), // urutan penting, Intlayer harus ditempatkan sebelum SvelteKit
    sveltekit({ adapter: adapter() }), // SvelteKit 3: opsi dari svelte.config.js
  ],
});
```

> SvelteKit 3 membaca opsinya (`adapter`, `prerender`…) dari `sveltekit({...})` dan menolak file `svelte.config.js`, dan `tsconfig.json` meng-extend `$app/tsconfig`. Dengan SvelteKit 2, simpan opsi di `svelte.config.js`, panggil `sveltekit()` tanpa argumen, dan extend `./.svelte-kit/tsconfig.json`.

</Step>
<Step number={5} title="Deklarasikan Konten Anda">

Buat file konten di mana saja di dalam `src` (mis. `src/lib/content`, atau di samping komponen Anda). Fungsi `t()` menyimpan satu nilai per locale:

```ts fileName="src/features/hero/hero.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero-section",
  content: {
    title: t({
      en: "Welcome to SvelteKit",
      fr: "Bienvenue sur SvelteKit",
      es: "Bienvenido a SvelteKit",
    }),
  },
} satisfies Dictionary;

export default heroContent;
```

</Step>
<Step number={6} title="Gunakan Intlayer dalam Komponen Anda">

`useIntlayer` mengembalikan store reaktif yang mengikuti locale saat ini, baik saat SSR maupun navigasi di sisi klien.

> **Catatan:** `useIntlayer` mengembalikan store Svelte: beri awalan `$` untuk membaca nilainya (mis. `$content.title`).

```svelte fileName="src/lib/components/Component.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  // "hero-section" sesuai dengan key yang didefinisikan di Langkah 5
  const content = useIntlayer("hero-section");
  const Title = $derived($content.title);
</script>

<!-- Render konten sebagai konten sederhana  -->
<h1>{$content.title}</h1>
<!-- Untuk merender konten yang dapat diedit menggunakan editor -->
<h1><Title /></h1>
<!-- Untuk merender konten sebagai string -->
<div aria-label={$content.title.value}></div>
<div aria-label={$content.title.toString()}></div>
<div aria-label={String($content.title)}></div>
```

</Step>
<Step number={7} title="Atur routing" isOptional={true}>

Routing berbasis locale menempatkan locale di URL (`/en/about`, `/fr/about`), demi SEO dan pengalaman pengguna yang lebih baik.

```bash
.
└─── src
    ├── app.d.ts                  # Mendefinisikan tipe locale
    ├── hooks.server.ts           # Mengelola routing locale
    ├── params.ts                 # Mendefinisikan parameter locale (SvelteKit 2: params/locale.ts)
    └── routes
        ├── [[locale=locale]]     # Bungkus dalam grup route untuk mengatur locale
        │   ├── +layout.svelte    # Tata letak lokal untuk rute
        │   ├── +layout.ts
        │   ├── +page.svelte
        │   ├── +page.ts
        │   └── about
        │       ├── +page.svelte
        │       └── +page.ts
        └── +layout.svelte         # Tata letak root untuk font dan gaya global
```

</Step>
<Step number={8} title="Tangani Deteksi Locale di Server">

SSR membutuhkan locale di server. Prefiks URL yang menentukannya: `/fr/about` di-render dalam bahasa Prancis, baik untuk pengunjung maupun crawler. Pada URL tanpa prefiks, proxy Intlayer membaca locale tersimpan (cookie) atau header `Accept-Language` lalu mengalihkan: pengunjung Prancis berpindah dari `/about` ke `/fr/about`.

Plugin Vite `intlayer()` menjalankan proxy ini di server dev. Di server produksi, jalankan di `src/hooks.server.ts` dengan `createIntlayerWebProxyHandler`:

```typescript fileName="src/hooks.server.ts"
import { building, dev } from "$app/env";
import * as builtConfiguration from "@intlayer/config/built";
import type { Handle } from "@sveltejs/kit/hooks";
import {
  defaultLocale,
  getHTMLTextDir,
  getLocaleFromPath,
  getLocaleLang,
} from "intlayer";
import { createIntlayerWebProxyHandler } from "vite-intlayer/web-proxy-handler";

type ProxyConfiguration = Parameters<
  typeof createIntlayerWebProxyHandler
>[0]["configuration"];

const runIntlayerProxy = createIntlayerWebProxyHandler({
  // Konfigurasi hasil build proyek Anda (tanpa secret)
  configuration: builtConfiguration as unknown as ProxyConfiguration,
  isDevServer: dev,
  // Endpoint server tidak mendapat prefix locale
  ignore: (request) => request.url?.startsWith("/api/"),
});

export const handle: Handle = async ({ event, resolve }) => {
  let proxyHeaders = new Headers();

  // Halaman prerender dirender sekali untuk semua pengunjung: hanya URL-nya yang menentukan locale
  if (!building) {
    const outcome = runIntlayerProxy({
      url: event.url,
      headers: event.request.headers,
    });

    // Redirect locale, mis. "/about" → "/fr/about"
    if (outcome.kind === "response") return outcome.response;
    proxyHeaders = outcome.headers;
  }

  // Prefix URL yang menang: "/fr" tampil dalam bahasa Prancis, bahkan untuk crawler tanpa cookie
  const locale = getLocaleFromPath(event.url.pathname) ?? defaultLocale;
  event.locals.locale = locale;

  // <html lang dir> dari src/app.html
  const response = await resolve(event, {
    transformPageChunk: ({ html }) =>
      html
        .replace("%lang%", getLocaleLang(locale))
        .replace("%dir%", getHTMLTextDir(locale)),
  });

  // Set-Cookie dari locale yang ditentukan proxy
  for (const [name, value] of proxyHeaders) {
    response.headers.append(name, value);
  }

  return response;
};
```

Lalu tambahkan placeholder `%lang%` dan `%dir%` ke `src/app.html`:

```html fileName="src/app.html"
<!doctype html>
<html lang="%lang%" dir="%dir%">
  <head>
    %sveltekit.head%
  </head>
  <body>
    <div style="display: contents">%sveltekit.body%</div>
  </body>
</html>
```

> Proxy mengikuti bagian `routing` dari konfigurasi Anda (mode prefix, penyimpanan di cookie atau header). Lihat [Konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md).

- [Konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)

> SvelteKit 2: impor `Handle` dari `@sveltejs/kit`, serta `building` dan `dev` dari `$app/environment`.

> Dengan `adapter-node`, halaman prerender disajikan sebagai file statis sebelum `handle` berjalan: proxy hanya berlaku untuk URL lainnya.

Jika locale tidak dikonfigurasi, kita ingin mengembalikan error 404. Untuk mempermudah, kita dapat membuat fungsi `match` untuk memeriksa apakah locale valid:

<Tabs group="sveltekit-version">
<Tab label="SvelteKit 3" value="sveltekit-3">

```ts fileName="src/params.ts"
import { defineParams } from "@sveltejs/kit/params";
import { locales } from "intlayer";

export const params = defineParams({
  locale: (param) => locales.find((locale) => locale === param),
});
```

</Tab>
<Tab label="SvelteKit 2" value="sveltekit-2">

```ts fileName="src/params/locale.ts"
import { locales, type Locale } from "intlayer";

export const match = (param: string): param is Locale =>
  locales.includes(param as Locale);
```

</Tab>
</Tabs>

> **Catatan:** Pastikan `src/app.d.ts` Anda menyertakan definisi locale:
>
> ```typescript
> declare global {
>   namespace App {
>     interface Locals {
>       locale: import("intlayer").Locale;
>     }
>   }
> }
> ```

Untuk file `+layout.svelte`, kita dapat menghapus semuanya, agar hanya menyimpan konten statis yang tidak terkait dengan i18n:

```svelte fileName="src/routes/+layout.svelte"
<script lang="ts">
	 import './layout.css';

    let { children } = $props();
</script>

<div class="app">
	{@render children()}
</div>

<style>
	.app {
    /*  */
	}
</style>
```

Lalu buat halaman dan layout di bawah grup `[[locale=locale]]`. Key `layout` dan `home` yang mereka baca dideklarasikan seperti pada langkah 5, di `layout.content.ts` dan `home.content.ts`:

```ts fileName="src/routes/[[locale=locale]]/+layout.ts"
import { defaultLocale } from "intlayer";
import type { LayoutLoad } from "./$types";

export const prerender = true;

export const load: LayoutLoad = ({ params }) => ({
  // "params.locale" adalah locale yang dideklarasikan, dicek oleh src/params.ts
  locale: params.locale ?? defaultLocale,
});
```

```svelte fileName="src/routes/[[locale=locale]]/+layout.svelte"
<script lang="ts">
	import { untrack } from 'svelte';
	import { useIntlayer, setupIntlayer } from "svelte-intlayer";
	import Header from './Header.svelte';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	// Inisialisasi Intlayer dengan locale dari route
	const intlayer = setupIntlayer(untrack(() => data.locale));
	// Menjaga locale tetap sinkron saat berpindah antar locale
	$effect.pre(() => {
		intlayer.setLocale(data.locale);
	});
	// Gunakan kamus konten layout
	const layoutContent = useIntlayer('layout');
</script>

<Header />

<main>
	{@render children()}
</main>

<footer>
	<p>
		{$layoutContent.footer.prefix.value}{' '}
		<a href="https://svelte.dev/docs/kit">{$layoutContent.footer.linkLabel.value}</a>{' '}
		{$layoutContent.footer.suffix.value}
	</p>
</footer>

<style>
  /*  */
</style>
```

```ts fileName="src/routes/[[locale=locale]]/+page.ts"
export const prerender = true;
```

```svelte fileName="src/routes/[[locale=locale]]/+page.svelte"
<script lang="ts">
	import { useIntlayer } from "svelte-intlayer";

	// Gunakan kamus konten home
	const homeContent = useIntlayer('home');
</script>

<svelte:head>
	<title>{$homeContent.title.value}</title>
</svelte:head>

<section>
	<h1>
		{$homeContent.title}
	</h1>
</section>

<style>
  /*  */
</style>
```

</Step>
<Step number={9} title="Tautan Internasionalisasi" isOptional={true}>

Untuk SEO, disarankan untuk menambahkan prefix locale pada rute Anda (misalnya, `/en/about`, `/fr/about`). Komponen ini secara otomatis menambahkan prefix locale saat ini pada setiap tautan.

```svelte fileName="src/lib/components/LocalizedLink.svelte"
<script lang="ts">
  import type { Snippet } from "svelte";
  import { localizeHref } from "intlayer";
  import { useLocale } from "svelte-intlayer";

  let { href = "", children }: { href?: string; children?: Snippet } = $props();
  const { locale } = useLocale();

  // Bantuan untuk menambahkan prefix URL dengan locale saat ini
  const localizedHref = $derived(localizeHref(href, $locale));
</script>

<a href={localizedHref}>
  {@render children?.()}
</a>
```

SvelteKit 3 menghapus alias `$lib`. Untuk mengimpor komponen, deklarasikan subpath import `#lib` di `package.json` (SvelteKit 2: `$lib/components/LocalizedLink.svelte`):

```json fileName="package.json"
{
  "imports": {
    "#lib/*": "./src/lib/*"
  }
}
```

```svelte fileName="src/routes/[[locale=locale]]/Header.svelte"
<script lang="ts">
  import LocalizedLink from "#lib/components/LocalizedLink.svelte";
</script>

<LocalizedLink href="/about">Tentang</LocalizedLink>
```

Link eksternal, path relatif (`#faq`, `../`) dan file (`/logo.png`) tetap apa adanya.

<Tabs group="localized-link">
  <Tab label="Komponen" value="component">

Dari kode, lokalkan tujuan dengan cara yang sama. Dengan hook di bawah, `localizedGoto("/about")` menuju ke `/fr/about`:

```typescript fileName="src/lib/useLocalizedGoto.ts"
import { goto } from "$app/navigation";
import { localizeHref } from "intlayer";
import { get } from "svelte/store";
import { useLocale } from "svelte-intlayer";

export const useLocalizedGoto = () => {
  const { locale } = useLocale();

  return (url: string, options?: Parameters<typeof goto>[1]) =>
    goto(localizeHref(url, get(locale)), options);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Untuk bernavigasi dari kode, bungkus `goto` milik SvelteKit dengan `localize`: `localizedGoto("/about")` menuju ke `/fr/about`.

```typescript fileName="src/lib/navigation.ts"
import { goto } from "$app/navigation";
import { localize } from "svelte-intlayer/navigation";

export const localizedGoto = localize(goto);
```

  </Tab>
  <Tab label="Plugin" value="plugin">

Opsi `navigation` melokalkan `goto` (`$app/navigation`) saat build, hanya di kode Anda: import tetap sama dan `goto("/about")` menuju ke `/fr/about`.

```ts fileName="vite.config.ts"
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { svelteKitNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [intlayer({ navigation: svelteKitNavigation() }), sveltekit()],
});
```

  </Tab>
</Tabs>

</Step>
<Step number={10} title="Pengalih Bahasa" isOptional={true}>

Untuk memungkinkan pengguna mengganti bahasa, perbarui URL.

```svelte fileName="src/lib/components/LanguageSwitcher.svelte"
<script lang="ts">
  import { getLocalizedUrl, getLocaleName } from 'intlayer';
  import { useLocale } from "svelte-intlayer";
  import { page } from '$app/state';
  import { goto } from '$app/navigation';

  const { locale, setLocale, availableLocales } = useLocale({
    onLocaleChange: (newLocale) => {
      const localizedPath = getLocalizedUrl(page.url.pathname, newLocale);
      // Mempertahankan posisi scroll dan fokus (SvelteKit 2: noScroll: true, keepFocus: true)
      goto(localizedPath, { reset: false });
    },
  });
</script>

<ul class="locale-list">
  {#each availableLocales as localeEl}
    <li>
      <a
        href={getLocalizedUrl(page.url.pathname, localeEl)}
        onclick={(e) => {
          e.preventDefault();
          setLocale(localeEl); // Akan mengatur locale di store dan memicu onLocaleChange
        }}
        class:active={$locale === localeEl}
      >
        {getLocaleName(localeEl)}
      </a>
    </li>
  {/each}
</ul>

<style>
  /* */
</style>
```

</Step>
<Step number={11} title="Tambahkan proxy backend" isOptional={true}>

Plugin `intlayer()` menjalankan proxy locale di server dev dan preview Vite, dan `hooks.server.ts` menjalankannya di produksi (langkah 8). Untuk membiarkan beberapa request apa adanya, seperti route API Anda, berikan fungsi `ignore` ke keduanya:

> Sejak Intlayer v9, `intlayerProxy()` sudah disertakan dalam plugin `intlayer()` dan aktif secara default (`routing.enableProxy: true`). Mendaftarkannya terpisah kini opsional: cara ini dipertahankan demi kompatibilitas mundur dan untuk mengatur urutan plugin. Atur `routing.enableProxy: false` untuk menonaktifkannya. Lihat [catatan rilis v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/releases/v9.md).

- [catatan rilis v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/releases/v9.md)

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { sveltekit } from "@sveltejs/kit/vite";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
    sveltekit(),
  ],
});
```

</Step>
<Step number={12} title="Mengatur editor visual dan Intlayer Studio" isOptional={true}>

Untuk mengatur editor intlayer, Anda harus mengikuti [dokumentasi editor intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md).

- [dokumentasi editor intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)

Untuk mengatur Studio intlayer, Anda harus mengikuti [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md).

- [dokumentasi CMS intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

Untuk dapat memvisualisasikan selector editor intlayer, Anda harus menggunakan sintaks komponen dalam konten intlayer Anda.

```svelte fileName="Component.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("component");

  const Component = $derived($content.component);
</script>

<div>

  <!-- Render konten sebagai konten sederhana -->
  <h1>{$content.title}</h1>

  <!-- Render konten sebagai komponen (diperlukan oleh editor) -->
  <Component />
</div>
```

</Step>
<Step number={13} title="Ekstrak konten komponen Anda" isOptional={true}>

Mengubah ribuan file yang sudah ada secara manual memakan waktu.

[Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md) / [extractor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md) Intlayer mengubah komponen Anda dan mengekstrak kontennya.

- [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md)
- [extractor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md)

Untuk mengaturnya, Anda dapat menambahkan bagian `compiler` di file `intlayer.config.ts` Anda:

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

</Steps>

### Konfigurasi Git

Disarankan untuk mengabaikan file-file yang dihasilkan oleh Intlayer.

```plaintext fileName=".gitignore"
# Abaikan file-file yang dihasilkan oleh Intlayer
.intlayer
```

### Melangkah Lebih Jauh

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apa saja solusi berbeda yang tersedia untuk menginternasionalkan aplikasi SvelteKit?">

- **`svelte-i18n`** dan **`typesafe-i18n`**: katalog pesan berbasis store, yang disambungkan secara manual ke fungsi load.
- **`Paraglide`**: pesan terkompilasi dengan typing yang kuat, hanya berfokus pada lapisan pesan.
- **`Intlayer`**: solusi paling canggih. Konten dideklarasikan di mana saja dalam codebase ([di samping tiap komponen atau terpusat](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/per-component_vs_centralized_i18n.md)) dan dikompilasi saat build, dengan routing yang peka locale, deteksi locale di sisi server, terjemahan AI, editor visual, dan Intlayer Studio.

Di SvelteKit perbedaannya terlihat pada bagian sisi server: deteksi locale di hooks, tautan terlokalisasi, dan integrasi editor sudah disertakan dalam library, bukan dirakit per proyek. Lihat [mengapa Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/interest_of_intlayer.md) dan [benchmark i18n Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/svelte.md).

- [mengapa Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/interest_of_intlayer.md)
- [Solusi i18n Terbaik untuk Svelte di Tahun 2027 - Laporan Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/svelte.md)

</Question>
<Question title="Berapa banyak i18n menambah ukuran bundle SvelteKit saya?">

Jauh lebih sedikit daripada solusi berbasis namespace, karena halaman tidak pernah mengunduh katalog yang tidak di-render. Markup yang di-render di server menyelesaikan kontennya di server. Ukuran library yang diukur pada Svelte, gzip: 3,8 KiB untuk `svelte-intlayer`, 16,6 KiB untuk `svelte-i18n`, 1,8 KiB untuk `paraglide-js`. Lihat [optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md) dan [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/svelte.md).

- [kamus dinamis](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/index.md)
- [optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md)
- [Solusi i18n Terbaik untuk Svelte di Tahun 2027 - Laporan Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/svelte.md)

</Question>
<Question title="Bisakah saya bermigrasi dari svelte-i18n atau typesafe-i18n tanpa menulis ulang komponen?">

Sebagian besar bisa. Ikuti [panduan migrasi Svelte I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/svelte-i18n.md) untuk memindahkan konten. Anda juga bisa bermigrasi bertahap: [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md) mempertahankan katalog JSON yang ada sebagai sumber kebenaran dan menghasilkan kamus Intlayer darinya, sehingga kedua lapisan tetap sinkron saat Anda memindahkan komponen satu per satu.

- [panduan migrasi Svelte I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/svelte-i18n.md)
- [Plugin Sync JSON: pertahankan file JSON i18n Anda](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md)

</Question>
<Question title="Bisakah saya menyimpan file terjemahan JSON yang sudah ada?">

Ya. Plugin [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md) menjaga file `/messages/{locale}/{namespace}.json` Anda sebagai sumber kebenaran dan menghasilkan kamus Intlayer darinya, di kedua arah. Plugin [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-po.md) melakukan hal yang sama untuk katalog gettext, dan [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md) memungkinkan Anda membagi konten berdasarkan bahasa daripada mengelompokkan lokal dalam satu file.

- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-po.md)
- [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md)

</Question>
<Question title="Apakah saya harus memindahkan konten saya key by key?">

Tidak. Jalankan `npx intlayer extract` dan Intlayer membaca file Anda, mengeluarkan string yang dihadapi pengguna, dan menulis file `.content` di sebelah masing-masing, sehingga Anda meninjau diff alih-alih menyalin string ke dalam katalog satu per satu.

Untuk proses otomatis penuh, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md) melakukan hal yang sama saat build time: memindai kode pada setiap perubahan, menghasilkan kamus, dan menyinkronkannya dengan HMR.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md)

Dua batasan perlu diketahui sebelum Anda mengaktifkan compiler. Ini bekerja dengan analisis statis, jadi string yang hanya ada saat runtime, seperti kode kesalahan API atau field CMS, tetap berada di luar jangkauan. Dan ini harus membedakan teks yang dilihat pengguna dari logika aplikasi seperti `className="active"` atau kode status, yang memerlukan beberapa anotasi di basis kode yang besar. [Perintah extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md) menghindari keduanya dengan menjaga Anda tetap memegang kendali.

- [Perintah extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md)

</Question>
<Question title="Apa tooling editor dan agen AI yang tersedia?">

Lima bagian, semuanya opsional:

- **[Ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)**: lompat dari kunci `useIntlayer` ke file konten yang mendeklarasikannya, ekstrak konten dari komponen, serta jalankan build, fill, test, push, dan pull dari command palette atau tab Intlayer khusus.
- **[Server LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)**: kemampuan yang sama di editor apa pun yang mendukung LSP, dengan go to definition, find all references, pratinjau hover nilai terjemahan, pelengkapan otomatis kunci dan field, serta peringatan saat kunci tidak dideklarasikan di mana pun. Ia juga mengenali panggilan `i18next`, `react-i18next`, `next-intl`, dan `use-intl`, yang membantu selama migrasi.
- **[Server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)**: menyediakan dokumentasi dan CLI Intlayer untuk Cursor, VS Code, Claude Desktop, Claude Code, dan ChatGPT, sehingga asisten menjawab dari dokumentasi terkini alih-alih menebak, dan dapat menjalankan perintah seperti `intlayer fill` sendiri.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)**: skill terfokus seperti `intlayer-config`, `intlayer-cli`, dan `intlayer-content`, ditambah satu per framework, yang mengajarkan agen pengaturan routing Anda dan jenis content node.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/eslint.md)**: `no-raw-text` menandai string hardcode, dengan aturan lain untuk kunci kamus statis dan konten yang tidak terpakai.

</Question>
<Question title="Bisakah saya melakukan destructuring pada konten yang dikembalikan `useIntlayer`?">

Bisa, melalui `$derived`. `useIntlayer` mengembalikan store Svelte, sehingga `const { title } = useIntlayer("home")` menghasilkan `undefined`. Baca dulu store dengan `$`, lalu lakukan destructuring:

```svelte
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("home");
  const { title } = $derived($content);
</script>

<h1>{title}</h1>
```

`$derived` menjaga setiap field tetap sinkron dengan locale. Tanpanya, `const { title } = $content` hanya membaca konten sekali dan tidak diperbarui saat locale berubah.

</Question>
<Question title="Apakah Intlayer bekerja dengan server side rendering dan prerender di SvelteKit?">

Ya. Langkah 8 membahas deteksi locale di sisi server dalam `hooks.server.ts`, sehingga respons HTML pertama sudah memakai bahasa yang benar, dan itulah yang dibaca mesin pencari serta crawler media sosial. Route yang di-prerender menyelesaikan kontennya saat build.

</Question>
<Question title="Bagaimana cara mengatur rute dan tautan terlokalisasi?">

Langkah 7 dan 9 membahas hal ini. Segmen locale di pohon rute ditambah `localizeHref` untuk tautan menjaga navigasi tetap dalam bahasa yang aktif, dan `routing.mode` menentukan apakah locale default diberi prefix atau tidak. Lihat [referensi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md).

- [referensi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)

</Question>
<Question title="Bagaimana cara membuat pengalih bahasa di Svelte?">

Langkah 10 menampilkan komponennya. `useLocale` menyediakan locale aktif, daftar locale yang dideklarasikan, dan setter yang menyimpan pilihan di cookie, sedangkan `getLocalizedUrl` menulis ulang path saat ini agar pembaca tetap di halaman yang sama setelah berganti bahasa.

</Question>
<Question title="Bagaimana cara menerjemahkan aplikasi SvelteKit secara otomatis dengan AI?">

Jalankan `npx intlayer fill`. Perintah ini mengisi terjemahan yang hilang menggunakan LLM pilihan Anda dengan provider dan API key Anda sendiri, dan `--git-diff` membatasi proses ke file yang diubah. Lihat [perintah fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/fill.md) dan [integrasi CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/CI_CD.md).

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

Melalui [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md), yang memungkinkan siapa saja mengedit teks langsung di aplikasi yang berjalan, atau melalui [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md), yang memisahkan konten sehingga dapat diubah tanpa perlu redeploy kode.

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

</Question>
<Question title="Apakah Intlayer gratis dan open source?">

Ya, di bawah lisensi MIT, termasuk penggunaan komersial. Studio yang di-host adalah layanan berbayar opsional yang juga dapat [di-host sendiri (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md).

- [di-host sendiri (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md)

</Question>

</FAQ>
