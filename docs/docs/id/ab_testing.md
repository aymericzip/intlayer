---
createdAt: 2026-12-17
updatedAt: 2026-12-31
priority: 8
title: "A/B Testing: eksperimen konten dengan feature flag"
description: "Jalankan uji A/B pada konten Anda dengan Intlayer: deklarasikan eksperimen di intlayer.config.ts dan sajikan satu varian kamus per lengan di React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit, atau vanilla JS, tanpa flicker atau hydration mismatch."
keywords:
  - A/B Testing
  - Experiments
  - Split Testing
  - Feature Flags
  - Progressive Rollout
  - Content Variants
  - useFlag
  - React
  - Next.js
  - Vue
  - Svelte
  - Intlayer
slugs:
  - doc
  - concept
  - ab-testing
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`experiment` pada aturan default ke key eksperimennya; hasil menghitung setiap pengunjung sekali"
author: aymericzip
---

# A/B Testing dengan Intlayer

Di Intlayer, eksperimen adalah aturan dari sebuah [feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/feature_flags.md): flag membagi pengunjung ke dalam lengan, dan setiap lengan dapat menyajikan varian kamusnya sendiri. Komponen Anda tetap membaca kontennya seperti biasa.

> Uji A/B masih dalam tahap preview: API-nya masih bisa berubah.

## Daftar Isi

<TOC />

## Cara kerjanya

<AccordionGroup>
<Accordion header="Ditetapkan di browser, tanpa request">

Setiap pengunjung mendapat id anonim yang disimpan di cookie `INTLAYER_VISITOR`. Lengan dihitung dari id ini dan nama eksperimen: tanpa panggilan server, tanpa penyimpanan per eksperimen, dan lengan yang sama di setiap kunjungan. Analytics mengirim id ini bersama exposure dan goal, sehingga setiap pengunjung dihitung sekali. Backend hanya menyimpan hash SHA-256-nya.

</Accordion>
<Accordion header="Bertipe dan diterjemahkan">

Lengan adalah nilai dari flag bertipe, jadi lengan yang salah eja gagal pada type check di kode Anda, dan pemeriksaan konfigurasi melaporkan nilai aturan yang tidak ada di `values`. Setiap lengan dapat berupa varian kamus, diterjemahkan ke semua locale seperti konten Anda yang lain.

</Accordion>
<Accordion header="Tanpa biaya jika tidak dipakai">

Proyek tanpa eksperimen tidak menyertakan kode ini sama sekali di bundle. Satu eksperimen menambah sekitar 2 KB gzip.

</Accordion>
</AccordionGroup>

## Penyiapan

<Steps>
<Step number={1} title="Deklarasikan eksperimen">

Deklarasikan flag string yang nilainya adalah lengan Anda, lalu sebuah eksperimen di atasnya. `dictionaries` dan `database` berisi daftar kamus dan tabel yang variannya mengikuti flag.

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... pengaturan konfigurasi lainnya
  flags: {
    "cta-copy": {
      type: "string",
      values: ["default", "urgent"],
      default: "default",
    },
  },
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"], // kamus yang mengikuti flag
      database: ["blog"], // tabel database yang mengikuti flag
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

Lengan pertama adalah kontrol. Tanpa `weight`, pengunjung dibagi rata antar lengan.

Hasil dilaporkan dengan key eksperimen (`cta-copy`). Isi `experiment` pada aturan untuk memakai nama lain, misalnya untuk berbagi pembagian yang sama di beberapa flag.

</Step>
<Step number={2} title="Tulis satu varian per lengan">

Entri default menyajikan lengan `"default"`. Setiap lengan lain membaca varian yang namanya sama dengan nilainya.

```ts fileName="cta.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  content: {
    label: t({
      id: "Mulai uji coba gratis",
      en: "Start your free trial",
      fr: "Commencez votre essai gratuit",
    }),
  },
} satisfies Dictionary;
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      id: "Tersisa 3 tempat, mulai sekarang",
      en: "Only 3 spots left, start now",
      fr: "Plus que 3 places, commencez",
    }),
  },
} satisfies Dictionary;
```

Lihat [Varian](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/index.md) untuk cara mendeklarasikan varian.

Tabel yang tercantum di `database` bekerja dengan cara yang sama: `db.<table>.get()` dan `list()` mengembalikan varian record yang namanya sama dengan lengan, atau record dasar untuk `"default"`. `variant` yang diberikan pada panggilan selalu menang.

</Step>
<Step number={3} title="Baca kontennya">

Tidak ada yang berubah di komponen Anda: setiap pengunjung mendapat varian dari lengannya.

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";

export const Cta = () => {
  const { label } = useIntlayer("cta");

  return <button>{label}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/Cta.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { label } = useIntlayer("cta");
</script>

<template>
  <button>{{ label }}</button>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/Cta.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const cta = useIntlayer("cta");
</script>

<button>{$cta.label}</button>
```

  </Tab>
</Tabs>

Hal yang sama berlaku untuk semua package framework, termasuk Next.js, Solid, Preact, Angular, Lit, dan vanilla JS.

</Step>
</Steps>

## Menguji kode, bukan konten

Jika lengan mengubah perilaku dan bukan teks, hilangkan `dictionaries` dan baca flag-nya:

```tsx fileName="src/Pricing.tsx"
import { useFlag } from "react-intlayer/flags";

export const Pricing = () => {
  const layout = useFlag("pricing-layout"); // "grid" | "list"

  return layout === "list" ? <PricingList /> : <PricingGrid />;
};
```

Lihat [Membaca flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/feature_flags.md#membaca-flag) untuk setiap framework.

## Memilih siapa yang ikut

| Field        | Efek                                                                                                                   |
| ------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `allocation` | Persentase pengunjung yang ikut (default 100). Yang lain mendapat nilai dari environment.                              |
| `arms`       | Nilai yang dibandingkan, masing-masing dengan `weight` opsional. `[{ weight: 1 }, { weight: 3 }]` membagi 25 % / 75 %. |
| `when`       | Membatasi eksperimen pada `locales`, `countries`, `urlPatterns`, atau `devices` tertentu.                              |

Field ini milik aturan berjenis `experiment`, di dalam `rules` eksperimen:

```ts fileName="intlayer.config.ts"
{
  kind: "experiment",
  allocation: 20, // 20 % pengunjung seluler di Prancis
  when: { countries: ["FR"], devices: ["mobile"] },
  arms: [{ value: "grid" }, { value: "list" }],
}
```

Aturan diterapkan secara berurutan: aturan `target` atau `rollout` yang ditempatkan sebelumnya mengeluarkan pengunjungnya dari uji. Lihat [Penargetan dan eksperimen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/feature_flags.md#penargetan-dan-eksperimen) untuk semua aturan.

## Memeriksa setiap lengan

Paksa sebuah lengan lewat URL. Lengan itu tetap dipaksa selama sisa kunjungan:

```
https://example.com/?intlayer_force=cta-copy:urgent
```

Pisahkan beberapa flag dengan koma: `?intlayer_force=cta-copy:urgent,new-checkout:true`.

[Ekstensi browser Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/chrome_extension.md#uji-a/b) menampilkan lengan eksperimen Anda dan memaksakan salah satunya dengan satu klik.

## Mengukur hasil

Dengan [Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/analytics.md), setiap tampilan halaman mencatat lengan yang disajikan kepada pengunjung. Panggil `track()` di tempat pengunjung mencapai tujuan:

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";
import { useTracker } from "react-intlayer/analytics";

export const Cta = () => {
  const { label } = useIntlayer("cta");
  const { track } = useTracker();

  return <button onClick={() => track("cta_click")}>{label}</button>;
};
```

Hasil menghitung pengunjung, bukan tampilan halaman: pengunjung yang melihat lima halaman atau mengklik dua kali dihitung sekali. Sebuah tujuan dihitung untuk setiap eksperimen yang dimasuki pengunjung sebelum mencapainya, di halaman mana pun. Lengan yang dipaksa dan pengunjung di luar eksperimen tidak dihitung. Hasilnya muncul di halaman eksperimen pada dashboard.

<StudioView page="experiments" />

Untuk memakai alat analytics lain, baca lengan dengan `getFlagDecision` dan kirimkan bersama event Anda:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("cta-copy");
// { value: "urgent", ruleIndex: 0, experiment: "cta-copy", isControl: false }
```

Pengunjung di luar eksperimen tidak memiliki field `experiment`, dan lengan yang dipaksa memiliki `isForced: true`: keluarkan keduanya dari hasil Anda.

## Mengubah eksperimen yang sedang berjalan

Pengunjung tetap di lengannya selama eksperimen mempertahankan nama, lengan, dan bobotnya.

- **Menaikkan `allocation`** mempertahankan pengunjung yang sudah ada di eksperimen dan menambah yang baru.
- **Mengubah bobot** memindahkan sebagian pengunjung ke lengan lain.
- **Mengganti nama `experiment`** mengundi ulang semua lengan: lakukan hanya untuk memulai dari nol.
- **Dua flag dengan nama `experiment` yang sama** dan lengan yang sama menempatkan pengunjung di lengan yang sama untuk keduanya. Gunakan ini untuk menguji perubahan yang mencakup beberapa flag.

Eksperimen yang dideklarasikan di `intlayer.config.ts` berubah dengan rebuild. Eksperimen yang dijalankan dari dashboard sampai ke aplikasi Anda melalui [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/live-sync.md) tanpa rebuild, dan `intlayer build` berikutnya dengan access key menyertakannya.

Untuk mulai menghitung lagi dari nol, admin proyek dapat mengklik **Hapus data** di bagian bawah tab **Pengaturan**. Tindakan ini menghapus peserta dan konversi di setiap lingkungan yang memakai kunci eksperimen, dan tidak dapat dibatalkan.

## Mengakhiri eksperimen

1. Setel `default` flag ke nilai pemenang (nilai yang disetel di Studio atau `flags.json` menimpanya: perbarui juga di sana). Semua pengunjung di luar uji mendapatkannya.
2. Hapus eksperimen dari `experiments`. Kini semua pengunjung mendapat pemenangnya.
3. Setelah di-deploy, pindahkan konten pemenang ke entri default kamus, hapus varian lainnya, lalu hapus flag-nya.

## Rendering sisi server

Server belum mengenal pengunjung. Server me-render nilai environment, browser melakukan hydrate dengan output yang sama, dan lengan pengunjung berlaku tepat setelah hydration. Single-page app menampilkan lengan yang benar sejak render pertama.

Untuk membaca lengan pengunjung di server (`getFlag`, server components), beri tahu Intlayer siapa yang mengirim request. Client components tetap me-render nilai environment sampai hydration. Lihat [Rendering sisi server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/feature_flags.md#rendering-sisi-server).

## FAQ

<FAQ>

<Question title="Apakah pengunjung melihat kontrol sebelum lengannya?">

Di single-page app, tidak: lengan sudah diketahui sebelum render pertama. Dengan rendering sisi server, client components me-render nilai environment sampai hydration. Pembacaan di server mendapatkan lengan pengunjung setelah Anda memberikan pengunjung dengan `setFlagContextResolver`.

</Question>
<Question title="Apa yang terjadi saat cookie dihapus?">

Pengunjung mendapat id baru, sehingga bisa masuk ke lengan lain. Hal yang sama berlaku antar browser dan perangkat.

</Question>
<Question title="Bisakah saya menjalankan beberapa eksperimen sekaligus?">

Ya. Setiap eksperimen membagi pengunjung secara mandiri, jadi lengan di satu eksperimen tidak menunjukkan apa pun tentang lengan di eksperimen lain.

</Question>
<Question title="Bisakah saya memulai atau menghentikan eksperimen dari Studio?">

Ya, dari halaman **Uji A/B** di dashboard. Aplikasi Anda menerima perubahan melalui [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/live-sync.md) (`intlayer live`), tanpa rebuild. Eksperimen dari dashboard diterapkan sebelum aturan di `intlayer.config.ts`. Tanpa `intlayer live`, `intlayer build` berikutnya dengan access key yang menerapkannya.

</Question>
<Question title="Bisakah tujuan berupa halaman, bukan klik?">

Ya. Di dashboard, pilih tujuan **page** dan berikan path-nya, seperti `/thank-you` atau `/checkout/*`. Setiap tampilan halaman yang cocok dihitung untuk lengan pengunjung, tanpa memanggil `track()`.

</Question>
<Question title="Bagaimana cara mengukur tujuan?">

Panggil `track("goal")` dari `useTracker()`. Intlayer menghitungnya untuk lengan setiap eksperimen berjalan yang diikuti pengunjung. Lihat [Melacak tujuan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/analytics.md#melacak-tujuan).

</Question>

</FAQ>
