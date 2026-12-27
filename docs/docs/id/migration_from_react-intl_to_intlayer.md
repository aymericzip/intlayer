---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Migrasi dari react-intl (FormatJS) ke Intlayer"
description: "Migrasikan aplikasi React dari react-intl ke Intlayer langkah demi langkah. useIntl, FormattedMessage, dan semua komponen Formatted* tetap berfungsi dengan compat adapter @intlayer/react-intl."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - internationalization
  - i18n
  - ICU
  - React
  - Vite
slugs:
  - doc
  - migration
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Membaca file pesan dengan aturan konten sebagai ganti plugin `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migrasi dari react-intl (FormatJS) ke Intlayer

## Mengapa migrasi dari react-intl ke Intlayer?

<AccordionGroup>
<Accordion header="Ukuran bundle">

Dengan react-intl, semua pesan locale diberikan ke `IntlProvider`, sehingga setiap halaman membawa seluruh katalog. Intlayer hanya memuat konten yang dibutuhkan tiap halaman. Pada aplikasi TanStack Start (React) dengan 10 halaman dan 10 bahasa, dalam mode statis, satu halaman mengunduh **135,0 KB** JavaScript (gzip) dengan `react-intlayer`, dibandingkan 196,7 KB dengan `react-intl` dan 117,3 KB tanpa library i18n. Dengan konten yang dipecah per halaman dan bahasa, selisihnya menyempit menjadi 127,8 berbanding 132,9 KB ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md)). Angka ini untuk API native `react-intlayer` (Langkah 7). Adapter `@intlayer/react-intl` tidak diukur, dan adapter yang diukur untuk library lain (`@intlayer/use-intl`, `@intlayer/lingui`, `@intlayer/react-i18next`) tidak mencapai angka tersebut.

![JavaScript yang diunduh per halaman dengan 13 setup i18n TanStack Start, static dan scoped dynamic: dari 120.8 KB dengan lingo.dev hingga 199.3 KB dengan @intlayer/use-intl, dibandingkan 117.3 KB tanpa i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_tanstack.svg?raw=true)

</Accordion>
<Accordion header="Kemudahan pemeliharaan">

Id pesan **bertipe** sesuai kamus Anda setelah Anda mengimpor dari `@intlayer/react-intl` (Langkah 6): id yang tidak valid gagal pada pemeriksaan tipe. Konten dapat diletakkan di samping komponen yang memakainya.

</Accordion>
<Accordion header="Agen AI">

Konten yang berdekatan dengan komponen **mengurangi konteks yang dibutuhkan** LLM. Intlayer menyediakan **CLI** untuk menguji terjemahan yang hilang, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)**, **[server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)**, dan **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)**.

</Accordion>
<Accordion header="Otomatisasi">

Terjemahkan pesan yang hilang di pipeline CI/CD dengan LLM pilihan Anda, atau di latar belakang dengan [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md).

</Accordion>
<Accordion header="Skalabilitas bersama non-developer">

Intlayer menyediakan **[editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)** self-hosted dan **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)** agar penerjemah dan copywriter dapat mengedit konten secara real-time.

</Accordion>
</AccordionGroup>

> Untuk memahami asal-usul library ini, baca [sejarah i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md).

## Strategi migrasi

1. **Compat adapter (disarankan untuk aplikasi yang sudah ada)**: instal `@intlayer/react-intl`. Package ini mengekspos API yang sama dengan `react-intl` (`IntlProvider`, `useIntl`, `FormattedMessage`, `FormattedNumber`, `FormattedDate`, `defineMessages`, `createIntl`…) dan menyajikan pesan dari kamus Intlayer. ICU MessageFormat, plural, select, dan tag rich text berfungsi seperti sebelumnya.
2. **Migrasi penuh**: ganti pemanggilan react-intl secara bertahap dengan `useIntlayer` dan file `.content.ts` di samping komponen Anda.

## Daftar isi

<TOC/>

## Migrasi cepat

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

Perintah ini mendeteksi `react-intl` dan menghubungkan Intlayer di belakangnya, tanpa mengubah komponen Anda:

- menginstal Intlayer dan adapter `@intlayer/react-intl`
- memindahkan `react-intl` ke `devDependencies`, karena adapter menggantikan posisinya di bundle
- membuat `intlayer.config.ts` dengan [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) yang mengarah ke file pesan Anda yang sudah ada
- menambahkan `reactIntl()` ke `vite.config.ts`
- tidak mengubah route, provider, dan layout Anda

Dengan `--interactive`, Anda juga dapat menambahkan tool opsional: terjemahan AI, workflow GitHub Actions, skill untuk agent, server MCP, ekstensi VS Code, dan Studio.

> Agent AI dan job CI tidak dapat menjawab prompt: jalankan `npx intlayer init` tanpa `--interactive`.

Perintah ini melewati apa yang sudah disiapkan, jadi aman untuk dijalankan ulang. Lihat [referensi perintah `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/init.md) untuk semua opsi dan sub-perintah.

- [Referensi perintah `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/init.md)

Jika Anda menjalankan `init`, langkah 2 hingga 4 sudah selesai: periksa file yang dihasilkan, lalu lanjutkan ke langkah 5.

</Step>
<Step number={2} title="Instal paket Intlayer">

Instal paket Intlayer dan adapter kompatibilitas:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-intl
```

> Biarkan `react-intl` terpasang: adapter mencantumkannya sebagai peer dependency dan memakai tipenya (`devDependencies` sudah cukup).

</Step>
<Step number={3} title="Konfigurasi Intlayer">

Arahkan aturan konten ke file pesan Anda yang sudah ada. Katalog react-intl adalah map datar dengan id bertitik:

```json fileName="src/lang/en.json"
{
  "home.title": "Welcome",
  "home.greeting": "Hello {name}",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // ICU MessageFormat. 'home.title' → kamus `home`, kunci `title`
      format: "react-intl",
      content: ({ locale }) => `./src/lang/${locale}.json`,
    },
  ],
};

export default config;
```

> Segmen pertama setiap id (`home`) menjadi kamus Intlayer, sehingga setiap halaman hanya memuat kamus yang digunakannya. Saat Intlayer menulis kembali terjemahan, file tetap berbentuk datar.

</Step>
<Step number={4} title="Tambahkan plugin Vite">

`reactIntl()` menjalankan build Intlayer dan membuat alias `react-intl` ke `@intlayer/react-intl`, tanpa perubahan pada file sumber.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

> Menggunakan bundler lain? Ganti nama import menjadi `@intlayer/react-intl` (lihat langkah 6) dan gunakan plugin Intlayer untuk bundler Anda, misalnya `withIntlayer` dari `next-intlayer/server` untuk Next.js.

</Step>
<Step number={5} title="Berhenti memberikan pesan ke IntlProvider">

`IntlProvider` tetap berfungsi, tetapi pesan kini dimuat oleh Intlayer. Hapus prop `messages` dan import katalog:

```diff fileName="src/main.tsx"
  import { IntlProvider } from "react-intl";
- import { messages } from "./lang";

  export const App = ({ locale }: { locale: string }) => (
-   <IntlProvider locale={locale} messages={messages[locale]} defaultLocale="en">
+   <IntlProvider locale={locale} defaultLocale="en">
      <Home />
    </IntlProvider>
  );
```

> Jika `messages` masih diberikan, prop tersebut diabaikan dan peringatan ditampilkan di mode development.

</Step>
</Steps>

Komponen Anda tetap berfungsi tanpa perubahan (untuk id bertipe, lihat Langkah 6):

```tsx fileName="src/Home.tsx"
import { FormattedMessage, FormattedNumber, useIntl } from "react-intl";

export const Home = () => {
  const intl = useIntl();

  return (
    <main>
      <h1>{intl.formatMessage({ id: "home.title" })}</h1>
      <FormattedMessage id="home.greeting" values={{ name: "Ada" }} />
      <FormattedNumber value={42} style="currency" currency="EUR" />
    </main>
  );
};
```

## Migrasi penuh

<Steps>
<Step number={6} title="Penggantian nama import secara eksplisit (opsional)" isOptional={true}>

Plugin Vite sudah menangani aliasing. Ganti nama import agar dependensinya eksplisit dan id pesan bertipe sesuai kamus Anda:

| Sebelum                                         | Sesudah                                                   |
| ----------------------------------------------- | --------------------------------------------------------- |
| `import { IntlProvider } from 'react-intl'`     | `import { IntlProvider } from '@intlayer/react-intl'`     |
| `import { useIntl } from 'react-intl'`          | `import { useIntl } from '@intlayer/react-intl'`          |
| `import { FormattedMessage } from 'react-intl'` | `import { FormattedMessage } from '@intlayer/react-intl'` |
| `import { defineMessages } from 'react-intl'`   | `import { defineMessages } from '@intlayer/react-intl'`   |
| `import { createIntl } from 'react-intl'`       | `import { createIntl } from '@intlayer/react-intl'`       |

</Step>
<Step number={7} title="Pindahkan konten ke file .content.ts" isOptional={true}>

Komponen baru dapat menggunakan konten Intlayer native, berdampingan dengan pemanggilan react-intl yang sudah ada:

```typescript fileName="src/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```tsx fileName="src/Home.tsx"
import { useIntlayer } from "react-intlayer";

export const Home = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

</Step>
<Step number={8} title="Aktifkan terjemahan berbasis AI" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

Terjemahan yang diisi ditulis kembali ke file JSON Anda. Lihat [dokumentasi CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md) untuk konfigurasi AI.

</Step>
</Steps>

## Yang dapat Anda hapus setelah migrasi

| File / pola                               | Mengapa tidak diperlukan lagi                                                |
| ----------------------------------------- | ---------------------------------------------------------------------------- |
| Prop `messages` dan pemuatan katalog      | Kamus dikompilasi dan dimuat oleh Intlayer.                                  |
| Langkah `formatjs compile`                | Intlayer mem-parsing pesan ICU langsung dari file JSON.                      |
| Pembuatan id oleh `babel-plugin-formatjs` | Gunakan id bertitik yang eksplisit agar setiap id dipetakan ke sebuah kamus. |

## Konfigurasi TypeScript

Sertakan tipe yang dihasilkan di `tsconfig.json` Anda:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Konfigurasi Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Mengapa pesan react-intl saya hilang setelah migrasi ke Intlayer?">

Periksa id pesannya. Segmen pertama sebelum titik pada id menamai dictionary, sehingga `home.title` membaca `title` di `home`. Id yang dihasilkan `babel-plugin-formatjs` berupa hash yang tidak cocok dengan entri mana pun di katalog Anda. Beri setiap pesan id eksplisit bertitik. Pesan yang hilang memakai fallback `defaultMessage`, lalu id.

</Question>

<Question title="Bisakah saya migrasi dari react-intl di proyek Next.js atau Webpack?">

Bisa, dengan satu langkah tambahan. `reactIntl()` hanya mencakup Vite, jadi di tempat lain ganti import dari `react-intl` menjadi `@intlayer/react-intl` dan tambahkan plugin Intlayer untuk bundler Anda agar dictionary di-build, seperti `withIntlayer` dari `next-intlayer/server` untuk Next.js.

</Question>

<Question title="Apakah saya harus mempertahankan IntlProvider setelah migrasi dari react-intl?">

Ya. `IntlProvider` tetap memberikan locale dan pengaturan format ke komponen, jadi teruskan `locale` dan `defaultLocale` seperti biasa. Hanya prop `messages` yang hilang: Intlayer memuat pesan dari dictionary-nya, mengabaikan prop tersebut, dan memberi peringatan saat development. Anda kemudian bisa menghapus kode yang meng-import satu katalog per locale.

</Question>

</FAQ>

## Go Further

- [Compat adapter react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/react-intl.md)
- [Aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md)
- [Intlayer dengan Vite dan React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+react.md)
- [Migrasi dari react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_react-i18next_to_intlayer.md)
- [Editor visual Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
