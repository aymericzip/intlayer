---
createdAt: 2025-12-30
updatedAt: 2026-12-27
priority: 5
title: "intlayer init: siapkan Intlayer di proyek Anda"
description: "Jalankan intlayer init untuk menambahkan Intlayer ke proyek yang sudah ada: perintah ini mendeteksi framework atau library i18n Anda saat ini, memasang paket, menulis konfigurasi, dan menghubungkan bundler Anda."
keywords:
  - Inisialisasi
  - CLI
  - Intlayer
  - AI
slugs:
  - doc
  - concept
  - cli
  - init
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "init ci membuat pipeline GitLab CI, Bitbucket Pipelines, dan Codeberg"
  - version: 10.0.0
    date: 2026-12-19
    changes: "Menulis aturan konten sebagai ganti `compiler.output` dan plugin sync"
  - version: 9.12.1
    date: 2026-12-18
    changes: "Menambahkan init editor. Menambahkan init database. Menambahkan init analytics"
  - version: 9.11.0
    date: 2026-12-09
    changes: "Dokumentasi penyiapan framework, deteksi library i18n, pertanyaan interaktif, dan init repository"
  - version: 9.8.1
    date: 2026-11-13
    changes: "init juga mendaftarkan plugin lint / Prettier; menambahkan init ai; file .content diabaikan di rute TanStack"
  - version: 9.5.13
    date: 2026-09-29
    changes: "init hanya memasang paket dan menyiapkan framework; satu sub-perintah untuk tiap langkah; --interactive gagal tanpa terminal"
  - version: 9.5.6
    date: 2026-09-21
    changes: "Menambahkan subperintah init infra"
  - version: 8.6.4
    date: 2026-03-31
    changes: "Menambahkan opsi --no-gitignore"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Menambahkan konten perintah init"
author: aymericzip
---

# Inisialisasi Intlayer

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

`intlayer init` menambahkan Intlayer ke proyek yang sudah ada. Perintah ini mendeteksi framework, package manager, dan library i18n yang sudah Anda gunakan, lalu memasang paket dan menulis setup untuk Anda. Setelah selesai, ikuti panduan framework Anda untuk mendeklarasikan konten.

Semua hal lainnya (terjemahan AI, workflow CI, skills untuk agen, server MCP, tool editor, Studio, visual editor, analitik, basis data, infrastruktur) bersifat opsional: pilih dari [checklist `--interactive`](#mode-interaktif), atau jalankan [subperintah khususnya](#setup-satu-per-satu).

## Daftar isi

<TOC/>

## Apa yang dilakukannya

Saat dijalankan dari root proyek, `intlayer init`:

1. **Memasang paket** untuk stack Anda (misalnya `intlayer`, `react-intlayer`, `vite-intlayer`) dan memperbarui paket Intlayer yang usang.
2. **Membuat file konfigurasi**: `intlayer.config.ts`, atau `intlayer.config.mjs` di proyek JavaScript. File konfigurasi yang sudah ada tidak pernah ditimpa.
3. **Mengonfigurasi TypeScript**: menambahkan tipe Intlayer (`.intlayer/**/*.ts`) ke setiap `tsconfig.json`.
4. **Memperbarui `.gitignore`**: menambahkan folder hasil generate `.intlayer` ke file yang sudah ada (lewati dengan `--no-gitignore`).
5. **Menghubungkan framework Anda**, lihat [tabel di bawah](#setup-framework).
6. **Mendaftarkan plugin lint dan format**: jika proyek melakukan lint dengan ESLint (9+) atau oxlint, atau memformat dengan Prettier, perintah ini memasang `eslint-plugin-intlayer` / `prettier-plugin-intlayer` dan menambahkannya ke konfigurasi Anda. Untuk konfigurasi yang tidak bisa diedit dengan aman, perintah ini menampilkan snippet untuk ditempel.

Konfigurasi yang dihasilkan hanya mendeklarasikan bahasa Inggris, atau locale dari file pesan JSON yang ditemukan. Tambahkan locale Anda di `internationalization.locales` ([referensi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)).

### Setup framework

| Framework                                                                          | Yang diubah oleh `init`                                                                                                                                                                                        |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js App Router                                                                 | Membungkus `next.config.ts` dengan `withIntlayer()`, membuat `proxy.ts` (`middleware.ts` sebelum Next.js 16), memindahkan halaman Anda ke `app/[locale]`, dan membungkus layout root dengan `IntlayerProvider` |
| Next.js Pages Router                                                               | Membungkus `next.config.ts` dengan `withIntlayer()`                                                                                                                                                            |
| TanStack Start (React)                                                             | Menambahkan `intlayer()` ke `vite.config.ts`, mengabaikan file `.content` di `routes/`, memindahkan route Anda ke `{-$locale}`, dan membungkus dokumen root dengan `IntlayerProvider`                          |
| Aplikasi Vite (React, Vue, Svelte, Solid, Preact, Lit, React Router, SvelteKit, …) | Menambahkan plugin `intlayer()` ke `vite.config.ts`, dan dengan TanStack Router mengabaikan file `.content` di `routes/`                                                                                       |
| Nuxt                                                                               | Menambahkan modul `nuxt-intlayer` ke `nuxt.config.ts`                                                                                                                                                          |
| Astro                                                                              | Menambahkan integrasi `intlayer()` ke `astro.config.mjs`                                                                                                                                                       |
| React Native / Expo                                                                | Menambahkan plugin Metro Intlayer ke `metro.config.js`, atau membuat file tersebut                                                                                                                             |
| Express, Fastify, Hono, Elysia, NestJS (di atas Express)                           | Mendaftarkan middleware Intlayer di file entry server Anda                                                                                                                                                     |

- Halaman dan route hanya dipindahkan ke bawah segmen locale jika locale menjadi bagian dari URL ([routing](#opsi) `prefix-no-default` atau `prefix-all`).
- Kode yang tidak bisa diubah dengan aman dibiarkan apa adanya: perintah ini menampilkan apa yang perlu ditambahkan secara manual.
- `--no-framework-setup` melewati setup proyek: file konfigurasi, `tsconfig.json`, `.gitignore`, dan file framework.

### Migrasi dari library i18n lain

Jika proyek sudah menggunakan library i18n (i18next, react-i18next, next-intl, next-i18next, vue-i18n, `@nuxtjs/i18n`, react-intl, Lingui, svelte-i18n, ngx-translate, …), `init` menghubungkan Intlayer di belakangnya:

- menginstal adapter kompatibilitas `@intlayer/*` yang sesuai
- memindahkan library asli ke `devDependencies`, karena adapter menggantikan posisinya di bundle
- membuat `intlayer.config.ts` dengan locale yang ditemukan dan [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) yang mengarah ke file pesan Anda, misalnya `{ format: 'next-intl' }`
- menambahkan plugin adapter ke `vite.config.ts`, `astro.config.mjs`, `next.config.ts`, atau `nuxt.config.ts`
- membiarkan route, provider, dan layout Anda tetap utuh

Pemanggilan terjemahan Anda tetap berjalan seperti biasa. Lihat [panduan migrasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration.md) untuk setiap library.

## Mode interaktif

```bash
npx intlayer init --interactive
```

`--interactive` (`-i`) memungkinkan Anda memilih apa yang akan disiapkan:

1. **Checklist langkah setup**, semuanya terpilih sejak awal kecuali GitHub App, ekstensi Chrome, visual editor, analitik, basis data, dan infrastruktur (lint dan Prettier hanya jika proyek sudah menggunakannya):
   - **Codebase**: paket, setup proyek, terjemahan AI, pipeline CI, GitHub App
   - **DevTools**: ekstensi VS Code, aturan lint, plugin Prettier, ekstensi Chrome
   - **Asisten coding**: AI skills, server MCP, LSP editor
   - **Studio**: login Studio, visual editor lokal, analitik, basis data, repositori git, infrastruktur (aplikasi desktop atau self-hosting)
2. **Routing locale** untuk aplikasi web, seperti dengan `--routing`.
3. **Cara Anda mendeklarasikan konten**, seperti dengan `--content`: tata letak, formatnya, dan untuk katalog JSON, sintaks pesan.

Pertanyaan tentang routing dan konten dilewati jika library i18n yang sudah ada terdeteksi, karena library tersebut mempertahankan routing dan katalognya sendiri.

`--interactive` membutuhkan terminal. Tanpa terminal (agen AI, job CI), perintah gagal dan menampilkan [subperintah](#setup-satu-per-satu) yang perlu dijalankan sebagai gantinya.

## Opsi

- `--project-root [projectRoot]`: root proyek. Default-nya adalah folder terdekat yang berisi `package.json`, dimulai dari direktori kerja.
- `-i, --interactive`: pilih langkah setup dari checklist, lihat [Mode interaktif](#mode-interaktif).
- `--routing <routing>`: bagaimana locale muncul di URL Anda:
  - `prefix-no-default` (default): `/about`, `/fr/about`
  - `prefix-all`: `/en/about`, `/fr/about`
  - `no-prefix`: `/about`, locale berasal dari cookie atau header
  - `search-params`: `/about?locale=fr`
  - `none`: tanpa proxy dan tanpa segmen locale, Anda mengelola locale sendiri
- `--content <layout>`: cara Anda mendeklarasikan konten:
  - `multilingual`: `{fileName}.content.{ts,json}` di sebelah komponen, semua locale dalam satu file (default untuk `ts`, aturan konten untuk `json`)
  - `per-locale`: `{fileName}.{locale}.content.{ts,json}` di sebelah komponen (menambahkan aturan konten)
  - `centralized`: satu file `/locales/{locale}.{json,po}` per locale (menambahkan aturan konten)
  - `namespaces`: file `/locales/{locale}/{namespace}.{json,po}` (menambahkan aturan konten)
- `--content-format <format>`: dengan `--content`. `ts` atau `json` untuk `multilingual` / `per-locale`, `json` atau `po` untuk `centralized` / `namespaces`. Default-nya yang pertama.
- `--message-format <format>`: dengan `--content centralized` atau `namespaces` dalam JSON. Sintaks pesan file, ditulis ke `format` aturan: `icu` (default), `i18next`, `vue-i18n`, atau `intlayer`.
- `--no-gitignore`: jangan tambahkan `.intlayer` ke `.gitignore`.
- `--no-framework-setup`: lewati setup proyek.
- `--no-eslint`: jangan aktifkan aturan lint Intlayer.
- `--no-prettier`: jangan tambahkan plugin Prettier Intlayer.
- `--no-github-actions`: dengan `--interactive`, jangan pernah membuat pipeline CI, meskipun terpilih.

## Setup satu per satu

Setiap langkah dalam checklist `--interactive` punya subperintah sendiri. Subperintah ini tidak menanyakan apa pun jika nilainya diberikan lewat flags, sehingga Anda bisa menjalankannya dari agen AI atau job CI (`studio` dan `repository` tetap menunggu browser Anda).

| Perintah                                                                       | Yang disiapkan                                                                                                                                                                                             |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayer init packages`                                                       | Memasang paket Intlayer yang belum ada dan memperbarui yang usang                                                                                                                                          |
| `intlayer init project [--routing <routing>] [--content <layout>]`             | File konfigurasi, TypeScript, `.gitignore`, dan [setup framework](#setup-framework)                                                                                                                        |
| `intlayer init ai [--provider <provider>] [--model <model>] [--api-key <key>]` | Memasang SDK penyedia AI, menampilkan daftar modelnya, dan menyimpan API key di `.env`                                                                                                                     |
| `intlayer init ci [--provider <provider>]`                                     | Pipeline `fill` dan `test`, untuk `github`, `gitlab`, `bitbucket`, atau `codeberg`. Defaultnya host dari remote `origin` Anda                                                                              |
| `intlayer init github-app`                                                     | Membuka halaman instalasi [GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/github_app.md), yang menambahkan pipeline yang sama dalam pull request. Hanya untuk repositori GitHub |
| `intlayer init vscode-extension`                                               | Merekomendasikan ekstensi Intlayer di `.vscode/extensions.json`                                                                                                                                            |
| `intlayer init lsp`                                                            | Language server Intlayer di `.vscode/settings.json`                                                                                                                                                        |
| `intlayer init eslint`                                                         | Aturan lint Intlayer (ESLint / oxlint), jika proyek sudah melakukan lint                                                                                                                                   |
| `intlayer init prettier`                                                       | Plugin Prettier Intlayer, jika proyek sudah memformat dengan Prettier                                                                                                                                      |
| `intlayer init skills [--platform <platform>] [--skills <skills…>]`            | Dokumentasi Intlayer dalam bentuk skills untuk agen AI                                                                                                                                                     |
| `intlayer init mcp [--platform <platform>] [--transport <stdio/sse>]`          | Server MCP Intlayer                                                                                                                                                                                        |
| `intlayer init extension [--browser <chrome/firefox>]`                         | Membuka halaman store ekstensi browser Intlayer                                                                                                                                                            |
| `intlayer init studio`                                                         | Login ke Intlayer Studio melalui browser Anda dan menyimpan kredensial di `.env`                                                                                                                           |
| `intlayer init editor`                                                         | Memasang `intlayer-editor` sebagai dependensi pengembangan dan mengaktifkan editor di konfigurasi                                                                                                          |
| `intlayer init analytics`                                                      | Memasang `@intlayer/analytics` untuk melacak konten yang ditampilkan dan menjalankan tes A/B padanya                                                                                                       |
| `intlayer init database`                                                       | Memasang `@intlayer/db` dan `zod` untuk menyimpan data aplikasi dalam tabel multibahasa                                                                                                                    |
| `intlayer init repository`                                                     | Menghubungkan repositori git Anda ke proyek Studio dan mengatur pengaturan build-nya, melalui browser Anda                                                                                                 |
| `intlayer init infra --mode <desktop/docker/compose>`                          | Aplikasi desktop atau stack self-hosted                                                                                                                                                                    |

### Dari agen AI atau job CI

Shell agen AI tidak memiliki terminal, sehingga tidak bisa menjawab prompt. Gunakan perintah default, lalu subperintah yang Anda butuhkan:

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

Tanpa terminal:

- `init skills` memasang skills yang sesuai dengan stack Anda, kecuali `--skills` diatur (misalnya `--skills Usage Content React`).
- `init skills` dan `init mcp` menggunakan platform AI yang terdeteksi (Claude Code, Cursor, VS Code, Windsurf, …), kecuali `--platform` diatur, dan gagal dengan daftar platform jika tidak ada yang terdeteksi.
- `init mcp` menggunakan transport `stdio`, kecuali `--transport` diatur.
- `init infra` membutuhkan `--mode`, dan `init extension` hanya menampilkan tautan store, kecuali `--browser` diatur.

Server MCP selalu dikonfigurasi di dalam proyek (untuk Claude Code, di `.mcp.json`).

## Contoh

```bash
# Menambahkan prefix locale ke setiap URL
npx intlayer init --routing prefix-all

# Satu file .content.ts per komponen, berisi semua locale
npx intlayer init --content multilingual --content-format ts

# Katalog JSON terpusat yang ditulis dengan sintaks i18next
npx intlayer init --content centralized --message-format i18next

# Paket di dalam monorepo
npx intlayer init --project-root ./apps/web

# Biarkan .gitignore apa adanya
npx intlayer init --no-gitignore
```

### Menyiapkan infrastruktur (aplikasi desktop atau self-hosting)

```bash
npx intlayer init infra
```

Menanyakan bagaimana Anda ingin menjalankan Intlayer, lalu mengunduh dan menjalankan installer yang di-host (`https://intlayer.org/install.sh`, atau `install.ps1` di Windows):

- **Aplikasi desktop**: memasang dashboard native di mesin Anda, terhubung ke Intlayer Cloud.
- **Docker all-in-one**: dashboard + API + MongoDB + Redis + MinIO dalam satu container.
- **Docker Compose**: satu container per layanan, untuk self-hosting yang bisa diskalakan.

Lewati menu dengan `--mode`:

```bash
npx intlayer init infra --mode compose
```

Lihat [referensi `init infra`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/infra.md) untuk pengaturan installer, dan [panduan self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md) untuk apa yang disiapkan oleh setiap mode.

## Contoh output

Di proyek Vite + React:

```bash
npx intlayer init
Checking Intlayer configuration...
Installing missing Intlayer dependencies...
✓ Installed: intlayer, react-intlayer, vite-intlayer
✓ Added .intlayer to .gitignore
✓ Updated tsconfig.json to include intlayer types
✓ Created intlayer.config.ts
✓ Updated vite.config.ts to include Intlayer plugin
✓ Intlayer init setup complete.
Next → Follow the instructions in the documentation to complete the setup:
https://intlayer.org/doc/environment/vite-and-react
```

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bagaimana cara menambahkan i18n ke proyek Next.js, Vite, atau Nuxt yang sudah ada?">

Jalankan `npx intlayer init` dari root proyek. Command ini mendeteksi framework dan package manager, menginstal package, membuat `intlayer.config.ts`, memperbarui `tsconfig.json` dan `.gitignore`, serta menyambungkan bundler atau module. Lalu tambahkan bahasa Anda ke `internationalization.locales` dan deklarasikan konten Anda. Kode yang tidak bisa diubah dengan aman dibiarkan, dengan instruksi yang ditampilkan untuk Anda.

</Question>

<Question title="Apakah aman menjalankan intlayer init dua kali?">

Aman. Command ini idempoten: run kedua melewati apa yang sudah disiapkan, dan tidak pernah menimpa file konfigurasi yang sudah ada. Command ini memang meng-upgrade package Intlayer yang sudah usang. Jika Anda ingin instalasi package tanpa perubahan pada file config, `tsconfig.json`, `.gitignore`, atau file framework, gunakan `--no-framework-setup`.

</Question>

<Question title="Mengapa intlayer init --interactive gagal di CI atau di AI agent?">

Checklist `--interactive` membutuhkan terminal untuk membaca jawaban Anda, sedangkan job CI dan shell agent tidak punya. Jalankan `npx intlayer init` tanpa flag tersebut, lalu tambahkan langkah yang Anda inginkan dengan sub-command-nya, misalnya `intlayer init ci` atau `intlayer init mcp --platform Claude`. Nilai yang diberikan lewat flag tidak pernah ditanyakan lagi.

</Question>

</FAQ>

## Catatan

- Perintah ini idempotent: Anda bisa menjalankannya ulang dengan aman, perintah ini melewati apa yang sudah disiapkan.
- File konfigurasi yang sudah ada tidak pernah ditimpa.
- File `tsconfig.json` tanpa array `include` (konfigurasi bergaya solution dengan references) dilewati.
- Perintah berhenti dengan error jika tidak ada `package.json` di root proyek.
