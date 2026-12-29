---
createdAt: 2026-07-08
updatedAt: 2026-12-28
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
    date: 2026-12-22
    changes: "TanStack Start, React Router, Nuxt, SvelteKit, dan SolidStart me-render konten baru di server, rute `/_intlayer/health`, opsi `--snapshot`, `intlayer live` berhenti bersama aplikasi Anda. Konfigurasi `liveSync` diganti nama menjadi `liveContent`. Mode proxy (`intlayer live 3000:4143`), rute live di bawah `/_intlayer`, `liveSyncURL` opsional (hanya origin), halaman diperbarui tanpa reload di setiap mode import, tidak ada yang ditulis ke `.intlayer`"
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

## Dua cara menjalankan intlayer live

|                           | Di belakang `intlayer live` (proxy)           | Di port sendiri                                                                  |
| ------------------------- | --------------------------------------------- | -------------------------------------------------------------------------------- |
| Perintah                  | `intlayer live 3000:4143 --with 'next start'` | `intlayer live --with 'next start'`                                              |
| `liveContent.url`         | Tidak diisi                                   | Origin publik `intlayer live`                                                    |
| Port publik               | Satu                                          | Dua: aplikasi Anda dan `intlayer live`                                           |
| `connect-src` di CSP Anda | Tidak berubah                                 | Harus mengizinkan `liveContent.url`                                              |
| Jika `intlayer live` mati | Situs Anda juga mati                          | Situs Anda mempertahankan konten terakhir yang diterima                          |
| Pilih saat                | Anda sendiri menjalankan server aplikasi      | Aplikasi Anda statis di CDN, ada di perangkat, atau sudah di belakang proxy Anda |

### Di belakang intlayer live

![Mode proxy: browser hanya berbicara dengan intlayer live, yang meneruskan request ke web server dan menerima perubahan dari Studio](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/proxy_mode.svg?raw=true)

1. `intlayer live` terhubung ke Studio dengan access key Anda dan menerima setiap perubahan.
2. Ia meneruskan setiap request ke web server Anda, kecuali yang di bawah `/_intlayer`.
3. Browser mendapat halaman dan perubahan dari origin yang sama.

### Di port sendiri

![Port terpisah: browser mendapat halaman dari web server dan perubahan dari intlayer live, yang mendengarkan di port lain](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/own_port_mode.svg?raw=true)

1. `intlayer live` terhubung ke Studio dengan access key Anda dan menerima setiap perubahan.
2. Web server Anda membaca konten yang berubah dari `intlayer live` untuk me-render halaman.
3. Browser mendapat halaman dari situs Anda, dan perubahan dari `liveContent.url`.

## Bagaimana konten diperbarui

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **Browser** menjaga satu event stream tetap terbuka selama komponen menampilkan konten. Saat dictionary yang mereka tampilkan berubah, mereka memuat dictionary itu hanya di locale yang ditampilkan, lalu me-render ulang komponen yang membacanya.
- **Server Anda** menyimpan dictionary yang berubah di memori: me-render halaman tidak pernah mengirim request. Jika dijalankan oleh `intlayer live` (`--with`), ia mulai dengan konten terkini dan menerima perubahan seketika. Jika dijalankan sendiri, ia memeriksa status paling sering sekali per detik saat me-render, dan menyajikan konten sebelumnya selama itu.
- **React Native** memeriksa status setiap 10 detik selama aplikasi berada di foreground.

Setiap framework me-render perubahan dengan cara berikut:

| Framework                                                 | Rendering di server                                                                                        | Browser                                                                        |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Next.js                                                   | Me-render konten baru dan mengirimkannya bersama HTML. Halaman yang terbuka menyegarkan Server Components. | Melakukan hydrate dengan konten yang dikirim server, lalu mengikuti perubahan. |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | Me-render konten baru dan mengirimkannya bersama HTML.                                                     | Melakukan hydrate dengan konten yang dikirim server, lalu mengikuti perubahan. |
| Server lain (Angular, Preact, Lit, Solid 2, Vue SSR)      | Komponen me-render konten dari build.                                                                      | Melakukan hydrate dengan konten dari build, lalu menampilkan konten baru.      |
| Aplikasi single-page Vite                                 | Tidak ada.                                                                                                 | Menampilkan konten baru.                                                       |
| Halaman Astro, loader, rute API (`getIntlayer`)           | Membaca konten baru.                                                                                       | Island mengikuti framework-nya di atas.                                        |
| React Native                                              | Tidak ada.                                                                                                 | Menampilkan konten baru.                                                       |

SvelteKit memerlukan hook untuk mengirim konten bersama HTML. Tanpanya, komponen me-render konten build di server:

```typescript fileName="src/hooks.server.ts"
import { sequence } from "@sveltejs/kit/hooks";
import { handleLiveContent } from "svelte-intlayer/kit";

// `handleLocale` adalah hook Anda yang sudah ada, jika ada
export const handle = sequence(handleLiveContent, handleLocale);
```

Setelah perubahan, halaman Next.js yang terbuka menyegarkan Server Components pada saat acak dalam 3 detik, agar tidak semuanya mencapai server Anda sekaligus.

[Feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/feature_flags.md) menggunakan koneksi yang sama. Tanpa Live Content, `intlayer build` menyertakan nilai flag dan eksperimen dari Studio saat access key dikonfigurasi.

## Dengan Intlayer Database

`intlayer live` juga melayani [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_database.md):

- Pembacaan tabel `publicRead` dari browser disimpan di memori sampai salah satu tabelnya berubah, paling lama 60 detik. Jika `intlayer live` tidak menjawab, browser bertanya ke backend Intlayer.
- Dengan `database.exposeFunctions: true`, browser bisa memanggil [fungsi `query` dan `mutation`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_database.md#menjalankan-kode-anda-sendiri-di-server) di file `.db` Anda. Fungsi itu berjalan di `intlayer live`, dengan environment variable miliknya dan file `.env` Anda.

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
<Step number={4} title="Restart tanpa Studio" isOptional={true}>

Saat startup, `intlayer live` memuat perubahan yang dibuat di Studio sejak build, lalu menjalankan aplikasi Anda. Ia menunggu paling lama 3 detik: jika Studio tidak menjawab tepat waktu, aplikasi mulai dengan konten build dan diperbarui begitu Studio menjawab.

Untuk mulai dengan konten terakhir yang diterima, berikan sebuah file di volume yang bertahan setelah restart:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'",
  },
}
```

File yang lebih lama daripada build diabaikan.

</Step>
</Steps>

## Memeriksa apakah berfungsi

### Dengan ekstensi browser

[Ekstensi Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/chrome_extension.md) menguji setiap sambungan pada skema di atas di situs yang sudah di-deploy. Kirim konfigurasi Anda lebih dulu dengan `npx intlayer config push`, agar Studio tahu proyek memakai Live Content.

1. Buka situs Anda, lalu ekstensi, dan klik **Uji server live**.
2. Masuk ke Studio, lalu klik **Uji server live** pada baris **Konten live**.

Studio mengirim tes ke `intlayer live`, dan ekstensi memeriksa apakah halaman Anda bisa membacanya:

| Sambungan                           | Jika gagal                                                                                                                                       |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Studio ke `intlayer live`           | Pastikan `intlayer live` berjalan, access key-nya milik proyek dan environment ini, serta bisa menjangkau `studio.backendURL`.                   |
| `intlayer live` dan web server Anda | Proxy: aplikasi harus mendengarkan di port kedua. Port sendiri: hanya peringatan, karena situs statis tidak punya server yang membaca perubahan. |
| `intlayer live` ke browser          | Periksa `liveContent.url`, `connect-src` CSP, `auth.applicationURL`, dan pastikan tidak ada reverse proxy yang mem-buffer `/_intlayer/events`.   |

### Dengan request

`/_intlayer/health` menjawab status `intlayer live`. Di mode proxy, panggil di situs Anda. Di port sendiri, panggil di `liveContent.url`:

```bash
curl https://example.com/_intlayer/health
```

```json
{
  "status": "ok",
  "mode": "proxy",
  "isStudioConnected": true,
  "lastCheckId": null,
  "isApplicationReachable": true,
  "isReadByServer": true
}
```

- `mode`: `proxy`, atau `standalone` di port sendiri.
- `isStudioConnected`: apakah koneksi ke Studio terbuka.
- `lastCheckId`: tes terakhir yang dikirim Studio.
- `isApplicationReachable`: apakah aplikasi Anda menjawab di port-nya. `null` di port sendiri.
- `isReadByServer`: apakah ada server yang membaca rute live sejak `intlayer live` dimulai.

## Catatan dan batasan

- Halaman yang di-render saat build (statis) disajikan dengan konten build-nya. Komponennya menampilkan perubahan di browser, kecuali Server Components Next.js: jadikan halaman dinamis untuk memperbaruinya.
- `intlayer live` berhenti ketika aplikasi yang dijalankan `--with` berhenti, dengan exit code yang sama: container atau process manager Anda me-restart keduanya.
- Jika `liveContent.url` berada di origin yang berbeda dari situs Anda, hanya halaman dari domain `auth.applicationURL` dan halaman lokal yang dapat membaca route live. Origin lain mendapat `403`.
- `liveContent.url` di origin yang berbeda dari situs Anda harus diizinkan di `connect-src` kebijakan keamanan (CSP) Anda.
- Jika `intlayer live` tidak dapat dijangkau, halaman yang terbuka mempertahankan konten terakhir yang diterima dan tersambung kembali dengan sendirinya.
- Route `/_intlayer` bersifat publik dan hanya-baca. Pengecualiannya adalah fungsi di file `.db` Anda, saat `database.exposeFunctions` aktif. Konten dan flag hanya berubah di Studio, dengan akun atau access key yang punya izin menulis. `clientSecret` tidak pernah sampai ke browser.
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

- [Ekstensi browser](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/chrome_extension.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)
- [Editor Visual Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [Referensi Konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)
- [Panduan Self-Hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md)
