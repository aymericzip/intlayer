---
createdAt: 2026-12-28
updatedAt: 2026-12-28
priority: 7
title: "Wielojęzyczny blog z komentarzami w Next.js"
description: "Zbuduj blog w Next.js, w którym artykuły i komentarze tłumaczą się automatycznie: dwie tabele, dwie strony, formularz komentarza i tagi SEO dla każdego języka."
keywords:
  - Wielojęzyczny blog
  - Next.js
  - App Router
  - Komentarze
  - Tłumaczenie
  - Server Actions
  - Baza danych
  - i18n
slugs:
  - blog
  - multilingual-blog-nextjs
author: aymericzip
---

# Wielojęzyczny blog z komentarzami w Next.js

Przetłumaczenie przycisków bloga jest łatwe: zmieniają się dwa razy w roku i mieszczą się w pliku JSON. Z artykułami jest trudniej. Ktoś poprawia literówkę w wersji angielskiej i francuska jest już nieaktualna. Potem czytelnik komentuje po hiszpańsku i nikt inny go nie rozumie.

W tym artykule zbudujemy mały blog, który radzi sobie z jednym i drugim. Piszesz artykuł w jednym języku, czytelnicy komentują w swoim, a każdy czyta wszystko we własnym.

Używamy Next.js z App Routerem oraz Intlayer Database do przechowywania i tłumaczenia rekordów. `@intlayer/db` jest nadal w wersji zapoznawczej, więc nie polecam dziś przenosić na niego istniejącego bloga.

<TOC />

## Czego potrzebujesz

- Aplikacja Next.js z `next-intlayer` i segmentem `[locale]`. Jeśli zaczynasz od zera, przejdź najpierw przez [ten przewodnik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_16.md).
- Klucz dostępu z [Intlayer Studio](https://studio.intlayer.org/projects#access-keys), jako `INTLAYER_CLIENT_ID` i `INTLAYER_CLIENT_SECRET` w pliku `.env`.
- Użytkownicy, którzy mogą się zalogować, na potrzeby komentarzy. Nada się dowolna biblioteka uwierzytelniania.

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

## Dwie tabele

Artykuł ma slug, tytuł i trochę Markdowna. Komentarz ma tekst, artykuł i autora.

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

`translatable()` oznacza to, co jest tłumaczone. Slug i imię autora tego nie potrzebują. `autoFill` uruchamia tłumaczenie po każdym zapisie, a `cascade` usuwa komentarze usuniętego artykułu.

Żadnej z tych tabel nie da się odczytać z przeglądarki. Nasze strony działają na serwerze, więc nie jest to potrzebne.

Wyślij tabele do Intlayer:

```bash
npx intlayer config push
```

## Pierwszy artykuł

Otwórz stronę **Database** w Studio, dodaj artykuł i napisz go po angielsku.

<StudioView page="database" />

Wersje francuska i hiszpańska pojawią się po kilku sekundach. Popraw te, które brzmią dziwnie: tłumaczenie, które samodzielnie edytujesz, nigdy nie zostanie nadpisane.

## Lista artykułów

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

`title` jest tu zwykłym stringiem, bo poprosiliśmy o konkretny język. `select` pomija treść, której lista nie pokazuje.

## Artykuł i jego komentarze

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

`languages` zapisuje tagi `hreflang`, dzięki czemu Google kieruje francuskich czytelników na francuską stronę. [Przewodnik po hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/hreflang_guide_multilingual_seo.md) omawia pułapki.

## Zapisanie komentarza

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

Locale mówi Intlayer, z jakiego języka tłumaczyć. Bierzemy je ze strony: gdy ktoś pisze po hiszpańsku na angielskiej stronie, tekst zostaje zapisany jako angielski i tłumaczenia na tym cierpią. Jeśli Twoi czytelnicy często tak robią, dodaj obok formularza wybór języka.

Dopóki tłumaczenie nie jest gotowe, komentarz wyświetla się w oryginalnym języku.

## Zanim to opublikujesz

- **Komentarze zużywają kredyty AI.** Każdy jest tłumaczony na wszystkie języki. Ogranicz liczbę komentarzy na użytkownika albo ustaw `autoFill: false` na `comment` i zostaw je w oryginalnym języku.
- **Nic nie jest moderowane.** Dodaj pole `status`, filtruj po nim na stronie i zatwierdzaj komentarze w Studio.
- **Wyszukiwanie jest podstawowe.** `contains` znajduje fragment tytułu. Do prawdziwego wyszukiwania pełnotekstowego potrzebujesz innego narzędzia.
- **Przeczytaj kilka tłumaczeń.** Tytuły z grą słów rzadko wychodzą z tego cało.

Jeśli nie używasz Next.js albo chcesz zapisywać komentarze prosto z przeglądarki, pozostałe przypadki opisuje dokumentacja:

- [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_database.md)
