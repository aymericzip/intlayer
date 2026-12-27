---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Anggota dan Peran: Undang Tim Anda ke Intlayer Studio"
description: "Undang anggota ke organisasi Intlayer Studio, tambahkan ke proyek, pilih perannya, dan batasi aksesnya ke lingkungan atau bahasa tertentu."
keywords:
  - Anggota
  - Peran
  - Izin
  - Tim
  - Undangan
  - Peninjau
  - Akses penerjemah
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - members
author: aymericzip
---

# Anggota dan peran di Intlayer Studio

Undang seseorang ke **organisasi**, lalu tambahkan ke setiap **proyek** yang ia kerjakan.

| Tingkat    | Di mana                                                                   |
| ---------- | ------------------------------------------------------------------------- |
| Organisasi | [/organization#members](https://studio.intlayer.org/organization#members) |
| Proyek     | [/projects#members](https://studio.intlayer.org/projects#members)         |

## Daftar isi

<TOC/>

## Mengundang seseorang

<Steps>
<Step number={1} title="Undang ke organisasi">

Buka [Organisasi > Anggota](https://studio.intlayer.org/organization#members), masukkan emailnya di bawah **Undang anggota**, pilih peran, lalu klik **Undang**. Ia akan menerima email. Jika belum punya akun, akun dibuat untuk alamat tersebut.

Hanya admin organisasi yang bisa mengundang. Jumlah anggota bergantung pada [paket](https://studio.intlayer.org/pricing) Anda.

<StudioView page="organization#members" highlight="invite" />

</Step>
<Step number={2} title="Tambahkan ke proyek">

Pilih proyeknya, buka [Proyek > Anggota](https://studio.intlayer.org/projects#members), pilih orangnya di bawah **Tambah anggota**, pilih peran, lalu klik **Tambah**.

<StudioView page="projects#members" highlight="add" />

</Step>
</Steps>

## Peran organisasi

| Peran       | Dapat                                                                  |
| ----------- | ---------------------------------------------------------------------- |
| **Admin**   | Mengelola anggota, peran, penagihan, SSO, dan semua proyek             |
| **Anggota** | Menjadi bagian organisasi dan mengerjakan proyek tempat ia ditambahkan |

## Peran proyek

| Peran        | Dapat                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| **Admin**    | Mengelola pengaturan, anggota, kunci akses, dan seluruh konten proyek, termasuk kamus                                     |
| **Anggota**  | Membuat dan mengedit kamus, tag, dan record database, membaca analitik, mengubah feature flag, dan menjalankan eksperimen |
| **Peninjau** | Membaca konten dan analitik, serta mengedit terjemahan kamus dan record database, bukan bahasa sumbernya                  |

Admin organisasi memiliki hak admin proyek di setiap proyek, kecuali pada record database, yang memerlukan peran di proyek tersebut.

> Hanya admin yang dapat menghapus kamus dan tag.

## Mengubah peran

Buka daftar anggota organisasi atau proyek, lalu pilih peran lain di kolom **Peran**. Perubahan langsung tersimpan.

Anda juga bisa mengklik avatar anggota di header halaman organisasi atau proyek. Profilnya terbuka, dan admin dapat mengubah peran atau mengeluarkan anggota dari sana.

Organisasi dan proyek selalu memiliki minimal satu admin. Untuk mundur sebagai admin terakhir, naikkan peran orang lain terlebih dahulu.

<StudioView page="projects#members" highlight="role" />

## Membatasi anggota ke lingkungan atau bahasa tertentu

Misalnya, orang yang hanya mengerjakan versi bahasa Prancis dari konten Anda, atau kontraktor yang tidak boleh menyentuh production.

1. Buka [Proyek > Anggota](https://studio.intlayer.org/projects#members).
2. Klik **Konfigurasi akses** pada baris anggota tersebut. Admin proyek selalu memiliki akses penuh, sehingga tombolnya tidak ditampilkan untuk mereka.
3. Pilih **Batasi ke lingkungan tertentu** atau **Batasi ke lokal tertentu**, lalu centang yang boleh digunakan.
4. Klik **Simpan**.

Anggota yang dibatasi ke beberapa bahasa hanya mengedit terjemahan bahasa tersebut di kamus. Ia tidak bisa membuat kamus, menambah atau menghapus kolom, atau mengubah nilai yang dipakai bersama oleh semua bahasa. [Kunci akses](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/access_keys.md#memilih-hak-akses) miliknya tidak bisa menulis kamus.

Anggota yang tidak boleh memakai production akan membuka Studio pada lingkungan pertama yang bisa ia akses.

## Mengeluarkan anggota

- **Dari proyek**: klik **Hapus anggota** di [Proyek > Anggota](https://studio.intlayer.org/projects#members). Ia tetap berada di organisasi.
- **Dari organisasi**: klik **Hapus anggota** di [Organisasi > Anggota](https://studio.intlayer.org/organization#members), lalu tahan tombol untuk mengonfirmasi.
- **Dari profil**: klik avatar anggota di header halaman, lalu tahan **Hapus anggota**. Ini mengeluarkannya dari proyek atau organisasi yang sedang Anda lihat.

Kunci akses milik proyek, bukan milik orang. Jika anggota tersebut mengetahui client secret, [perbarui kuncinya](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/access_keys.md#memperbarui-kunci).

## Tautan berguna

- [Tempat menemukan semuanya di Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/navigation.md)
- [Kunci akses](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/access_keys.md)
- [Menyiapkan SSO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/organization.md#menyiapkan-sso)
