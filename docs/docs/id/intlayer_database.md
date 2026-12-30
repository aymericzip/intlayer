---
createdAt: 2026-12-13
updatedAt: 2026-12-30
priority: 8
title: "Intlayer Database: Tabel multibahasa dengan terjemahan AI"
description: "Simpan artikel, produk, dan komentar dalam tabel bertipe yang dideklarasikan dengan zod. Auto Fill menerjemahkannya, dan pengguna Anda bisa menulis data mereka sendiri dari browser atau aplikasi React Native."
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
  - version: 10.0.0
    date: 2026-12-13
    changes: "Versi awal"
author: aymericzip
---

# Intlayer Database

Intlayer Database menyimpan konten yang berubah setiap hari: artikel, produk, komentar. Anda menulis data dalam satu bahasa, lalu [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/autoFill.md) menerjemahkannya ke bahasa lain.

Contoh lengkap, dari tabel sampai komentar:

- [Membuat blog multibahasa dengan komentar di Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/multilingual_blog_nextjs.md)

> `@intlayer/db` masih dalam pratinjau: hanya diterbitkan sebagai canary 10.0.0, dan API-nya masih bisa berubah.

## Daftar Isi

<TOC />

## Kamus atau tabel?

Teks tombol disimpan dalam [kamus](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md), di samping komponen Anda. Artikel blog disimpan dalam tabel: artikel punya id, dan Anda bisa memfilter, mengurutkan, serta mengeditnya secara massal.

## Memulai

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
<Step number={2} title="Atur kunci akses">

Buat kunci akses di [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) dan tambahkan ke `.env`:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

Secret tetap berada di server. Browser hanya menerima `clientId`, yang bersifat publik.

</Step>
<Step number={3} title="Deklarasikan tabel artikel">

`schemas` mendeskripsikan artikel, `database.tables` menyimpannya:

```ts fileName="intlayer.config.ts"
import { translatable } from "@intlayer/db/schema";
import { type IntlayerConfig, Locales } from "intlayer";
import { z } from "zod";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    applicationURL: process.env.APPLICATION_URL, // e.g. https://my-app.com
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  schemas: {
    blogPost: z.object({
      slug: z.string().regex(/^[a-z0-9-]+$/),
      title: translatable(z.string().max(120)),
      content: translatable(z.string(), { format: "markdown" }),
    }),
  },
  database: {
    tables: {
      blogPost: {
        autoFill: true, // translates the `translatable()` fields
        publicRead: true, // lets the browser read the posts
        indexes: [{ fields: ["slug"], unique: true }],
      },
    },
  },
};

export default config;
```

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

</Step>
<Step number={5} title="Tulis artikel di Studio">

Buka halaman **Database** di [Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md) dan tambahkan artikel dalam bahasa Inggris. Bahasa lain menyusul beberapa detik kemudian.

<StudioView page="database" />

</Step>
<Step number={6} title="Tampilkan artikel">

Setiap tabel adalah export dari `@intlayer/db`, dengan tipe dari konfigurasi Anda:

<Tabs group="framework">
  <Tab label="Next.js" value="nextjs">

```tsx fileName="src/app/[locale]/blog/page.tsx"
import { blogPost } from "@intlayer/db";

const BlogPage = async ({
  params,
}: {
  params: Promise<{ locale: string }>;
}) => {
  const { locale } = await params;
  const { items } = await blogPost.list({ locale });

  return (
    <ul>
      {items.map(({ _id, title }) => (
        <li key={_id}>{title}</li>
      ))}
    </ul>
  );
};

export default BlogPage;
```

  </Tab>
  <Tab label="React" value="react">

```tsx fileName="src/blog/BlogPosts.tsx"
import { blogPost } from "@intlayer/db";
import { useQuery } from "@tanstack/react-query";
import { useLocale } from "react-intlayer";

export const BlogPosts = () => {
  const { locale } = useLocale();
  const { data } = useQuery({
    queryKey: ["blogPost", locale],
    queryFn: () => blogPost.list({ locale }),
  });

  return (
    <ul>
      {data?.items.map(({ _id, title }) => (
        <li key={_id}>{title}</li>
      ))}
    </ul>
  );
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/blog/BlogPosts.vue"
<script setup lang="ts">
import { blogPost } from "@intlayer/db";
import { shallowRef, watchEffect } from "vue";
import { useLocale } from "vue-intlayer";

const { locale } = useLocale();
const posts = shallowRef<{ _id: string; title?: string }[]>([]);

watchEffect(async () => {
  const { items } = await blogPost.list({ locale: locale.value });
  posts.value = items;
});
</script>

<template>
  <ul>
    <li v-for="post in posts" :key="post._id">{{ post.title }}</li>
  </ul>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/blog/BlogPosts.svelte"
<script lang="ts">
  import { blogPost } from "@intlayer/db";
  import { useLocale } from "svelte-intlayer";

  const { locale } = useLocale();
</script>

{#await blogPost.list({ locale: $locale }) then { items }}
  <ul>
    {#each items as post (post._id)}
      <li>{post.title}</li>
    {/each}
  </ul>
{/await}
```

  </Tab>
</Tabs>

</Step>
</Steps>

## Membaca

Ubah kuerinya untuk melihat hasilnya:

<DatabaseView view="query" />

Untuk membaca satu data, gunakan `get`. Hasilnya `null` jika data tidak ada:

```ts
const post = await blogPost.get(postId, { locale: "fr" });
```

<AccordionGroup>
<Accordion header="Filter dan paginasi">

```ts
const { items, cursor } = await blogPost.list({
  where: {
    title: { contains: "train" }, // searched in `locale`
    or: [{ slug: "night-trains" }, { slug: "slow-bread" }],
  },
  limit: 20, // 20 by default, 100 at most
  cursor: previousCursor, // `null` on the last page
  locale: "fr",
});
```

Operator: `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (tidak membedakan huruf besar/kecil), `has` (array berisi nilai tersebut), `and`, `or`.

Setiap data memiliki `_id`, `_createdAt`, dan `_updatedAt`.

</Accordion>
<Accordion header="Tipe dan id dari URL">

```tsx
import { blogPost, type TableRecord } from "@intlayer/db";

const postId = blogPost.normalizeId(searchParams.get("post")); // null when invalid

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

</Accordion>
</AccordionGroup>

## Menulis

Server Anda bisa menulis ke semua tabel:

```ts
const postId = await blogPost.insert(
  { slug: "hello-world", title: "Hello world", content: "# Hello" },
  { locale: "en" }
);

await blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await blogPost.delete(postId);
```

<AccordionGroup>
<Accordion header="Beberapa penulisan sekaligus">

`insertMany` menyisipkan beberapa data ke satu tabel. `db.batch` menjalankan hingga 500 penulisan dalam satu transaksi, di tabel mana pun:

```ts
import { blogPost, comment, db } from "@intlayer/db";

const post = blogPost.insertOperation(
  { slug: "first-post", title: "First post", content: "…" },
  { locale: "en" }
);

await db.batch([
  post,
  comment.insertOperation(
    { postId: post.id, body: "First!", authorId },
    { locale: "en" }
  ),
]);
```

</Accordion>
<Accordion header="Mencegah perubahan orang lain tertimpa">

Berikan `_updatedAt` yang Anda baca sebagai `expectedUpdatedAt`: pembaruan gagal jika data sudah berubah sejak saat itu.

</Accordion>
</AccordionGroup>

## Terjemahan

Bungkus kolom dengan `translatable()` untuk menyimpan satu nilai per bahasa. Kolom lain, seperti slug atau harga, hanya punya satu nilai dan tidak pernah dikirim ke AI.

<DatabaseView view="languages" />

- Nilai yang Anda tulis dengan `locale` adalah sumbernya. Saat nilai itu berubah, Auto Fill menerjemahkannya lagi.
- Terjemahan yang ditulis tangan tetap dipertahankan, dan ditandai `stale` saat sumbernya berubah.
- Jika terjemahan tidak ada, yang dipakai adalah `fallbackLocale`, lalu bahasa default, lalu sumbernya.

<AccordionGroup>
<Accordion header="Membaca atau menulis semua bahasa sekaligus">

Jangan sertakan `locale`:

```ts
await blogPost.insert({
  slug: "hello-world",
  title: { en: "Hello world", fr: "Bonjour le monde" },
  content: { en: "# Hello", fr: "# Bonjour" },
});

const post = await blogPost.get(postId);
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde' }
```

</Accordion>
<Accordion header="Opsi translatable()">

| Opsi                                            | Efek                                                         |
| ----------------------------------------------- | ------------------------------------------------------------ |
| `format`: `'text'`, `'markdown'`, atau `'html'` | Editor yang dipakai di Studio, dan instruksi untuk AI        |
| `autoFill: false`                               | Hanya ditulis tangan, untuk slug yang berbeda di tiap bahasa |

</Accordion>
<Accordion header="Status setiap terjemahan">

Baca dengan `withTranslationStatus: true`. `_translation` lalu berisi `source`, `manual`, `auto`, `pending`, `stale`, `failed`, atau `missing` untuk setiap kolom.

</Accordion>
</AccordionGroup>

## Mengizinkan pengguna menulis data mereka sendiri

Server Anda bisa menulis apa saja. Browser dan aplikasi React Native hanya bisa membaca tabel `publicRead`, sampai Anda menentukan kolom mana yang menyimpan pemilik data.

Dengan aturan di bawah ini, pengguna yang sudah masuk bisa menambah, mengedit, dan menghapus komentar mereka sendiri, dan hanya miliknya:

```ts fileName="intlayer.config.ts"
schemas: {
  // ...blogPost
  comment: z.object({
    postId: id("blogPost", { onDelete: "cascade" }), // deleted with its post
    body: translatable(z.string().min(1).max(2000)),
    authorId: z.string(),
  }),
},
database: {
  auth: {
    jwt: {
      jwksURL: "https://my-app.com/api/auth/jwks", // public keys of your auth provider
      issuer: "https://my-app.com",
      audience: "intlayer",
    },
  },
  tables: {
    // ...blogPost
    comment: {
      autoFill: true,
      indexes: [["postId"], ["authorId"]],
      publicRead: { fields: ["postId", "body"] }, // hides `authorId`
      owner: {
        field: "authorId", // user id, set from the token
        allow: ["read", "insert", "update", "delete"],
        writableFields: ["postId", "body"],
      },
    },
  },
},
```

Berikan token pengguna ke klien satu kali, saat aplikasi dimulai:

```ts fileName="src/main.ts"
import { configureDB, createEndUserAuth } from "@intlayer/db";

configureDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT, or null when signed out
  }),
});
```

Lalu tulis dari komponen mana pun:

```ts
await comment.insert({ postId, body }, { locale });
```

<AccordionGroup>
<Accordion header="Penyedia autentikasi mana yang didukung?">

Semua penyedia yang menandatangani JWT dengan `RS256`, `ES256`, atau `EdDSA` dan menerbitkan kunci publiknya: Better Auth dengan plugin `jwt`, Clerk, Firebase Auth, Supabase Auth, Auth0, dan lainnya. `issuer` dan `audience` harus sama persis dengan token, dan `sub` adalah id pengguna.

`jwt` juga menerima array, untuk pindah dari satu penyedia ke penyedia lain. Jika penyedia Anda sedang mati, token yang sudah diterbitkan tetap berlaku sampai kedaluwarsa, paling lama 24 jam.

</Accordion>
<Accordion header="Error">

- `RECORD_NOT_FOUND`: data itu milik pengguna lain.
- `PERMISSION_DENIED`: kolom itu tidak ada di `writableFields`.
- `SERVER_ONLY`: tabel tidak punya aturan `owner`, jadi hanya server Anda yang bisa menulisnya.

Pembacaan publik hanya bisa memfilter dan mengurutkan berdasarkan kolom publik.

</Accordion>
<Accordion header="Meninjau komentar sebelum dipublikasikan">

Tambahkan kolom `status`, jangan masukkan ke `writableFields`, dan tampilkan hanya yang sudah dipublikasikan:

```ts
comment: {
  // status: z.enum(['pending', 'published']).default('pending') in the schema
  publicRead: { where: { status: 'published' }, fields: ['postId', 'body'] },
  owner: { field: 'authorId', allow: ['insert'], writableFields: ['postId', 'body'] },
},
```

Ubah statusnya di Studio, atau dari server Anda.

</Accordion>
</AccordionGroup>

## Menjalankan kode Anda sendiri di server

Untuk memeriksa sesi Anda sendiri, mengirim email, atau menerapkan aturan moderasi, penulisan harus melewati server.

<Tabs group="database-functions">
  <Tab label="Intlayer Live" value="live">

[Intlayer Live](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/live-sync.md) menjalankan fungsi Anda, apa pun framework-nya. Tulis satu fungsi di file `.db.ts`:

```ts fileName="src/comments/comments.db.ts"
import { DatabaseError, mutation } from "@intlayer/db";
import { id } from "@intlayer/db/schema";
import { z } from "zod";

export const addComment = mutation({
  key: "comment",
  validation: {
    postId: id("blogPost"),
    body: z.string().min(1).max(2000),
  },
  handler: async ({ db, request, locale }, { postId, body }) => {
    const user = await getAppUser(request); // your own session
    if (!user) throw new DatabaseError("UNAUTHORIZED");

    return db.comment.insert({ postId, body, authorId: user.id }, { locale });
  },
});
```

Aktifkan, lalu jalankan aplikasi dengan [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/live-sync.md#mengaktifkan-live-content), saat pengembangan maupun di production:

```ts fileName="intlayer.config.ts"
liveContent: { enabled: true },
database: { exposeFunctions: true /* ... */ },
```

Lalu panggil dari komponen mana pun, dengan `key` miliknya:

```ts
import { comment } from "@intlayer/db";

await comment.addComment({ postId, body }, { locale });
```

> Dengan `exposeFunctions`, semua pengunjung bisa memanggil setiap fungsi di file `.db` Anda. Periksa sesi di masing-masing fungsi.

<AccordionGroup>
<Accordion header="Cara kerja file .db">

- `key` adalah nama tabel atau nama lain: `key: "blog"` menghasilkan `blog.addComment()`. Tulis sebagai string biasa, karena dibaca saat build.
- Gunakan `query`, bukan `mutation`, untuk fungsi yang hanya membaca.
- Kode file ini tidak pernah sampai ke browser. Jangan mengimpornya: impor `key` miliknya dari `@intlayer/db`.
- Di server Anda, `comment.addComment()` berfungsi tanpa Intlayer Live. Berikan `request` untuk memeriksa sesi.
- Skrip yang dijalankan Node.js tanpa bundler harus dimulai dengan `node --import @intlayer/db/register`.

</Accordion>
<Accordion header="Batasan">

- Fungsi berjalan di luar framework Anda: `cookies()` atau `revalidateTag()` dari Next.js tidak berfungsi di sana. Baca `request` sebagai gantinya.
- Jawaban dikirim sebagai JSON: `Date` tiba sebagai string.
- Jika `liveContent.url` berada di origin yang berbeda dari situs Anda, browser tidak mengirim cookie. Kirim token dengan `configureDBFunctions({ headers })`.

</Accordion>
<Accordion header="Menggunakan server Anda sendiri">

`createDBHandler()` menerima `Request` standar dan mengembalikan `Response`:

```ts fileName="server.ts"
import { createDBHandler } from "@intlayer/db/handler";

const handler = createDBHandler();

app.post("/api/intlayer-db", (context) => handler(context.req.raw)); // Hono
```

```ts fileName="src/main.ts"
import { configureDBFunctions } from "@intlayer/db";

configureDBFunctions({ url: "https://my-app.com/api/intlayer-db" });
```

</Accordion>
</AccordionGroup>

  </Tab>
  <Tab label="Framework server functions" value="framework">

<Tabs group="framework">
  <Tab label="Next.js" value="nextjs">

```ts fileName="src/comments/addComment.ts"
"use server";

import { comment, type Id } from "@intlayer/db";
import { getLocale } from "next-intlayer/server";

export const addComment = async (postId: Id<"blogPost">, body: string) => {
  const user = await getUser(); // your own session
  if (!user) throw new Error("Unauthorized");

  return comment.insert(
    { postId, body, authorId: user.id },
    { locale: await getLocale() }
  );
};
```

  </Tab>
  <Tab label="TanStack Start" value="tanstackstart">

```ts fileName="src/comments/addComment.ts"
import { comment } from "@intlayer/db";
import { id } from "@intlayer/db/schema";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const addComment = createServerFn({ method: "POST" })
  .validator(
    z.object({ postId: id("blogPost"), body: z.string(), locale: z.string() })
  )
  .handler(async ({ data: { locale, ...values } }) => {
    const user = await getUser(); // your own session
    if (!user) throw new Error("Unauthorized");

    return comment.insert({ ...values, authorId: user.id }, { locale });
  });
```

  </Tab>
  <Tab label="React Router" value="reactrouter">

```ts fileName="app/routes/post.ts"
import { blogPost, comment } from "@intlayer/db";
import type { ActionFunctionArgs } from "react-router";

export const action = async ({ request, params }: ActionFunctionArgs) => {
  const user = await getUser(request); // your own session
  const postId = blogPost.normalizeId(params.postId);
  if (!user || !postId) throw new Response("Unauthorized", { status: 401 });

  const formData = await request.formData();

  return comment.insert(
    { postId, body: String(formData.get("body")), authorId: user.id },
    { locale: params.locale }
  );
};
```

  </Tab>
  <Tab label="Nuxt" value="nuxt">

```ts fileName="server/api/comments.post.ts"
import { blogPost, comment } from "@intlayer/db";

export default defineEventHandler(async (event) => {
  const user = await getUser(event); // your own session
  const { postId, body, locale } = await readBody(event);
  const id = blogPost.normalizeId(postId);
  if (!user || !id) throw createError({ statusCode: 401 });

  return comment.insert({ postId: id, body, authorId: user.id }, { locale });
});
```

  </Tab>
  <Tab label="SvelteKit" value="sveltekit">

```ts fileName="src/routes/[locale]/blog/[postId]/+page.server.ts"
import { blogPost, comment } from "@intlayer/db";
import { error } from "@sveltejs/kit";
import type { Actions } from "./$types";

export const actions: Actions = {
  addComment: async ({ request, params, locals }) => {
    const postId = blogPost.normalizeId(params.postId);
    if (!locals.user || !postId) error(401); // your own session

    const formData = await request.formData();

    await comment.insert(
      { postId, body: String(formData.get("body")), authorId: locals.user.id },
      { locale: params.locale }
    );
  },
};
```

  </Tab>
  <Tab label="Astro" value="astro">

```ts fileName="src/actions/index.ts"
import { comment } from "@intlayer/db";
import { id } from "@intlayer/db/schema";
import { ActionError, defineAction } from "astro:actions";
import { z } from "astro/zod";

export const server = {
  addComment: defineAction({
    input: z.object({
      postId: id("blogPost"),
      body: z.string(),
      locale: z.string(),
    }),
    handler: async ({ locale, ...values }, { locals }) => {
      if (!locals.user) throw new ActionError({ code: "UNAUTHORIZED" });

      return comment.insert(
        { ...values, authorId: locals.user.id },
        { locale }
      );
    },
  }),
};
```

  </Tab>
</Tabs>

  </Tab>
</Tabs>

Dengan React Query atau SWR, berikan panggilan ini apa adanya, dan simpan bahasanya di key:

<Tabs group="data-fetching">
  <Tab label="React Query" value="react-query">

```tsx
const queryKey = ["comment", postId, locale];

const { data } = useQuery({
  queryKey,
  queryFn: () => comment.list({ where: { postId }, locale }),
});

const { mutate } = useMutation({
  mutationFn: (body: string) =>
    comment.addComment({ postId, body }, { locale }),
  onSuccess: () => queryClient.invalidateQueries({ queryKey }),
});
```

  </Tab>
  <Tab label="SWR" value="swr">

```tsx
const key = ["comment", postId, locale];

const { data } = useSWR(key, () => comment.list({ where: { postId }, locale }));

const { trigger } = useSWRMutation(
  key,
  (_key, { arg: body }: { arg: string }) =>
    comment.addComment({ postId, body }, { locale })
);
```

  </Tab>
</Tabs>

## Relasi

`id("author")` merujuk ke data di tabel lain. Beri nama relasinya di tabel agar bisa dimuat bersama artikel:

```ts fileName="intlayer.config.ts"
schemas: {
  author: z.object({ name: z.string().max(80) }),
  blogPost: z.object({
    // ...slug, title, content
    authorId: id("author"),
  }),
},
database: {
  tables: {
    author: { publicRead: true },
    blogPost: {
      relations: {
        author: { field: "authorId" },
        comments: { table: "comment", field: "postId" }, // the other way round
      },
    },
  },
},
```

```ts
const post = await blogPost.get(postId, {
  locale: "fr",
  include: { author: true, comments: { limit: 10 } },
});

post?.author?.name;
post?.comments.items;
```

<AccordionGroup>
<Accordion header="Saat data yang dirujuk dihapus">

| `onDelete` pada `id()` | Efek                                                      |
| ---------------------- | --------------------------------------------------------- |
| `'restrict'`, default  | Penghapusan gagal selama masih ada data yang merujuknya   |
| `'cascade'`            | Data yang merujuknya ikut dihapus                         |
| `'unlink'`             | Kolom opsionalnya dihapus, atau id-nya dihapus dari array |

</Accordion>
<Accordion header="Beberapa tag per artikel">

Gunakan array id: `tagIds: z.array(id("tag", { onDelete: "unlink" })).max(20)`, lalu `relations: { tags: { field: "tagIds" } }`.

</Accordion>
<Accordion header="Batasan">

- 5 relasi per permintaan, sedalam 2 tingkat.
- Dengan `list`, relasi seperti `comments` hanya bisa dihitung: `comments: { count: true }`.
- Di browser, tabel yang disertakan juga harus bisa dibaca.
- Anda tidak bisa memfilter berdasarkan kolom tabel terkait. Baca id-nya dulu, lalu filter dengan `in`.

</Accordion>
</AccordionGroup>

## Varian data

Varian mengganti beberapa kolom data, misalnya untuk uji A/B sebuah judul. Deklarasikan dengan `variants: { names: ["short_title"] }` di tabel, lalu:

```ts
await blogPost.upsertVariant(
  postId,
  "short_title",
  { title: "Night trains" },
  { locale: "en" }
);

// Your app picks the group of the visitor
const post = await blogPost.get(postId, { locale, variant: "short_title" });
```

Kolom lain diambil dari data aslinya. Untuk mengakhiri uji, panggil `promoteVariant` untuk mempertahankan varian, atau `deleteVariant`.

<Accordion header="Varian berdasarkan objek, atau default">

- `variant` juga menerima objek, `{ tenant: "school1" }`, dengan `variants: { objects: true }` di tabel.
- Array, `["black_friday", "short_title"]`, menyajikan varian pertama yang ada.
- `configureDB({ variant: { blogPost: "short_title" } })` berlaku untuk semua pembacaan.

</Accordion>

## Mengubah tabel

Edit skema lalu push lagi. Tabel baru, kolom opsional, dan kolom dengan `default` langsung diterapkan. Tabel yang dihilangkan akan diarsipkan, tidak dihapus.

Jika data yang ada tidak lagi cocok, misalnya setelah penggantian nama, push akan meminta migrasi:

```ts fileName="db/migrations/20261213_rename_slug.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "slug is renamed path",
  steps: [transform.rename("slug", "path")],
});
```

<Accordion header="Langkah migrasi">

`rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum`, dan `drop`. Untuk hal lain, tulis `up: (record) => newRecord`, bukan `steps`.

</Accordion>

## Opsi

Opsi tabel, di `database.tables`:

| Opsi         | Default | Efek                                                                                                                                                        |
| ------------ | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | none    | `['price']`, atau `{ fields: ['slug'], unique: true }`. Indeks unik pada kolom yang bisa diterjemahkan berlaku per bahasa.                                  |
| `autoFill`   | `false` | Menerjemahkan kolom multibahasa setelah setiap penulisan. Menerima `{ locales, mode, overwriteManual }`, dengan `mode` berupa `'complete'` atau `'review'`. |
| `publicRead` | `false` | `true` mengizinkan browser membaca tabel. `{ where, fields }` membatasi data dan kolom yang terlihat.                                                       |
| `owner`      | none    | Mengizinkan setiap pengguna mengedit data mereka sendiri dari browser.                                                                                      |
| `relations`  | none    | Relasi bernama yang bisa dimuat `include`. Lihat [Relasi](#relasi).                                                                                         |
| `variants`   | `false` | Mengizinkan varian data. Lihat [Varian data](#varian-data).                                                                                                 |

<AccordionGroup>
<Accordion header="Tipe kolom yang didukung">

`string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, `object` bersarang, `optional`, `nullable`, `default`, serta `id()` dan `translatable()`.

- Nama tabel diawali huruf, dan berisi maksimal 64 huruf, angka, atau `_`.
- Nama kolom tidak boleh diawali `_` atau mengandung `.` maupun `$`.
- `refine` dan `transform` hanya berjalan di server Anda, dengan `configureDB({ schemas })`.
- `.describe("…")` memberi konteks kepada AI yang menerjemahkan kolom itu.

</Accordion>
<Accordion header="Opsi configureDB()">

| Opsi                       | Efek                                                                       |
| -------------------------- | -------------------------------------------------------------------------- |
| `auth`                     | Pengguna yang sudah masuk, dari `createEndUserAuth()`                      |
| `variant`                  | Varian default semua pembacaan                                             |
| `schemas`                  | Skema zod Anda, untuk memvalidasi penulisan server secara lokal lebih dulu |
| `backendURL`               | URL backend, default-nya `auth.backendURL`                                 |
| `clientId`, `clientSecret` | Kunci akses, default-nya `auth.clientId` dan `INTLAYER_CLIENT_SECRET`      |

</Accordion>
</AccordionGroup>

## FAQ

<FAQ>

<Question title="Di mana tabel disimpan? Bisakah saya memakai database sendiri?">

Backend Intlayer yang menyimpannya, di cloud Intlayer atau di server Anda sendiri jika Anda [meng-host Intlayer sendiri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md). Koneksi ke database SQL milik Anda (PostgreSQL, MySQL, SQLite) sedang direncanakan.

</Question>
<Question title="Berapa biaya terjemahannya?">

Auto Fill memakai kredit AI dari paket Anda. Hanya kolom yang dibungkus `translatable()` yang dikirim ke AI: slug, harga, dan tanggal tidak dikenai biaya. Untuk berhemat, batasi bahasa target dengan `autoFill: { locales }`, atau atur `autoFill: false` pada kolom yang Anda terjemahkan sendiri. Instansi self-hosted memakai kunci AI Anda sendiri.

</Question>
<Question title="Berapa banyak data yang bisa saya simpan?">

Kuotanya bergantung pada paket Anda dan dipakai bersama oleh semua proyek dan environment di organisasi Anda: 50 MB di paket gratis, 500 MB di Premium, 10 GB di Business dan Seumur Hidup, tanpa batas di instansi self-hosted. Sebagai gambaran, artikel 10 KB dalam 5 bahasa memakan sekitar 50 KB, jadi 50 MB memuat sekitar 1.000 artikel.

</Question>
<Question title="Apakah pembaruan real-time, pencarian teks lengkap, dan agregasi didukung?">

Tidak. `contains` mencari potongan teks tanpa membedakan huruf besar/kecil, dan `{ count: true }` menghitung data dari relasi balik.

</Question>
<Question title="Apakah saya butuh Intlayer Live untuk memakai database ini?">

Tidak. Anda hanya membutuhkannya untuk memanggil fungsi di file `.db` dari browser. Intlayer Live juga menyimpan pembacaan publik di memori sampai tabelnya berubah.

</Question>

</FAQ>
