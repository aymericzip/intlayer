---
createdAt: 2026-12-28
updatedAt: 2026-12-28
priority: 7
title: "Membuat Blog Multibahasa dengan Komentar di Next.js"
description: "Buat blog Next.js yang artikel dan komentarnya diterjemahkan otomatis: dua tabel, dua halaman, satu formulir komentar, dan tag SEO untuk setiap bahasa."
keywords:
  - Blog multibahasa
  - Next.js
  - App Router
  - Komentar
  - Terjemahan
  - Server Actions
  - Basis data
  - i18n
slugs:
  - blog
  - multilingual-blog-nextjs
author: aymericzip
---

# Membuat Blog Multibahasa dengan Komentar di Next.js

Menerjemahkan tombol di blog itu mudah: teksnya berubah dua kali setahun dan muat dalam satu file JSON. Artikel lebih sulit. Seseorang memperbaiki salah ketik di versi bahasa Inggris, dan versi bahasa Prancis pun ketinggalan. Lalu seorang pembaca berkomentar dalam bahasa Spanyol, dan tidak ada orang lain yang memahaminya.

Di artikel ini kita membuat blog kecil yang menangani keduanya. Anda menulis artikel dalam satu bahasa, pembaca berkomentar dalam bahasa mereka, dan semua orang membaca semuanya dalam bahasa masing-masing.

Kita memakai Next.js dengan App Router, dan Intlayer Database untuk menyimpan serta menerjemahkan data. `@intlayer/db` masih dalam pratinjau, jadi saya belum akan memindahkan blog yang sudah ada ke sana hari ini.

<TOC />

## Yang Anda butuhkan

- Aplikasi Next.js dengan `next-intlayer` dan segmen `[locale]`. Jika mulai dari nol, ikuti dulu [panduan ini](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md).
- Kunci akses dari [Intlayer Studio](https://studio.intlayer.org/projects#access-keys), sebagai `INTLAYER_CLIENT_ID` dan `INTLAYER_CLIENT_SECRET` di `.env` Anda.
- Pengguna yang bisa masuk, untuk komentar. Library autentikasi apa pun bisa dipakai.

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

## Dua tabel

Artikel punya slug, judul, dan Markdown. Komentar punya teks, artikel, dan penulis.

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
    applicationURL: process.env.APPLICATION_URL,
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  schemas: {
    blogPost: z.object({
      slug: z.string().regex(/^[a-z0-9-]+$/),
      title: translatable(z.string().max(120)),
      content: translatable(z.string(), { format: "markdown" }),
    }),
    comment: z.object({
      postId: id("blogPost", { onDelete: "cascade" }),
      body: translatable(z.string().min(1).max(2000)),
      authorId: z.string(),
      authorName: z.string().max(80),
    }),
  },
  database: {
    tables: {
      blogPost: {
        autoFill: true,
        indexes: [{ fields: ["slug"], unique: true }],
      },
      comment: { autoFill: true, indexes: [["postId"]] },
    },
  },
};

export default config;
```

`translatable()` menandai apa yang diterjemahkan. Slug dan nama penulis tidak membutuhkannya. `autoFill` memulai terjemahan setelah setiap penulisan, dan `cascade` menghapus komentar dari artikel yang dihapus.

Kedua tabel tidak bisa dibaca dari browser. Halaman kita berjalan di server, jadi itu tidak diperlukan.

Kirim tabel ke Intlayer:

```bash
npx intlayer config push
```

## Artikel pertama

Buka halaman **Database** di Studio, tambahkan artikel, dan tulis dalam bahasa Inggris.

<StudioView page="database" />

Versi bahasa Prancis dan Spanyol muncul beberapa detik kemudian. Perbaiki yang terdengar janggal: terjemahan yang Anda edit sendiri tidak pernah ditimpa.

## Daftar artikel

```tsx fileName="src/app/[locale]/blog/page.tsx"
import { blogPost } from "@intlayer/db";
import { getLocalizedUrl } from "intlayer";
import Link from "next/link";

const BlogPage = async ({
  params,
}: {
  params: Promise<{ locale: string }>;
}) => {
  const { locale } = await params;
  const { items } = await blogPost.list({
    locale,
    select: ["slug", "title"],
    orderBy: { _createdAt: "desc" },
  });

  return (
    <ul>
      {items.map(({ _id, slug, title }) => (
        <li key={_id}>
          <Link href={getLocalizedUrl(`/blog/${slug}`, locale)}>{title}</Link>
        </li>
      ))}
    </ul>
  );
};

export default BlogPage;
```

Di sini `title` adalah string biasa, karena kita meminta satu bahasa. `select` mengabaikan isi artikel, yang tidak ditampilkan di daftar.

## Artikel dan komentarnya

```tsx fileName="src/app/[locale]/blog/[slug]/page.tsx"
import { blogPost, comment } from "@intlayer/db";
import { getLocalizedUrl, getMultilingualUrls } from "intlayer";
import type { Metadata } from "next";
import { MarkdownRenderer } from "next-intlayer/markdown";
import { notFound } from "next/navigation";
import { cache } from "react";
import { addComment } from "./addComment";

type PostParams = { params: Promise<{ locale: string; slug: string }> };

// The page and its metadata share one request
const getPost = cache(async (slug: string, locale: string) => {
  const { items } = await blogPost.list({ where: { slug }, locale, limit: 1 });

  return items[0];
});

export const generateMetadata = async ({
  params,
}: PostParams): Promise<Metadata> => {
  const { locale, slug } = await params;
  const post = await getPost(slug, locale);

  return {
    title: post?.title,
    alternates: {
      canonical: getLocalizedUrl(`/blog/${slug}`, locale),
      languages: getMultilingualUrls(`/blog/${slug}`),
    },
  };
};

const PostPage = async ({ params }: PostParams) => {
  const { locale, slug } = await params;
  const post = await getPost(slug, locale);

  if (!post) notFound();

  const { items: comments } = await comment.list({
    where: { postId: post._id },
    orderBy: { _createdAt: "desc" },
    locale,
  });

  return (
    <article>
      <h1>{post.title}</h1>
      <MarkdownRenderer>{post.content ?? ""}</MarkdownRenderer>

      <form action={addComment.bind(null, post._id)}>
        <textarea name="body" required maxLength={2000} />
        <button type="submit">Comment</button>
      </form>

      {comments.map(({ _id, authorName, body }) => (
        <p key={_id}>
          <strong>{authorName}</strong> {body}
        </p>
      ))}
    </article>
  );
};

export default PostPage;
```

`languages` menulis tag `hreflang`, supaya Google mengarahkan pembaca Prancis ke halaman bahasa Prancis. [Panduan hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/hreflang_guide_multilingual_seo.md) membahas jebakannya.

## Menyimpan komentar

```ts fileName="src/app/[locale]/blog/[slug]/addComment.ts"
"use server";

import { comment, type Id } from "@intlayer/db";
import { getLocale } from "next-intlayer/server";
import { revalidatePath } from "next/cache";
import { getUser } from "@/auth"; // your own session

export const addComment = async (
  postId: Id<"blogPost">,
  formData: FormData
) => {
  const user = await getUser();
  if (!user) throw new Error("Sign in to comment");

  await comment.insert(
    {
      postId,
      body: String(formData.get("body")),
      authorId: user.id,
      authorName: user.name,
    },
    { locale: await getLocale() }
  );

  revalidatePath("/[locale]/blog/[slug]", "page");
};
```

Locale memberi tahu Intlayer bahasa asal terjemahan. Kita mengambilnya dari halaman: jika seseorang menulis dalam bahasa Spanyol di halaman bahasa Inggris, teksnya disimpan sebagai bahasa Inggris, dan terjemahannya jadi buruk. Jika pembaca Anda sering melakukannya, tambahkan pilihan bahasa di samping formulir.

Sampai terjemahannya siap, komentar tampil dalam bahasa aslinya.

## Sebelum dirilis

- **Komentar memakai kredit AI.** Setiap komentar diterjemahkan ke semua bahasa. Batasi jumlah komentar per pengguna, atau atur `autoFill: false` pada `comment` dan biarkan dalam bahasa aslinya.
- **Tidak ada moderasi.** Tambahkan kolom `status`, filter berdasarkan kolom itu di halaman, dan setujui komentar di Studio.
- **Pencariannya sederhana.** `contains` mencari potongan teks dalam judul. Untuk pencarian teks lengkap yang sesungguhnya, Anda butuh alat lain.
- **Baca beberapa terjemahan.** Judul dengan permainan kata jarang selamat.

Jika Anda tidak memakai Next.js, atau ingin komentar ditulis langsung dari browser, dokumentasi membahas kasus lainnya:

- [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_database.md)
