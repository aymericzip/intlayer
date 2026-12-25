---
createdAt: 2025-12-30
updatedAt: 2026-12-25
priority: 5
title: "intlayer projects list: temukan proyek Intlayer"
description: Pelajari cara mendaftarkan semua proyek Intlayer di sebuah direktori atau repositori git.
keywords:
  - Daftar
  - Proyek
  - CLI
  - Intlayer
  - Git
slugs:
  - doc
  - concept
  - cli
  - list-projects
history:
  - version: 7.5.12
    date: 2026-01-06
    changes: "Tambahkan opsi output absolut ke perintah list projects"
author: aymericzip
---

# Daftar Proyek Intlayer

```bash packageManager="npm"
npx intlayer projects list
```

```bash packageManager="yarn"
yarn intlayer projects list
```

```bash packageManager="pnpm"
pnpm intlayer projects list
```

```bash packageManager="bun"
bun x intlayer projects list
```

Menampilkan setiap direktori yang berisi file konfigurasi Intlayer, di monorepo, workspace, atau repositori git.

## Alias:

- `npx intlayer projects-list`
- `npx intlayer pl`

## Argumen:

- **`--base-dir [path]`**: Tentukan direktori dasar untuk memulai pencarian. Secara default adalah direktori kerja saat ini.

  > Contoh: `npx intlayer projects list --base-dir /path/to/workspace`

- **`--git-root`**: Cari dari direktori root git alih-alih direktori dasar. Ini berguna untuk menemukan semua proyek Intlayer dalam monorepo atau repositori git.

  > Contoh: `npx intlayer projects list --git-root`

- **`--json`**: Menampilkan hasil sebagai JSON alih-alih teks yang diformat. Berguna untuk scripting dan akses programatik.

  > Contoh: `npx intlayer projects list --json`

- **`--absolute`**: Dengan `--json`, keluarkan jalur absolut, bukan relatif. Hanya tersedia pada `projects-list` / `pl`.

  > Contoh: `npx intlayer projects-list --json --absolute`

## Cara kerjanya:

Perintah ini mencari berkas konfigurasi Intlayer di direktori yang ditentukan (atau root git jika `--git-root` digunakan). Ia mencari pola berkas konfigurasi berikut:

- `intlayer.config.ts`
- `intlayer.config.js`
- `intlayer.config.json`
- `intlayer.config.json5`
- `intlayer.config.jsonc`
- `intlayer.config.cjs`
- `intlayer.config.mjs`
- `.intlayerrc`

Setiap direktori yang berisi salah satu berkas ini dianggap sebagai proyek Intlayer dan akan ditampilkan dalam output.

## Contoh:

### Daftar proyek di direktori saat ini:

```bash packageManager="npm"
npx intlayer projects list
```

```bash packageManager="yarn"
yarn intlayer projects list
```

```bash packageManager="pnpm"
pnpm intlayer projects list
```

```bash packageManager="bun"
bun x intlayer projects list
```

### Daftar proyek di direktori tertentu:

```bash packageManager="npm"
npx intlayer projects list --base-dir ./packages
```

```bash packageManager="yarn"
yarn intlayer projects list --base-dir ./packages
```

```bash packageManager="pnpm"
pnpm intlayer projects list --base-dir ./packages
```

```bash packageManager="bun"
bun x intlayer projects list --base-dir ./packages
```

### Daftar semua proyek di repositori git:

```bash packageManager="npm"
npx intlayer projects list --git-root
```

```bash packageManager="yarn"
yarn intlayer projects list --git-root
```

```bash packageManager="pnpm"
pnpm intlayer projects list --git-root
```

```bash packageManager="bun"
bun x intlayer projects list --git-root
```

### Menggunakan alias pintas:

```bash packageManager="npm"
npx intlayer pl --git-root
```

```bash packageManager="yarn"
yarn intlayer pl --git-root
```

```bash packageManager="pnpm"
pnpm intlayer pl --git-root
```

```bash packageManager="bun"
bun x intlayer pl --git-root
```

### Output sebagai JSON:

```bash packageManager="npm"
npx intlayer projects list --json
```

```bash packageManager="yarn"
yarn intlayer projects list --json
```

```bash packageManager="pnpm"
pnpm intlayer projects list --json
```

```bash packageManager="bun"
bun x intlayer projects list --json
```

## Contoh output:

### Output yang diformat:

```bash
$ npx intlayer projects list --git-root

Found 3 Intlayer project(s):

  - /Users/user/workspace/packages/app
  - /Users/user/workspace/packages/admin
  - /Users/user/workspace/packages/shared
```

### Output JSON:

```bash
$ npx intlayer projects list --json

["packages/admin","packages/app","packages/shared"]
```

## Kasus penggunaan:

- **Manajemen monorepo**: Temukan semua proyek Intlayer dalam struktur monorepo
- **Penemuan proyek**: Temukan semua proyek yang mendukung Intlayer di sebuah workspace
- **CI/CD**: Verifikasi proyek Intlayer dalam alur kerja otomatis
- **Dokumentasi**: Hasilkan dokumentasi yang mencantumkan semua proyek yang menggunakan Intlayer

Keluaran teks menampilkan jalur absolut. `--json` mengembalikan jalur relatif terhadap direktori pencarian, kecuali jika `--absolute` dipakai.
