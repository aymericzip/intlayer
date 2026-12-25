---
createdAt: 2026-09-21
updatedAt: 2026-12-25
priority: 5
title: "intlayer init infra: self-host Intlayer Studio"
description: "Pasang aplikasi desktop Intlayer atau self-host Intlayer Studio dengan Docker, sebagai container all-in-one atau stack Docker Compose."
keywords:
  - CLI
  - Infrastruktur
  - Self-hosting
  - Aplikasi desktop
  - Docker
  - Docker Compose
  - Studio
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - infra
history:
  - version: 9.5.6
    date: 2026-09-21
    changes: "Menambahkan perintah init infra"
author: aymericzip
---

# Perintah Intlayer CLI Init Infra

## Deskripsi

`init infra` menyiapkan Intlayer di komputer Anda: aplikasi desktop atau Studio self-hosted. Perintah ini mengunduh penginstal yang dihosting (`https://intlayer.org/install.sh` di macOS / Linux, `https://intlayer.org/install.ps1` di Windows) dan menjalankannya di terminal Anda, sehingga pertanyaan dan progresnya tampil apa adanya.

Perintah ini menanyakan cara Anda ingin menjalankan Intlayer, atau membiarkan Anda melewati langkah ini:

- **Aplikasi desktop**: mengunduh dasbor native untuk OS dan CPU Anda, lalu membuka atau menginstalnya. Dasbor terhubung ke backend Intlayer Cloud.
- **All-in-one Docker**: dasbor + API + MongoDB + Redis + MinIO dalam satu wadah dengan satu volume. Menulis rahasia yang dihasilkan ke `./intlayer.env` dan menarik `intlayer/cms-all`.
- **Docker Compose**: satu wadah per layanan, untuk self-hosting yang skalabel. Menulis `docker-compose.yml` dan `.env` ke `./intlayer/` serta menarik citra.

CLI menjalankan penginstal yang dihosting alih-alih mengimplementasikan ulang langkahnya, jadi `npx intlayer init infra` dan `curl -fsSL https://intlayer.org/install.sh | sh` menjalankan penyiapan yang sama.

## Penggunaan

```bash packageManager="npm"
npx intlayer init infra [options]
```

```bash packageManager="yarn"
yarn intlayer init infra [options]
```

```bash packageManager="pnpm"
pnpm intlayer init infra [options]
```

```bash packageManager="bun"
bun x intlayer init infra [options]
```

Langkah yang sama ditawarkan dari daftar periksa `npx intlayer init --interactive`, di bawah **Infrastruktur (aplikasi desktop / self-hosting)**.

## Opsi

- `-m, --mode <mode>` - Opsional, tetapi wajib tanpa terminal. Melewati menu: `desktop`, `docker` (all-in-one), atau `compose`. Nilai lain akan keluar dengan kesalahan yang mencantumkan mode tersebut.

## Contoh

### Pilih mode secara interaktif

```bash
npx intlayer init infra
```

### Instal aplikasi desktop

```bash
npx intlayer init infra --mode desktop
```

### Self-host dengan wadah all-in-one

```bash
npx intlayer init infra --mode docker
```

### Self-host dengan Docker Compose

```bash
npx intlayer init infra --mode compose
```

## Contoh output

```bash
npx intlayer init infra --mode compose
◇  Installer downloaded
▸ Fetching docker-compose.yml into ./intlayer
▸ Writing ./intlayer/.env

  Let's fill in .env. Press Enter to accept a suggestion;
  every value can be changed later in the file.

? Domain Intlayer will be served on (empty = localhost only):

  How should Intlayer send emails? The first account cannot be verified
  without a working mailer.

    1) Resend            API key from resend.com
    2) SMTP relay        Your own SMTP server
    3) Later             Fill in the file by hand before starting

? Choice [1-3]: 1
? Resend API key:
? Sender address [Intlayer <no-reply@example.com>]:
? OpenAI API key, enables AI translation (empty = skip):
▸ Pulling images

  Everything is installed.

  1. Start the stack:

       cd ./intlayer && docker compose up -d

  Then open http://localhost:3000
  First boot initialises the datastores, so give it a minute. The first
  account you create becomes the super admin.

    Logs      docker compose logs -f
    Stop      docker compose down
    Upgrade   docker compose pull && docker compose up -d
```

Jika diberi domain (misalnya `example.org`), penginstal menyarankan `https://studio.example.org` untuk dasbor dan `https://back.example.org` untuk API, lalu menuliskannya ke file lingkungan. Karena citra dasbor yang dipublikasikan hanya berfungsi di `localhost`, penginstal kemudian meminta Anda melakukan build dari repositori.

- [Domain kustom](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md#custom-domain)

## Pengaturan penginstal

CLI meneruskan variabel lingkungan ini ke penginstal. Tetapkan sebelum menjalankan perintah:

```bash
INTLAYER_COMPOSE_DIR=./cms npx intlayer init infra --mode compose
```

| Variabel                  | Default                   | Berlaku untuk | Deskripsi                                                                  |
| ------------------------- | ------------------------- | ------------- | -------------------------------------------------------------------------- |
| `INTLAYER_MODE`           | _(ditanyakan)_            | semua         | `desktop`, `docker`, atau `compose`, saat skrip dijalankan (CLI: `--mode`) |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop       | Lokasi penyimpanan penginstal aplikasi                                     |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker        | Citra all-in-one yang akan diambil                                         |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker        | Lokasi penulisan file lingkungan                                           |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker        | Nama wadah                                                                 |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker        | Volume bernama yang dipasang di `/data`                                    |
| `INTLAYER_APP_PORT`       | `3000`                    | docker        | Port host untuk dasbor                                                     |
| `INTLAYER_API_PORT`       | `3100`                    | docker        | Port host untuk API                                                        |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker        | Port host untuk konsol MinIO                                               |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose       | Lokasi penulisan `docker-compose.yml` dan `.env`                           |
| `INTLAYER_SELFHOST_REF`   | `main`                    | keduanya      | Referensi Git tempat file compose dan template env diambil                 |

> Variabel port hanya mengubah sisi **host** dari pemetaan. Citra yang diterbitkan telah mengompilasi `http://localhost:3000` dan `http://localhost:3100` ke dalam bundel dasbor, jadi pertahankan nilai default kecuali Anda membangun citra sendiri.

- [panduan self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md#limitations)

## Persyaratan

- **Aplikasi desktop** membutuhkan [Node.js](https://nodejs.org): aplikasi menyematkan server dasbor dan memulainya dengan biner `node` mesin.
- **Mode Docker** membutuhkan [Docker](https://docs.docker.com/get-docker/) (Docker Desktop dengan backend WSL 2 di Windows). Mode Compose juga membutuhkan plugin `docker compose`.

## Catatan

- Menjalankan ulang aman dan sekaligus menjadi jalur peningkatan: penginstal tidak pernah menimpa file lingkungan yang ada, menarik citra terbaru, dan mempertahankan rahasia Anda.
- Penginstal diunduh ke direktori sementara dan dihapus setelah keluar, apa pun hasilnya.
- Perintah keluar dengan kode penginstal. Jika pengunduhan gagal, CLI mencetak perintah `curl … | sh` (atau `irm … | iex`) untuk menjalankan penginstal secara langsung.
- Mode Docker memerlukan mailer untuk mengirim email masuk. Penginstal akan memintanya. Jika Anda melewati pertanyaan itu, atau menjalankannya tanpa terminal (semua pertanyaan dilewati), konfigurasikan Resend atau SMTP di file lingkungan yang dihasilkan: lihat [Mailer Global](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md#global-mailer).

## Terkait

- [Panduan self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md)
- [Inisialisasi Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/init.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)
