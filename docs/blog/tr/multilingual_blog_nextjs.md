---
createdAt: 2026-12-28
updatedAt: 2026-12-28
priority: 7
title: "Next.js ile yorumlu, çok dilli bir blog oluşturma"
description: "Yazıları ve yorumları otomatik çevrilen bir Next.js blogu oluşturun: iki tablo, iki sayfa, bir yorum formu ve her dil için SEO etiketleri."
keywords:
  - Çok dilli blog
  - Next.js
  - App Router
  - Yorumlar
  - Çeviri
  - Server Actions
  - Veritabanı
  - i18n
slugs:
  - blog
  - multilingual-blog-nextjs
author: aymericzip
---

# Next.js ile yorumlu, çok dilli bir blog oluşturma

Bir blogun düğmelerini çevirmek kolaydır: yılda iki kez değişirler ve bir JSON dosyasına sığarlar. Yazılar daha zordur. Biri İngilizce sürümdeki bir yazım hatasını düzeltir ve Fransızca sürüm eskir. Sonra bir okur İspanyolca yorum yapar ve başka kimse onu anlamaz.

Bu yazıda ikisini de çözen küçük bir blog yapıyoruz. Siz yazıyı bir dilde yazarsınız, okurlar kendi dillerinde yorum yapar ve herkes her şeyi kendi dilinde okur.

App Router ile Next.js'i, kayıtları saklamak ve çevirmek için de Intlayer Database'i kullanıyoruz. `@intlayer/db` hâlâ önizlemede, bu yüzden bugün mevcut bir blogu ona taşımazdım.

<TOC />

## Gerekenler

- `next-intlayer` kullanan ve `[locale]` segmenti olan bir Next.js uygulaması. Sıfırdan başlıyorsanız önce [bu rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_16.md) izleyin.
- `.env` dosyanızda `INTLAYER_CLIENT_ID` ve `INTLAYER_CLIENT_SECRET` olarak [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) erişim anahtarı.
- Yorumlar için oturum açabilen kullanıcılar. Herhangi bir kimlik doğrulama kütüphanesi olur.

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

## İki tablo

Bir yazının slug'ı, başlığı ve biraz Markdown'ı vardır. Bir yorumun metni, yazısı ve yazarı vardır.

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

`translatable()` neyin çevrileceğini işaretler. Slug ve yazar adı için gerekmez. `autoFill` her yazmadan sonra çeviriyi başlatır, `cascade` ise silinen bir yazının yorumlarını siler.

İki tablo da tarayıcıdan okunamaz. Sayfalarımız sunucuda çalıştığı için buna gerek yok.

Tabloları Intlayer'a gönderin:

```bash
npx intlayer config push
```

## İlk yazı

Studio'da **Database** sayfasını açın, bir yazı ekleyin ve onu İngilizce yazın.

<StudioView page="database" />

Fransızca ve İspanyolca sürümler birkaç saniye sonra görünür. Kulağa garip gelenleri düzeltin: kendi düzenlediğiniz çevirinin üzerine asla yazılmaz.

## Yazı listesi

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

Bir dil istediğimiz için `title` burada düz bir string'dir. `select`, listenin göstermediği içeriği dışarıda bırakır.

## Yazı ve yorumları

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

`languages`, Google'ın Fransız okurları Fransızca sayfaya göndermesi için `hreflang` etiketlerini yazar. [hreflang rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/hreflang_guide_multilingual_seo.md) tuzakları anlatır.

## Yorumu kaydetme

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

Locale, Intlayer'a hangi dilden çevireceğini söyler. Onu sayfadan alıyoruz: İngilizce sayfada İspanyolca yazan birinin metni İngilizce olarak kaydedilir ve çeviriler bundan zarar görür. Okurlarınız bunu sık yapıyorsa formun yanına bir dil seçici ekleyin.

Çeviri hazır olana kadar yorum özgün dilinde görünür.

## Yayına almadan önce

- **Yorumlar yapay zekâ kredisi harcar.** Her biri tüm dillere çevrilir. Kullanıcı başına yorum sayısını sınırlayın veya `comment` üzerinde `autoFill: false` ayarlayıp yorumları özgün dilinde bırakın.
- **Hiçbir şey denetlenmez.** Bir `status` alanı ekleyin, sayfada ona göre filtreleyin ve yorumları Studio'da onaylayın.
- **Arama basittir.** `contains` bir başlıkta alt metin bulur. Gerçek bir tam metin arama için başka bir araca ihtiyacınız var.
- **Birkaç çeviriyi okuyun.** Kelime oyunu içeren başlıklar nadiren sağ çıkar.

Next.js kullanmıyorsanız veya yorumların doğrudan tarayıcıdan yazılmasını istiyorsanız, diğer durumlar dokümantasyonda:

- [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_database.md)
