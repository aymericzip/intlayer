---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 8
title: "Navigasi Intlayer Studio: Letak Setiap Halaman dan Pengaturan"
description: "Temukan URL Intlayer Studio yang tepat untuk tiap tugas: buat kunci akses, tambah anggota, kelola kamus, ganti lingkungan, ubah paket, atau hapus akun."
keywords:
  - Intlayer Studio
  - Navigasi
  - Dashboard
  - Kunci akses
  - Anggota
  - Kamus
  - Pengaturan akun
  - CMS
slugs:
  - doc
  - concept
  - studio
  - navigation
author: aymericzip
---

# Navigasi Intlayer Studio

URL langsung untuk setiap tugas di [Intlayer Studio](https://studio.intlayer.org).

Self-hosted? Ganti `https://studio.intlayer.org` dengan URL Anda. Path-nya sama.

## Daftar isi

<TOC/>

## Sebelum memulai: organisasi, proyek, lingkungan

Studio memiliki tiga tingkat:

- **Organisasi** menampung anggota, paket, dan proyek.
- **Proyek** menampung konten, kunci akses, dan konfigurasi satu aplikasi.
- **Lingkungan** (`production`, `staging`…) menyimpan versinya sendiri dari konten sebuah proyek.

URL Studio tidak memuat nama proyek. **Setiap halaman menampilkan organisasi, proyek, dan lingkungan yang dipilih di bilah atas**: jika sebuah tautan membuka konten yang salah, periksa ketiganya terlebih dahulu.

<StudioView page="overview" highlight="projects" />

## Mencari halaman berdasarkan tugas

### Akun

| Saya ingin…                               | Buka                                                                            |
| ----------------------------------------- | ------------------------------------------------------------------------------- |
| Masuk                                     | [/auth/login](https://studio.intlayer.org/auth/login)                           |
| Membuat akun                              | [/auth/register](https://studio.intlayer.org/auth/register)                     |
| Mengatur ulang kata sandi yang terlupa    | [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) |
| Mengubah nama, avatar, atau kata sandi    | [/profile](https://studio.intlayer.org/profile)                                 |
| Mengaktifkan 2FA atau menambah passkey    | [/profile](https://studio.intlayer.org/profile)                                 |
| Menghubungkan GitHub, GitLab, atau Google | [/profile](https://studio.intlayer.org/profile), **Akun Terhubung**             |
| Menghapus akun saya                       | [/profile](https://studio.intlayer.org/profile), **Hapus akun** di bagian bawah |

Lihat [Kelola akun Anda](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/account.md).

### Proyek

| Saya ingin…                                      | Buka                                                                          |
| ------------------------------------------------ | ----------------------------------------------------------------------------- |
| Membuat, membuka, atau mengganti nama proyek     | [/projects](https://studio.intlayer.org/projects)                             |
| Membuat, memperbarui, atau menghapus kunci akses | [/projects#access-keys](https://studio.intlayer.org/projects#access-keys)     |
| Menambah anggota ke proyek, membatasi aksesnya   | [/projects#members](https://studio.intlayer.org/projects#members)             |
| Mengubah bahasa atau URL aplikasi                | [/projects#configuration](https://studio.intlayer.org/projects#configuration) |
| Membuat, memigrasikan, atau menghapus lingkungan | [/projects#general](https://studio.intlayer.org/projects#general)             |
| Memakai API key AI sendiri, menyalakan auto-fill | [/projects#ai](https://studio.intlayer.org/projects#ai)                       |
| Menghubungkan repositori Git, CI, atau webhook   | [/projects#repository](https://studio.intlayer.org/projects#repository)       |
| Melihat penggunaan AI per hari dan penyimpanan   | [/projects#usage](https://studio.intlayer.org/projects#usage)                 |
| Menghapus proyek                                 | [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone)     |

Lihat [Kelola proyek](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/projects.md) dan [Kunci akses](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/access_keys.md).

### Organisasi

| Saya ingin…                                      | Buka                                                                              |
| ------------------------------------------------ | --------------------------------------------------------------------------------- |
| Mengganti nama organisasi                        | [/organization#general](https://studio.intlayer.org/organization#general)         |
| Mengundang atau mengeluarkan anggota, ubah peran | [/organization#members](https://studio.intlayer.org/organization#members)         |
| Mengubah paket, melihat invoice                  | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| Melihat kredit AI dan penyimpanan                | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| Menyiapkan SSO                                   | [/organization#security](https://studio.intlayer.org/organization#security)       |
| Mengirim email dari provider saya sendiri        | [/organization#email](https://studio.intlayer.org/organization#email)             |
| Menghapus organisasi                             | [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone) |

Lihat [Anggota dan peran](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/members.md) dan [Kelola organisasi Anda](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/organization.md).

### Konten

| Saya ingin…                                      | Buka                                                   |
| ------------------------------------------------ | ------------------------------------------------------ |
| Melihat progres terjemahan                       | [/](https://studio.intlayer.org), halaman **Ikhtisar** |
| Membuat, mengedit, atau menghapus kamus          | [/dictionary](https://studio.intlayer.org/dictionary)  |
| Membuka satu kamus                               | `/dictionary/<dictionary-key>`                         |
| Menerjemahkan beberapa kamus berdampingan        | [/translate](https://studio.intlayer.org/translate)    |
| Mengedit konten langsung di situs saya           | [/editor](https://studio.intlayer.org/editor)          |
| Mengelola koleksi                                | [/collection](https://studio.intlayer.org/collection)  |
| Mengelola varian                                 | [/variants](https://studio.intlayer.org/variants)      |
| Memberi instruksi ke AI dengan tag               | [/tags](https://studio.intlayer.org/tags)              |
| Mengatur glosarium yang diikuti AI               | [/glossary](https://studio.intlayer.org/glossary)      |
| Mengunggah gambar                                | [/assets](https://studio.intlayer.org/assets)          |
| Menelusuri tabel dan record                      | [/database](https://studio.intlayer.org/database)      |
| Mengimpor atau mengekspor record                 | `/database/<table>`                                    |
| Mengimpor atau mengekspor daftar lain dalam JSON | **Impor JSON** dan **Ekspor JSON** di toolbar-nya      |
| Membaca skema tabel                              | `/database/<table>/schema`                             |
| Mengosongkan atau menghapus tabel                | `/database/<table>/settings`                           |

Lihat [Kelola konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/content.md) dan [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_database.md).

### Rilis dan pengukuran

| Saya ingin…                                   | Buka                                                                        | Panduan                                                                                                                             |
| --------------------------------------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Mengubah feature flag                         | [/flags](https://studio.intlayer.org/flags)                                 | [Feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/feature_flags.md)                                      |
| Melihat atau memulai A/B test                 | [/experiments](https://studio.intlayer.org/experiments)                     | [A/B testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/ab_testing.md)                                          |
| Membuat A/B test                              | [/experiments/new](https://studio.intlayer.org/experiments/new)             | [A/B testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/ab_testing.md)                                          |
| Melihat pengunjung, halaman, dan bahasa       | [/analytics](https://studio.intlayer.org/analytics)                         | [Analitik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/analytics.md)                                              |
| Melihat goal yang dikirim dengan `track()`    | [/analytics#signals](https://studio.intlayer.org/analytics#signals)         | [Analitik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/analytics.md)                                              |
| Membuat funnel konversi                       | [/analytics#funnels](https://studio.intlayer.org/analytics#funnels)         | [Analitik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/analytics.md#funnel)                                       |
| Menghapus data analytics                      | [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone) | [Analitik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/analytics.md#menghapus-data)                               |
| Mereset hasil uji A/B                         | `/experiments/<experiment-key>/setup`                                       | [A/B testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/ab_testing.md#mengubah-eksperimen-yang-sedang-berjalan) |
| Memindai masalah SEO i18n di situs saya       | [/scanner](https://studio.intlayer.org/scanner)                             |                                                                                                                                     |
| Mengedit repositori GitHub saya secara online | [/ide](https://studio.intlayer.org/ide)                                     |                                                                                                                                     |

## Bergerak di antarmuka

### Bilah atas

- **Menu organisasi, proyek, dan lingkungan**: berpindah di antaranya, atau membuat organisasi atau proyek. Menu lingkungan hanya terbuka jika proyek memiliki beberapa lingkungan.
- **Menu aplikasi**: muncul saat `auth.applicationURL` berisi beberapa URL. Menu ini memilih URL yang dibuka oleh editor visual, pemindai, dan tautan kunjungan. Analytics memiliki filter domainnya sendiri.
- **Pencarian** (`Ctrl + K` atau `⌘ K`): membuka halaman, kamus, tabel database, atau tag apa pun, serta mengubah tema.
- **Cincin penggunaan**: sisa kredit AI dan penyimpanan.
- **Asisten AI**: menjawab pertanyaan tentang proyek Anda dan dapat membuat perubahan, yang Anda setujui terlebih dahulu.

Klik ikon info di samping judul halaman (**Tentang halaman ini**) untuk melihat kegunaan halaman dan membuka panduannya.

Bahasa dan tema Studio ada di bagian bawah halaman.

<StudioView page="assistant" />

### Sidebar

Sidebar mengelompokkan halaman ke dalam **Konten**, **Pengembangan**, **Wawasan**, dan **Pengaturan**.

- Klik **Kembali ke semua proyek** untuk keluar dari proyek saat ini dan melihat daftarnya. Dari sana, **Kembali ke semua organisasi** menampilkan organisasi Anda.
- Klik email Anda di bagian bawah untuk membuka profil, menambah akun lain, atau keluar.
- Arahkan kursor ke kamus, tag, tabel, atau halaman editor, lalu buka **Tindakan lainnya** untuk menyematkan atau mengganti namanya. Seret item untuk mengurutkannya.
- Buka kamus, tag, tabel, atau record database, lalu klik ikon pin (**Sematkan ke bilah samping**) untuk menyimpannya di sidebar.
- Tekan `Alt + ←` untuk menciutkan sidebar.

<StudioView page="dictionary" />

### Menampilkan bagian yang tersembunyi

Tersembunyi secara default:

| Bagian                                  | Cara menampilkannya                                                                                                                                                                       |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Database, Varian, Feature flag, Uji A/B | Tampil setelah dideklarasikan di konfigurasi yang Anda push. Untuk menampilkannya lebih awal, klik ikon pengaturan (**Bagian yang terlihat**).                                            |
| Koleksi, Tag                            | Tampil setelah ada kamus yang memakainya. Untuk menampilkannya lebih awal, gunakan **Bagian yang terlihat**.                                                                              |
| Glosarium                               | Awalnya selalu tersembunyi. Untuk menampilkannya, gunakan **Bagian yang terlihat**.                                                                                                       |
| Editor                                  | Tampil setelah `editor.enabled` bernilai `true` di konfigurasi yang Anda push. Untuk menampilkannya lebih awal, gunakan **Bagian yang terlihat**.                                         |
| IDE                                     | Tampil setelah repositori GitHub terhubung di [/projects#repository](https://studio.intlayer.org/projects#repository). Untuk menampilkannya lebih awal, gunakan **Bagian yang terlihat**. |
| Aset                                    | Tampil setelah proyek memiliki aset. Untuk mengunggah yang pertama, gunakan **Bagian yang terlihat**.                                                                                     |
| Pemindai                                | Tampil setelah URL aplikasi proyek bersifat publik. URL `localhost` tidak bisa dipindai.                                                                                                  |
| Analitik                                | Tampil setelah `@intlayer/analytics` diaktifkan di konfigurasi yang Anda push, atau setelah kunjungan dikumpulkan. Untuk menampilkannya lebih awal, gunakan **Bagian yang terlihat**.     |

**Dictionaries** dan **Translate** tampil secara default. Untuk menyembunyikan salah satunya, hapus centangnya di **Bagian yang terlihat**.

Jalankan `npx intlayer config push` untuk memperbarui default ini dari `intlayer.config.ts` Anda. Anda tetap bisa mencentang atau menghapus centang bagian mana pun di **Bagian yang terlihat**: browser mengingat pilihan Anda, sampai sebuah push mengubah default.

Peran Anda juga bisa menyembunyikan sebuah bagian: Database, Feature flag, dan Uji A/B memerlukan izin baca yang sesuai.

## Pertanyaan yang sering diajukan

<FAQ>

<Question title="Mengapa /projects membuka pengaturan satu proyek, bukan daftarnya?">

Ada proyek yang sedang dipilih. Klik **Kembali ke semua proyek** di bagian atas sidebar untuk melihat daftar.

</Question>
<Question title="Mengapa saya diarahkan ke halaman proyek atau organisasi saat membuka tautan?">

Halaman tersebut memerlukan proyek, dan belum ada yang dipilih. Pilih organisasi, lalu proyek, dan buka kembali tautannya.

</Question>
<Question title="Mengapa tombol dinonaktifkan atau suatu bagian hilang?">

Peran Anda tidak mengizinkan tindakan tersebut. Menghapus proyek, misalnya, hanya ditampilkan untuk admin proyek. Lihat [Anggota dan peran](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/members.md).

</Question>

</FAQ>
