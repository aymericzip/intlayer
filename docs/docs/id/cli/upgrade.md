---
createdAt: 2026-09-23
updatedAt: 2026-12-25
priority: 5
title: CLI - Tingkatkan Paket Intlayer
description: Pelajari cara menggunakan perintah upgrade Intlayer CLI untuk meng-upgrade setiap paket Intlayer dari proyek atau monorepo Anda, serta memigrasikan file konfigurasi dan file kontennya.
keywords:
  - CLI
  - Upgrade
  - Tingkatkan
  - Paket
  - Monorepo
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - upgrade
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "Menghapus paket Intlayer yang deprecated. Mengonversi file deklarasi konten ke sintaks `$`. Migrasikan file konfigurasi ke v10. Menghapus plugin sync yang dikonversi menjadi aturan konten. Memperbarui skill Intlayer yang terpasang"
  - version: 9.8.1
    date: 2026-11-13
    changes: "Memasang dan mendaftarkan plugin lint / Prettier, memperbarui entri server MCP"
  - version: 9.5.8
    date: 2026-09-23
    changes: "Menambahkan perintah upgrade"
author: aymericzip
---

# Tingkatkan Paket Intlayer

```bash packageManager="npm"
npx intlayer upgrade
```

```bash packageManager="yarn"
yarn intlayer upgrade
```

```bash packageManager="pnpm"
pnpm intlayer upgrade
```

```bash packageManager="bun"
bun x intlayer upgrade
```

Perintah `upgrade` mendaftar paket Intlayer yang dideklarasikan di setiap `package.json` proyek Anda, termasuk workspace monorepo, dan meng-upgrade-nya ke versi terbaru yang dipublikasikan: integrasi framework, `eslint-plugin-intlayer`, `prettier-plugin-intlayer`, `intlayer-editor`, `@intlayer/mcp`, dan semua paket `@intlayer/*` lainnya. Lalu perintah ini memigrasikan file konfigurasi dan file deklarasi konten Anda, serta memperbarui tooling di sekitarnya.

> **Upgrade dari v9 ke v10?** Jalankan `npx intlayer@latest upgrade`. Tanpa `@latest`, CLI v9 yang terinstal yang berjalan, dan CLI tersebut tidak memigrasikan konfigurasi maupun file konten. Lihat [catatan migrasi v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/releases/v10.md#migrasi-dengan-satu-perintah).

## Argumen:

- `--project-root [projectRoot]` - Opsional. Direktori root proyek. Secara default, perintah dimulai dari `package.json` terdekat di atas direktori kerja saat ini.
- `--dry-run` - Opsional. Menampilkan daftar paket beserta versi targetnya, kunci konfigurasi dan file konten yang akan dimigrasikan, serta skill Intlayer yang sudah usang, tanpa mengubah file apa pun.
- `--tag <tag>` - Opsional. Dist-tag npm untuk peningkatan (misalnya `canary`). Default adalah `latest`.
- `--no-eslint` - Opsional. Tidak memasang atau mendaftarkan aturan lint Intlayer.
- `--no-prettier` - Opsional. Tidak memasang atau mendaftarkan plugin Prettier Intlayer.

## Apa yang dilakukannya:

1. **Mencantumkan paket Intlayer** - Memindai setiap `package.json` proyek (melewati `node_modules` dan output build) untuk menemukan dependensi dan devDependencies `intlayer`, `@intlayer/*`, `*-intlayer`, dan `intlayer-*`.
2. **Mengambil versi target** - Membaca versi dist-tag yang dipilih (default `latest`) dari setiap paket dari npm registry.
3. **Menulis ulang rentang versi** - Memperbarui setiap rentang yang kedaluwarsa langsung di tempat, mempertahankan operatornya (`^`, `~` atau tidak ada) dan indentasi file. Sebuah dist-tag (`latest`, `canary`) diganti dengan rentang `^`: untuk sebuah tag, npm mempertahankan versi apa pun yang sudah terpasang atau ada di cache, sehingga paket lama bisa tetap ada di CI Anda. Paket yang tidak lagi menjadi bagian dari Intlayer, seperti `@intlayer/dictionaries-entry`, `@intlayer/chokidar`, atau `intlayer-cli`, dihapus dari `package.json`: `intlayer` sudah menyediakan apa yang mereka sediakan.
4. **Menginstal sekali saja** - Menjalankan instalasi tunggal dari root workspace (direktori terdekat dengan file lock), menggunakan manajer paket pemilik file lock:

| File lock                           | Perintah       |
| ----------------------------------- | -------------- |
| `bun.lock` / `bun.lockb`            | `bun install`  |
| `pnpm-lock.yaml`                    | `pnpm install` |
| `yarn.lock`                         | `yarn install` |
| `package-lock.json` atau tanpa lock | `npm install`  |

Jika tidak ada file lock, bidang `packageManager` dari `package.json` (misalnya `"bun@1.2.0"`) digunakan sebelum kembali ke npm.

Rentang yang tidak mengarah ke registry, seperti `workspace:*`, `file:`, `link:`, `catalog:` atau URL git, tidak pernah diubah.

5. **File konfigurasi** - Memigrasikan file `intlayer.config.*` atau `.intlayerrc` proyek dan setiap workspace ke kunci saat ini, seperti yang dilakukan [`intlayer config migrate`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/configuration.md#migrasi-konfigurasi). Jika semua plugin `syncJSON`, `loadJSON`, `syncPO` atau `loadPO` dikonversi menjadi aturan konten, `@intlayer/sync-json-plugin` atau `@intlayer/sync-po-plugin` dihapus dari `package.json` dan instalasi dijalankan lagi. Paket tetap ada jika file lain di proyek masih menyebutnya.
6. **Deklarasi konten** - Mengonversi node konten dari setiap file `.json`, `.jsonc`, `.json5`, `.yaml`, dan `.yml` di proyek (baik deklarasi `.content.*` maupun sumber aturan konten), dari bentuk `nodeType` v9 ke [sintaks `$`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/releases/v10.md#content-node-memakai-sintaks-dolar): `{ "nodeType": "translation", "translation": { … } }` menjadi `{ "$t": { … } }`. Komentar dan urutan kunci dipertahankan. File yang tidak memungkinkan hal itu dicetak ulang dari datanya, disertai peringatan. Objek yang ditulis manual dengan `nodeType` di file `.content.ts` atau `.content.js` dicantumkan beserta file dan barisnya, tanpa ditulis ulang: ganti dengan fungsi yang sesuai (`t()`, `enu()`…). File yang sudah menggunakan sintaks `$` dibiarkan tidak berubah.
7. **Plugin lint dan Prettier** - Saat proyek menggunakan ESLint / oxlint untuk lint atau Prettier untuk format, menginstal `eslint-plugin-intlayer` / `prettier-plugin-intlayer` jika belum ada dan mendaftarkannya: `...intlayer.configs.recommended` di flat config ESLint, aturan di `.oxlintrc.json`, dan plugin di konfigurasi Prettier (JSON, YAML, JavaScript, atau TypeScript). Untuk konfigurasi yang bentuknya tidak dapat diedit dengan aman, snippet untuk ditempel ditampilkan sebagai gantinya.
8. **Server MCP** - Mengarahkan entri Intlayer MCP stdio di proyek (`.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`…) ke `@intlayer/mcp@<tag>`, sehingga `npx` menjalankan server yang sudah di-upgrade, bukan salinan dari cache.
9. **Skill** - Mencari skill Intlayer (`intlayer-usage`, `intlayer-react`…) yang dipasang oleh [`intlayer init skills`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/init.md) di folder setiap tool AI (`.claude/skills`, `.cursor/skills`, `.agents/skills`…), termasuk workspace. File yang berbeda dari versi saat ini, termasuk referensi dokumentasi, ditulis ulang, sehingga perubahan yang Anda buat di dalamnya akan digantikan. Tidak ada skill baru yang ditambahkan, dan skill Anda yang lain tidak diubah.

## Contoh:

### Mencantumkan peningkatan yang tersedia tanpa menerapkannya:

```bash packageManager="npm"
npx intlayer upgrade --dry-run
```

```bash packageManager="yarn"
yarn intlayer upgrade --dry-run
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --dry-run
```

```bash packageManager="bun"
bun x intlayer upgrade --dry-run
```

### Meningkatkan ke rilis canary:

```bash packageManager="npm"
npx intlayer upgrade --tag canary
```

```bash packageManager="yarn"
yarn intlayer upgrade --tag canary
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --tag canary
```

```bash packageManager="bun"
bun x intlayer upgrade --tag canary
```

## Contoh output:

```bash
npx intlayer upgrade
Intlayer packages:
  package.json
    intlayer ^9.0.0 → ^9.5.7
  apps/web/package.json
    next-intlayer ^9.5.7 (latest)
    vite-intlayer ~9.2.0 → ~9.5.7
Running bun install...
✓ Upgraded 2 Intlayer dependencies to latest
```

## Catatan:

- Jalankan perintah dari root repositori Anda untuk meningkatkan setiap workspace. Jalankan dari workspace tertentu untuk hanya meningkatkan workspace tersebut.
- Jika kode Anda sendiri meng-import paket yang deprecated secara langsung, perbarui import tersebut: paket dihapus tanpa memeriksa file sumber Anda.
- Paket yang versinya tidak dapat diambil (paket pribadi atau belum dipublikasikan) dicantumkan dan dibiarkan tidak berubah. Jika tidak ada satu pun yang dapat diambil (offline, proxy, dist-tag tidak dikenal), perintah berhenti sebelum menulis file apa pun.
- Skill berasal dari versi CLI yang Anda jalankan. Gunakan `npx intlayer@latest upgrade` untuk mendapatkan yang terbaru.
- Jika instalasi gagal, rentang yang telah ditingkatkan tetap dipertahankan di `package.json`. Jalankan perintah instalasi manajer paket Anda secara manual.
