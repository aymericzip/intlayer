---
createdAt: 2026-12-13
updatedAt: 2026-12-23
priority: 8
title: "Intlayer Database: Tabel multibahasa dengan terjemahan AI"
description: "Simpan produk, artikel, dan konten pengguna dalam tabel bertipe yang dideklarasikan dengan Zod. Auto Fill menerjemahkan kolom multibahasa dan setiap pengguna bisa mengedit data miliknya dari browser atau aplikasi React Native."
keywords:
  - Basis data
  - Basis data multibahasa
  - Kolom yang dapat diterjemahkan
  - Auto Fill
  - Data milik pengguna
  - Pengujian A/B
  - Zod
  - Studio
  - Intlayer
slugs:
  - doc
  - concept
  - database
history:
  - version: 9.12.0
    date: 2026-12-13
    changes: "Versi awal"
author: aymericzip
---

# Intlayer Database

Intlayer Database menyimpan data aplikasi Anda (produk, artikel, halaman restoran) dalam tabel bertipe. [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/autoFill.md) menerjemahkan kolom multibahasa. Deklarasikan tabel dengan Zod di `intlayer.config.ts`, gunakan klien `@intlayer/db` untuk membaca dan menulis data, lalu edit data di [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md).

> Intlayer Database masih dalam tahap pratinjau. `@intlayer/db` baru dirilis sebagai versi canary 10.0.0 dan API-nya masih dapat berubah.

## Daftar isi

<TOC />

<StudioView page="database" />

## Mengapa menggunakan Intlayer Database?

<AccordionGroup>
<Accordion header="Kelola konten dan data di satu tempat">

Teks antarmuka dideklarasikan di dalam kode sebagai [kamus](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md). Data seperti produk, artikel, dan postingan pengguna berubah setiap hari sehingga kurang cocok disimpan dalam kode. Biasanya data tersebut disimpan di Studio kedua atau basis data sendiri dengan alur penerjemahan tersendiri.

Dengan Intlayer Database, keduanya berada dalam satu proyek dan menggunakan locale, Studio, Auto Fill, serta kunci akses yang sama.

</Accordion>
<Accordion header="Terjemahan otomatis">

Tulis satu baris data dalam satu bahasa. Beberapa detik kemudian, Auto Fill menerjemahkan kolom multibahasa ke locale lain dalam proyek tanpa perlu memanggil API terjemahan. Terjemahan yang Anda tulis sendiri tetap dipertahankan. Jika teks sumber berubah, sistem menerjemahkannya kembali.

</Accordion>
<Accordion header="Contoh penggunaan">

- Pada halaman produk, penjual menulis deskripsi dalam bahasa Prancis dan pelanggan membacanya dalam bahasa Inggris, Spanyol, atau Jerman.
- Di forum komunitas seperti Reddit, setiap postingan dan komentar muncul dalam bahasa pengunjung.
- Untuk artikel dan halaman promosi, editor menulis dalam satu bahasa dan menerbitkannya dalam semua locale.
- Pengguna dapat membuat profil restoran, iklan properti sewaan, atau lowongan pekerjaan dari situs web atau aplikasi React Native Anda (lihat [Data milik pengguna](#data-milik-pengguna)).

</Accordion>
</AccordionGroup>

## Kamus atau tabel?

| Pilihan                                                                                           | Kegunaan                                                                                                 |
| ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| [Kamus](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md) | Teks antarmuka yang dideklarasikan di dekat komponen                                                     |
| Tabel                                                                                             | Data yang dibuat, ditampilkan dalam daftar, dan diedit secara massal seperti produk, artikel, dan ulasan |

Setiap baris memiliki ID. Gunakan `list` untuk memfilter, mengurutkan, dan membagi hasil ke dalam halaman. Untuk membaca tabel, gunakan `db.<table>` sebagai pengganti `useIntlayer`.

## Penyiapan

<Steps>
<Step number={1} title="Instal paket">

```bash packageManager="npm"
npm install @intlayer/db zod
```

```bash packageManager="pnpm"
pnpm add @intlayer/db zod
```

```bash packageManager="yarn"
yarn add @intlayer/db zod
```

```bash packageManager="bun"
bun add @intlayer/db zod
```

</Step>
<Step number={2} title="Deklarasikan tabel">

Definisikan struktur data di `schemas`. Cantumkan skema yang akan dijadikan tabel beserta opsinya di `database.tables`.

```ts fileName="intlayer.config.ts"
import { id, translatable } from "@intlayer/db/schema";
import { type IntlayerConfig, Locales } from "intlayer";
import { z } from "zod";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  schemas: {
    author: z.object({
      name: z.string().max(80),
      bio: translatable(z.string().max(500)),
    }),
    blogPost: z.object({
      slug: z.string().regex(/^[a-z0-9-]+$/),
      title: translatable(z.string().max(120)),
      content: translatable(z.string(), { format: "markdown" }),
      authorId: id("author"),
      publishedAt: z.date(),
    }),
  },
  database: {
    tables: {
      author: { autoFill: true },
      blogPost: {
        autoFill: true,
        publicRead: true,
        indexes: [{ fields: ["slug"], unique: true }, ["publishedAt"]],
        relations: { author: { field: "authorId" } },
      },
    },
  },
};

export default config;
```

</Step>
<Step number={3} title="Atur kunci akses">

Buat kunci akses di [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) lalu tambahkan ke berkas `.env`.

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

Simpan kunci rahasia di server. Browser hanya menerima `clientId` yang bersifat publik.

</Step>
<Step number={4} title="Kirim tabel">

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="bun"
bun intlayer config push
```

Tambahkan `--dry-run` untuk meninjau perubahan tanpa menerapkannya. Setiap lingkungan Studio memiliki tabel dan data sendiri.

</Step>
<Step number={5} title="Buat klien">

```ts fileName="src/db.ts"
import { createDB } from "@intlayer/db";

export const db = createDB();
```

Impor berkas ini di server, browser, dan React Native. Tipe `db.<table>` ditentukan berdasarkan konfigurasi Anda.

</Step>
</Steps>

## Deklarasi tabel

- Nama tabel adalah kuncinya di `schemas`. Nama diawali satu huruf, diikuti maksimal 63 karakter berupa huruf, angka, atau `_`.
- Akar skema tabel berupa `z.object`. Nama kolom tidak boleh diawali `_` atau mengandung `.` maupun `$`.
- Tipe yang didukung meliputi `string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, `object` bertingkat, `optional`, `nullable`, `default`, serta `id()` dan `translatable()`.
- Backend tidak memeriksa `refine` dan `transform`. Hanya klien server yang dibuat dengan `createDB({ schemas })` yang memeriksanya.
- Tambahkan `.describe('…')` pada skema atau kolom untuk memberi konteks kepada AI yang menerjemahkannya.

Berikut opsi tabel di `database.tables`.

| Opsi         | Nilai bawaan | Fungsi                                                                                                                                                                        |
| ------------ | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | Tidak ada    | `['price']` atau `{ fields: ['slug'], unique: true }`. Indeks unik pada kolom yang dapat diterjemahkan berlaku per locale.                                                    |
| `autoFill`   | `false`      | Menerjemahkan kolom multibahasa setelah setiap penulisan. Menerima `{ locales, mode, overwriteManual }` dengan nilai `mode` berupa `'complete'` atau `'review'`.              |
| `publicRead` | `false`      | Nilai `true` mengizinkan browser membaca tabel. Gunakan `{ where, fields }` untuk membatasi baris dan kolom yang terlihat. Lihat [Data milik pengguna](#data-milik-pengguna). |
| `owner`      | Tidak ada    | Mengizinkan pengguna mengedit data miliknya dari browser. Lihat [Data milik pengguna](#data-milik-pengguna).                                                                  |
| `relations`  | Tidak ada    | Relasi bernama yang dapat dimuat dengan `include`. Lihat [Relasi](#relasi).                                                                                                   |
| `variants`   | `false`      | Mengizinkan varian baris data. Lihat [Varian baris data](#varian-baris-data).                                                                                                 |

## Membaca data

```ts
const post = await db.blogPost.get(postId, { locale: "fr" }); // null when not found

const { items, cursor } = await db.blogPost.list({
  where: { publishedAt: { gte: new Date("2026-01-01") } },
  orderBy: { publishedAt: "desc" },
  limit: 20,
  cursor: previousCursor,
  locale: "fr",
  select: ["slug", "title"],
});
```

- `select` hanya mengembalikan kolom yang ditentukan dan tipe hasilnya menyesuaikan pilihan tersebut.
- Nilai bawaan `limit` adalah 20 dan batasnya 100. Pada halaman terakhir, `cursor` bernilai `null`.
- Setiap baris memiliki `_id`, `_createdAt`, dan `_updatedAt`.

Operator filter meliputi `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (tidak membedakan huruf besar dan kecil), `has` (array memuat nilai tersebut), `and`, dan `or`.

```ts
where: {
  title: { contains: 'intlayer' }, // translatable: searched in `locale`
  or: [{ slug: 'hello' }, { slug: 'welcome' }],
}
```

Gunakan `normalizeId` untuk mengubah string dari sumber yang belum tepercaya, seperti parameter URL, menjadi ID. Untuk menentukan tipe baris data dalam komponen, gunakan `TableRecord`.

```tsx
import type { TableRecord } from "@intlayer/db";

const postId = db.blogPost.normalizeId(searchParams.get("post")); // Id<'blogPost'> | null

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

## Menulis data

```ts
const postId = await db.blogPost.insert(
  {
    slug: "hello-world",
    title: "Hello world",
    content: "# Hello",
    authorId,
    publishedAt: new Date(),
  },
  { locale: "en" } // applies to the translatable fields only
);

await db.blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await db.blogPost.delete(postId);
```

- `insertMany` menyisipkan beberapa baris dalam satu permintaan.
- `update` mengembalikan baris yang telah diperbarui. Sertakan `expectedUpdatedAt` agar pembaruan ditolak jika orang lain sudah mengubah baris tersebut sejak Anda membacanya.

`db.batch` menjalankan hingga 500 operasi penulisan dalam satu transaksi. Operasi berikutnya dalam batch yang sama dapat menggunakan `id` hasil penyisipan.

```ts
const authorInsert = db.author.insertOperation(
  { name: "Ada", bio: "Writes about i18n." },
  { locale: "en" }
);

await db.batch([
  authorInsert,
  db.blogPost.insertOperation(
    {
      slug: "first-post",
      title: "First post",
      content: "…",
      authorId: authorInsert.id,
      publishedAt: new Date(),
    },
    { locale: "en" }
  ),
]);
```

## Server dan browser

`createDB()` memiliki API yang sama di semua lingkungan. Operasi yang diizinkan bergantung pada tempat kode dijalankan.

|                      | Server (Node, Bun, edge, komponen server) | Browser dan React Native                                              |
| -------------------- | ----------------------------------------- | --------------------------------------------------------------------- |
| Baca                 | Semua tabel                               | Tabel dengan `publicRead` serta data milik pengguna yang sedang masuk |
| Tulis                | Semua tabel                               | Data milik pengguna yang sedang masuk pada tabel dengan `owner`       |
| Metode varian        | Ya                                        | Tidak, operasi gagal dengan kesalahan `SERVER_ONLY`                   |
| `functions.<name>()` | Menjalankan handler                       | Memanggil endpoint Anda                                               |

Penulisan lain dari browser gagal dengan kesalahan `SERVER_ONLY` sebelum permintaan dikirim. Saat melakukan rendering di sisi server, baca tabel privat di loader, komponen server, atau rute API lalu teruskan datanya melalui props.

Berikut opsi `createDB`.

| Opsi                       | Fungsi                                                                                                               |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `variant`                  | Varian bawaan untuk setiap pembacaan (lihat [Varian baris data](#varian-baris-data))                                 |
| `schemas`                  | Skema Zod Anda. Penulisan dari server divalidasi secara lokal terlebih dahulu, termasuk `refine` dan `transform`     |
| `auth`                     | Pengguna yang sedang masuk, diperoleh dari `createEndUserAuth()` (lihat [Data milik pengguna](#data-milik-pengguna)) |
| `backendURL`               | URL backend, secara bawaan menggunakan `studio.backendURL`                                                           |
| `clientId`, `clientSecret` | Kunci akses, secara bawaan menggunakan `auth.clientId` dan `INTLAYER_CLIENT_SECRET`                                  |

## Data milik pengguna

Jika setiap baris memiliki satu pemilik, seperti halaman restoran, profil, atau iklan, Anda dapat mengizinkan pengguna membuat, mengedit, dan menghapus data mereka sendiri dari situs web dan aplikasi React Native tanpa membuat API sendiri.

Penyedia autentikasi menangani proses masuk pengguna dan Intlayer memverifikasi token yang diterbitkannya. Anda dapat memakai penyedia apa pun yang menandatangani JWT dengan `RS256`, `ES256`, atau `EdDSA` dan menerbitkan kunci publiknya. Contohnya Better Auth dengan plugin `jwt`, Clerk, Firebase Auth, Supabase Auth, dan Auth0. Nilai `sub` dalam token adalah ID pengguna.

<Steps>
<Step number={1} title="Hubungkan penyedia autentikasi">

```ts fileName="intlayer.config.ts"
database: {
  auth: {
    jwt: {
      jwksURL: 'https://my-app.com/api/auth/jwks', // public keys of your provider
      issuer: 'https://my-app.com', // `iss` of the tokens
      audience: 'intlayer', // `aud` of the tokens
    },
  },
},
```

`issuer` dan `audience` harus sama persis dengan nilai dalam token. Saat beralih penyedia, Anda juga bisa memberikan array ke `jwt`.

</Step>
<Step number={2} title="Tentukan pemilik setiap baris">

```ts fileName="intlayer.config.ts"
schemas: {
  restaurant: z.object({
    name: z.string().max(80),
    description: translatable(z.string().max(2000)),
    city: z.string().max(80),
    ownerId: z.string(),
    status: z.enum(['draft', 'published']).default('draft'),
  }),
},
database: {
  tables: {
    restaurant: {
      autoFill: true,
      indexes: [['ownerId'], ['status']],
      // Visitors see the published restaurants, without ownerId and status
      publicRead: {
        where: { status: 'published' },
        fields: ['name', 'description', 'city'],
      },
      owner: {
        field: 'ownerId',
        allow: ['read', 'insert', 'update', 'delete'],
        writableFields: ['name', 'description', 'city'],
      },
    },
  },
},
```

- `field` adalah kolom `z.string()` berindeks yang menyimpan ID pengguna.
- `writableFields` mencantumkan kolom yang boleh ditulis pengguna. Hanya server yang dapat menulis kolom lainnya (`ownerId` dan `status`), misalnya melalui `mutation` yang menerbitkan halaman restoran setelah moderasi.

</Step>
<Step number={3} title="Teruskan token pengguna ke klien">

```ts fileName="src/db.ts"
import { createDB, createEndUserAuth } from "@intlayer/db";

export const db = createDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT of the signed-in user, or null
  }),
});
```

Klien menyimpan token hingga kedaluwarsa. Di server, `auth` diabaikan karena kunci akses sudah memiliki semua izin.

</Step>
</Steps>

```ts
// Visitors: published restaurants, public fields only
const { items } = await db.restaurant.list({ locale: "es" });

// The signed-in user: their restaurants, every field
const myRestaurants = await db.restaurant.list({
  where: { ownerId: userId },
});

const restaurantId = await db.restaurant.insert(
  { name: "Casa Pepe", description: "Tapas", city: "Madrid" },
  { locale: "es" } // Auto Fill translates the description
);

await db.restaurant.update(restaurantId, { description: "Tapas y vinos" });
```

- `ownerId` diambil dari token saat baris disisipkan dan tidak pernah berubah.
- Operasi apa pun pada baris milik pengguna lain akan mengembalikan `RECORD_NOT_FOUND`.
- Menulis ke kolom di luar `writableFields` akan gagal dengan kesalahan `PERMISSION_DENIED`.
- Saat membaca data publik, `where` dan `orderBy` hanya boleh menggunakan kolom publik.
- Jika layanan autentikasi tidak tersedia, token yang sudah diterbitkan tetap berlaku hingga kedaluwarsa, paling lama 24 jam.

## Kolom multibahasa dan Auto Fill

Secara bawaan, setiap kolom memiliki satu nilai yang sama untuk semua locale. Bungkus kolom dengan `translatable()` untuk menyimpan satu nilai per locale dan membiarkan Auto Fill menerjemahkannya. Slug, harga, dan tanggal tidak dikirim ke AI sehingga tidak menghabiskan kredit AI.

```ts
title: translatable(z.string().max(120)),
content: translatable(z.string(), { format: 'markdown' }),
slug: translatable(z.string().regex(/^[a-z0-9-]+$/), { autoFill: false }),
```

| Opsi `translatable()`                                       | Fungsi                                                                              |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `format` dapat berupa `'text'`, `'markdown'`, atau `'html'` | Menentukan editor dalam Studio dan instruksi untuk AI                               |
| `autoFill: false`                                           | Satu nilai per locale yang hanya diisi secara manual, misalnya slug yang dilokalkan |

Jika `locale` ditentukan, kolom yang dapat diterjemahkan bertipe `string`. Jika dihilangkan, hasilnya berupa objek dengan satu nilai per locale.

```ts
// Hand-written translations, in one write
await db.tag.insert({ label: { en: "Database", fr: "Base de données" } });

// Every locale of the title
const post = await db.blogPost.get(postId, { select: ["title"] });
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde', es: '…' }
```

- String yang ditulis dengan `locale` menjadi nilai sumber. Jika `autoFill` diaktifkan pada tabel, terjemahan untuk locale lain tersedia beberapa detik kemudian.
- Nilai yang ditulis dalam locale lain dianggap sebagai terjemahan manual. Auto Fill hanya akan menimpanya jika tabel menggunakan `overwriteManual: true`.
- Saat sumber berubah, Auto Fill memperbarui terjemahan otomatis dan menandai terjemahan manual sebagai `stale`.
- Jika pembacaan dengan `locale` tidak menemukan nilai, sistem mencoba `fallbackLocale`, lalu locale bawaan, kemudian locale sumber.

Sertakan `withTranslationStatus: true` untuk memperoleh status setiap kolom yang dapat diterjemahkan di `_translation`. Statusnya dapat berupa `source`, `manual`, `auto`, `pending`, `stale` (sumber sudah berubah), `failed`, atau `missing`.

## Relasi

`id('table')` mendeklarasikan referensi ke baris di tabel lain atau tabel yang sama. Setiap penulisan memeriksa keberadaan baris yang dirujuk.

```ts
schemas: {
  tag: z.object({ label: translatable(z.string().max(40)) }),
  blogPost: z.object({
    title: translatable(z.string().max(120)),
    authorId: id('author'), // many to one
    tagIds: z.array(id('tag', { onDelete: 'unlink' })).max(20), // many to many
  }),
  comment: z.object({
    postId: id('blogPost', { onDelete: 'cascade' }),
    body: z.string().max(2000),
    authorId: z.string(), // user id of your auth
  }),
},
database: {
  tables: {
    tag: {},
    comment: {},
    blogPost: {
      relations: {
        author: { field: 'authorId' }, // direct
        tags: { field: 'tagIds' }, // direct, an array
        comments: { table: 'comment', field: 'postId' }, // inverse
      },
    },
  },
},
```

Saat baris yang dirujuk dihapus, aturan `onDelete` berlaku.

| `onDelete`            | Fungsi                                                   |
| --------------------- | -------------------------------------------------------- |
| `'restrict'` (bawaan) | Penghapusan gagal selama masih ada baris yang merujuknya |
| `'cascade'`           | Semua baris yang merujuknya ikut dihapus                 |
| `'unlink'`            | Kolom opsional dihapus atau ID dikeluarkan dari array    |

`include` memuat relasi dalam permintaan yang sama dengan locale dan varian yang sama.

```ts
const post = await db.blogPost.get(postId, {
  locale: "fr",
  include: {
    author: { select: ["name"] },
    tags: true,
    comments: { orderBy: { _createdAt: "desc" }, limit: 10 },
  },
});

post?.author?.name;
post?.comments.items; // 10 comments, post.comments.cursor for the next ones
```

- Untuk relasi terbalik, `get` mengembalikan satu halaman `{ items, cursor }`. Gunakan `{ count: true }` saat memanggil `list` untuk memperoleh jumlah baris.
- Setiap permintaan mendukung hingga 5 relasi dengan kedalaman 2 tingkat.
- Di browser, tabel yang dimuat bersama juga harus dapat dibaca (`publicRead` atau `owner`).

## Varian baris data

Seperti [varian kamus](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/variants.md), sebuah baris dapat memiliki varian yang mengganti beberapa kolomnya. Varian paling sering dipakai untuk pengujian A/B pada judul atau deskripsi.

```ts fileName="intlayer.config.ts"
database: {
  tables: {
    blogPost: { variants: { names: ['short_title'] } },
  },
},
```

```ts
// Group B only overrides the title. Auto Fill translates it.
await db.blogPost.upsertVariant(
  postId,
  "short_title",
  { title: "Intlayer in 5 minutes" },
  { locale: "en" }
);

// Your app picks the group of the visitor: a cookie, a feature flag
const post = await db.blogPost.get(postId, { locale: "fr", variant: group }); // 'default' or 'short_title'
```

- Varian hanya menyimpan kolom yang diganti. Kolom lainnya diambil dari baris asli.
- Jika varian yang diminta tidak tersedia, sistem mengembalikan baris asli.
- `variant` juga menerima objek (`{ tenant: 'school1' }`) atau daftar menurut urutan preferensi (`['black_friday', 'short_title']`). Untuk menulis varian berbentuk objek, atur `variants: { objects: true }`.
- `createDB({ variant: { blogPost: 'short_title' } })` menetapkan varian bawaan untuk setiap pembacaan.

Untuk mengakhiri pengujian, gunakan `promoteVariant(postId, 'short_title')` untuk mempertahankan pemenangnya atau `deleteVariant` untuk menghapus varian.

## Fungsi query dan mutation

`query` dan `mutation` membungkus logika server dengan argumen yang divalidasi oleh Zod. Deklarasikan dalam satu modul lalu cantumkan modul tersebut di konfigurasi:

```ts fileName="intlayer.config.ts"
database: {
  functions: "./src/db/functions.ts",
  tables: { /* … */ },
},
```

```ts fileName="src/db/functions.ts"
import { DatabaseError, mutation } from "@intlayer/db";
import { id } from "@intlayer/db/schema";
import { z } from "zod";

export const addComment = mutation({
  validation: {
    postId: id("blogPost"),
    body: z.string().min(1).max(2000),
  },
  handler: async ({ db, request }, { postId, body }) => {
    const user = await getAppUser(request); // your own auth
    if (!user) throw new DatabaseError("UNAUTHORIZED");

    return db.comment.insert({ postId, body, authorId: user.id });
  },
});
```

Panggil dengan cara yang sama di mana saja: komponen server, rute API, komponen klien, dan React Native:

```ts
import { functions } from "@intlayer/db";

await functions.addComment({ postId, body: "Great post!" }, { locale: "en" });
```

- Di server, handler berjalan di dalam proses. Di browser dan React Native, pemanggilan berupa `POST` ke aplikasi Anda: handler, skema Zod, dan impornya tidak pernah masuk ke bundle klien.
- `intlayer build` membuat tipe `functions` dari modul Anda.
- Handler menerima `{ db, locale, request }`. Di server, sertakan `request` dalam opsi pemanggilan untuk memeriksa sesi Anda sendiri.
- Handler `query` menerima klien tanpa akses tulis. Gunakan `db.batch` untuk penulisan atomik.

Layani pemanggilan dari browser melalui satu endpoint:

```ts fileName="app/api/intlayer-db/route.ts"
import { createDBHandler } from "@intlayer/db/handler";

export const POST = createDBHandler();
```

- Siapa pun dapat memanggil fungsi ini, jadi periksa sesi di dalam handler.
- React Native tidak memiliki origin halaman. Atur endpoint satu kali: `configureDBFunctions({ url: "https://myapp.com/api/intlayer-db", headers: async () => ({ Authorization: `Bearer ${token}` }) })`.
- Di server, pemanggilan mengembalikan nilai dari handler apa adanya. Dari browser, nilainya melewati JSON: `Date` diterima sebagai string.
- Mengimpor `src/db/functions.ts` itu sendiri dari kode klien gagal dengan `SERVER_ONLY`, sehingga handler tidak ikut terkirim ke klien tanpa disadari.

## Perubahan skema dan migrasi

`intlayer config push` membandingkan setiap tabel dengan versi yang terakhir dikirim.

- Tabel baru, kolom opsional baru, kolom dengan `default`, dan pelonggaran batasan langsung diterapkan.
- Saat kolom diubah menjadi `translatable`, nilai sebelumnya dipertahankan sebagai nilai locale bawaan.
- Tabel yang dikeluarkan dari konfigurasi diarsipkan dan tidak pernah dihapus.
- Perubahan lain seperti penambahan kolom wajib atau perubahan tipe hanya diterapkan jika semua baris tetap lolos validasi. Jika tidak, Anda akan diminta melakukan migrasi saat mengirim perubahan.

Berkas migrasi berada di `db/migrations` dan disertakan dalam commit bersama kode Anda.

```ts fileName="db/migrations/20261213_rename_published_at.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "publishedAt is renamed publishedOn",
  steps: [transform.rename("publishedAt", "publishedOn")],
});
```

Langkah yang tersedia meliputi `rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum`, dan `drop`. Jika perubahan memerlukan kode khusus, tulis fungsi `up: (record) => newRecord` sebagai pengganti `steps`.

## Pertanyaan umum

<FAQ>

<Question title="Di mana tabel disimpan? Bisakah saya memakai basis data sendiri?">

Backend Intlayer menyimpan tabel di cloud Intlayer atau di server Anda jika Anda [menjalankan Intlayer di server sendiri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md). Dukungan untuk menghubungkan basis data SQL sendiri (PostgreSQL, MySQL, SQLite) masih direncanakan.

</Question>
<Question title="Berapa biaya penerjemahan?">

Auto Fill memakai kredit AI dari paket Anda. Hanya kolom yang dibungkus `translatable()` yang dikirim ke AI sehingga slug, harga, dan tanggal tidak dikenai biaya. Untuk menghemat biaya, batasi locale tujuan dengan `autoFill: { locales }` atau tetapkan `autoFill: false` pada kolom yang diterjemahkan secara manual. Jika menjalankan Intlayer di server sendiri, gunakan kunci AI Anda sendiri.

</Question>
<Question title="Berapa banyak data yang dapat disimpan?">

Kuota bergantung pada paket dan dipakai bersama oleh semua proyek dan lingkungan dalam organisasi Anda. Paket gratis menyediakan 100 MB, Premium 500 MB, sedangkan Enterprise dan instalasi di server sendiri tidak dibatasi. Artikel 10 KB dalam 5 bahasa memerlukan sekitar 50 KB, jadi 100 MB dapat menampung sekitar 2.000 artikel.

</Question>
<Question title="Apakah Intlayer menangani login pengguna?">

Tidak. Penyedia autentikasi menangani login dan Intlayer memverifikasi token yang diterbitkannya. Lihat [Data milik pengguna](#data-milik-pengguna).

</Question>
<Question title="Bisakah beberapa pengguna mengedit baris yang sama?">

Tidak dari browser karena setiap baris hanya punya satu pemilik. Untuk penyuntingan bersama, kuota, atau aturan lain, tulis `mutation` dan panggil dari server yang kunci aksesnya bisa menulis ke semua baris.

</Question>
<Question title="Bagaimana cara meninjau kiriman pengguna sebelum diterbitkan?">

Kecualikan kolom `status` dari `writableFields` lalu gunakan kolom itu untuk memfilter `publicRead` seperti pada [contoh restoran](#data-milik-pengguna). Baris baru tidak terlihat oleh pengunjung hingga server menetapkan `status: 'published'`.

</Question>
<Question title="Bisakah saya memfilter berdasarkan kolom tabel terkait?">

Tidak. Lakukan dua kali pembacaan. Ambil ID dari tabel terkait terlebih dahulu, lalu gunakan `in` untuk memfilter hasil.

```ts
const { items: authors } = await db.author.list({ where: { name: "Ada" } });

const { items: posts } = await db.blogPost.list({
  where: { authorId: { in: authors.map((author) => author._id) } },
});
```

</Question>
<Question title="Apakah pembaruan waktu nyata, pencarian teks lengkap, dan agregasi didukung?">

Tidak. `contains` mencari substring tanpa membedakan huruf besar dan kecil, sedangkan `{ count: true }` menghitung jumlah baris dalam relasi terbalik.

</Question>
<Question title="Apa saja batas permintaan?">

- Maksimal 100 baris per halaman, dengan nilai bawaan 20.
- 500 operasi per batch.
- 5 relasi per permintaan dengan kedalaman 2 tingkat.

</Question>
<Question title="Apakah @intlayer/db memperbesar bundle browser?">

Pengaruhnya kecil. Ukuran klien browser kurang dari 3 KB setelah dikompresi dengan gzip. Dengan `createEndUserAuth`, kode untuk menulis data baru diunduh saat penulisan pertama.

</Question>

</FAQ>
