---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 6
title: "Kelola Konten di Intlayer Studio: Kamus dan Terjemahan"
description: "Buat, edit, terjemahkan, gabungkan, dan hapus kamus di Intlayer Studio, edit konten di situs Anda, serta atur dengan tag, koleksi, dan varian."
keywords:
  - Kamus
  - Terjemahan
  - Manajemen konten
  - Editor visual
  - Tag
  - Koleksi
  - Varian
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - content
author: aymericzip
---

# Kelola konten di Intlayer Studio

Konten tersimpan di dalam kamus. Edit dari daftar, terjemahkan secara berdampingan, atau edit langsung di situs Anda.

| Halaman                                               | Gunakan untuk                                        |
| ----------------------------------------------------- | ---------------------------------------------------- |
| [/](https://studio.intlayer.org)                      | Melihat progres terjemahan dan apa yang masih kurang |
| [/dictionary](https://studio.intlayer.org/dictionary) | Mencari, membuat, mengedit, dan menghapus kamus      |
| [/translate](https://studio.intlayer.org/translate)   | Menerjemahkan beberapa kamus dalam satu halaman      |
| [/editor](https://studio.intlayer.org/editor)         | Mengedit konten di situs yang sedang berjalan        |

Keempatnya memakai lingkungan yang dipilih di bilah atas. Periksa dulu sebelum mengedit.

> Anggota proyek dapat membuat dan mengedit kamus, tetapi hanya admin yang dapat menghapusnya. Peninjau mengedit terjemahan, bukan bahasa sumber. Lihat [Anggota dan peran](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/members.md#peran-proyek).

## Daftar isi

<TOC/>

## Menambahkan kamus

- **Dari kode Anda**: jalankan [`npx intlayer dictionary push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/push.md).
- **Dari Studio**: buka [/dictionary](https://studio.intlayer.org/dictionary), klik **Buat**, lalu masukkan key. Aplikasi Anda membaca kamus melalui key ini.

<StudioView page="dictionary" highlight="create" />

## Mengurutkan ulang kolom daftar

Seret header kolom ke kiri atau ke kanan, atau seret baris di menu **Kolom** jika daftar memilikinya. Dengan keyboard, fokuskan header lalu tekan `Alt + Shift + ←` atau `→`. Browser Anda mengingat urutan setiap daftar.

## Mengimpor dan mengekspor daftar

Klik **Ekspor JSON** di toolbar daftar untuk mengunduh itemnya. Pilih isi file:

| Pilihan                | Item yang diekspor                                                               |
| ---------------------- | -------------------------------------------------------------------------------- |
| **Semua data**         | Semua item, di semua halaman daftar                                              |
| **Filter halaman**     | Item yang cocok dengan pencarian dan filter. Muncul saat salah satunya digunakan |
| **Pilihan**            | Baris yang Anda centang. Muncul saat minimal satu baris dicentang                |
| **Batasi jumlah item** | Paling banyak sejumlah yang Anda masukkan                                        |

**Impor JSON** membaca file yang diekspor dari halaman yang sama. Periksa jumlah item, lalu klik **Impor**. Item yang sudah ada diperbarui, yang lain ditambahkan, dan tidak ada yang dihapus. Di akhir, dialog menampilkan item yang gagal diimpor.

| Daftar                 | Item diperbarui jika memiliki kesamaan          | Diperlukan untuk mengimpor            |
| ---------------------- | ----------------------------------------------- | ------------------------------------- |
| Kamus, koleksi, varian | ID, atau key, item, dan varian                  | Mengedit konten, tanpa batasan bahasa |
| Tag                    | Key                                             | Mengedit tag                          |
| Glosarium              | Istilah. Istilah dari konfigurasi dipertahankan | Mengedit glosarium                    |
| Funnel                 | Nama                                            | Mengedit analytics                    |
| Record tabel           | ID                                              | Mengedit record                       |

Tabel, aset, feature flag, dan eksperimen dapat diekspor, tetapi tidak dapat diimpor. Ekspor aset berisi detailnya, bukan file gambarnya.

## Mengedit kamus

Klik sebuah kamus di [daftar](https://studio.intlayer.org/dictionary), atau buka `/dictionary/<dictionary-key>`. Halaman ini memiliki tab berikut:

- **Konten**: kolom-kolom beserta terjemahannya.
- **Detail**: judul, deskripsi, tag, lokasi, dan tipe.
- **Metadata**: data tambahan seperti slug atau tanggal.

Edit kolomnya, lalu klik **Simpan perubahan**. Arahkan kursor ke tombol untuk meninjau setiap perubahan sebelum menyimpan. **Buang perubahan** mengembalikan ke versi yang tersimpan.

Situs Anda menampilkan konten baru pada build berikutnya, atau langsung dengan [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/live-sync.md).

## Menerjemahkan konten

- **Satu kamus**: di tab **Konten**, filter berdasarkan **Kosong**, lalu ketik terjemahannya atau gunakan tombol AI untuk mengisi satu baris atau kolom. Tinjau nilai dari AI sebelum menyimpan.
- **Beberapa kamus**: buka [/translate](https://studio.intlayer.org/translate), edit, lalu klik **Simpan semua**.
- **Otomatis**: aktifkan [auto-fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/projects.md#menyiapkan-ai-dan-auto-fill). Tombol **Status Terjemahan** kemudian muncul di bilah atas dan menampilkan job yang sedang berjalan.

Terjemahan AI memakai [kredit AI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/organization.md#memantau-kredit-ai-dan-penyimpanan) organisasi Anda, kecuali proyek memiliki API key AI sendiri.

<StudioView page="translate" />

## Mengatur glosarium

Buka [/glossary](https://studio.intlayer.org/glossary) untuk memilih cara AI menerjemahkan nama produk dan istilah penting Anda. Halaman ini tersembunyi dari sidebar sampai Anda mencentang **Glosarium** di **Bagian yang terlihat**.

Klik **Tambah istilah**, lalu masukkan terjemahannya dalam setiap bahasa. Centang **Jangan terjemahkan** untuk istilah yang harus tetap sama, seperti nama merek. **Arti** membantu AI saat sebuah kata memiliki beberapa arti.

| Sumber          | Tempat mengeditnya                                                                                                                                                                                                 |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Studio**      | Di halaman ini                                                                                                                                                                                                     |
| **Konfigurasi** | Di [`ai.glossary`](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md#konfigurasi-ai-(ai)>) pada `intlayer.config.ts`, lalu jalankan `npx intlayer config push`. Hanya baca di Studio |

Jika keduanya mendeklarasikan istilah yang sama, konfigurasi yang berlaku.

- **Admin** menambah, mengedit, dan menghapus istilah.
- **Anggota** menambah dan mengedit istilah. Anggota yang dibatasi pada bahasa tertentu memiliki hak peninjau untuk bahasa tersebut.
- **Peninjau** mengedit terjemahan bahasa mereka, kecuali bahasa sumber. Mereka juga dapat menambah istilah untuk bahasa tersebut.

> Istilah yang ditambahkan di Studio berlaku untuk terjemahan yang dibuat Intlayer: auto-fill, dan `intlayer fill` dengan akun Intlayer Anda. Jika Anda menjalankan `fill` dengan `@intlayer/ai` dan key Anda sendiri, hanya glosarium di konfigurasi yang berlaku.

Istilah baru tidak mengubah terjemahan yang sudah ada.

## Mengedit konten di situs Anda

Buka [/editor](https://studio.intlayer.org/editor). Studio menampilkan aplikasi Anda: tekan lama sebuah teks, atau `Ctrl`/`⌘` + klik, untuk mengedit kamusnya.

Halaman ini memerlukan URL aplikasi di [konfigurasi proyek](https://studio.intlayer.org/projects#configuration), serta package `@intlayer/editor` di aplikasi Anda. Lihat [panduan penyiapan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md#instal-paket-editor-dan-analytics).

<StudioView page="editor" />

## Menghapus kamus

- **Satu**: buka kamusnya, klik **Hapus Kamus**, lalu tahan tombol untuk mengonfirmasi.
- **Beberapa**: centang di [daftar](https://studio.intlayer.org/dictionary), klik **Hapus**, lalu tahan tombol untuk mengonfirmasi.

Menghapus kamus di Studio tidak menghapus file `.content` di kode Anda.

## Menggabungkan duplikat

Jika dua kamus memiliki key yang sama, tombol **Gabungkan** muncul di atas [daftar](https://studio.intlayer.org/dictionary). Pilih kamus mana yang dipertahankan: nilainya yang menang, dan yang lain dihapus.

## Mengatur dengan tag, koleksi, dan varian

| Halaman                                               | Gunakan untuk                                                                                                                                                   |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [/tags](https://studio.intlayer.org/tags)             | Mengelompokkan kamus dan memberi instruksi ke AI, seperti nada bahasa                                                                                           |
| [/collection](https://studio.intlayer.org/collection) | Mengelola daftar item yang berbagi satu key. Lihat [Koleksi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/collections.md) |
| [/variants](https://studio.intlayer.org/variants)     | Mengelola beberapa versi dari konten yang sama. Lihat [Varian](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/variants.md)  |

Halaman-halaman ini bisa disembunyikan dari sidebar. Lihat [Menampilkan bagian yang tersembunyi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/navigation.md#menampilkan-bagian-yang-tersembunyi).

## Mengunggah gambar

Buka [/assets](https://studio.intlayer.org/assets), klik **Unggah gambar**, lalu **Salin URL** untuk memakai gambar di konten Anda.

Gunakan kolom pencarian untuk menemukan gambar berdasarkan nama, dan **Mode tampilan** untuk beralih antara grid dan daftar.

### Menampilkan gambar berbeda per bahasa

Pada proyek multibahasa, **Bahasa** terbuka setelah setiap unggahan. Untuk gambar yang sudah ada, klik ikon **Bahasa** pada kartunya. Klik **Tambah gambar** di samping sebuah bahasa untuk menentukan gambarnya.

Klik **Lihat lebih besar** pada sebuah gambar untuk menelusuri versinya: gambar default terlebih dahulu, lalu setiap bahasa, yang bisa Anda ganti atau hapus dari sana.

URL yang Anda pakai di konten tidak berubah. Gambar dipilih dengan urutan berikut:

1. Search param `locale`: `https://…/image.png?locale=fr`
2. Cookie `INTLAYER_LOCALE` milik pengunjung
3. Gambar default

`fr-CA` memakai gambar `fr` jika tidak memiliki gambar sendiri. Jika URL sudah dipakai sebelum Anda menambahkan sebuah bahasa, cache bisa menyajikan gambar lama hingga satu jam.

> Browser hanya mengirim cookie ke domain tempat cookie itu dibuat. Jika situs Anda dan API Intlayer berada di domain berbeda (selalu begitu pada versi hosted), tambahkan `?locale=` ke URL.

## Pertanyaan yang sering diajukan

<FAQ>

<Question title="Mengapa kamus saya tidak ada di daftar?">

Periksa proyek dan lingkungan di bilah atas, lalu filter pada daftar. Jika kamus hanya ada di kode Anda, push terlebih dahulu.

</Question>
<Question title="Mengapa saya tidak bisa mengedit atau menyimpan kamus?">

Membuat dan mengedit kamus memerlukan peran **Admin** atau **Anggota** pada proyek. Peninjau hanya bisa mengedit terjemahan, bukan bahasa sumber, dan anggota yang dibatasi ke beberapa bahasa hanya mengedit bahasa-bahasa itu. Sebagian kolom juga hanya bisa dibaca karena berasal dari kode Anda.

</Question>
<Question title="Sebaiknya pakai kamus atau tabel database?">

Gunakan kamus untuk teks antarmuka, dan [tabel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_database.md#kamus-atau-tabel?) untuk data Anda, seperti produk atau artikel.

</Question>

</FAQ>

## Tautan berguna

- [Tempat menemukan semuanya di Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/navigation.md)
- [Penyiapan Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)
- [Feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/feature_flags.md)
