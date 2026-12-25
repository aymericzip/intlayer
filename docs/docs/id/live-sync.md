---
createdAt: 2026-07-08
updatedAt: 2026-12-24
priority: 8
title: Live Content | Perbarui konten aplikasi Anda di produksi tanpa rebuild
description: Perbarui konten aplikasi yang sedang berjalan, termasuk di produksi, dari Intlayer Studio atau visual editor, tanpa build ulang atau deploy ulang.
keywords:
  - Sinkronisasi langsung
  - Live Content
  - Studio
  - Editor Visual
  - Internasionalisasi
  - Dokumentasi
  - Intlayer
  - Next.js
  - Vite
  - Docker
  - nginx
slugs:
  - doc
  - concept
  - live-sync
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Mengganti nama konfigurasi `liveSync` menjadi `liveContent`. Mode proxy (`intlayer live 3000:4143`), rute live di bawah `/_intlayer`, `liveSyncURL` opsional (hanya origin), halaman diperbarui tanpa reload di setiap mode import, tidak ada yang ditulis ke `.intlayer`"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Dipindahkan dari dokumentasi Intlayer CMS ke halamannya sendiri"
  - version: 6.0.1
    date: 2025-09-22
    changes: "Menambahkan dokumentasi live sync"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Mengganti field `hotReload` dengan `liveSync`"
author: aymericzip
---

# Intlayer Live Content

Live Content memperbarui konten aplikasi yang sedang berjalan, termasuk di produksi, tanpa rebuild atau redeploy: perubahan yang dibuat di [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md) atau visual editor sampai ke aplikasi. Halaman yang terbuka diperbarui tanpa reload, dan server Anda merender konten baru.

Aplikasi Anda mempertahankan konten dari build-nya. `intlayer live` berjalan di sampingnya, menyimpan perubahan Studio di memori, dan hanya menyajikan dictionary yang berubah sejak build. Ia tidak pernah menulis ke `.intlayer`, sehingga dapat berjalan di container read-only.

## Daftar Isi

<TOC/>

## Mengaktifkan Live Content

<Steps>
<Step number={1} title="Aktifkan di konfigurasi Anda">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    // Access key proyek Anda, untuk menerima perubahan Studio
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
};

export default config;
```

Build ulang aplikasi Anda setelah perubahan ini: setiap dictionary membawa revisi yang dibandingkan oleh Live Content. Live Content bekerja dengan setiap `importMode`.

Rute live selalu berada di bawah `/_intlayer`. Tanpa `liveContent.url`, halaman mencarinya di origin aplikasi Anda: mode proxy di bawah menyajikannya di sana, sehingga bekerja di domain mana pun tanpa perubahan CORS atau CSP.

</Step>
<Step number={2} title="Jalankan aplikasi Anda di belakang intlayer live">

`intlayer live 3000:4143` mendengarkan port `3000`, menjalankan aplikasi Anda di port `4143`, meneruskan setiap request ke sana, dan menyajikan rute live di bawah `/_intlayer`. Aplikasi Anda menerima port-nya lewat environment variable `PORT`.

<Tabs group="framework">
  <Tab label="Next.js" value="nextjs">

```json5 fileName="package.json"
{
  "scripts": {
    "build": "next build",
    "start": "npx intlayer live 3000:4143 --with 'next start'",
  },
}
```

  </Tab>
  <Tab label="Vite" value="vite">

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "build": "vite build",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

Vite tidak membaca `PORT`: berikan port kedua dengan `--port`. Dengan `--strictPort`, Vite berhenti alih-alih pindah ke port lain saat port ini sudah dipakai.

  </Tab>
  <Tab label="Server Node" value="node">

Untuk server yang dibangun oleh TanStack Start, React Router, Nuxt, SvelteKit, SolidStart, atau Astro yang membaca `PORT`:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --with 'node .output/server/index.mjs'",
  },
}
```

  </Tab>
  <Tab label="React Native" value="react-native">

Aplikasi berjalan di perangkat, bukan di belakang proxy: jalankan `intlayer live` sendiri dan arahkan `liveContent.url` ke IP komputer Anda.

```json5 fileName="package.json"
{
  "scripts": {
    "live": "npx intlayer live",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://192.168.1.20:4000", // 10.0.2.2 di emulator Android
},
```

  </Tab>
</Tabs>

Tanpa port, `intlayer live` berjalan sendiri dan tidak menyajikan aplikasi Anda. Atur `liveContent.url` ke origin-nya, tanpa path: `intlayer live` mendengarkan port dari URL ini (`4000` jika tidak ada).

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live --with 'vite preview --port 3000 --strictPort'",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://localhost:4000",
},
```

`intlayer live` berhenti saat startup ketika `liveContent.url` lokal tidak menunjuk ke port yang didengarkannya, seperti `http://localhost:4000` dengan `intlayer live 3000:4143`. Di belakang reverse proxy, tempat URL publik memiliki port lain, atur `liveContent.port` ke port yang didengarkan `intlayer live`.

</Step>
<Step number={3} title="Edit dictionary di Studio">

Buka aplikasi Anda dan simpan perubahan di Studio: komponen yang menampilkan dictionary ini diperbarui dalam hitungan detik.

</Step>
</Steps>

## Bagaimana konten diperbarui

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **Browser** menjaga satu event stream tetap terbuka selama komponen menampilkan konten. Saat dictionary yang mereka tampilkan berubah, mereka memuat dictionary itu hanya di locale yang ditampilkan, lalu me-render ulang komponen yang membacanya.
- **Server Anda** memeriksa status paling sering sekali per detik saat me-render, dan menyajikan konten sebelumnya selama itu. Jika dijalankan oleh `intlayer live`, ia menerima perubahan seketika.
- **React Native** memeriksa status setiap 10 detik selama aplikasi berada di foreground.

Setiap framework me-render perubahan dengan cara berikut:

| Framework                                                 | Rendering di server                                                                                        | Browser                                                                        |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Next.js                                                   | Me-render konten baru dan mengirimkannya bersama HTML. Halaman yang terbuka menyegarkan Server Components. | Melakukan hydrate dengan konten yang dikirim server, lalu mengikuti perubahan. |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | Komponen me-render konten dari build.                                                                      | Melakukan hydrate dengan konten dari build, lalu menampilkan konten baru.      |
| Aplikasi single-page Vite                                 | Tidak ada.                                                                                                 | Menampilkan konten baru.                                                       |
| Halaman Astro, loader, rute API (`getIntlayer`)           | Membaca konten baru.                                                                                       | Island mengikuti framework-nya di atas.                                        |
| React Native                                              | Tidak ada.                                                                                                 | Menampilkan konten baru.                                                       |

[Feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/feature_flags.md) menggunakan koneksi yang sama. Tanpa Live Content, `intlayer build` menyertakan nilai flag dan eksperimen dari Studio saat access key dikonfigurasi.

## Men-deploy Live Content

<Steps>
<Step number={1} title="Buka satu port">

Dalam mode proxy, aplikasi Anda dan rute live berbagi port publik (`3000` di atas). Dengan Docker, publikasikan hanya port ini. Di belakang domain, teruskan seluruh situs ke port tersebut: tidak perlu subdomain atau rute tambahan.

</Step>
<Step number={2} title="Jaga event stream tanpa buffer">

`intlayer live` menjawab `/_intlayer/events` dengan `X-Accel-Buffering: no`, yang dipatuhi nginx. Untuk reverse proxy atau load balancer lain, matikan response buffering untuk path ini, dan izinkan koneksi yang tetap terbuka.

</Step>
<Step number={3} title="Izinkan akses ke backend Intlayer">

`intlayer live` menjaga koneksi HTTPS tetap terbuka ke `studio.backendURL` (`https://back.intlayer.org` secara default) untuk menerima perubahan Studio. Izinkan koneksi keluar ini.

</Step>
</Steps>

## Catatan dan batasan

- Halaman Next.js yang di-render saat build (statis) mempertahankan konten build-nya di Server Components: jadikan dinamis untuk menampilkan perubahan. Komponen client diperbarui di setiap halaman.
- Jika `liveContent.url` berada di origin yang berbeda dari situs Anda, hanya halaman dari domain `auth.applicationURL` dan halaman lokal yang dapat membaca route live. Origin lain mendapat `403`.
- `liveContent.url` di origin yang berbeda dari situs Anda harus diizinkan di `connect-src` kebijakan keamanan (CSP) Anda.
- Jika `intlayer live` tidak dapat dijangkau, halaman yang terbuka mempertahankan konten terakhir yang diterima dan tersambung kembali dengan sendirinya.
- Route `/_intlayer` bersifat publik dan hanya-baca. Konten dan flag hanya berubah di Studio, dengan akun atau access key yang punya izin menulis. `clientSecret` tidak pernah sampai ke browser.
- Pengunjung dapat membaca semua flag dan kamus yang disajikan. Jangan pernah menaruh secret di dalamnya, dan periksa izin di server Anda, bukan dengan flag.

## FAQ

<FAQ>

<Question title="Apakah intlayer live menulis ke folder .intlayer?">

Tidak. Ia membaca `.intlayer` saat startup dan menyimpan perubahan Studio di memori. Container Anda dapat me-mount-nya sebagai read-only.

</Question>
<Question title="Apakah Live Content membuat halaman saya lebih lambat?">

Tidak. Komponen tidak pernah menunggu Live Content: sampai dictionary yang berubah dimuat, mereka menampilkan konten sebelumnya. Hanya dictionary yang berubah sejak build yang dimuat. Build tanpa `liveContent` menghapus kode Live Content dari bundle.

</Question>
<Question title="Apakah saya membutuhkan importMode: 'fetch'?">

Tidak. Setiap mode import mengikuti perubahan Studio.

</Question>

</FAQ>

## Tautan berguna

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)
- [Editor Visual Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [Referensi Konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)
- [Panduan Self-Hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md)
