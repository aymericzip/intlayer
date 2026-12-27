---
createdAt: 2026-06-30
updatedAt: 2026-12-27
priority: 8
title: "Self-host Intlayer dengan Docker"
description: "Jalankan Intlayer di infrastruktur Anda sendiri: aplikasi desktop, container Docker all-in-one, atau stack Docker Compose, tanpa akun cloud."
keywords:
  - Self-Hosting
  - Docker
  - Docker Compose
  - Aplikasi Desktop
  - Intlayer
  - Studio
  - Instalasi
  - Infrastruktur
slugs:
  - doc
  - self-hosting
author: aymericzip
---

# Self-Hosting Intlayer

Intlayer dapat dijalankan di infrastruktur Anda sendiri tanpa memerlukan akun Intlayer Cloud. Tiga konfigurasi disediakan, semuanya dapat diatur menggunakan penginstal yang sama (`install.sh`, `install.ps1` di Windows, atau `npx intlayer init infra`):

| Pengaturan            | Deskripsi                                                                                      | Cocok untuk                                     |
| --------------------- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| **Aplikasi Desktop**  | Dasbor native untuk macOS, Linux, dan Windows                                                  | Klien lokal, tidak ada yang perlu di-host       |
| **Docker All-in-One** | Dasbor, API, MongoDB, Redis, dan MinIO dalam **satu kontainer**                                | Pengujian dan instalasi box tunggal skala kecil |
| **Docker Compose**    | **Satu kontainer per layanan**, setiap penyimpanan data dapat diganti dengan layanan terkelola | Produksi, penskalaan, basis data terkelola      |

## Daftar Isi

<TOC/>

## Image dan Paket yang Diterbitkan

| Artefak              | Docker Hub                                                                | Mirror GHCR                                | Konten                                                                           |
| -------------------- | ------------------------------------------------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------- |
| All-in-one container | [`intlayer/cms-all`](https://hub.docker.com/r/intlayer/cms-all)           | `ghcr.io/aymericzip/intlayer/cms-all`      | app + backend + MongoDB 8 + Redis + MinIO + Chromium                             |
| Dasbor (frontend)    | [`intlayer/cms-frontend`](https://hub.docker.com/r/intlayer/cms-frontend) | `ghcr.io/aymericzip/intlayer/cms-frontend` | Dasbor TanStack Start di Bun                                                     |
| API (backend)        | [`intlayer/cms-backend`](https://hub.docker.com/r/intlayer/cms-backend)   | `ghcr.io/aymericzip/intlayer/cms-backend`  | REST API Fastify di Bun + Chromium                                               |
| Aplikasi desktop     | [GitHub releases](https://github.com/aymericzip/intlayer/releases/latest) | n/a                                        | `.dmg` (macOS), `.deb` / `.rpm` / `.AppImage` (Linux), `.exe` / `.msi` (Windows) |

Ketiga image dibuat dari [`docker/selfhost/Dockerfile`](https://github.com/aymericzip/intlayer/tree/main/docker/selfhost) yang sama dan diterbitkan pada setiap rilis. Stack Compose juga menarik image resmi `mongo:8`, `redis:8-alpine`, dan `quay.io/minio/minio`.

## Pengaturan

Penginstal akan menanyakan pengaturan yang diinginkan, memeriksa prasyarat (menawarkan untuk menginstal Docker), menulis file lingkungan dengan secret yang telah dibuat sebelumnya, dan menarik image.

```bash packageManager="npm"
npx intlayer init infra
```

```bash packageManager="yarn"
yarn dlx intlayer init infra
```

```bash packageManager="pnpm"
pnpm dlx intlayer init infra
```

```bash packageManager="bun"
bunx intlayer init infra
```

Penginstal tidak memulai apa pun dengan sendirinya: mode Docker memerlukan pengirim email terlebih dahulu, sehingga proses diakhiri dengan mencetak perintah yang harus dijalankan. Menjalankan ulang aman dilakukan: file lingkungan yang ada tidak akan pernah ditimpa, yang juga menjadikannya jalur pembaruan.

<Tabs group="mode">
<Tab label="Aplikasi Desktop" value="desktop">

Intlayer Studio sebagai aplikasi native yang dibangun dengan Tauri. Masuk ke Intlayer Cloud (`https://studio.intlayer.org`), sehingga tidak ada yang perlu di-host. Pilihan yang tepat ketika Anda menginginkan klien lokal daripada tab browser.

### Instalasi

Penginstal mengunduh paket yang sesuai untuk OS dan CPU Anda dan membukanya (macOS), menginstalnya (`dpkg` / `rpm` di Linux), atau meluncurkan wizard pengaturan (Windows). Anda juga dapat mengunduhnya secara manual dari [halaman Rilis](https://github.com/aymericzip/intlayer/releases/latest).

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode desktop
```

</Tab>
<Tab label="Windows" value="windows">

Di PowerShell:

```powershell
$env:INTLAYER_MODE = "desktop"; irm https://intlayer.org/install.ps1 | iex
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

```bash
npx intlayer init infra --mode desktop
```

</Tab>
</Tabs>

### Persyaratan

- **Node.js**: Aplikasi menyematkan server dasbor dan memulainya dengan biner `node` mesin. Instal dari [nodejs.org](https://nodejs.org) jika aplikasi tidak dapat dibuka.

> Build desktop yang diterbitkan berkomunikasi dengan backend Intlayer Cloud. Mengarahkannya ke backend self-hosted memerlukan pembuatan ulang aplikasi dengan `VITE_BACKEND_URL` yang disetel ke API Anda, lihat [Batasan](#batasan).

</Tab>
<Tab label="Docker All-in-One" value="docker">

Semuanya berjalan di dalam satu kontainer `intlayer/cms-all`, diawasi oleh [s6-overlay](https://github.com/just-containers/s6-overlay), dengan setiap penyimpanan data dipertahankan pada satu volume.

```
                ┌─────────────────────────────┐
 browser ──────▶ │  app  (TanStack Start)  :3000│ ──┐
 (localhost)    └─────────────────────────────┘   │ VITE_BACKEND_URL (baked at build)
                ┌─────────────────────────────┐   │
                │  backend (Fastify/Bun)  :3100│ ◀─┘
                └──────────────┬──────────────┘
          ┌──────────┬─────────┼──────────────┐
          ▼          ▼         ▼               ▼
      mongo:27017  redis:6379  minio:9000   Chromium
      /data/mongo  /data/redis /data/minio  (in-image)
      (1-node RS)              minio:9001
```

| Layanan     | Port Host       | Tujuan                                                                              |
| ----------- | --------------- | ----------------------------------------------------------------------------------- |
| **app**     | `3000`          | Dasbor (UI Studio)                                                                  |
| **backend** | `3100`          | REST API (endpoint `/health`), juga menyajikan file yang diunggah di `/s3/…`        |
| **mongo**   | internal        | MongoDB 8, replica-set node tunggal `rs0`                                           |
| **redis**   | internal        | Antrean pekerjaan (BullMQ) dan caching                                              |
| **minio**   | `9001` (konsol) | Penyimpanan objek yang kompatibel dengan S3 untuk avatar, tangkapan layar, dan aset |
| **mailpit** | `8025`          | Mail catcher untuk uji coba, aktif hanya dengan `MAIL_CATCHER=true`                 |

Urutan booting dikelola oleh dependensi s6 (`mongod` → inisialisasi replica-set, `minio` → pembuatan bucket, kemudian `backend`, lalu `app`), dan layanan akan dimulai ulang jika berhenti, sehingga booting pertama akan pulih dengan sendirinya.

Browser tidak pernah mengakses MinIO secara langsung: avatar, screenshot, dan aset dimuat dari API (`BACKEND_URL/s3/…`).

### Prasyarat

- **Docker** ≥ 24: Penginstal menawarkan untuk menginstalnya (melalui [get.docker.com](https://get.docker.com) di Linux, Homebrew di macOS). Di Windows, instal [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) (backend WSL 2) terlebih dahulu.
- Port `3000`, `3100`, dan `9001` bebas di host.
- Pengirim email: Kunci API [Resend](https://resend.com) atau relay SMTP. Untuk uji coba, [mail catcher bawaan](#mailer-global) dapat menggantikannya.

### 1. Instalasi

Menulis `./intlayer.env` dengan `BETTER_AUTH_SECRET` dan `S3_SECRET_ACCESS_KEY` yang telah dibuat, mengajukan beberapa pertanyaan untuk mengisi sisanya, lalu menarik `intlayer/cms-all:latest`.

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode docker
```

</Tab>
<Tab label="Windows" value="windows">

Di PowerShell:

```powershell
$env:INTLAYER_MODE = "docker"; irm https://intlayer.org/install.ps1 | iex
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

```bash
npx intlayer init infra --mode docker
```

</Tab>
</Tabs>

### 2. Jawab pertanyaan penyiapan

Penginstal menanyakan (tekan Enter untuk menerima saran; setiap jawaban dapat diubah di file nanti):

- **Domain** tempat Intlayer disajikan. Biarkan kosong untuk tetap di `localhost`. Dengan domain seperti `example.org`, penginstal menyarankan `https://studio.example.org` untuk dasbor dan `https://back.example.org` untuk API, lalu menulis `DOMAIN`, `STUDIO_URL`, dan `BACKEND_URL`. Lihat [Domain kustom](#domain-kustom) untuk langkah selanjutnya.
- **Mailer**: Resend (kunci API) atau relay SMTP (host, port, kredensial), serta alamat pengirim. Langkah ini dapat dilewati dan dilakukan secara manual nanti.
- **Kunci API OpenAI** opsional untuk fitur AI.

Tanpa terminal (misalnya saat skrip dijalankan dari CI), pertanyaan dilewati dan hanya secret yang dibuat. Buka `intlayer.env` dan isi Resend **atau** SMTP secara manual (lihat [Mailer global](#mailer-global) untuk detailnya).

### 3. Jalankan

Ini adalah perintah eksekusi yang dicetak oleh penginstal (dengan domain kustom, perintah ini didahului oleh `docker build` yang menghasilkan `intlayer/cms-all:custom`, lihat [Domain kustom](#domain-kustom)):

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
docker run -d --name intlayer \
  --restart unless-stopped \
  -p 3000:3000 -p 3100:3100 -p 9001:9001 \
  -v intlayer-data:/data \
  --env-file ./intlayer.env \
  intlayer/cms-all:latest
```

</Tab>
<Tab label="Windows" value="windows">

```powershell
docker run -d --name intlayer `
  --restart unless-stopped `
  -p 3000:3000 -p 3100:3100 -p 9001:9001 `
  -v intlayer-data:/data `
  --env-file ./intlayer.env `
  intlayer/cms-all:latest
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

CLI menjalankan penginstal yang mencetak perintah `docker run …` yang ditunjukkan pada tab lain. Tempel ke terminal Anda setelah mengonfigurasi mailer.

</Tab>
</Tabs>

Buka **http://localhost:3000** (atau URL dasbor Anda) dan ikuti [Pengaturan Pertama Kali](#pengaturan-pertama-kali). Booting pertama menginisialisasi replica-set dan bucket, jadi berikan waktu sekitar satu menit.

Dengan `MAIL_CATCHER=true`, tambahkan juga `-p 8025:8025` untuk membuka [mail catcher](#mailer-global).

### Cadangan dan Peningkatan

Semua status disimpan dalam volume `intlayer-data` (`/data/mongo`, `/data/redis`, `/data/minio`, `/data/mailpit`).

```sh
# Backup (stop the container first so MongoDB's files are consistent)
docker stop intlayer
docker run --rm -v intlayer-data:/data -v "$(pwd)":/backup busybox tar czf /backup/intlayer-data.tar.gz /data
docker start intlayer

# Restore
docker run --rm -v intlayer-data:/data -v "$(pwd)":/backup busybox tar xzf /backup/intlayer-data.tar.gz -C /
```

Untuk meningkatkan (upgrade), jalankan kembali penginstal (akan menarik image terbaru dan mempertahankan `intlayer.env`), lalu jalankan `docker rm -f intlayer` dan jalankan kembali perintah mulai.

Untuk menggunakan MongoDB terkelola alih-alih yang disertakan, setel `MONGODB_URI` di `intlayer.env`.

</Tab>
<Tab label="Docker Compose" value="compose">

Satu kontainer per layanan di jaringan Compose privat. Dasbor dan API menggunakan image `intlayer/cms-frontend` dan `intlayer/cms-backend` yang diterbitkan; penyimpanan data menggunakan image resmi `mongo`, `redis`, dan `minio`.

```
                ┌───────────────────┐
 browser ──────▶ │  app        :3000 │ ── SSR ──▶ http://localhost:3100
 (localhost)    └───────────────────┘
                ┌───────────────────┐
 browser ──────▶ │  backend    :3100 │
 (localhost)    └─────────┬─────────┘
          ┌───────────────┼───────────────┐
          ▼               ▼               ▼
     mongo:27017     redis:6379      minio:9000
     (1-node RS)                     minio:9001
```

| Layanan      | Image                   | Peran                                                                                |
| ------------ | ----------------------- | ------------------------------------------------------------------------------------ |
| `app`        | `intlayer/cms-frontend` | Dasbor pada `:3000`; menunggu backend sehat                                          |
| `backend`    | `intlayer/cms-backend`  | API pada `:3100` dengan Chromium; menunggu Mongo, Redis, dan bucket MinIO            |
| `mongo`      | `mongo:8`               | Replica-set node tunggal `rs0`, diinisialisasi oleh pemeriksaan kesehatannya sendiri |
| `redis`      | `redis:8-alpine`        | Antrean dan caching, persistensi append-only                                         |
| `minio`      | `quay.io/minio/minio`   | Penyimpanan S3 internal (file disajikan oleh backend); konsol pada `:9001`           |
| `minio-init` | `quay.io/minio/mc`      | Sekali jalan: membuat bucket privat                                                  |

Data disimpan dalam volume `intlayer_mongo-data`, `intlayer_redis-data`, dan `intlayer_minio-data`.

File compose menetapkan koneksi antar layanan (`MONGODB_URI`, `REDIS_URL`, `S3_ENDPOINT`), yang lebih diutamakan daripada `.env`. `.env` berisi secret, URL publik, dan integrasi opsional.

### Prasyarat

- **Docker** ≥ 24 dengan plugin Compose: Penginstal menawarkan untuk menginstalnya di Linux dan macOS. Di Windows, instal [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) (backend WSL 2) terlebih dahulu.
- Port `3000`, `3100`, dan `9001` bebas di host.
- Pengirim email: Kunci API [Resend](https://resend.com) atau relay SMTP.

### 1. Instalasi

Menulis `docker-compose.yml` dan `.env` dengan secret yang dihasilkan ke `./intlayer/`, mengajukan pertanyaan penyiapan yang sama seperti mode all-in-one (domain, mailer, kunci OpenAI), dan menarik image.

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode compose
```

Atau secara manual:

```sh
mkdir intlayer && cd intlayer
curl -fsSLO https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/docker-compose.yml
curl -fsSL  https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/.env.template -o .env
# isi BETTER_AUTH_SECRET dan S3_SECRET_ACCESS_KEY (openssl rand -hex 32)
```

</Tab>
<Tab label="Windows" value="windows">

Di PowerShell:

```powershell
$env:INTLAYER_MODE = "compose"; irm https://intlayer.org/install.ps1 | iex
```

Atau secara manual:

```powershell
mkdir intlayer; cd intlayer
irm https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/docker-compose.yml -OutFile docker-compose.yml
irm https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/.env.template -OutFile .env
# fill in BETTER_AUTH_SECRET and S3_SECRET_ACCESS_KEY
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

```bash
npx intlayer init infra --mode compose
```

</Tab>
</Tabs>

### 2. Konfigurasi Mailer

Jika Anda melewati pertanyaan mailer, isi Resend **atau** SMTP di `intlayer/.env`, persis seperti kontainer all-in-one (lihat [Mailer global](#mailer-global)). Mail catcher bawaan hanya tersedia di image all-in-one.

### 3. Jalankan

```sh
cd intlayer && docker compose up -d
```

Dengan domain kustom, penginstal juga mengunduh `docker-compose.build.yml` dan perintah mulai menjadi `docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build` (lihat [Domain kustom](#domain-kustom)).

Buka **http://localhost:3000** (atau URL dasbor Anda) dan ikuti [Pengaturan Pertama Kali](#pengaturan-pertama-kali).

### Penyimpanan Data Terkelola

Hapus layanan yang Anda ganti dari file compose (bersama dengan entri `depends_on` di `backend`), dan timpa variabel yang sesuai. Untuk mengganti MinIO, hapus juga `minio-init`, yaitu entri yang menjadi dependensi `backend`:

```yaml fileName="docker-compose.yml"
services:
  backend:
    environment:
      MONGODB_URI: mongodb+srv://user:password@cluster0.xxxxx.mongodb.net/intlayer
      REDIS_URL: rediss://default:password@redis.example.com:6380
      S3_ENDPOINT: https://s3.eu-west-1.amazonaws.com
```

`S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` / `S3_BUCKET_NAME` berfungsi langsung terhadap penyedia mana pun yang kompatibel dengan S3.

### Penskalaan

`app` dan `backend` bersifat stateless.

Di balik penyeimbang beban (load balancer), jika pemetaan port host tetap dihapus dan proksi merutekan berdasarkan nama layanan, `docker compose up -d --scale backend=3` akan berfungsi. Pekerjaan latar belakang dikoordinasikan melalui Redis (BullMQ), sehingga beberapa replika backend dapat berbagi antrean dengan aman.

### Membangun dari Sumber

Sebuah override mengganti dua layanan Intlayer dari `image:` ke `build:`. Dari hasil kloning repositori:

```sh
cd docker/selfhost
docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build
```

Tanpa kloning, arahkan konteks build ke repositori itu sendiri dengan mengatur `INTLAYER_BUILD_CONTEXT=https://github.com/aymericzip/intlayer.git#main` di `.env`.

Argumen build `VITE_*` dasbor mengikuti `DOMAIN`, `STUDIO_URL`, dan `BACKEND_URL` dari file yang sama, dan dengan cara inilah [domain kustom](#domain-kustom) diterapkan.

### Cadangan dan Peningkatan

```sh
# Backup one volume (repeat for intlayer_redis-data and intlayer_minio-data)
docker compose stop
docker run --rm -v intlayer_mongo-data:/data -v "$(pwd)":/backup busybox tar czf /backup/mongo-data.tar.gz /data
docker compose start

# Upgrade, volumes are kept
docker compose pull && docker compose up -d
```

</Tab>
</Tabs>

### Pengaturan Penginstal

Tanpa `--mode` (atau `INTLAYER_MODE`), penginstal akan menampilkan menu: `desktop`, `docker` (all-in-one), atau `compose`.

Penginstal juga membaca beberapa variabel lingkungan; teruskan ke shell alih-alih ke `curl` karena ini disalurkan (piped):

```sh
curl -fsSL https://intlayer.org/install.sh | INTLAYER_COMPOSE_DIR=./cms sh -s -- --mode compose
```

```powershell
$env:INTLAYER_MODE = "compose"; $env:INTLAYER_COMPOSE_DIR = ".\cms"; irm https://intlayer.org/install.ps1 | iex
```

| Variabel                  | Default                   | Berlaku untuk | Deskripsi                                                              |
| ------------------------- | ------------------------- | ------------- | ---------------------------------------------------------------------- |
| `INTLAYER_MODE`           | _(ditanyakan)_            | semua         | `desktop`, `docker`, atau `compose`, sama seperti `--mode`             |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop       | Lokasi penyimpanan installer aplikasi                                  |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker        | Image all-in-one yang akan di-pull                                     |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker        | Lokasi penulisan file environment                                      |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker        | Nama kontainer                                                         |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker        | Volume bernama yang dipasang di `/data`                                |
| `INTLAYER_APP_PORT`       | `3000`                    | docker        | Port host untuk dasbor                                                 |
| `INTLAYER_API_PORT`       | `3100`                    | docker        | Port host untuk API                                                    |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker        | Port host untuk konsol MinIO                                           |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose       | Lokasi penulisan `docker-compose.yml` dan `.env`                       |
| `INTLAYER_SELFHOST_REF`   | `main`                    | keduanya      | Git ref tempat file compose dan template env diambil                   |
| `INTLAYER_BUILD_CONTEXT`  | `…/intlayer.git#main`     | keduanya      | Konteks build yang digunakan saat custom domain memerlukan build ulang |
| `INTLAYER_CUSTOM_IMAGE`   | `intlayer/cms-all:custom` | docker        | Tag image all-in-one yang di-build untuk custom domain                 |

> Variabel port hanya mengubah sisi **host** dari pemetaan. Image yang diterbitkan memiliki `http://localhost:3000` dan `http://localhost:3100` yang dikompilasi ke dalam bundle dasbor, jadi pertahankan default kecuali Anda membuat image sendiri, lihat [Batasan](#batasan).

## Pengaturan Pertama Kali

Membuka dasbor pada instance baru (database kosong) akan otomatis dialihkan ke **`/init`**:

1. Buat akun pertama. Karena koleksi pengguna kosong, akun ini secara otomatis dipromosikan menjadi **Super Admin**.
2. Email verifikasi dikirim melalui Resend atau relay SMTP Anda. Verifikasi email **wajib** dilakukan, itulah mengapa pengirim email harus dikonfigurasi sebelum memulai. Layar verifikasi menampilkan alamat tujuan email tersebut. Tanpa mailer, pendaftaran berhenti dengan error "Email delivery not configured".
3. Klik tautan di email dan masuk.

Setelah admin ada, `/init` akan dialihkan ke halaman masuk biasa.

## Variabel Lingkungan

Kedua mode Docker membaca file yang sama (berupa `intlayer.env` untuk kontainer atau `.env` untuk Compose) yang dihasilkan dari [`docker/selfhost/.env.template`](https://github.com/aymericzip/intlayer/blob/main/docker/selfhost/.env.template).

### Wajib

| Variabel               | Contoh         | Deskripsi                                                                                                                                              |
| ---------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `BETTER_AUTH_SECRET`   | _(dihasilkan)_ | Secret 32-byte untuk penandatanganan sesi                                                                                                              |
| `S3_SECRET_ACCESS_KEY` | _(dihasilkan)_ | Secret untuk MinIO bawaan                                                                                                                              |
| `RESEND_API_KEY`       | _(kunci Anda)_ | Email transaksional via Resend. Diperlukan untuk pengaturan pertama kali kecuali jika relay SMTP dikonfigurasi (lihat [Mailer global](#mailer-global)) |

> Image all-in-one juga menerima `S3_SECRET_ACCESS_KEY` yang kosong: image ini membuatnya saat boot pertama dan menyimpannya di `/data/.s3-secret-access-key`. Docker Compose tetap mewajibkannya.

### Ditetapkan oleh Penerapan

Variabel ini diatur oleh image (all-in-one) atau oleh file compose, dan hanya perlu ditimpa untuk topologi non-standar.

`DOMAIN`, `STUDIO_URL`, dan `BACKEND_URL` adalah pengecualian: jika diatur di file env, variabel ini diutamakan di kedua mode (lihat [Domain kustom](#domain-kustom)).

| Variabel           | All-in-one                                          | Docker Compose            | Deskripsi                                                                     |
| ------------------ | --------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------- |
| `PORT`             | `3100`                                              | `3100`                    | Port listening backend                                                        |
| `STUDIO_URL`       | `http://localhost:3000`                             | `http://localhost:3000`   | URL publik dasbor                                                             |
| `BACKEND_URL`      | `http://localhost:3100`                             | `http://localhost:3100`   | URL publik REST API backend                                                   |
| `DOMAIN`           | `localhost`                                         | `localhost`               | Domain cookie                                                                 |
| `SELF_HOSTED`      | `true`                                              | `true`                    | Menonaktifkan endpoint API khusus cloud (billing, langganan, marketplace)     |
| `MONGODB_URI`      | `mongodb://127.0.0.1:27017/intlayer?replicaSet=rs0` | `mongodb://mongo:27017/…` | Connection string MongoDB, klaster `mongodb://` atau `mongodb+srv://` apa pun |
| `REDIS_URL`        | `redis://127.0.0.1:6379`                            | `redis://redis:6379`      | Redis                                                                         |
| `S3_ENDPOINT`      | `http://127.0.0.1:9000`                             | `http://minio:9000`       | MinIO (server-ke-server)                                                      |
| `S3_BUCKET_NAME`   | `intlayer`                                          | `intlayer`                | Nama bucket                                                                   |
| `S3_ACCESS_KEY_ID` | `intlayer`                                          | `intlayer`                | Kunci akses MinIO                                                             |

Layanan Compose `app` berbagi jaringan dengan layanan `backend` (`network_mode: service:backend`): rendering sisi server menjangkau API di `localhost:3100`, sama seperti browser.

Karena itu port dashboard dipublikasikan oleh `backend`, dan `app` harus dibuat ulang setiap kali `backend` dibuat ulang (`docker compose up -d --force-recreate app`).

### Domain kustom

Backend membaca URL publiknya saat runtime, tetapi dasbor memilikinya **terkompilasi di dalamnya**: image `intlayer/cms-frontend` dan `intlayer/cms-all` yang diterbitkan hanya berfungsi di `http://localhost:3000`.

Karena itu, menyajikan Intlayer di domain Anda sendiri memerlukan dua hal, yang keduanya disiapkan oleh penginstal saat Anda menjawab pertanyaan domain:

1. **Tiga variabel di file env**, dibaca oleh backend (cookie, tautan email, callback OAuth, URL aset) dan digunakan sebagai argumen build oleh `docker-compose.build.yml`:

   ```sh fileName="intlayer.env"
   DOMAIN=example.org                          # cookie domain, parent of the hosts below
   STUDIO_URL=https://studio.example.org
   BACKEND_URL=https://back.example.org
   ```

2. **Image dasbor yang dibuat dengan URL tersebut.** Docker membuatnya langsung dari repositori, tanpa perlu kloning:

   ```sh
   # Docker Compose: the override reads the build args from .env
   docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build

   # All-in-one
   docker build -f docker/selfhost/Dockerfile \
     --build-arg VITE_DOMAIN=example.org \
     --build-arg VITE_STUDIO_URL=https://studio.example.org \
     --build-arg VITE_IDE_URL=https://studio.example.org \
     --build-arg VITE_BACKEND_URL=https://back.example.org \
     -t intlayer/cms-all:custom \
     https://github.com/aymericzip/intlayer.git#main
   ```

Kemudian pasang reverse proxy dengan TLS di depan kontainer: `studio.example.org` → port `3000`, `back.example.org` → `3100`. Kedua host harus berbagi sufiks `DOMAIN`, karena cookie sesi dibatasi pada domain tersebut.

[Kunci akses yang dibatasi ke alamat IP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/access_keys.md#membatasi-alamat-ip) membaca alamat klien dari header `X-Forwarded-For` yang ditetapkan proxy ini. Jika ada proxy publik atau load balancer lain selain Cloudflare di depannya, alamat itulah yang diperiksa.

### Opsional (fitur akan dinonaktifkan dengan lancar jika tidak disetel)

| Variabel                                         | Fitur                                     |
| ------------------------------------------------ | ----------------------------------------- |
| `OPENAI_API_KEY`                                 | Terjemahan dan audit konten berbantuan AI |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`       | Login OAuth GitHub                        |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`       | Login OAuth Google                        |
| `GITLAB_CLIENT_ID`, `GITLAB_CLIENT_SECRET`       | Login OAuth GitLab                        |
| `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET` | Login OAuth Microsoft                     |

### Mailer Global

Setiap email transaksional, termasuk reset kata sandi dan magic link, dikirim melalui satu pengaturan global:

<Tabs group="mailer">
<Tab label="Resend" value="resend">

```sh fileName="intlayer.env"
RESEND_API_KEY=<your-resend-key>
MAIL_FROM=Intlayer <no-reply@example.com>
```

`MAIL_FROM` harus memakai domain yang sudah diverifikasi di akun Resend Anda, jika tidak Resend akan menolak email tersebut.

</Tab>
<Tab label="SMTP" value="smtp">

```sh fileName="intlayer.env"
MAIL_SMTP_HOST=smtp.example.com
MAIL_SMTP_PORT=587
MAIL_SMTP_USER=<user>
MAIL_SMTP_PASSWORD=<password>
MAIL_FROM=Intlayer <no-reply@example.com>
```

Begitu `MAIL_SMTP_HOST` disetel, SMTP digunakan dan `RESEND_API_KEY` diabaikan. Setel `MAIL_SMTP_SECURE=true` untuk port `465`.

</Tab>
<Tab label="Mail catcher (all-in-one)" value="mail-catcher">

Image all-in-one menyertakan [Mailpit](https://github.com/axllent/mailpit), nonaktif secara default. Gunanya untuk mencoba Intlayer atau menyelesaikan pengaturan pertama kali tanpa penyedia email: email ditangkap, tidak pernah dikirim.

```sh fileName="intlayer.env"
MAIL_CATCHER=true
# Optional: protect the web UI with basic auth
MP_UI_AUTH=admin:change-me
```

Tambahkan `-p 8025:8025` ke perintah `docker run`, lalu buka **http://localhost:8025** untuk membaca setiap email (verifikasi, magic link, reset kata sandi, undangan) dan mengklik tautannya.

- Selama aktif, ia menggantikan `RESEND_API_KEY` dan `MAIL_SMTP_*`. Pesan disimpan di `/data/mailpit`.
- Siapa pun yang dapat menjangkau port `8025` dapat membaca tautan reset kata sandi: jangan buka di host publik, atau setel `MP_UI_AUTH`.
- [Opsi Mailpit](https://mailpit.axllent.org/docs/configuration/runtime-options/) lainnya (`MP_*`) dibaca dari file env yang sama.

</Tab>
</Tabs>

`MAIL_PROVIDER` hanya diperlukan untuk memaksa salah satu transport jika keduanya dikonfigurasi (misalnya `MAIL_PROVIDER=resend` untuk tetap menggunakan Resend saat host SMTP ada).

| Variabel             | Contoh                         | Deskripsi                                                                              |
| -------------------- | ------------------------------ | -------------------------------------------------------------------------------------- |
| `MAIL_FROM`          | `Intlayer <no-reply@acme.com>` | Header pengirim untuk kedua transport. Menerima alamat langsung atau `Nama <email>`    |
| `MAIL_SMTP_HOST`     | `smtp.acme.com`                | Host SMTP. Mengaturnya akan otomatis memilih transport SMTP                            |
| `MAIL_SMTP_PORT`     | `587`                          | Port SMTP (default: `587`)                                                             |
| `MAIL_SMTP_SECURE`   | `false`                        | TLS implisit. Setel ke `true` untuk port `465`                                         |
| `MAIL_SMTP_USER`     | _(user Anda)_                  | Username SMTP (opsional; kosongkan untuk relay tanpa otentikasi)                       |
| `MAIL_SMTP_PASSWORD` | _(password Anda)_              | Password SMTP                                                                          |
| `MAIL_PROVIDER`      | `resend`                       | Override opsional: `smtp` atau `resend`. Biarkan tidak diatur untuk pemilihan otomatis |

> Urutan prioritas: Mailer milik organisasi sendiri (dikonfigurasi dari dasbor **Organisasi**) menggantikan mailer global, dan mailer global menggantikan kunci Resend default.

## Menghubungkan Proyek Intlayer Anda

Setelah stack berjalan, konfigurasikan proyek Anda untuk mengarah ke backend dan dasbor self-hosted Anda, bukan ke `intlayer.org`.

<StudioView page="projects#access-keys" highlight="create" />

### Konfigurasi Proyek

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    /**
     * URL of the self-hosted Studio.
     * Default: https://studio.intlayer.org
     */
    url: process.env.INTLAYER_CMS_URL, // e.g. http://localhost:3000

    /**
     * URL of the self-hosted backend API.
     * Default: https://back.intlayer.org
     */
    backendURL: process.env.INTLAYER_BACKEND_URL, // e.g. http://localhost:3100
  },
};

export default config;
```

Atur variabel lingkungan di file `.env` proyek Anda:

```sh
INTLAYER_CMS_URL=http://localhost:3000
INTLAYER_BACKEND_URL=http://localhost:3100
INTLAYER_CLIENT_ID=<your-client-id>
INTLAYER_CLIENT_SECRET=<your-client-secret>
```

Buat kredensial akses di dasbor self-hosted Anda di **Proyek → Kunci Akses** (`http://localhost:3000/projects`).

### SDK `@intlayer/api`

Saat menggunakan SDK `@intlayer/api` secara terprogram, teruskan `backendURL` secara eksplisit:

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cms = createIntlayerCMS({
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    backendURL: process.env.INTLAYER_BACKEND_URL, // http://localhost:3100
  },
});

const { data: dictionaries } = await dictionaryEndpoint(cms).getDictionaries();
```

## Batasan

- **Domain kustom berarti build ulang.** Semua URL `VITE_*` yang ditujukan untuk browser dipanggang ke dalam dasbor pada waktu build, dan image yang diterbitkan (serta aplikasi desktop) memiliki nilai `localhost` / Intlayer Cloud. Secara bawaan, dasbor harus diakses di `http://localhost:3000` dan API di `:3100`; memetakan ulang port host memiliki efek yang sama. Penginstal menyiapkan semuanya untuk build ulang dari repositori saat Anda memberikan domain (lihat [Domain kustom](#domain-kustom)), tetapi build itu sendiri memakan waktu beberapa menit. Mengarahkan aplikasi desktop ke backend self-hosted tidak didukung.
- **Pengiriman email memerlukan mailer yang berfungsi.** Pengaturan pertama kali mewajibkan verifikasi email, jadi `RESEND_API_KEY` atau [relay SMTP](#mailer-global) (`MAIL_SMTP_*`) harus dikonfigurasi. Setelah admin pertama masuk, organisasi juga dapat mengonfigurasi mailer SMTP atau Resend mereka sendiri dari dasbor. Untuk uji coba, image all-in-one dapat menangkap email dengan [mail catcher bawaan](#mailer-global) sebagai gantinya.
- **Aplikasi desktop memerlukan Node.js di mesin untuk memulai server yang disematkan.**
- **Tidak ada asisten dokumentasi.** Asisten dokumentasi AI intlayer.org (`/api/ai/ask`, `/api/search/doc`) bergantung pada sekitar 130 MB embedding dokumentasi yang telah dihitung sebelumnya, yang tidak disertakan dalam image self-host; kedua rute tersebut tidak didaftarkan dalam mode self-hosted. Fitur AI milik dasbor itu sendiri (terjemahan, audit, pelengkapan otomatis, chat) tidak terpengaruh dan hanya memerlukan `OPENAI_API_KEY`.

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Sebaiknya memakai Docker image all-in-one atau Docker Compose untuk self-host Intlayer?">

Gunakan image all-in-one `intlayer/cms-all` untuk uji coba atau instalasi kecil di satu server: dashboard, API, MongoDB, Redis, dan MinIO berjalan dalam satu container dengan satu volume. Gunakan Docker Compose untuk production. Ia menjalankan satu container per service, memungkinkan Anda men-scale backend, dan mengganti datastore mana pun dengan layanan managed.

</Question>

<Question title="Bisakah saya memakai MongoDB Atlas dan AWS S3 dengan instance Intlayer self-hosted?">

Bisa. Cluster `mongodb://` atau `mongodb+srv://` apa pun berfungsi lewat `MONGODB_URI`, dan storage kompatibel S3 apa pun lewat `S3_ENDPOINT` serta kredensial `S3_*`. Dengan Docker Compose, hapus service yang Anda ganti beserta entri `depends_on`-nya, lalu override variabel pada `backend`. Redis juga bisa eksternal, lewat `REDIS_URL`.

</Question>

<Question title="Mengapa dashboard Intlayer self-hosted saya gagal di custom domain?">

Image dashboard yang dipublikasikan sudah mengompilasi `http://localhost:3000` dan `http://localhost:3100` di dalamnya. Custom domain memerlukan dua perubahan: atur `DOMAIN`, `STUDIO_URL`, dan `BACKEND_URL` di env file, lalu build ulang image dashboard dengan build argument `VITE_*` yang sesuai. Installer menyiapkan keduanya ketika Anda menjawab pertanyaan domainnya. Kemudian tambahkan reverse proxy dengan TLS.

</Question>

<Question title="Mengapa saya mendapat error Email delivery not configured saat sign-up?">

Verifikasi email bersifat wajib, dan instance Anda tidak punya mailer yang berfungsi. Atur `RESEND_API_KEY`, atau `MAIL_SMTP_HOST` beserta port dan kredensialnya, di env file, ditambah alamat `MAIL_FROM`. Untuk uji coba image all-in-one, atur `MAIL_CATCHER=true`, publish port `8025`, lalu buka link verifikasi dari inbox Mailpit bawaan.

</Question>

</FAQ>

## Tautan Berguna

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)
- [Referensi Konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)
- [Studio SDK: `@intlayer/api`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md#programmatic-access-with-the-intlayerapi-sdk)
- [Rilis Aplikasi Desktop](https://github.com/aymericzip/intlayer/releases/latest)
- Docker Hub: [`intlayer/cms-all`](https://hub.docker.com/r/intlayer/cms-all), [`intlayer/cms-frontend`](https://hub.docker.com/r/intlayer/cms-frontend), [`intlayer/cms-backend`](https://hub.docker.com/r/intlayer/cms-backend), mirror GHCR: `ghcr.io/aymericzip/intlayer/`
- [`docker/selfhost/`](https://github.com/aymericzip/intlayer/tree/main/docker/selfhost): Dockerfile, `docker-compose.yml`, `.env.template`
