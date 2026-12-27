---
createdAt: 2026-06-12
updatedAt: 2026-12-26
priority: 8
title: "Kamus dinamis: koleksi dan varian"
description: Ikhtisar fitur kamus dinamis Intlayer, koleksi dan varian, untuk membangun konten i18n yang fleksibel dan digerakkan saat runtime.
keywords:
  - Kamus dinamis
  - Koleksi
  - Varian
  - Intlayer
  - Internasionalisasi
slugs:
  - doc
  - concept
  - dynamic-dictionaries
history:
  - version: 9.10.0
    date: 2026-12-07
    changes: "Menambahkan optimasi build dan perilaku pemuatan"
  - version: 9.1.0
    date: 2026-06-26
    changes: "Menggabungkan record dinamis ke dalam varian, `variant` kini menerima string atau objek"
  - version: 9.0.0
    date: 2026-06-12
    changes: "Rilis fitur kamus dinamis"
author: aymericzip
---

# Kamus dinamis

Dua field metadata tingkat atas memungkinkan satu key menampung lebih dari satu kamus statis. Deklarasikan di file konten, tanpa fungsi pembungkus.

| Fitur                                                                                                        | Field metadata                            | Selektor di `useIntlayer`                         |
| ------------------------------------------------------------------------------------------------------------ | ----------------------------------------- | ------------------------------------------------- |
| [Koleksi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/collections.md) | `item: N`                                 | `{ item: N }`                                     |
| [Varian](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/variants.md)     | `variant: "name"` _atau_ `variant: { … }` | `{ variant: "name" }` _atau_ `{ variant: { … } }` |

Keduanya bisa digabung dengan argumen locale dan mendukung lazy loading lewat `importMode`.

## Kapan menggunakan yang mana

- **Koleksi**: daftar item terurut yang dikelola dalam file terpisah (entri FAQ, posting blog, produk).
- **Varian**: alternatif konten bernama atau terstruktur:
  - varian **string** untuk pengujian A/B, banner musiman, atau feature flag;
  - varian **objek** untuk record Studio, konten khusus pengguna, atau konten apa pun yang dialamatkan oleh sekumpulan field ("record dinamis" sebelumnya).

> Field `meta` lama untuk konten berkunci record kini menjadi bagian dari `variant`: berikan **objek** ke `variant`.

## Disambiguasi selektor

Sebuah key bisa mendeklarasikan keduanya (mis. koleksi yang tiap itemnya punya varian). Urutan resolusinya:

```
variant → item
```

Jadi `{ variant: "promo" }` pada kunci variant × item mengembalikan semua item promo sebagai array, dan menambahkan `{ item: 2 }` mempersempitnya menjadi satu entri.

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bisakah beberapa content file berbagi dictionary key yang sama?">

Bisa. File biasa dengan `key` yang sama digabung menjadi satu dictionary, dan `priority` menentukan nilai mana yang menang saat konflik. Menambahkan `item` atau `variant` justru menjaga file tetap terpisah: `item` membangun daftar yang Anda baca utuh atau satu entri pada satu waktu, dan `variant` menyediakan alternatif yang salah satunya dipilih.

</Question>

<Question title="Bagaimana cara memuat konten terjemahan berdasarkan database ID di React atau Next.js?">

Kedua field bisa dipakai. Gunakan `item: "<record id>"` ketika record membentuk daftar, seperti produk atau post, dan baca satu dengan `useIntlayer("products", { item: id })`. Gunakan `variant` objek ketika beberapa field mengidentifikasi sebuah entri, seperti `{ id, userId }`. ID yang tidak dikenal mengembalikan `null`. Lihat [collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/collections.md).

</Question>

</FAQ>
