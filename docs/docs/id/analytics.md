---
createdAt: 2026-07-08
updatedAt: 2026-12-31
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
  - version: 10.1.0
    date: 2026-12-30
    changes: "Pengguna yang masuk dan atributnya dengan `identify()`, filter berdasarkan bahasa, identitas, dan atribut di Studio, kunjungan tim dikecualikan dari laporan, `analytics.deviceSignature`"
  - version: 10.0.0
    date: 2026-12-18
    changes: "`useTracker()` menggantikan `useConversion()` dan `useExperiment()`: eksperimen berasal dari flag, tujuan diatribusikan secara otomatis. Ekspor Analytics dipindahkan ke entry point `/analytics` (mis. `react-intlayer/analytics`) dan dihapus dari root package"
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

Peristiwa (events) dikumpulkan di dalam memori dan dikirimkan sebagai **sebuah permintaan batch tunggal kira-kira setiap 20 detik**, tidak pernah pada setiap ketikan (keystroke) atau saat di-render (render), sehingga analitik tidak pernah berdampak pada waktu rendering pertama (first render time). Pengecualiannya adalah goal `track()`: langsung dikirim.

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

Client-nya berukuran **sekitar 4 KB setelah gzip**, dimuat secara lazy dari bundle Anda sendiri, dan mengirim **satu request batch setiap ~20 detik**. Google Analytics memuat `gtag.js` dari domain pihak ketiga: sekitar 150 KB terkompresi, 450 KB JavaScript yang harus di-parse (diukur pada Desember 2026).

</Accordion>
<Accordion header="Platform all-in-one">

Konten, terjemahan, varian, A/B test, konversi, dan analytics ada di **satu dashboard dan satu API**. Google Analytics tidak lagi memiliki A/B testing sejak Google Optimize ditutup pada September 2023, sehingga Anda butuh tool kedua dan kode untuk menghubungkan keduanya.

</Accordion>
<Accordion header="Dibuat untuk aplikasi multibahasa">

Intlayer mencatat **locale yang benar-benar disajikan aplikasi Anda**, sedangkan dimensi Bahasa di Google Analytics mencerminkan pengaturan browser. Locale dan negara adalah laporan terpisah, karena tidak semua penutur bahasa Prancis tinggal di Prancis. Setiap exposure mencantumkan key kamus, locale, dan varian yang ditampilkan, sehingga Anda melihat terjemahan mana yang berkinerja baik.

</Accordion>
<Accordion header="Privasi">

**Tanpa cookie**, sementara Google Analytics memasang cookie `_ga` yang berlaku dua tahun. ID sesi bersifat per tab dan berotasi; backend hanya menyimpan hash SHA-256-nya dan tidak pernah menyimpan alamat IP. Statistik harian hanya menyimpan negara, sedangkan tampilan live juga menyimpan kota dan koordinat yang dibulatkan ke sekitar 1 km, selama satu jam. Tidak ada yang dibagikan ke Google, dan Anda dapat [self-host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md) backend untuk menyimpan data di infrastruktur Anda sendiri. Rollout flag dan eksperimen menambahkan satu cookie anonim, `INTLAYER_VISITOR`, yang menjaga setiap pengunjung di lengan yang sama. Opsi [`crossDomain`](#kunjungan-lintas-subdomain), yang nonaktif secara default, menambahkan cookie `INTLAYER_SESSION`.

</Accordion>
<Accordion header="Plug and play">

Tanpa tag script, tanpa tag manager, tanpa kode event. Instal `@intlayer/analytics`: provider Intlayer yang sudah Anda pasang akan mencatat page view, pergantian locale, dan exposure konten, menggunakan konfigurasi `auth` dan `studio` yang sudah ada.

</Accordion>
<Accordion header="Riwayat jangka panjang">

Total harian page view, exposure konten, dan konversi **tidak pernah kedaluwarsa**, sehingga Anda bisa membandingkan dari tahun ke tahun. Pengguna aktif mencakup 400 hari terakhir. Pada properti Google Analytics 4 standar, data tingkat event yang digunakan di eksplorasi disimpan paling lama 14 bulan.

</Accordion>
<Accordion header="Agen AI">

Dengan access key, [server MCP Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md) memberi agen AI Anda akses ke analytics sekaligus kamus. Agen dapat menemukan locale yang kinerjanya tertinggal, menulis ulang terjemahan atau call to action-nya, lalu membaca hasil A/B test.

</Accordion>
</AccordionGroup>

## Instalasi (Installation)

`@intlayer/analytics` adalah **dependensi opsional** dari setiap paket framework (`react-intlayer`, `next-intlayer`, `vue-intlayer`, …), sehingga sebagian besar proyek sudah memilikinya. Pasang secara eksplisit jika setup Anda melewati dependensi opsional (`npm install --no-optional`, instalasi `NODE_ENV=production` pada beberapa package manager, …):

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

Memasang paket akan menyalakan analitik setelah `auth.clientId` diisi: `analytics.enabled` bernilai `true` secara default, dan `@intlayer/config` mengubahnya menjadi `false` setiap kali paket tidak ditemukan di proyek Anda. Bila Anda memutuskan untuk tak memasangnya, maka titik temu / integrasi (integration point) ini diselesaikan menjadi hal yang tidak beroperasi atau no-op, silakan periksa rincian dari [Tidak ada biaya apa pun ketika tidak dipasang (Zero-cost ketika tidak dipasang)](<#nol-biaya-saat-tidak-diinstal-(zero-cost-when-not-installed)>) pada poin selanjutnya di bawah.

## Konfigurasi (Configuration)

Analitik tidak memerlukan konfigurasi untuk memulai: fitur ini **aktif secara default** dan **menggunakan kembali blok konfigurasi `auth` dan `studio` yang sudah ada** untuk endpoint dan kunci proyeknya.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: "https://example.com", // Hanya domain proyek yang dapat mengirim event
    clientId: "your-client-id", // Juga dipakai pada fungsi kunci proyek analytics / analytics project key
    clientSecret: "your-client-secret",
    backendURL: "https://back.intlayer.org", // Turut dipakai pula untuk keperluan analytics (berfungsi selaku analytics ingestion endpoint)
  },
};

export default config;
```

- `auth.backendURL`: merupakan dasar (base) rujukan / acuan bagi URL saat peristiwa (event) analytics diantarkan ke sana (`POST {backendURL}/api/public/events`).
- `auth.clientId`: kunci proyek **publik**. Kunci ini mengidentifikasi proyek saat SDK meminta token ingest, dan berfungsi sebagai **sakelar aktivasi**: analitik tetap nonaktif sepenuhnya (dan dibuang lewat tree-shaking, lihat di bawah) sampai `clientId` dikonfigurasi.
- `auth.clientSecret`: **tidak pernah dipakai analitik dan tidak pernah dikirim ke browser.** Ini kredensial khusus server.

Access key tidak memerlukan hak khusus untuk mengirim event. Hak `analytics:read` hanya mencakup pembacaan laporan, misalnya dari server MCP.

`auth.applicationURL` wajib diisi, dan dikirim ke proyek dengan `npx intlayer config push`. Hanya event yang dikirim dari domain dan subdomainnya, atau dari [domain lain milik proyek](#situs-di-beberapa-domain), yang dicatat. Dengan `https://example.com`, `www.example.com` dan `fr.example.com` diterima. Event dari `localhost`, deployment preview di domain lain, dan request tanpa header `Origin`, seperti dari aplikasi native, diabaikan. Jika aplikasi berjalan di domain lain pada staging, buat [lingkungan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/projects.md#use-environments) dan kirim URL-nya dengan `npx intlayer config push --env staging`. Event-nya lalu diterima dan dihitung dalam laporan yang sama.

Gunakan satu proyek per aplikasi: laporan sebuah proyek kemudian menggambarkan satu audiens, dan flag serta access key-nya hanya memengaruhi aplikasi ini. Proyek dapat [berbagi kamus](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md#projectids-string), sehingga beberapa aplikasi dapat memakai konten yang sama.

Jika access key ditolak, SDK mencatat error di konsol browser. Bisa jadi kuncinya tidak ada (periksa `auth.clientId`), atau halaman tidak berada di [domain proyek](#situs-di-beberapa-domain).

Jika Anda melakukan self-host Intlayer, analitik otomatis mengarah ke instance Anda sendiri karena berbagi `auth.backendURL`.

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

Menghapus `@intlayer/analytics` memberi efek yang sama dengan `enabled: false`. Lihat [referensi konfigurasi](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md#konfigurasi-analitik-(analytics)>) untuk daftar bidang lengkapnya.

- [referensi konfigurasi](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md#konfigurasi-analitik-(analytics)>)

## Penggunaan (Usage)

### Pelacakan tingkat provider (Automatic provider-level tracking)

Tidak perlu ada perubahan kode atau modifikasi koding apa pun. Setelah instalan dari `@intlayer/analytics` dipastikan, serta konfigurasinya mengacu terhadap `auth.clientId`, dengan cara yang langsung `IntlayerProvider` bertindak untuk:

- menginisialisasi klien analitik saat mount,
- mencatat `page_view` saat pemuatan pertama,
- mencatat `page_view` pada setiap perubahan route atau locale,
- memulai siklus flush ~20 detik dan mengirim sisa event saat unmount / tab ditutup (lewat `fetch(..., { keepalive: true })`, dengan fallback `navigator.sendBeacon`).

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
      import { type Snippet, untrack } from "svelte";
      import type { LayoutData } from "./$types";

      let { children, data }: { children: Snippet, data: LayoutData } = $props();

      const intlayer = setupIntlayer(untrack(() => data.locale));

      // Menjaga locale tetap sinkron saat berpindah antar locale
      $effect.pre(() => {
        intlayer.setLocale(data.locale);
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

Setiap kali `useIntlayer` me-resolve potongan konten untuk ditampilkan, interpreter melaporkan event `content_exposure` untuk `dictionaryKey` + key path + locale tersebut, tanpa perubahan kode. Setiap node dihitung sekali per page view, sehingga daftar yang di-render ulang 50 kali mengirim satu event, bukan 50.

### Melacak tujuan

Panggil `track()` di tempat pengunjung mencapai tujuan: pendaftaran, klik pada call to action, pembelian. `useTracker()` memiliki signature yang sama di setiap paket framework berikut:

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

### Pengguna yang masuk

`identify()` memberi tahu Intlayer pengguna mana yang sedang berkunjung, dengan JWT yang sudah diberikan aplikasi Anda kepadanya. Seorang pengguna lalu dihitung sekali sehari, bahkan di beberapa perangkat. Anda juga dapat mendeskripsikan pengguna untuk membandingkan kelompok dalam laporan.

Nyatakan siapa yang menandatangani token, lalu jalankan `npx intlayer config push`. Lewati langkah ini jika Anda sudah mengatur `database.auth.jwt` untuk [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_database.md): analytics memakai issuer yang sama secara default.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    auth: {
      jwt: {
        jwksURL: "https://auth.example.com/.well-known/jwks.json",
        issuer: "https://auth.example.com",
        audience: "my-app",
      },
    },
  },
};

export default config;
```

Panggil `identify()` saat pengguna masuk, dan `identify(null)` saat mereka keluar:

```tsx fileName="AnalyticsUser.tsx"
import { useEffect } from "react";
import { useTracker } from "react-intlayer/analytics";

export const AnalyticsUser = () => {
  const { identify } = useTracker();
  const { user, getToken } = useAuth(); // Library autentikasi Anda

  const token: string = getToken(); // JWT pengguna

  useEffect(() => {
    if (!user) {
      identify(null);
      return;
    }

    identify({
      token,
      // Opsional: apa yang Anda ketahui tentang pengguna
      session: {
        age: user.age, // 34
        gender: user.gender, // "female"
        region: user.region, // "Brittany"
      },
    });
  }, [token, user]);

  return null;
};
```

`useTracker()` mengembalikan `identify` di package setiap framework. Panggil lagi saat library autentikasi Anda memperbarui token, seperti yang dilakukan effect di atas. Dengan token yang kedaluwarsa, event berikutnya dihitung tanpa pengguna.

- Server Intlayer memverifikasi tanda tangan token. Token yang ditolak tidak memblokir apa pun: kunjungan dihitung sebagai anonim.
- `session` menerima atribut apa pun yang diketahui aplikasi Anda, seperti `plan` atau `company_size`. Tidak ada yang wajib: abaikan yang tidak Anda miliki, meskipun hanya untuk sebagian pengguna.
- Paling banyak 20 atribut yang disimpan, total 2 KB. Nama diawali huruf dan berisi huruf, angka, `_`, atau `-`. Nilainya berupa teks, angka, atau boolean. Nama dan nilai paling panjang 64 karakter. Yang lain diabaikan.
- Server mengubah `age` menjadi rentang, seperti `25-34`, dan tidak menyimpan usia persisnya.
- `company_size` yang dikirim sebagai angka juga menjadi rentang, seperti `11-50`. Isi `country` dengan kode ISO, seperti `FR`: Studio menampilkan nama negaranya.
- Atribut muncul di audiens, di bawah **Pengguna yang masuk**, di bagian **Bandingkan** pada [funnel](#funnel), dan di [filter](#memfilter-pengunjung).
- Atribut hanya berlaku untuk kunjungan baru. Statistik sebelumnya tidak berubah.

> Jangan pernah mengirim atribut yang mengidentifikasi seseorang, seperti email atau nama. Usia dan gender adalah data pribadi: beri tahu pengunjung bahwa Anda mengumpulkannya.

### Tim Anda

Kunjungan anggota proyek Anda memiliki profil `team`, yang dikecualikan dari laporan kecuali Anda memilihnya. Kunjungan ini juga dikecualikan dari hasil eksperimen. Sebuah kunjungan termasuk tim dalam salah satu kasus berikut:

- **Perangkat yang sama dengan Studio**: seorang anggota membuka Studio dengan jaringan dan browser yang sama dalam 30 hari terakhir.
- **Email yang sama**: JWT yang diberikan ke `identify()` berisi email seorang anggota, dengan claim `email_verified` bernilai `true`.

Anggota yang mengunjungi situs Anda dari jaringan tempat ia belum pernah membuka Studio dihitung sebagai pengunjung. Sebaliknya, pengunjung yang memakai jaringan dan versi browser yang persis sama dengan seorang anggota, misalnya di kantor yang sama, dianggap sebagai tim. Aktifkan `deviceSignature` untuk membedakannya:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    deviceSignature: true, // Default: false
  },
};

export default config;
```

SDK kemudian juga membandingkan ukuran layar, jumlah core prosesor, platform, titik sentuh, zona waktu, dan bahasa perangkat. Laporan kemudian juga menghitung ukuran layar pengunjung dan membedakan iPad dari Mac.

> Membaca ciri-ciri ini adalah bentuk fingerprinting, yang memerlukan persetujuan pengunjung di Uni Eropa. SDK tidak membacanya selama opsi `isCookieEnabled` pada provider Intlayer bernilai `false`. Opsi ini bernilai `true` secara default: jika situs Anda memiliki banner persetujuan, berikan `false` sampai pengunjung menyetujui.

## Situs di beberapa domain

Sebuah aplikasi dapat menyajikan bahasanya dari subdomain (`fr.example.com`) atau dari domain lain (`example.cn`). Gunakan access key yang sama di mana pun: kunjungan lalu dihitung dalam laporan yang sama.

- **Subdomain** dari `auth.applicationURL` selalu diterima.
- **Domain locale**, yang diatur di [`routing.domains`](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md#konfigurasi-routing-(routing)>), juga diterima.
- **Domain lainnya**, seperti mirror situs Anda, ditulis di `auth.applicationURL`, yang menerima daftar. Studio dan editor visual membuka URL pertama secara default. Beralih ke URL lain dari bilah atas.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: ["https://example.com", "https://example.app"],
  },
  routing: {
    domains: {
      en: "example.com",
      fr: "fr.example.com",
      zh: "example.cn",
    },
  },
};

export default config;
```

Jalankan `npx intlayer config push` setelah mengubah domain ini: backend membacanya dari proyek. Setiap domain juga menerima subdomainnya. Kunjungan dari domain lain ditolak, bahkan dengan kunci akses Anda.

Untuk membaca kunjungan satu domain, [filter laporan](#memfilter-pengunjung) berdasarkan domain. Domain hanya dicatat untuk kunjungan baru.

## Kunjungan lintas subdomain

Secara default, pengunjung yang berpindah dari `example.com` ke `app.example.com` memulai kunjungan baru. Aktifkan `crossDomain` di konfigurasi setiap aplikasi untuk mempertahankan id kunjungan yang sama:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    crossDomain: true, // Default: false
  },
};

export default config;
```

SDK menyimpan id kunjungan di cookie `INTLAYER_SESSION`, pada domain terluas yang diterima browser, sehingga tidak ada domain yang perlu diisi. Cookie dihapus setelah 30 menit tanpa tampilan halaman atau tujuan. Tab yang dibuka di situs kemudian dihitung sebagai satu kunjungan.

- Domain yang berbeda (`example.com` dan `example.app`) tetap memiliki kunjungan terpisah.
- Laporan dan funnel tetap membaca satu proyek setiap kali.

> Cookie ini mungkin memerlukan persetujuan pengunjung, terutama di Uni Eropa. SDK tidak menulisnya, dan menghapusnya, selama opsi `isCookieEnabled` pada provider Intlayer bernilai `false`.

## Privasi dan Peforma (Privacy & performance)

- **Anonim sejak desain**: sesi diidentifikasi dengan id yang berotasi; backend hanya menyimpan **hash SHA-256** dari id tersebut, tidak pernah id mentahnya, tidak pernah alamat IP.
- **Pengguna yang masuk**: dengan [`identify()`](#pengguna-yang-masuk), data menjadi pseudonim. Backend menyimpan hash berkunci dari id pengguna, yang berbeda di setiap proyek, dan atribut `session`. Token dan email tidak pernah disimpan. Sebutkan hal ini dalam kebijakan privasi Anda.
- **Perangkat tim**: hanya perangkat anggota yang membuka Studio yang disimpan, sebagai hash berkunci, selama 30 hari. Hash pengunjung dibandingkan dengannya, lalu dibuang.
- **Eksperimen**: id `INTLAYER_VISITOR` hanya dikirim bersama exposure dan goal eksperimen, sehingga setiap pengunjung dihitung sekali.
- **Kunjungan**: untuk menghitung [funnel](#funnel), halaman dan tujuan setiap sesi disimpan secara berurutan selama 91 hari, bersama id sesi yang di-hash, locale, dan kode negara.
- **Lokasi**: statistik harian dan kunjungan hanya menyimpan kode negara. Tampilan live juga menyimpan kota dan koordinat yang dibulatkan ke sekitar 1 km, selama satu jam. Keduanya berasal dari header geolokasi CDN (`cf-ipcountry`, `x-vercel-ip-country`, …). Jika header tersebut tidak berisi koordinat, backend mencari IP di database lokal lalu membuangnya (`GEOIP_DISABLED=true` mematikannya saat self-hosting).
- **Perangkat**: statistik harian menyimpan jenis perangkat, sistem operasi, dan browser, tanpa versinya. Backend membacanya dari header `User-Agent`, yang tidak disimpan. Ukuran layar hanya ditambahkan dengan `deviceSignature`.
- **URL tidak menyertakan search params** secara default, sehingga query string tidak pernah direkam.
- **Sampling**: `sampleRate` hanya merekam sebagian sesi pada aplikasi dengan trafik tinggi. Goal dan exposure eksperimen selalu direkam. Dengan nilai di bawah `1`, funnel yang menggabungkan halaman dan tujuan tidak menghitung kunjungan yang dilewatkan.
- **Batched**: satu request kira-kira setiap 20 detik (`flushInterval`), atau lebih cepat begitu 500 event tertampung. Hanya goal `track()` yang langsung dikirim.

### Nol-biaya saat tidak diinstal (Zero-cost when not installed)

Tanpa `@intlayer/analytics` terpasang, dengan `analytics.enabled: false`, atau tanpa `auth.clientId`, integrasi dihapus dari bundle saat build: tanpa kode tambahan, tanpa request, tanpa error.

Sesi di dalam editor visual Intlayer tidak pernah dihitung.

## Memeriksa apakah sudah berfungsi

Event baru butuh sesaat untuk muncul di Studio. Untuk menguji pengaturan tanpa menunggu, gunakan salah satu cara ini:

- **Dari Studio**: selama halaman **Analytics** belum memiliki data, halaman tersebut menampilkan tombol yang menguji pengaturan.
- **Dari situs Anda**: buka [ekstensi Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/chrome_extension.md#menguji-fitur-intlayer-di-situs-anda), klik **Uji fitur Intlayer**, masuk, lalu klik **Periksa analitik**.

Keduanya tidak memerlukan route di aplikasi Anda. Server Intlayer mengunjungi `auth.applicationURL` Anda seperti pengunjung dan melihat apa yang dikirim SDK. Server memeriksa bahwa:

1. SDK ada di halaman: `@intlayer/analytics` terpasang dan `auth.clientId` sudah diatur saat build.
2. Access key ada dan milik proyek Anda.
3. Halaman berada di [domain proyek](#situs-di-beberapa-domain).

Kunjungan ini tidak dihitung dalam statistik Anda. Situs harus publik: `localhost` tidak bisa diuji.

## Dasbor (Dashboard): Halaman Analitik

Setelah proyek Anda mengumpulkan event, halaman **Analytics** di [Intlayer Studio](https://studio.intlayer.org/analytics) (terlihat di sidebar setelah proyek dipilih) menampilkan:

- **Pengguna aktif**: pengunjung unik pada rentang yang dipilih, dari tampilan live dan satu jam terakhir hingga 3 tahun, atau sepanjang waktu. Rentang di atas 30 hari muncul setelah riwayatnya cukup.
- **Pengguna hari ini** dan **pengguna dalam 7 hari terakhir**.
- **Page view** pada rentang yang dipilih.
- **Grafik perkembangan** pengunjung unik harian.
- Tab rincian **Locales**, **Lokasi (Location)**, dan **Halaman**, yang memeringkat audiens menurut locale, negara, dan halaman.
- **Perangkat**: pengunjung menurut jenis perangkat (desktop, ponsel, tablet, TV), sistem operasi, browser, dan ukuran layar. Ukuran layar memerlukan `deviceSignature`. Hanya kunjungan baru yang dihitung.
- **Sinyal**: satu grafik untuk setiap tujuan yang dikirim dengan `track()`, per hari, dengan eksperimen yang menghitungnya.
- **Funnel**: porsi kunjungan yang berlanjut dari satu langkah ke langkah berikutnya, per locale dan negara.

Secara default, semua pengunjung dihitung kecuali [tim Anda](#tim-anda).

<StudioView page="analytics" />

### Memfilter pengunjung

Audiens, sinyal, dan funnel berbagi satu filter: yang Anda pilih di salah satunya berlaku untuk dua lainnya, dan Studio mengingatnya untuk setiap proyek. Pilih pengunjung mana yang dihitung:

- **Bahasa**: bahasa-bahasa proyek Anda. Funnel menyisakan kunjungan yang langkah pertamanya dalam salah satu bahasa tersebut.
- **Domain**: muncul saat aplikasi Anda dikunjungi di beberapa domain. Seperti identitas, filter ini mencakup paling lama 90 hari terakhir.
- **Identitas**: semua pengunjung, [pengguna yang masuk](#pengguna-yang-masuk), atau pengunjung anonim.
- **Tim saya**: [tim Anda](#tim-anda) dikecualikan secara default. Sertakan bersama pengunjung lain, atau tampilkan hanya tim Anda.
- **Atribut**: satu bagian untuk setiap atribut yang dikirim aplikasi Anda ke `identify()` dalam 90 hari terakhir, dengan 50 nilai yang paling sering muncul. **Tidak diisi** memilih pengguna yang masuk tanpa atribut ini. `age` dan `company_size` difilter di antara nilai minimum dan maksimum.

Beberapa nilai dari satu atribut saling menambah. Beberapa atribut mempersempit pilihan: `plan: pro` dan `region: Brittany` menyisakan pengguna yang cocok dengan keduanya.

Memilih bahasa saja mempertahankan semua rentang, tetapi alur pengguna lalu mencakup paling lama 90 hari terakhir. Laporan yang difilter berdasarkan identitas atau atribut dihitung dari kunjungan, yang disimpan selama 91 hari:

- Rentang yang lebih panjang dari 90 hari tidak tersedia.
- `/fr/pricing` dihitung sebagai `/pricing`, dan halaman yang dimuat ulang berturut-turut dihitung sekali, sehingga tayangan halaman bisa lebih sedikit daripada tanpa filter.
- Sinyal tidak menampilkan eksperimen yang menghitungnya.

### Funnel

Funnel adalah daftar langkah yang berurutan, misalnya halaman utama, harga, pendaftaran, pembelian. Buka [bagian Funnel](https://studio.intlayer.org/analytics#funnels), yang menampilkan semua funnel Anda dalam grid. Klik **Buat** untuk menambahkan funnel.

- Cari funnel berdasarkan namanya, atau berdasarkan halaman atau tujuan pada langkah-langkahnya. Di filter, **Sinyal** dan **Halaman** hanya menyisakan funnel yang memakai item yang dipilih.
- Seret kartu pada gagangnya untuk menata grid, atau fokuskan gagangnya lalu tekan tombol panah. Urutannya disimpan di browser Anda.
- Klik **Perbesar** pada kartu untuk melihat detailnya, atau beralih ke daftar untuk menampilkan setiap funnel selebar halaman.

Funnel yang terbuka dapat beralih antara **Hasil** dan **Edit**. Ubah namanya di **Edit**. Funnel tanpa nama memakai nama langkah pertama dan terakhirnya, misalnya `/pricing → signup`.

Di **Edit**, susun langkah-langkahnya:

- Seret halaman atau tujuan ke antara dua langkah untuk menyisipkannya, atau klik untuk menambahkannya di akhir.
- Lepaskan di atas sebuah langkah agar salah satunya diterima. Gunakan ini untuk path terjemahan, seperti `/pricing` atau `/tarifs`.
- Seret langkah untuk mengubah urutannya, atau fokuskan pegangannya lalu tekan tombol panah atas dan bawah.
- Ketik path dengan `*` di kolom pencarian untuk mencocokkan beberapa halaman, seperti `/blog/*`.

**Hasil** menggambar funnel: bentuknya menyempit saat kunjungan hilang. Di bawah setiap langkah, lihat berapa kunjungan yang hilang, ke mana mereka pergi, dan waktu median ke langkah berikutnya. Buka **Bandingkan** untuk mengurutkan setiap locale, negara, atau atribut [pengguna yang masuk](#pengguna-yang-masuk), dan melihat langkah saat salah satunya jelas di bawah yang lain.

Cara kunjungan dihitung:

- Satu kunjungan adalah satu tab browser. Pengunjung dapat membuka halaman lain di antara dua langkah.
- Prefiks locale diabaikan: `/fr/pricing` dihitung sebagai `/pricing`.
- Rentangnya 7, 30, atau 90 hari. Kunjungan sebelum funnel dirilis tidak disertakan.

Anggota proyek dapat menyimpan funnel. Reviewer dapat menyusun dan menjelajahi funnel, tetapi tidak dapat menyimpannya.

### Menghapus data

Admin proyek dapat menghapus data yang dikumpulkan di [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone), misalnya untuk menghilangkan kunjungan dari masa uji coba:

- **Hapus data audiens**: tampilan halaman, pengunjung, lokasi, dan navigasi. Funnel dimulai lagi dari nol.
- **Hapus data sinyal**: tujuan yang dikirim dengan `track()`.
- **Hapus data paparan konten**: berapa kali setiap konten ditampilkan.
- **Hapus hasil semua eksperimen**: peserta dan konversi pengujian A/B.
- **Hapus semua data analitik**: semua yang disebutkan di atas.

Penghapusan mencakup semua environment proyek dan tidak dapat dibatalkan. Funnel tersimpan, eksperimen, dan konten Anda tetap ada, dan kunjungan baru tetap dicatat.

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Mengapa Intlayer Analytics tidak menampilkan data di localhost?">

Event hanya direkam jika berasal dari domain `auth.applicationURL`, salah satu subdomainnya, atau [domain lain milik proyek](#situs-di-beberapa-domain). Intlayer mengabaikan event dari `localhost`, dari preview deployment di domain lain, serta request tanpa header `Origin`. Untuk domain staging, buat environment lalu push URL-nya dengan `npx intlayer config push --env staging`. Untuk memeriksa situs publik, gunakan setup test di Studio atau di browser extension Intlayer.

</Question>

<Question title="Bagaimana cara melihat bahasa yang digunakan pengunjung aplikasi React atau Next.js saya?">

Instal `@intlayer/analytics`, atur `auth.clientId`, dan biarkan `IntlayerProvider` tetap ter-mount. Setiap page view merekam locale yang disajikan aplikasi Anda, saat load pertama, perubahan route, dan pergantian locale. Buka halaman Analytics di Intlayer Studio, lalu tab **Locales** untuk mengurutkan audiens menurut bahasa. **Location** adalah tab terpisah, sehingga Anda bisa membandingkan bahasa yang disajikan dengan negara pengunjung.

</Question>

<Question title="Bisakah saya melacak terjemahan mana yang ditampilkan ke user tanpa menambahkan kode event?">

Bisa. Ketika `useIntlayer` me-resolve konten untuk ditampilkan, interpreter mengirim event `content_exposure` berisi dictionary key, key path, dan locale. Varian ditambahkan jika konten tersebut bagian dari eksperimen. Setiap node dihitung sekali per page view, sehingga re-render tidak membengkakkan angka. Anda hanya perlu menulis pemanggilan `track()` untuk goal seperti pendaftaran atau pembelian.

</Question>

</FAQ>

## Tautan Berguna (Useful links)

- [Kamus Dinamis - Koleksi & Varian (Dynamic Dictionaries - Collections & Variants)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/index.md)
- [Intlayer Studio SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)
- [Editor Visual Intlayer (Intlayer Visual Editor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [Referensi Konfigurasi (Configuration Reference)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)
- [Panduan Hosting Mandiri (Self-Hosting Guide)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md)
