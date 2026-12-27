---
createdAt: 2026-12-23
updatedAt: 2026-12-26
priority: 6
title: "Kunci akses: membuat dan mengelola kredensial Intlayer Studio"
description: "Buat kunci akses Intlayer Studio, dapatkan client ID dan client secret, pilih izinnya, lalu perbarui atau hapus kunci tersebut."
keywords:
  - Kunci akses
  - Client ID
  - Client secret
  - API key
  - Izin
  - Intlayer Studio
  - CLI
slugs:
  - doc
  - concept
  - studio
  - access-keys
author: aymericzip
---

# Kunci akses Intlayer Studio

Kunci akses terdiri dari **client ID** dan **client secret** yang menghubungkan aplikasi, CLI, atau CI Anda ke sebuah proyek Studio.

**Di mana:** [https://studio.intlayer.org/projects#access-keys](https://studio.intlayer.org/projects#access-keys), dengan proyek yang sudah dipilih.

## Daftar isi

<TOC/>

## Membuat kunci akses

> Cara tercepat: [`npx intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/login.md) membuka Studio dan memberi Anda kredensialnya.

Secara manual:

<Steps>
<Step number={1} title="Buka kunci akses">

Pilih proyek Anda, buka [Proyek > Kunci akses](https://studio.intlayer.org/projects#access-keys), lalu klik **Buat access key**.

<StudioView page="projects#access-keys" highlight="create" />

</Step>
<Step number={2} title="Beri nama dan tentukan batasnya">

- **Nama**: satu kunci per penggunaan (`local`, `ci`, `production`) memudahkan penanganan kebocoran.
- **Berakhir pada**: dari 1 hari hingga 3 tahun, tanggal kustom, atau tanpa kedaluwarsa.
- **Hak akses**: lihat [Memilih hak akses](#memilih-hak-akses).
- **Cakupan lingkungan** dan **Cakupan lokal**: membatasi kunci ke beberapa lingkungan atau bahasa. Masing-masing hanya muncul jika proyek memiliki lebih dari satu. Kunci yang dibatasi ke beberapa bahasa [tidak dapat menulis kamus](#memilih-hak-akses).
- **Alamat IP yang diizinkan** (opsional): lihat [Membatasi alamat IP](#membatasi-alamat-ip).

</Step>
<Step number={3} title="Salin kredensial">

Salin client ID dan client secret ke file `.env` Anda:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

</Step>
<Step number={4} title="Gunakan di konfigurasi Anda">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

</Step>
</Steps>

> [!WARNING]
> Client secret dapat memberi akses tulis ke konten Anda. Simpan di server, jangan pernah meng-commit-nya, dan jangan pernah mengeksposnya ke browser.

## Memilih hak akses

Anda hanya dapat memberi kunci hak akses yang Anda miliki sendiri.

Kunci yang dibatasi ke beberapa bahasa dapat membaca kamus tetapi tidak dapat menulisnya, karena `intlayer push` mengirim semua bahasa sekaligus. Ini juga berlaku untuk kunci milik anggota yang dibatasi ke beberapa bahasa.

| Kategori     | Hak akses        | Dicentang secara default | Diperlukan untuk                                                                                                                |
| ------------ | ---------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| Konten       | **Dictionaries** | Ya                       | Push dan pull kamus                                                                                                             |
| Database     | **Tabel**        | Tidak                    | Membaca atau push tabel [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_database.md) |
| Database     | **Rekaman**      | Tidak                    | Membaca atau menulis record                                                                                                     |
| Pengembangan | **Feature flag** | **Baca** dan **Tulis**   | Membaca dan push [feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/feature_flags.md)                 |
| Wawasan      | **Analitik**     | Tidak                    | Membaca analitik, misalnya dengan [server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)     |
| Pengaturan   | **Proyek**       | Ya                       | Push konfigurasi Anda                                                                                                           |

Kategori **Database**, **Pengembangan**, dan **Wawasan** mengikuti sidebar: jika bagian tersebut disembunyikan di sana, klik **Lihat opsi lainnya** untuk menampilkan hak aksesnya. Hak akses yang sudah dicentang dalam kategori tersembunyi tercantum di bawah tombol.

## Membatasi alamat IP

Batas ini opsional: secara default, kunci berfungsi dari semua alamat. Untuk mengaturnya, masukkan di **Alamat IP yang diizinkan** satu alamat IPv4 atau IPv6, atau satu rentang CIDR, per baris:

```text
203.0.113.7
198.51.100.0/24
2001:db8::/32
```

Permintaan dari alamat lain ditolak dengan error `ACCESS_KEY_IP_NOT_ALLOWED`, meskipun secret-nya valid.

- Gunakan untuk klien dengan alamat keluar yang tetap, seperti server produksi. Sebagian besar runner CI dan koneksi rumah berganti alamat.
- Jika server Anda juga memiliki alamat IPv6, tambahkan juga.
- Alamat ditentukan saat kunci dibuat. Untuk mengubahnya, buat kunci baru.
- Server MCP yang di-hosting memanggil Studio dari alamatnya sendiri, sehingga kunci yang dibatasi tidak berfungsi dengannya.

## Siapa yang dapat menggunakan kunci

Kunci bertindak sebagai anggota yang membuatnya. Hanya anggota itu yang dapat melihat client secret, memperbarui, atau menghapusnya. Anggota proyek lain, termasuk admin, melihat nama, hak akses, dan secret yang disamarkan.

## Memperbarui kunci

Klik **Segarkan** pada kunci untuk membuat client secret baru. Secret lama dan sesi yang dibuka dengannya langsung berhenti berfungsi, jadi perbarui setiap tempat yang memakainya. Client ID tidak berubah.

<StudioView page="projects#access-keys" highlight="refresh" />

## Menghapus kunci

Klik **Hapus** pada kunci, lalu tahan tombol untuk mengonfirmasi. Tindakan ini tidak dapat dibatalkan: aplikasi yang memakainya kehilangan akses ke Studio.

## Pertanyaan yang sering diajukan

<FAQ>

<Question title="Mengapa client secret disembunyikan dengan tanda bintang?">

Anggota lain yang membuat kunci tersebut, atau Anda tidak memiliki akses tulis ke proyek. Hanya pembuat kunci yang melihat secret lengkapnya. Buat kunci Anda sendiri.

</Question>
<Question title="Mengapa Buat access key dinonaktifkan?">

Anda memerlukan akses tulis ke proyek. Minta admin proyek mengubah peran Anda di [Proyek > Anggota](https://studio.intlayer.org/projects#members).

</Question>
<Question title="Mengapa intlayer push gagal dengan error izin?">

Kunci mungkin dibatasi ke beberapa bahasa, atau milik anggota yang dibatasi. Buat kunci tanpa batas bahasa dari akun yang memiliki akses ke semua bahasa.

</Question>
<Question title="Mengapa saya mendapat ACCESS_KEY_IP_NOT_ALLOWED?">

Kunci dibatasi ke beberapa alamat IP dan permintaan Anda berasal dari alamat lain. Periksa alamat keluar server Anda, lalu buat kunci yang mengizinkannya.

</Question>
<Question title="Secret saya bocor. Apa yang harus saya lakukan?">

Perbarui kunci, atau hapus jika sudah tidak dipakai, lalu perbarui variabel lingkungan Anda.

</Question>

</FAQ>

## Tautan berguna

- [Tempat menemukan semuanya di Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/navigation.md)
- [Anggota dan peran](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/studio/members.md)
- [`intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/login.md)
- [Konfigurasi autentikasi](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md#konfigurasi-auth-(auth)>)
