---
createdAt: 2026-07-08
updatedAt: 2026-12-20
priority: 8
title: "Intlayer Analytics: paparan konten dan uji A/B"
description: Temukan bagaimana @intlayer/analytics melacak tampilan halaman/lokal dan paparan konten, dan bagaimana menggunakannya untuk menjalankan pengujian A/B (A/B testing) pada konten Intlayer Anda.
keywords:
  - Analytics (Analitik)
  - A/B Testing (Pengujian A/B)
  - Audience (Audiens)
  - Internationalization (Internasionalisasi)
  - Documentation (Dokumentasi)
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - analytics
history:
  - version: 10.0.0
    date: 2026-12-18
    changes: "`useTracker()` menggantikan `useConversion()` dan `useExperiment()`: eksperimen berasal dari flag, tujuan diatribusikan secara otomatis"
  - version: 10.0.0
    date: 2026-12-13
    changes: "Ekspor Analytics dipindahkan ke entry point `/analytics` (mis. `react-intlayer/analytics`) dan dihapus dari root package"
  - version: 9.3.3
    date: 2026-08-22
    changes: "Mengaktifkan analitik secara default saat `@intlayer/analytics` terpasang"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Init doc, paket @intlayer/analytics, pelacakan tingkat provider/node, pengujian A/B, dasbor"
author: aymericzip
---

# Dokumentasi Intlayer Analytics

`@intlayer/analytics` adalah paket pelengkap opsional yang memberi tahu Anda **konten mana yang benar-benar ditampilkan** kepada pengunjung Anda (halaman mana, dalam bahasa (locale) apa, dan bagian mana dari konten terjemahan yang spesifik) sehingga Anda dapat memahami audiens Anda dan menjalankan **pengujian A/B pada konten**.

## Daftar Isi (Table of Contents)

<TOC/>

## Apa yang dilacak (What it tracks)

`@intlayer/analytics` menggabungkan tiga jenis peristiwa anonim dalam sebuah batch:

| Peristiwa (Event)  | Di mana ditangkap                                 | Apa yang dikatakannya kepada Anda                                                                                                                      |
| ------------------ | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `page_view`        | Tingkat Provider (`IntlayerProvider`)             | Halaman dan lokal (locale) mana yang dilihat oleh sesi (session), pada muat awal, perubahan rute, atau pergantian bahasa.                              |
| `content_exposure` | Tingkat Node (`useIntlayer` / plugin interpreter) | Kunci kamus / jalur kunci mana yang benar-benar diselesaikan (resolved) dan ditampilkan, dan jika bagian dari sebuah eksperimen, **varian** yang mana. |
| `conversion`       | Di mana pun Anda memanggil `track()`              | Tujuan yang tercapai (pendaftaran, klik, pembelian…), juga dihitung untuk lengan setiap eksperimen yang berjalan.                                      |

Peristiwa (events) dikumpulkan di dalam memori dan dikirimkan sebagai **sebuah permintaan batch tunggal kira-kira setiap 20 detik**, tidak pernah pada setiap ketikan (keystroke) atau saat di-render (render), sehingga analitik tidak pernah berdampak pada waktu rendering pertama (first render time) atau menambahkan sebuah request setiap interaksi.

## Bagaimana hal ini mendukung pengujian A/B pada konten

[Eksperimen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/ab_testing.md) menentukan nilai flag mana, dan dengan begitu [varian](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/variants.md) konten mana, yang diterima setiap pengunjung. Analytics menutup siklusnya tanpa kode tambahan:

1. Setiap tampilan halaman mencatat lengan setiap eksperimen yang diikuti pengunjung.
2. Setiap pengunjung yang mencapai tujuan `track()` dihitung sekali untuk lengan tersebut, di halaman mana pun.
3. Halaman eksperimen di dashboard membandingkan lengan dan memberi tahu Anda saat salah satunya menang.

- [Pengujian A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/ab_testing.md)

## Mengapa menggunakan Intlayer Analytics alih-alih Google Analytics?

Google Analytics menghitung traffic. Intlayer Analytics juga memberi tahu Anda konten dan terjemahan mana yang dilihat setiap pengunjung, di platform yang sama tempat Anda mengedit konten tersebut.

<AccordionGroup>
<Accordion header="Ringan">

Client-nya berukuran **sekitar 3,5 KB setelah gzip**, dimuat secara lazy dari bundle Anda sendiri, dan mengirim **satu request batch setiap ~20 detik**. Google Analytics memuat `gtag.js` dari domain pihak ketiga: sekitar 150 KB terkompresi, 450 KB JavaScript yang harus di-parse (diukur pada Desember 2026).

</Accordion>
<Accordion header="Platform all-in-one">

Konten, terjemahan, varian, A/B test, konversi, dan analytics ada di **satu dashboard dan satu API**. Google Analytics tidak lagi memiliki A/B testing sejak Google Optimize ditutup pada September 2023, sehingga Anda butuh tool kedua dan kode untuk menghubungkan keduanya.

</Accordion>
<Accordion header="Dibuat untuk aplikasi multibahasa">

Intlayer mencatat **locale yang benar-benar disajikan aplikasi Anda**, sedangkan dimensi Bahasa di Google Analytics mencerminkan pengaturan browser. Locale dan negara adalah laporan terpisah, karena tidak semua penutur bahasa Prancis tinggal di Prancis. Setiap exposure mencantumkan key kamus, locale, dan varian yang ditampilkan, sehingga Anda melihat terjemahan mana yang berkinerja baik.

</Accordion>
<Accordion header="Privasi">

**Tanpa cookie**, sementara Google Analytics memasang cookie `_ga` yang berlaku dua tahun. ID sesi bersifat per tab dan berotasi; backend hanya menyimpan hash SHA-256-nya, tidak pernah menyimpan alamat IP, dan hanya mencatat lokasi pengunjung di tingkat negara. Tidak ada yang dibagikan ke Google, dan Anda dapat [self-host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md) backend untuk menyimpan data di infrastruktur Anda sendiri. Rollout flag dan eksperimen menambahkan satu cookie anonim, `INTLAYER_VISITOR`, yang menjaga setiap pengunjung di lengan yang sama.

</Accordion>
<Accordion header="Plug and play">

Tanpa tag script, tanpa tag manager, tanpa kode event. Instal `@intlayer/analytics`: provider Intlayer yang sudah Anda pasang akan mencatat page view, pergantian locale, dan exposure konten, menggunakan konfigurasi `editor` yang sudah ada.

</Accordion>
<Accordion header="Riwayat jangka panjang">

Total harian page view, exposure konten, dan konversi **tidak pernah kedaluwarsa**, sehingga Anda bisa membandingkan dari tahun ke tahun. Pengguna aktif mencakup 400 hari terakhir. Pada properti Google Analytics 4 standar, data tingkat event yang digunakan di eksplorasi disimpan paling lama 14 bulan.

</Accordion>
<Accordion header="Agen AI">

Dengan access key, [server MCP Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md) memberi agen AI Anda akses ke analytics sekaligus kamus. Agen dapat menemukan locale yang kinerjanya tertinggal, menulis ulang terjemahan atau call to action-nya, lalu membaca hasil A/B test.

</Accordion>
</AccordionGroup>

## Instalasi (Installation)

`@intlayer/analytics` adalah **dependensi opsional** dari setiap paket framework (`react-intlayer`, `next-intlayer`, `vue-intlayer`, …), sehingga sebagian besar proyek sudah memilikinya. Pasang secara eksplisit jika setup Anda melewati dependensi opsional (`npm install --no-optional`, …):

```bash packageManager="npm"
npm install @intlayer/analytics
```

```bash packageManager="yarn"
yarn add @intlayer/analytics
```

```bash packageManager="pnpm"
pnpm add @intlayer/analytics
```

```bash packageManager="bun"
bun add @intlayer/analytics
```

Memasang paketnya sudah cukup untuk menyalakan analitik: `analytics.enabled` bernilai `true` secara default, dan `@intlayer/config` mengubahnya menjadi `false` setiap kali paket tidak ditemukan di proyek Anda. Bila Anda memutuskan untuk tak memasangnya, maka titik temu / integrasi (integration point) ini diselesaikan menjadi hal yang tidak beroperasi atau no-op, silakan periksa rincian dari [Tidak ada biaya apa pun ketika tidak dipasang (Zero-cost ketika tidak dipasang)](#nol-biaya-saat-tidak-diinstal) pada poin selanjutnya di bawah.

## Konfigurasi (Configuration)

Analitik tidak memerlukan konfigurasi untuk memulai: fitur ini **aktif secara default** dan **menggunakan kembali blok konfigurasi `editor` yang sudah ada** untuk endpoint dan kunci proyeknya.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: "your-client-id", // Juga dipakai pada fungsi kunci proyek analytics / analytics project key
    clientSecret: "your-client-secret",
  },
  studio: {
    backendURL: "https://back.intlayer.org", // Turut dipakai pula untuk keperluan analytics (berfungsi selaku analytics ingestion endpoint)
  },
};

export default config;
```

- `studio.backendURL`: merupakan dasar (base) rujukan / acuan bagi URL saat peristiwa (event) analytics diantarkan ke sana (`POST {backendURL}/api/analytics/events`).
- `auth.clientId`: merujuk terhadap pengunci (key) bagi proyek publik agar dipertautkan / diatribusikan ke beragam input data. Tak hanya itu fungsinya turut bertindak layaknya **pemicu aktivasi (enable switch)**: analitik sepenuhnya dibuat pada tingkatan non-aktif (dan dalam kondisi ter-tree-shaken, perhatikan penjabarannya di bawah) sampai kemudian di saat fungsi `clientId` ini ditata & dikonfigurasikan.

Dalam situasi ketika melakukan hosting (self-host) mandiri akan halnya fungsi Intlayer ini, analitik bakal terpusat tanpa penyesuaian baru (otomatis) terhadap instalasi server Anda disebabkan rujukan pengaturannya adalah identik terhadap rujukan `studio.backendURL`.

### Menonaktifkan (opt-out)

Blok `analytics` opsional menyetel, atau mematikan, pengumpulan data:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    enabled: false, // Default: true, mengeluarkan seluruh integrasi dari bundel
    flushInterval: 20_000, // Milidetik antara dua pengiriman batch
    sampleRate: 1, // Fraksi sesi yang direkam, dari 0 (tidak ada) hingga 1 (semua)
  },
};

export default config;
```

Menghapus `@intlayer/analytics` memberi efek yang sama dengan `enabled: false`. Lihat [referensi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md#analytics-configuration) untuk daftar bidang lengkapnya.

- [referensi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md#analytics-configuration)

## Penggunaan (Usage)

### Pelacakan tingkat provider (Automatic provider-level tracking)

Tidak perlu ada perubahan kode atau modifikasi koding apa pun. Setelah instalan dari `@intlayer/analytics` dipastikan, serta konfigurasinya mengacu terhadap `auth.clientId`, dengan cara yang langsung `IntlayerProvider` bertindak untuk:

- Melakukan proses inisialisasi awal klien (analytics client) saat mounting awal (mount),
- Mencatatkan satu rekam jejak rupa tampilan layar `page_view` sewaktu pemuatan yang pertama,
- Menginisiasi kembali pelacakan `page_view` ini sewaktu perpindahan wilayah pilihan penggunaan (locale change),
- Memunculkan mekanisme pusaran siklus (~20s flush loop) agar menyaring tuntas rincian atau pun serpihan yang melekat tanpa menunggu (unmount / tutupan pada tab halaman pengguna; yaitu memfungsikan `navigator.sendBeacon` yang bakal melakukan hal serupa disusul balikan perujukannya memakai `fetch(..., { keepalive: true })`).

Titik masuknya berbeda untuk setiap framework, tetapi dalam semua kasus tetap tempat yang sama yang sudah Anda pakai untuk menyiapkan Intlayer, jadi tidak ada tambahan lain yang perlu dilakukan:

<Tabs group="framework">
  <Tab label="React" value="react">

    `IntlayerProvider` memasang (mount) provider analytics secara internal.

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "react-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    `next-intlayer` meng-ekspor ulang `IntlayerProvider` milik React, sehingga analytics tersambung dengan cara yang sama.

    ```tsx fileName="app/[locale]/layout.tsx"
    import { IntlayerProvider } from "next-intlayer";

    const LocaleLayout = ({ children }) => (
      <IntlayerProvider>{children}</IntlayerProvider>
    );

    export default LocaleLayout;
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    Plugin `intlayer` mendaftarkan hook analytics pada siklus hidup komponen root.

    ```javascript fileName="main.js"
    import { createApp } from "vue";
    import { intlayer } from "vue-intlayer";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);

    app.mount("#app");
    ```

    > Dengan Nuxt, `nuxt-intlayer` memasang plugin ini untuk Anda: tidak ada yang perlu dilakukan.

  </Tab>
  <Tab label="Svelte" value="svelte">

    `setupIntlayer()` memulai analytics dari komponen yang menyiapkan Intlayer.

    ```svelte fileName="src/routes/[[locale=locale]]/+layout.svelte"
    <script lang="ts">
      import { setupIntlayer } from "svelte-intlayer";
      import type { Snippet } from "svelte";

      let { children, data }: { children: Snippet, data: LayoutData } = $props();

      $effect(() => {
        setupIntlayer(data.locale);
      });
    </script>

    {@render children()}
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    `IntlayerProvider` memasang (mount) provider analytics secara internal.

    ```tsx fileName="app.tsx"
    import { IntlayerProvider } from "preact-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    `IntlayerProvider` memasang provider analytics secara lazy, sehingga chunk ini tetap berada di luar jalur kritis (critical path).

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "solid-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    `provideIntlayer()` sudah menyertakan `provideIntlayerAnalytics()`.

    ```ts fileName="app.config.ts"
    import { provideIntlayer } from "angular-intlayer";
    import type { ApplicationConfig } from "@angular/core";

    export const appConfig: ApplicationConfig = {
      providers: [provideIntlayer()],
    };
    ```

    > Gunakan `provideIntlayerAnalytics()` (`angular-intlayer/analytics`) sendiri hanya jika Anda mengelola provider secara terpisah.

  </Tab>
</Tabs>

### Pelacakan otomatis tingkat Node (Automatic node-level tracking)

Dalam segenap ragam resolusi muatan koding saat menampilkan serpihan / wujud konten pada panggilannya melewati rujukan pemakaian dari `useIntlayer`, interpreter di sistem melaporkan dan merekam serpihan data bertitelkan rujukan nama peristiwanya (event): `content_exposure` untuk paduan akurasi di hal penggunaan ini: `dictionaryKey` + arah pencariannya pada perincian jalan/aksesnya (key path) + daerah acuan pilihan pemakai (locale), sekali lagi tak satu jengkal pun perubahan bentuk kode dilibatkan. Adanya wujud rentetan dari kemunculan satu buah referensi simpul penamaan (node) selama jangka tahapan pusar (flush window) maka keseluruhannya cuma dikumpulkan di dalam satu rangkuman catatan rujukan dan dibumbuhi tambahan catatan bilangan rekam-an `count`, ini menegaskan bahwasanya dari hal yang sama terulang dan memunculkan rupa ulang tampilan atau rendering tak-kurang-bahkan 50 kali sekalipun bukan berarti mengirimkan rincian berurutan dan mengada-adakan proses berulang (50 pengantaran yang diestimasikan terhitung secara manual).

### Melacak tujuan

Panggil `track()` di tempat pengunjung mencapai tujuan: pendaftaran, klik pada call to action, pembelian. `useTracker()` diekspor dari setiap paket framework, dengan signature yang sama:

<Tabs group="framework">
  <Tab label="React" value="react">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "react-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    ```tsx fileName="CTAButton.tsx"
    "use client";

    import { useTracker } from "next-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    ```vue fileName="CTAButton.vue"
    <script setup lang="ts">
    import { useTracker } from "vue-intlayer/analytics";

    const { track } = useTracker();
    </script>

    <template>
      <button @click="track('cta_click')">Get started</button>
    </template>
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    ```svelte fileName="CTAButton.svelte"
    <script lang="ts">
      import { useTracker } from "svelte-intlayer/analytics";

      const { track } = useTracker();
    </script>

    <button onclick={() => track("cta_click")}>Get started</button>
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "preact-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "solid-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    ```typescript fileName="cta-button.component.ts"
    import { Component } from "@angular/core";
    import { useTracker } from "angular-intlayer/analytics";

    @Component({
      selector: "app-cta-button",
      template: `<button (click)="tracker.track('cta_click')">Get started</button>`,
    })
    export class CTAButtonComponent {
      tracker = useTracker();
    }
    ```

  </Tab>
</Tabs>

Berikan nilai untuk menjumlahkannya per tujuan, misalnya pendapatan: `track("purchase", { value: 49 })`.

Setiap tujuan muncul di bagian **Sinyal** pada halaman Analytics. Saat pengunjung mengikuti [eksperimen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/ab_testing.md), tujuan juga dihitung untuk lengan yang diterimanya: tidak ada yang perlu diteruskan.

- [Pengujian A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/ab_testing.md)

## Privasi dan Peforma (Privacy & performance)

- **Anonim semenjak disajikan di dalam rancang bangun rancangan arsitektur** (Anonymous by design): keseluruhan lalu-lintas data pengguna hanya akan mempergunakan nama acak yang bergilir secara unik (rotating id); fungsi-fungsi bagian hulu dari mesin server (backend) tidak pernah (secara langsung & tak sadar) me-rekam hasil catatan rujukan dalam hal ini IP dari pengguna asalnya, namun alih-alih me-rekam atau men-sirkulasikannya pada **rangkaian fungsi Hash SHA-256 (SHA-256 hash)** demi tujuan keutuhan.
- **Eksperimen**: id `INTLAYER_VISITOR` hanya dikirim bersama exposure dan goal eksperimen, sehingga setiap pengunjung dihitung sekali.
- **Batasan dan acuan dari pemosisian sangat acak / menyeluruh (Location is coarse)**: rincian data disuplai melalui serangkaian fungsi pelacakan geo-posisi atau geolokasi di CDN headers (`cf-ipcountry`, `x-vercel-ip-country`, ...). Rangkaian tidak merekam data maupun menyalin posisi akurat IP penggunanya secara keseluruhan maupun sebagian di sepanjang lalu lalang dari setiap interaksi data di lapangan.
- **Rujukan URL senantiasa tidak menyingkap serpihan/sandi atau referensinya (URLs exclude search params)** berkat penetapan bawaan sistem di balik layar (default settings) demi kemaslahatan fungsi yang menyeluruh dari pengguna saat men-skrining pelacakan referensi penyamaran yang berkesinambungan.
- **Batasan perbandingan sampling (Sampling)**: `sampleRate` dapat diselaraskan atau diformat berdasarkan dari rentetan trafik atau kerumitan penelusuran demi fungsi kinerja tinggi aplikasi.
- **Mekanisme antrian pengiriman rupa-upa (Batched)**: Pengaturan ini mengatur bahwasanya ada rujukan rentang acuan di `flushInterval` dalam interval taksiran pengantaran ± setiap 20 detik (kira-kira) atau pun bila terhambat di `maxBufferSize` maka sistem bereaksi dan beraksi menyuplai secara masal dari sekumpulan rincian (batched) itu ke dalam rujukan tanpa mencederai prinsip asasi yakni 'tak-ada satu-pun rekaman penelusuran untuk setiap transaksi / satu peristiwa dikirim sebagai laporan sendiri'.

### Nol-biaya saat tidak diinstal (Zero-cost when not installed)

Tanpa `@intlayer/analytics` terpasang, dengan `analytics.enabled: false`, atau tanpa `auth.clientId`, integrasi dihapus dari bundle saat build: tanpa kode tambahan, tanpa request, tanpa error.

Sesi di dalam editor visual Intlayer tidak pernah dihitung.

## Dasbor (Dashboard): Halaman Analitik

Saat di mana perancangan rupa proyek Anda secara sempurna rampung & mampu / bisa mengambil dan menyalin kejadian di ranahnya, perincian perujukan sistem dari pemanggil pada tautan **Analytics** pada tampilan di dasbor/pusat fungsi rujukan operasional pada antarmuka ([Intlayer Studio](https://studio.intlayer.org/analytics)) maka bagian tersebut senantiasa terbuka dan tampak bila pengguna menentukan opsi ke sebuah perwujudan pilihan atau proyek tertentu di dalam kolom-menu samping dari layar antar-muka operasional (sidebar) dan tampil perinciannya:

- **Rujukan dari pengunjung atau pemakai / pelanggan atau pengguna-aktif harian** (Active users).
- **Hasil catatan perihal rincian rujukan harian pengunjung / orang yang berlalu lalang (today & last 7 days)**.
- Rangkaian catatan **halaman-halaman** sepanjang jeda hari (Page views) pada periode tertentu.
- Acuan grafis visual yang menjelaskan laju/rekaman harian orang berkunjung.
- Seksi-seksi pilihan untuk mengatur penjabaran berdasarkan perpaduan antara **wilayah/Daerah pilihan pengguna (Locales)** dari pengunjung & acuan per wilayah pemetaan ke-negara / geografi.
- **Sinyal**: setiap tujuan yang dikirim dengan `track()`, per hari, dan eksperimen yang menghitungnya.

## Tautan Berguna (Useful links)

- [Kamus Dinamis - Koleksi & Varian (Dynamic Dictionaries - Collections & Variants)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/index.md)
- [Intlayer Studio SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)
- [Editor Visual Intlayer (Intlayer Visual Editor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [Referensi Konfigurasi (Configuration Reference)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)
- [Panduan Hosting Mandiri (Self-Hosting Guide)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md)
