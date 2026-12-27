---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Kelola Organisasi Intlayer Studio: Paket, Penagihan, dan SSO"
description: "Ubah paket Intlayer Studio, temukan invoice, pantau kredit AI dan penyimpanan, siapkan SSO atau mailer khusus, dan hapus organisasi."
keywords:
  - Organisasi
  - Penagihan
  - Paket
  - Invoice
  - Kredit AI
  - SSO
  - SAML
  - OIDC
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - organization
author: aymericzip
---

# Kelola organisasi Intlayer Studio Anda

Organisasi mengelompokkan anggota, proyek, dan paket Anda. Hanya admin organisasi yang dapat mengubah pengaturannya.

**Di mana:** [https://studio.intlayer.org/organization](https://studio.intlayer.org/organization). Bagian-bagiannya muncul di sidebar saat Anda membuka halaman ini.

## Daftar isi

<TOC/>

## Membuat atau berpindah organisasi

Buka menu organisasi di bilah atas. Pilih organisasi lain, atau klik **Buat organisasi baru**. Nama seperti `my-company` menjadi **My Company**.

Untuk mengganti nama organisasi saat ini, buka [/organization#general](https://studio.intlayer.org/organization#general).

<StudioView page="organization#general" highlight="rename" />

## Mengubah paket dan menemukan invoice

**Di mana:** [/organization#plan](https://studio.intlayer.org/organization#plan)

- **Tingkatkan**: membuka [halaman harga](https://studio.intlayer.org/pricing).
- **Lihat tagihan**: menampilkan invoice dan metode pembayaran Anda. Muncul setelah Anda berlangganan.
- **Batalkan langganan**: mengakhiri langganan.

Instance self-hosted tidak memiliki paket, sehingga bagian ini hanya menampilkan kredit AI.

<StudioView page="organization#plan" highlight="upgrade" />

## Memantau kredit AI dan penyimpanan

- [/organization#plan](https://studio.intlayer.org/organization#plan): kredit yang terpakai bulan ini dan penyimpanan organisasi.
- [/projects#usage](https://studio.intlayer.org/projects#usage): penggunaan AI per hari. Admin organisasi dapat mengubahnya dari **Proyek** ke **Organisasi**. Lihat [Memantau penggunaan proyek](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/projects.md#memantau-penggunaan-proyek).
- **Penggunaan pribadi** menampilkan provider AI, model, dan API key proyek saat ini, setelah proyek memiliki key sendiri. Admin proyek dapat mengklik ikon pensil di samping **Model** untuk mengubahnya.
- Cincin di bilah atas menampilkan sisa yang tersedia.

Setelah semua kredit terpakai, fitur AI berhenti sampai reset bulanan. Untuk melanjutkan, tingkatkan paket Anda atau [gunakan API key AI sendiri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/projects.md#menyiapkan-ai-dan-auto-fill).

## Menyiapkan SSO

**Di mana:** [/organization#security](https://studio.intlayer.org/organization#security)

1. Aktifkan **Aktifkan SSO** dan pilih tipe provider: OIDC atau SAML.
2. Masukkan domain email perusahaan Anda. Pengguna dengan domain ini harus masuk dengan SSO.
3. Masukkan detail identity provider Anda: issuer URL, client ID, dan client secret untuk OIDC, atau entity ID, SSO URL, dan sertifikat untuk SAML.
4. Klik **Simpan Konfigurasi SSO**.

## Mengirim email dari provider Anda sendiri

**Di mana:** [/organization#email](https://studio.intlayer.org/organization#email)

Aktifkan **Gunakan mailer khusus** untuk mengirim undangan dan notifikasi melalui SMTP atau Resend, bukan mailer bawaan Intlayer.

## Menghapus organisasi

> [!WARNING]
> Tindakan ini tidak dapat dibatalkan. Akun para anggotanya tetap ada.

1. [Hapus semua proyek](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/projects.md#menghapus-proyek) milik organisasi terlebih dahulu. Organisasi yang masih memiliki proyek tidak bisa dihapus.
2. Buka [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone), klik **Hapus Organisasi**, lalu tahan tombol untuk mengonfirmasi.

<StudioView page="organization#danger-zone" highlight="delete" />

## Tautan berguna

- [Tempat menemukan semuanya di Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/navigation.md)
- [Anggota dan peran](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/members.md)
- [Self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md)
