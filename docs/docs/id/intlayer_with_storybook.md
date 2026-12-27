---
createdAt: 2026-03-20
updatedAt: 2026-12-26
priority: 6
title: "Storybook i18n - Panduan lengkap menerjemahkan aplikasi Anda"
description: "Siapkan Intlayer di Storybook: decorator story multibahasa dan pergantian locale, dengan konten bertipe yang sama seperti aplikasi Anda."
keywords:
  - Internasionalisasi
  - Dokumentasi
  - Intlayer
  - Storybook
  - React
  - i18n
  - TypeScript
  - Vite
  - Webpack
slugs:
  - doc
  - storybook
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Gunakan aturan konten sebagai ganti `contentDir` dan `compiler.output`"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Perbarui penggunaan API useIntlayer Solid ke akses properti langsung"
  - version: 8.4.5
    date: 2026-03-20
    changes: "Init doc"
author: aymericzip
---

# Intlayer dengan Storybook

## Daftar Isi

<TOC/>

## Mengapa Intlayer dibandingkan alternatif?

Dibandingkan `storybook-react-i18next` atau `i18next`, Intlayer menyertakan pengoptimalan berikut:

<AccordionGroup>
<Accordion header="Cakupan Storybook Lengkap">

**Dekorator story multibahasa**, **pengalihan lokal**, dan hal yang dibutuhkan untuk menskalakan internasionalisasi (i18n) di seluruh sistem desain.

</Accordion>
<Accordion header="Ukuran bundle">

Halaman hanya memuat konten yang diperlukan alih-alih file JSON berukuran besar, sehingga membantu **mengurangi ukuran bundle dan halaman**.

</Accordion>
<Accordion header="Kemudahan Pemeliharaan">

Konten dikelompokkan per fitur, yang **memudahkan pemeliharaan** aplikasi besar: duplikasi atau hapus folder fitur tanpa meninjau seluruh codebase konten Anda. Konten juga **fully typed**.

</Accordion>
<Accordion header="Agen AI">

Konten yang ditempatkan bersama komponen **mengurangi konteks** yang dibutuhkan Large Language Model (LLM). **CLI** untuk menguji terjemahan yang hilang, serta **LSP**, **MCP**, dan **agent skills**, membuat pengalaman pengembang (DX) lebih lancar bagi agen AI.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)

</Accordion>
<Accordion header="Otomatisasi">

Terjemahkan di pipeline CI/CD dengan LLM pilihan Anda, dengan biaya penyedia AI Anda. **Compiler** mengotomatiskan ekstraksi konten, dan Intlayer Studio membantu **menerjemahkan di latar belakang**.

- [platform web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

</Accordion>
<Accordion header="Performa">

File JSON berukuran besar yang terhubung ke komponen dapat mengganggu kinerja dan reaktivitas. Intlayer mengoptimalkan pemuatan konten pada saat build.

</Accordion>
<Accordion header="Menskalakan bersama non-developer">

**Editor visual yang di-host sendiri** dan **Intlayer Studio** memungkinkan penerjemah, copywriter, dan rekan tim mengelola konten multibahasa bersama Anda secara **real-time**. Konten dapat disimpan secara lokal dan/atau jarak jauh.

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)

![Editor visual: teks yang dipilih di aplikasi, dengan nilainya dalam bahasa Inggris, Prancis, dan Spanyol di panel samping](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## Mengapa menggunakan Intlayer dengan Storybook?

Storybook digunakan untuk mengembangkan dan mendokumentasikan komponen UI secara terisolasi. Dengan Intlayer Anda dapat:

- **Pratinjau setiap lokal** di kanvas melalui pengalih di bilah alat.
- **Menemukan terjemahan yang hilang** sebelum produksi.
- **Mendokumentasikan komponen multibahasa** dengan konten yang type-safe, bukan string hard-coded.

## Pengaturan Langkah demi Langkah

<Tabs>
<Tab value="Vite Setup">

<Steps>
<Step number={1} title="Instal Dependensi">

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

| Paket            | Peran                                                         |
| ---------------- | ------------------------------------------------------------- |
| `intlayer`       | Inti - konfigurasi, kompilasi konten, CLI                     |
| `react-intlayer` | Pengikatan React - `IntlayerProvider`, hook `useIntlayer`     |
| `vite-intlayer`  | Plugin Vite - memantau dan mengompilasi file deklarasi konten |

</Step>
<Step number={2} title="Buat Konfigurasi Intlayer">

Buat `intlayer.config.ts` di root proyek Anda (atau di paket sistem desain Anda):

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // tambahkan lebih banyak lokal jika diperlukan
    ],
    defaultLocale: Locales.ENGLISH,
  },
  // Opsional: hanya mencari file *.content.ts di bawah ./src
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

> Semua opsi ada di referensi konfigurasi.

- [referensi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)

</Step>
<Step number={3} title="Tambahkan Plugin Vite ke Storybook">

Perluas konfigurasi Vite Storybook dengan plugin `intlayer()` melalui hook `viteFinal`:

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-vite";
import { defineConfig, mergeConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: [
    "@storybook/addon-essentials",
    // …addons lainnya
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },

  async viteFinal(baseConfig, { configType }) {
    const env = {
      command: configType === "DEVELOPMENT" ? "serve" : "build",
      mode: configType === "DEVELOPMENT" ? "development" : "production",
    } as const;

    const viteConfig = defineConfig(() => ({
      plugins: [
        intlayer({
          proxy: {
            ignore: (req) => req.url?.startsWith("/api"),
          },
        }),
      ],
    }));

    return mergeConfig(baseConfig, viteConfig(env));
  },
};

export default config;
```

`intlayer()` memantau file `*.content.ts` Anda dan membangun ulang kamus saat ada perubahan.

</Step>
<Step number={4} title="Tambahkan Dekorator `IntlayerProvider` dan Bilah Alat Lokal">

Di file `preview`, bungkus setiap story dengan `IntlayerProvider` dan tambahkan pengalih lokal ke bilah alat:

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  // Bungkus setiap story di dalam IntlayerProvider
  decorators: [
    (Story, context: StoryContext) => {
      const locale = context.globals.locale ?? "en";
      return (
        <IntlayerProvider locale={locale}>
          <Story />
        </IntlayerProvider>
      );
    },
  ],

  // Ekspos pengalih lokal di bilah alat Storybook
  globalTypes: {
    locale: {
      description: "Lokal yang aktif",
      defaultValue: "en",
      toolbar: {
        title: "Lokal",
        icon: "globe",
        items: [
          { value: "en", title: "English" },
          { value: "fr", title: "Français" },
          { value: "es", title: "Español" },
        ],
        dynamicTitle: true,
      },
    },
  },

  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
```

> Nilai `locale` harus sesuai dengan lokal yang dideklarasikan dalam `intlayer.config.ts` Anda.

</Step>
</Steps>
</Tab>
<Tab value="Webpack Setup">
<Steps>
<Step number={1} title="Instal Dependensi">

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install @intlayer/webpack --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add @intlayer/webpack --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add @intlayer/webpack --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add @intlayer/webpack --dev
```

</Step>
<Step number={2} title="Buat Konfigurasi Intlayer">

Buat `intlayer.config.ts` di root proyek Anda:

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

</Step>
<Step number={3} title="Konfigurasi Webpack Storybook">

Dengan builder Webpack (misalnya `@storybook/react-webpack5`), tambahkan plugin Intlayer melalui `webpackFinal`:

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-webpack5";
import { IntlayerPlugin } from "@intlayer/webpack";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: ["@storybook/addon-essentials"],
  framework: {
    name: "@storybook/react-webpack5",
    options: {},
  },

  webpackFinal: async (baseConfig) => {
    baseConfig.plugins = [...(baseConfig.plugins ?? []), new IntlayerPlugin()];
    return baseConfig;
  },
};

export default config;
```

</Step>
<Step number={4} title="Tambahkan Dekorator `IntlayerProvider` dan Bilah Alat Lokal">

Tambahkan dekorator dan global lokal yang sama ke `.storybook/preview.tsx`:

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  decorators: [
    (Story, context: StoryContext) => {
      const locale = context.globals.locale ?? "en";
      return (
        <IntlayerProvider locale={locale}>
          <Story />
        </IntlayerProvider>
      );
    },
  ],

  globalTypes: {
    locale: {
      description: "Lokal yang aktif",
      defaultValue: "en",
      toolbar: {
        title: "Lokal",
        icon: "globe",
        items: [
          { value: "en", title: "English" },
          { value: "fr", title: "Français" },
          { value: "es", title: "Español" },
        ],
        dynamicTitle: true,
      },
    },
  },
};

export default preview;
```

</Step>
</Steps>
</Tab>
</Tabs>

## Mendeklarasikan Konten

Buat file `*.content.ts` di samping setiap komponen. Intlayer mengambilnya saat kompilasi.

```typescript fileName="src/components/CopyButton/CopyButton.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type Dictionary, t } from "intlayer";

const copyButtonContent = {
  key: "copy-button",
  content: {
    label: t({
      en: "Copy content",
      fr: "Copier le contenu",
      es: "Copiar contenido",
    }),
  },
} satisfies Dictionary;

export default copyButtonContent;
```

> Format dan fitur lainnya ada di dokumentasi deklarasi konten.

- [dokumentasi deklarasi konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md)

## Menggunakan `useIntlayer` dalam Komponen

```tsx fileName="src/components/CopyButton/index.tsx" codeFormat="typescript"
"use client";

import { type FC } from "react";
import { useIntlayer } from "react-intlayer";

type CopyButtonProps = {
  content: string;
};

export const CopyButton: FC<CopyButtonProps> = ({ content }) => {
  const { label } = useIntlayer("copy-button");

  return (
    <button
      onClick={() => navigator.clipboard.writeText(content)}
      aria-label={label.value}
      title={label.value}
    >
      Salin
    </button>
  );
};
```

`useIntlayer` mengembalikan kamus untuk lokal dari `IntlayerProvider` terdekat. Mengganti lokal di bilah alat akan me-render ulang story dengan terjemahan tersebut.

## Menulis Story untuk Komponen yang di-Internasionalisasi

Dengan dekorator terpasang, story tidak perlu diubah. Bilah alat menentukan lokal seluruh kanvas:

```tsx fileName="src/components/CopyButton/CopyButton.stories.tsx" codeFormat="typescript"
import type { Meta, StoryObj } from "@storybook/react";
import { CopyButton } from ".";

const meta: Meta<typeof CopyButton> = {
  title: "Components/CopyButton",
  component: CopyButton,
  tags: ["autodocs"],
  argTypes: {
    content: { control: "text" },
  },
};

export default meta;
type Story = StoryObj<typeof CopyButton>;

/** Story default - ubah lokal di bilah alat untuk melihat pratinjau terjemahan. */
export const Default: Story = {
  args: {
    content: "npm install intlayer react-intlayer",
  },
};

/** Me-render tombol di dalam blok kode, kasus penggunaan dunia nyata yang umum. */
export const InsideCodeBlock: Story = {
  render: (args) => (
    <div style={{ position: "relative", display: "inline-block" }}>
      <pre style={{ background: "#1e1e1e", color: "#fff", padding: "1rem" }}>
        <code>{args.content}</code>
      </pre>
      <div style={{ position: "absolute", top: 8, right: 8 }}>
        <CopyButton content={args.content} />
      </div>
    </div>
  ),
  args: {
    content: "npx intlayer init",
  },
};
```

> Story mewarisi global `locale` dari bilah alat, jadi Anda dapat memeriksa setiap lokal tanpa menyentuh kode story.

## Menguji Terjemahan dalam Story

Gunakan fungsi `play` Storybook untuk memastikan teks terjemahan yang dirender untuk lokal tertentu:

```tsx fileName="src/components/CopyButton/CopyButton.stories.tsx" codeFormat="typescript"
import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "@storybook/test";
import { CopyButton } from ".";

const meta: Meta<typeof CopyButton> = {
  title: "Components/CopyButton",
  component: CopyButton,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CopyButton>;

export const AccessibleLabel: Story = {
  args: { content: "Hello World" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");

    // Verifikasi tombol memiliki nama aksesibel yang tidak kosong
    await expect(button).toHaveAccessibleName();
    // Verifikasi tombol tidak dinonaktifkan
    await expect(button).not.toBeDisabled();
    // Verifikasi aksesibilitas keyboard
    button.focus();
    await expect(button).toHaveFocus();
  },
};
```

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bagaimana cara mempratinjau bahasa kanan ke kiri seperti bahasa Arab di Storybook?">

Tambahkan locale tersebut ke `intlayer.config.ts` dan ke `items` toolbar, lalu atur arah teks di decorator Anda dengan `getHTMLTextDir`:

```tsx fileName=".storybook/preview.tsx"
import { getHTMLTextDir } from "intlayer";

<IntlayerProvider locale={locale}>
  <div dir={getHTMLTextDir(locale)}>
    <Story />
  </div>
</IntlayerProvider>;
```

</Question>

<Question title="Mengapa terjemahan saya tidak muncul di Storybook?">

Periksa apakah plugin Intlayer sudah ditambahkan di `viteFinal` atau `webpackFinal`. Lalu pastikan file `*.content.*` Anda cocok dengan pattern `content` di `intlayer.config.ts` (`/src/**` dalam panduan ini), dan setiap nilai toolbar adalah locale yang dideklarasikan. Story juga memerlukan decorator `IntlayerProvider`.

</Question>

<Question title="Bisakah saya berbagi konten terjemahan antara aplikasi dan Storybook design system?">

Bisa. Setiap komponen menyimpan kontennya di file `.content.ts` di sebelahnya, dan Storybook membacanya dengan hook `useIntlayer` yang sama dengan aplikasi. Story tidak memerlukan salinan terjemahan: toolbar meneruskan locale ke `IntlayerProvider`, dan komponen di-render ulang dengan teks yang sesuai. Di monorepo, letakkan `intlayer.config.ts` di package design system.

</Question>

</FAQ>

## Sumber Daya Tambahan

- [Referensi konfigurasi Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)
- [Dokumentasi deklarasi konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md)
- [Dokumentasi CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)
- [Dokumentasi Storybook](https://storybook.js.org/docs)
