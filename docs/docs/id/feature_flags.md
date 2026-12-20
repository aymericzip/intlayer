---
createdAt: 2026-12-16
updatedAt: 2026-12-20
priority: 8
title: "Feature flag: flag bertipe yang Anda ubah dari Studio, tanpa rebuild"
description: "Deklarasikan feature flag boolean dan string bertipe di intlayer.config.ts, baca dengan useFlag di React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit, atau vanilla JS, dan ubah dari Intlayer Studio tanpa rebuild."
keywords:
  - Feature Flags
  - Feature Toggles
  - useFlag
  - Kill Switch
  - A/B Testing
  - Progressive Rollout
  - Live Content
  - Studio
  - React
  - Next.js
  - Vue
  - Svelte
  - Angular
  - Intlayer
slugs:
  - doc
  - concept
  - feature-flags
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`experiment` pada aturan default ke key eksperimennya; `intlayer build` menyertakan nilai dan aturan CMS saat memiliki access key"
  - version: 10.0.0
    date: 2026-12-17
    changes: "Menambahkan `experiments`: aturan penargetan, rollout bertahap, dan uji A/B pada flag, serta kamus dan tabel yang variannya mengikuti flag"
  - version: 10.0.0
    date: 2026-12-17
    changes: "Menambahkan useFlag untuk Next.js, Vue, Svelte, Solid, Preact, Angular, Lit, dan vanilla JS; nilai ditulis di modul JS; flags.json hanya berisi nilai yang Anda atur"
  - version: 10.0.0
    date: 2026-12-16
    changes: "Riwayat awal"
author: aymericzip
---

# Feature Flag Intlayer

Feature flag memungkinkan Anda menyalakan atau mematikan fitur, atau memilih varian, tanpa mengubah kode. Anda mendeklarasikan setiap flag di `intlayer.config.ts`, membacanya dengan `useFlag`, dan mengubahnya dari [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md). Aplikasi yang berjalan menerima nilai baru dalam hitungan detik melalui [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/live-sync.md).

> Feature flag masih berupa pratinjau: API-nya masih dapat berubah.

## Daftar Isi

<TOC />

## Mengapa menggunakan feature flag Intlayer?

<AccordionGroup>
<Accordion header="Bertipe dari konfigurasi Anda">

Flag boolean mengembalikan `boolean`. Flag string mengembalikan union dari nilai yang dideklarasikan, sehingga `useFlag("pricing-layout")` bertipe `"grid" | "list"`. Key atau nilai yang salah ketik akan gagal saat kompilasi.

</Accordion>
<Accordion header="Diubah tanpa rebuild">

Ubah nilai di Studio dan setiap aplikasi yang berjalan dengan `intlayer live` menerapkannya dalam hitungan detik. Gunakan untuk meluncurkan fitur secara bertahap, atau untuk mematikan fitur yang rusak di production.

</Accordion>
<Accordion header="Bekerja tanpa CMS">

Nilai disimpan di file JSON dalam proyek Anda. Tanpa access key, edit file itu dan aplikasi Anda membacanya. Studio hanya menambahkan pengeditan jarak jauh dan pembaruan live.

</Accordion>
</AccordionGroup>

## Setup

<Steps>
<Step number={1} title="Deklarasikan flag Anda">

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... other configuration settings
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "pricing-layout": {
      type: "string",
      values: ["grid", "list"],
      default: "grid",
      description: "Layout of the pricing page",
    },
  },
};

export default config;
```

Restart dev server Anda, atau jalankan `npx intlayer build`. Intlayer menghasilkan tipe flag dan membuat `.intlayer/flag/flags.json` kosong, tempat Anda dapat menimpa nilai secara lokal.

</Step>
<Step number={2} title="Baca sebuah flag">

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "react-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

```tsx fileName="src/app/checkout/page.tsx"
import { getFlag } from "next-intlayer/flags";

// Server component: read the value once per render
const CheckoutPage = () =>
  getFlag("new-checkout") ? <NewCheckout /> : <LegacyCheckout />;

export default CheckoutPage;
```

```tsx fileName="src/components/CheckoutButton.tsx"
"use client";

import { useFlag } from "next-intlayer/flags";

export const CheckoutButton = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return <button>{isNewCheckout ? "Pay now" : "Checkout"}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/components/Checkout.vue"
<script setup lang="ts">
import { useFlag } from "vue-intlayer/flags";

const isNewCheckout = useFlag("new-checkout"); // Ref<boolean>
</script>

<template>
  <NewCheckout v-if="isNewCheckout" />
  <LegacyCheckout v-else />
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/lib/Checkout.svelte"
<script lang="ts">
  import { useFlag } from "svelte-intlayer/flags";

  const isNewCheckout = useFlag("new-checkout"); // store of a boolean
</script>

{#if $isNewCheckout}
  <NewCheckout />
{:else}
  <LegacyCheckout />
{/if}
```

  </Tab>
  <Tab label="Solid" value="solid">

```tsx fileName="src/Checkout.tsx"
import { Show } from "solid-js";
import { useFlag } from "solid-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // Accessor<boolean>

  return (
    <Show when={isNewCheckout()} fallback={<LegacyCheckout />}>
      <NewCheckout />
    </Show>
  );
};
```

  </Tab>
  <Tab label="Preact" value="preact">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "preact-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Angular" value="angular">

```ts fileName="src/app/checkout.component.ts"
import { Component } from "@angular/core";
import { useFlag } from "angular-intlayer/flags";

@Component({
  selector: "app-checkout",
  template: `
    @if (isNewCheckout()) {
      <p>New checkout</p>
    } @else {
      <p>Legacy checkout</p>
    }
  `,
})
export class CheckoutComponent {
  isNewCheckout = useFlag("new-checkout"); // Signal<boolean>
}
```

Panggil `useFlag` dalam injection context: field initializer atau constructor.

  </Tab>
  <Tab label="Lit" value="lit">

```ts fileName="src/checkout-page.ts"
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import { useFlag } from "lit-intlayer/flags";

@customElement("checkout-page")
export class CheckoutPage extends LitElement {
  private newCheckout = useFlag(this, "new-checkout"); // .value: boolean

  render() {
    return this.newCheckout.value
      ? html`<new-checkout></new-checkout>`
      : html`<legacy-checkout></legacy-checkout>`;
  }
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

```ts fileName="src/main.ts"
import { useFlag } from "vanilla-intlayer/flags";

const newCheckout = useFlag("new-checkout");
const checkout = document.querySelector("#checkout");

const render = (isNewCheckout: boolean) => {
  checkout?.classList.toggle("checkout--new", isNewCheckout);
};

render(newCheckout.value);
newCheckout.subscribe(render);
```

  </Tab>
  <Tab label="Astro" value="astro">

```astro fileName="src/pages/checkout.astro"
---
import { getFlag } from "intlayer/flags";

const isNewCheckout = getFlag("new-checkout"); // boolean
---

{isNewCheckout ? <NewCheckout /> : <LegacyCheckout />}
```

Di dalam island, gunakan `useFlag` dari framework-nya.

  </Tab>
</Tabs>

Komponen yang menggunakan `useFlag` di-render ulang saat nilainya berubah.

</Step>
<Step number={3} title="Kirim flag ke Studio">

Buat access key di [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) (key baru dapat membaca dan menulis flag secara default), tambahkan ke `.env` Anda, lalu kirim konfigurasi:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="bun"
bun intlayer config push
```

Flag muncul di halaman **Feature flags** pada CMS, dengan nilai defaultnya. Setiap environment CMS memiliki nilainya sendiri.

</Step>
<Step number={4} title="Terapkan perubahan secara live">

Aktifkan Live Content, lalu jalankan aplikasi Anda di samping `intlayer live`:

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  // ... flags
};
```

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

Ubah flag di Studio: halaman diperbarui tanpa reload.

`intlayer live 3000:4143` menyajikan aplikasi Anda di port `3000` dan rute live di bawah `/_intlayer`. Lihat [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/live-sync.md) untuk Next.js dan server lain.

</Step>
</Steps>

## Mendeklarasikan flag

Setiap key dari `flags` adalah sebuah flag. Key menggunakan huruf, angka, `.`, `_`, dan `-`, hingga 100 karakter.

| Field         | Tipe                    | Deskripsi                                                                                          |
| ------------- | ----------------------- | -------------------------------------------------------------------------------------------------- |
| `type`        | `"boolean" \| "string"` | Wajib.                                                                                             |
| `values`      | `string[]`              | Wajib untuk flag `string`: nilai yang dapat diambil, minimal satu, tanpa duplikat.                 |
| `default`     | `boolean \| string`     | Nilai yang dipakai sampai seseorang mengubahnya. Default `false`, atau yang pertama dari `values`. |
| `description` | `string`                | Ditampilkan di Studio.                                                                             |

Flag string hanya menerima nilai yang dideklarasikan: teks bebas tidak didukung, sehingga setiap nilai yang ditangani kode Anda sudah diketahui sebelumnya.

## Membaca flag

Di luar komponen (server component, loader, middleware, rute API, halaman Astro, script Node), baca nilai saat ini dengan `getFlag`:

```ts
import { getFlag, getFlags, subscribeFlags } from "intlayer/flags";

const layout = getFlag("pricing-layout"); // "grid" | "list"

const unsubscribe = subscribeFlags((flags) => {
  console.log(flags["pricing-layout"]);
});
```

Setiap paket framework mengekspor ulang `getFlag`, `getFlags`, dan `subscribeFlags`. `subscribeFlags` memanggil Anda kembali pada setiap perubahan.

## Penargetan dan eksperimen

Secara default, setiap pengunjung mendapat nilai dari environment. `experiments` menyajikan nilai lain kepada sebagian pengunjung, dan dapat memilih konten yang mengikuti flag. Flag hanya mendeklarasikan nilainya: selebihnya ada di eksperimennya.

```ts fileName="intlayer.config.ts"
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"], default: "grid" },
},
experiments: {
  "new-checkout": {
    flag: "new-checkout",
    rules: [
      // Semua pengunjung berbahasa Prancis
      { kind: "target", when: { locales: ["fr"] }, value: true },
      // Lalu 10 % pengunjung seluler
      { kind: "rollout", percentage: 10, value: true, when: { devices: ["mobile"] } },
    ],
  },
  "pricing-layout": {
    flag: "pricing-layout",
    rules: [
      {
        kind: "experiment",
        allocation: 20, // 20 % pengunjung ikut serta
        arms: [{ value: "grid" }, { value: "list", weight: 1 }],
      },
    ],
  },
},
```

| Field          | Deskripsi                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------- |
| `flag`         | Wajib. Key flag yang disajikan eksperimen.                                                        |
| `rules`        | Aturan yang menentukan pengunjung mana mendapat nilai mana.                                       |
| `dictionaries` | Kamus yang variannya mengikuti flag. Lihat [Flag yang memilih konten](#flag-yang-memilih-konten). |
| `database`     | Tabel database yang variannya mengikuti flag.                                                     |
| `description`  | Tujuan eksperimen.                                                                                |

Intlayer membaca aturan secara berurutan, aturan eksperimen pertama sebuah flag sebelum eksperimen berikutnya. Aturan pertama yang berlaku menentukan hasilnya, dan pengunjung yang tidak terkena aturan apa pun mendapat nilai dari environment.

| Aturan       | Berlaku untuk                                                                                                                            |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `target`     | Semua pengunjung yang cocok dengan `when`.                                                                                               |
| `rollout`    | `percentage` % pengunjung yang cocok dengan `when`. Menaikkan persentase mempertahankan pengunjung yang sudah termasuk.                  |
| `experiment` | `allocation` % pengunjung yang cocok dengan `when` (default semua), dibagi antar `arms` menurut `weight`. Lengan pertama adalah kontrol. |

`when` mempersempit aturan ke audiens tertentu. Semua field yang Anda setel harus cocok:

| Field         | Cocok dengan                                                      |
| ------------- | ----------------------------------------------------------------- |
| `locales`     | Locale pengunjung. `"fr"` juga cocok dengan `"fr-CA"`.            |
| `countries`   | Negara pengunjung (kode ISO), jika server Anda menyediakannya.    |
| `urlPatterns` | Pathname halaman. `*` cocok dengan karakter apa pun: `"/blog/*"`. |
| `devices`     | `"mobile"`, `"tablet"`, atau `"desktop"`.                         |

Pengunjung mendapat nilai yang sama di setiap kunjungan. Intlayer menyimpan id anonim di cookie `INTLAYER_VISITOR` dan menurunkan nilainya dari id itu: tanpa request dan tanpa penyimpanan per flag. Rollout dan eksperimen membutuhkan id ini, jadi pembacaan tanpa pengunjung (build, skrip) hanya menerapkan aturan `target`.

Untuk memeriksa sebuah nilai, paksa lewat URL. Nilai itu tetap dipaksa selama sisa kunjungan:

```
https://example.com/?intlayer_force=pricing-layout:list,new-checkout:true
```

`useFlag` dan `getFlag` mengembalikan nilai yang disajikan kepada pengunjung. `getFlagDecision` juga memberi tahu aturan atau eksperimen mana yang memilihnya:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("pricing-layout");
// { value: "list", ruleIndex: 0, experiment: "pricing-layout", isControl: false }
```

Untuk uji A/B langkah demi langkah, dari deklarasi hingga hasil, lihat [A/B Testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/ab_testing.md).

> Aturan yang diatur di Studio berlaku sebelum aturan dari `intlayer.config.ts`. Aturan ini sampai ke aplikasi Anda melalui `intlayer live`, atau pada `intlayer build` berikutnya yang memiliki access key.

## Flag yang memilih konten

Eksperimen dapat membuat kamus mengikuti flag-nya. Komponen Anda membaca kamus seperti biasa: komponen tidak pernah membaca flag.

```ts fileName="intlayer.config.ts"
flags: {
  "cta-copy": { type: "string", values: ["default", "urgent"], default: "default" },
},
experiments: {
  "cta-copy": {
    flag: "cta-copy",
    dictionaries: ["cta"],
    rules: [
      {
        kind: "experiment",
        arms: [{ value: "default" }, { value: "urgent" }],
      },
    ],
  },
},
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      id: "Tersisa 3 tempat",
      en: "Only 3 spots left",
      fr: "Plus que 3 places",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="Cta.tsx"
const { label } = useIntlayer("cta"); // varian dari lengan pengunjung
```

- Flag string menyajikan varian yang namanya sama dengan nilainya. `"default"` menyajikan entri default, jadi flag yang memilih konten harus mendeklarasikan `"default"` di antara `values`.
- Flag boolean menyajikan varian yang namanya sama dengan flag saat `true`, dan entri default saat `false`.
- Varian yang tidak dideklarasikan kamus digantikan oleh varian dari provider, lalu entri default.
- Varian yang diberikan pada panggilan (`useIntlayer("cta", { variant: "urgent" })`) selalu menang.
- Sebuah kamus hanya dapat mengikuti satu flag.
- `intlayer build` memberi peringatan saat sebuah kamus tidak memiliki varian untuk suatu nilai flag-nya: pengunjung yang mendapat nilai itu akan melihat entri default.

### Rendering sisi server

Server belum mengenal pengunjung: server me-render nilai yang didapat pengunjung tanpa id, dan browser melakukan hydrate dengan output yang sama. Nilai pengunjung berlaku tepat setelah hydration. Single-page app menampilkannya sejak render pertama.

Untuk me-render nilai pengunjung di server, beri tahu Intlayer siapa pengunjung dari request tersebut:

```ts
import { setFlagContextResolver } from "@intlayer/core/flags";

setFlagContextResolver(() => ({
  visitorId: readCookie("INTLAYER_VISITOR"),
  country: readHeader("cf-ipcountry"),
}));
```

Aplikasi Anda hanya menanggung biaya fitur ini saat memakainya: proyek tanpa `experiments` tidak menyertakan kode ini sama sekali.

## Dari mana nilai berasal

Intlayer memilih nilai valid pertama, dengan urutan ini:

1. Nilai Studio untuk environment, selama `intlayer live` berjalan dengan access key, atau yang diambil oleh `intlayer build` dengan access key.
2. `.intlayer/flag/flags.json`, yang dapat Anda edit secara manual.
3. `default` dari deklarasi.

`flags.json` hanya berisi nilai yang Anda atur. Intlayer tidak pernah menulis nilai ke dalamnya, sehingga `default` yang diubah di `intlayer.config.ts` berlaku untuk setiap flag yang tidak diatur file ini. Hapus key dari file untuk kembali ke default:

```json fileName=".intlayer/flag/flags.json"
{
  "pricing-layout": "list"
}
```

Tanpa access key, `intlayer build` hanya membaca file dan nilai default. Dengan access key, ia juga mengambil nilai dan aturan yang diatur di Studio lalu menuliskannya ke build, tidak pernah ke `flags.json`. Nilai yang tidak cocok dengan deklarasinya (salah ketik di JSON, nilai string yang dihapus) diabaikan dengan peringatan di terminal, dan nilai default berlaku. File itu sendiri tetap seperti yang Anda tulis.

Commit `flags.json` jika tim Anda perlu berbagi nilai lokal yang sama, atau abaikan agar setiap developer menyimpan nilainya sendiri. `npx intlayer build --clean` mempertahankannya.

## Di production

Saat build, Intlayer menulis nilai ke `.intlayer/main/flags.mjs`, modul JavaScript biasa yang di-bundle bersama aplikasi Anda. `flags.json` tidak pernah di-import, dan aplikasi yang di-deploy tidak membutuhkan folder `.intlayer`.

> Biarkan `.intlayer` utuh sampai aplikasi Anda di-build: bundler me-resolve flag melaluinya. Jangan hapus atau keluarkan dari konteks build (`.dockerignore`, cache CI) antara `intlayer build` dan build aplikasi Anda.

Aplikasi yang di-bundle mempertahankan nilai dari build-nya. Untuk mengubah flag tanpa rebuild, jalankan dengan `intlayer live` dan Live Content aktif ([langkah 4](#setup)):

- **Browser** mendengarkan `intlayer live` dan memperbarui halaman yang terbuka.
- **Server Anda** (server rendering, rute API) menyegarkan nilai di latar belakang, paling sering sekali per detik.
- **Server Node biasa** (tanpa bundler) membaca nilai yang dihasilkan di `.intlayer/main`: deploy folder itu bersamanya.

Dalam mode proxy (`intlayer live 3000:4143`), aplikasi Anda dan Live Content berbagi satu port: tidak perlu subdomain atau rute tambahan. Lihat [Men-deploy Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/live-sync.md#men-deploy-live-content).

## Mengubah flag dari Studio

Halaman **Feature flags** di Studio mencantumkan flag dari environment yang dipilih. Ganti environment dari bilah atas.

- Sebuah switch mengubah flag boolean, sebuah daftar mengubah flag string.
- Perubahan di production meminta konfirmasi terlebih dahulu.
- **Reset ke default** muncul ketika nilai berbeda dari defaultnya.
- Flag yang dihapus dari `intlayer.config.ts` dipindahkan ke **Tidak lagi dideklarasikan**. Aplikasi Anda mengabaikannya. Hapus setelah tidak ada branch yang menggunakannya.

Admin dan anggota proyek dapat mengubah flag. Reviewer hanya dapat melihatnya.

## FAQ

<FAQ>

<Question title="Apakah saya membutuhkan Intlayer Studio?">

Tidak. Tanpa access key, edit `.intlayer/flag/flags.json` dan aplikasi Anda membacanya. Dengan Live Content aktif dan `npx intlayer live` berjalan, mengedit file juga memperbarui halaman yang terbuka.

</Question>
<Question title="Bisakah saya menargetkan pengguna, locale, atau persentase pengunjung?">

Ya, dengan `experiments`: locale, negara, URL, perangkat, persentase pengunjung, atau uji A/B. Lihat [Penargetan dan eksperimen](#penargetan-dan-eksperimen). Anda juga bisa memulai A/B test dari Studio: lihat [A/B Testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/ab_testing.md).

</Question>
<Question title="Apakah perubahan flag berlaku untuk aplikasi yang sudah di-deploy?">

Ya, jika aplikasi berjalan dengan `intlayer live` dan Live Content aktif: halaman yang terbuka dan server rendering sama-sama mengikuti perubahan. Aplikasi yang dijalankan tanpanya mempertahankan nilai dari build-nya sampai build berikutnya. Lihat [Di production](#di-production).

</Question>
<Question title="Apakah flag membuat bundle saya lebih berat?">

Hampir tidak. Nilai berupa objek kecil yang ditulis dalam modul yang dihasilkan. Koneksi live hanya dibuka ketika komponen membaca flag dan Live Content aktif.

</Question>
<Question title="Apa yang terjadi pada server-side rendering?">

Komponen di-render tanpa hydration mismatch. Dengan Next.js, server me-render nilai live dan mengirimkannya bersama HTML. Dengan framework lain, komponen me-render nilai dari build di server dan saat hydrate, lalu menampilkan nilai live. `getFlag` di luar komponen selalu mengembalikan nilai live.

</Question>

</FAQ>
