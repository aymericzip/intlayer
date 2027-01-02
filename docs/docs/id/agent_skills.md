---
createdAt: 2026-02-09
updatedAt: 2026-12-26
priority: 6
title: "Intlayer Agent Skills untuk agen coding AI"
description: "Berikan skill Intlayer kepada agen coding AI Anda: panduan pengaturan untuk konten, metadata, sitemap, dan server actions."
keywords:
  - Intlayer
  - Agent Skills
  - Agen AI
  - Internasionalisasi
  - Dokumentasi
slugs:
  - doc
  - agent_skills
history:
  - version: 8.1.0
    date: 2026-02-09
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Agent Skills

## Penyiapan

### Menggunakan CLI

`intlayer init skills` adalah cara termudah untuk mengatur Agent Skills. Perintah ini mendeteksi lingkungan Anda dan menginstal file konfigurasi yang dibutuhkan platform Anda.

```bash packageManager="npm"
npx intlayer init skills
```

```bash packageManager="yarn"
yarn intlayer init skills
```

```bash packageManager="pnpm"
pnpm intlayer init skills
```

```bash packageManager="bun"
bun x intlayer init skills
```

### Menggunakan SDK Vercel Skill

```bash
npx skills add aymericzip/intlayer-skills
```

### Menggunakan ekstensi VS Code

1. Buka Command Palette (Ctrl+Shift+P atau Cmd+Shift+P).
2. Ketik `Intlayer: Setup AI Agent Skills`
3. Pilih platform yang Anda gunakan (misalnya `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace`, dll.).
4. Pilih Agent Skills yang ingin Anda instal (misalnya `Next.js`, `React`, `Content`, `Compiler`, `Configuration`).
5. Tekan Enter.

## Daftar Agent Skills

**intlayer-config**

- Mengajarkan agen pengaturan i18n proyek Anda, agar dapat mengonfigurasi locale, pola routing, dan strategi fallback secara akurat.

**intlayer-cli**

- Memungkinkan agen mengelola terjemahan sendiri dari command line: mengaudit terjemahan yang hilang, membangun kamus, dan menyinkronkan konten.

**intlayer-angular**

- Mengajarkan agen menerapkan pola i18n reaktif dan signals sesuai praktik terbaik Angular.

**intlayer-astro**

- Mencakup terjemahan sisi server dan pola routing lokal yang khas di Astro.

**intlayer-content**

- Mengajarkan agen membangun kamus yang kaya, dinamis, dan terlokalisasi dengan node konten seperti pluralisasi, kondisi, dan markdown.

**intlayer-next-js**

- Mencakup i18n di komponen Server dan Client Next.js, dengan optimasi SEO dan routing lokal.

**intlayer-react**

- Mencakup komponen dan hook i18n deklaratif di lingkungan berbasis React apa pun.

**intlayer-preact**

- Mengajarkan agen menulis komponen Preact yang ringan dan terlokalisasi dengan hook `useIntlayer`.

**intlayer-solid**

- Memanfaatkan reaktivitas fine-grained SolidJS untuk konten lokal berperforma tinggi.

**intlayer-svelte**

- Mengajarkan agen memakai store Svelte dan sintaks idiomatik untuk konten lokal yang reaktif dan type-safe di aplikasi Svelte dan SvelteKit.

**intlayer-remote-content**

- Memungkinkan agen mengintegrasikan dan mengelola konten jarak jauh, termasuk sinkronisasi langsung dan terjemahan jarak jauh melalui Intlayer Studio.

**intlayer-usage**

- Mengajarkan agen struktur proyek dan alur deklarasi konten yang paling efisien untuk i18n.

**intlayer-vue**

- Mencakup pola Vue, termasuk Composables dan dukungan Nuxt, untuk aplikasi web terlokalisasi.

**intlayer-compiler**

- Agen menulis string yang dapat diterjemahkan langsung di kode Anda: konten diekstrak otomatis, tanpa file kamus manual.

**intlayer-bundle-optimization**

- Mengajarkan agen cara memperkecil ukuran bundle dengan menghapus kolom kamus yang tidak digunakan melalui `build.purge`, mempersingkat nama kunci dengan `build.minify`, dan memilih cara memuat kamus dengan `importMode`.

**intlayer-dynamic-dictionaries**

- Mengajarkan agen cara mengelompokkan beberapa file konten dalam satu kunci kamus dan menggunakan `useIntlayer` untuk memilih elemen koleksi dengan `item` atau varian konten dengan `variant`.

**intlayer-lit**

- Mengajarkan agen untuk menerjemahkan web component Lit dengan ReactiveController `useIntlayer` dan `useLocale`.

**intlayer-vanilla**

- Memungkinkan agen untuk melokalkan halaman JavaScript / TypeScript biasa dengan `vanilla-intlayer`, dengan atau tanpa bundler.

**intlayer-remix**

- Memberikan agen middleware router Remix 3 serta hook `useIntlayer` / `useLocale` yang terikat pada request.

**intlayer-backend**

- Membekali agen untuk menerjemahkan respons server di Express, Fastify, Hono, NestJS, AdonisJS, dan Elysia melalui satu pola bersama middleware + `t` / `getIntlayer`.

**intlayer-dev-tools**

- Memungkinkan agen menyiapkan tooling Intlayer di sekitar kode Anda: aturan ESLint untuk string hardcoded, Language Server, ekstensi VS Code dan Chrome, server MCP, serta pemeriksaan terjemahan CI/CD.

**intlayer-markdown**

- Mengajarkan agen untuk mendeklarasikan konten Markdown (`md()`, file `.content.md`, file eksternal) dan merendernya dengan komponen MDX, `MarkdownProvider` global, Suspense, dan parsing di sisi server.

**intlayer-compat**

- Memandu agen dalam migrasi dari i18next, react-i18next, next-intl, next-i18next, react-intl, vue-i18n, atau Lingui dengan adapter kompatibilitas yang mempertahankan API asli, sehingga panggilan terjemahan tidak perlu ditulis ulang.

**intlayer-database**

- Mengajarkan agen cara mendeklarasikan tabel multibahasa dengan Zod, membaca dan menulis data menggunakan `@intlayer/db`, menerjemahkan kolom dengan Auto Fill, serta mengizinkan pengguna mengedit data miliknya dari browser.

**intlayer-analytics**

- Mengajarkan agen melacak tampilan halaman dan konten yang ditampilkan dengan `@intlayer/analytics`, melacak goal dengan `useTracker`, serta membaca hasil A/B test per varian.

**intlayer-feature-flags**

- Mengajarkan agen cara mendeklarasikan feature flag bertipe di `intlayer.config.ts`, membaca nilainya dengan `useFlag` atau `getFlag` di semua framework, dan mengubah nilainya dari Studio melalui Live Content tanpa melakukan build ulang.

**intlayer-ab-testing**

- Mengajarkan agen cara menjalankan A/B test pada konten atau kode: mendeklarasikan eksperimen, menulis satu varian per kelompok, menargetkan pengunjung, melacak tujuan, dan mengakhiri pengujian.

**intlayer-live-content**

- Mengajarkan agen cara menyiapkan, men-deploy, dan men-debug `intlayer live`, agar perubahan di Studio sampai ke aplikasi yang sedang berjalan tanpa build ulang.

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="AI coding agent apa saja yang bisa memakai Intlayer Agent Skills?">

`intlayer init skills` mendukung Claude Code, Cursor, Windsurf, VS Code, GitHub Copilot, OpenCode, Cline, Continue, Roo Code, Kiro, dan lainnya. Command ini mendeteksi platform Anda jika bisa. Jika tidak, sebutkan sendiri:

```bash
npx intlayer init skills --platform Claude
```

</Question>

<Question title="Di mana skill Intlayer diinstal di proyek saya?">

Setiap skill adalah folder berisi file `SKILL.md`, ditempatkan di direktori skills milik agent Anda: `.claude/skills` untuk Claude Code, `.cursor/skills` untuk Cursor, `.windsurf/skills` untuk Windsurf, `.github/skills` untuk GitHub Copilot. Commit folder tersebut jika Anda ingin agent tim Anda mengikuti instruksi yang sama.

</Question>

<Question title="Bagaimana cara memperbarui Intlayer Agent Skills setelah upgrade Intlayer?">

Jalankan `npx intlayer upgrade`. Selain migrasi package dan konfigurasi, command ini memperbarui skill Intlayer yang sudah terinstal di proyek Anda beserta workspace-nya. Anda juga bisa menjalankan `npx intlayer init skills` lagi untuk menambahkan skill yang tidak Anda pilih sebelumnya. Lihat [command upgrade](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/upgrade.md).

</Question>

</FAQ>
