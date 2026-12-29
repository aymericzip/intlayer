---
createdAt: 2026-12-28
updatedAt: 2026-12-28
priority: 7
title: "Creare un blog multilingue con commenti in Next.js"
description: "Crea un blog Next.js con articoli e commenti tradotti automaticamente: due tabelle, due pagine, un modulo per i commenti e i tag SEO di ogni lingua."
keywords:
  - Blog multilingue
  - Next.js
  - App Router
  - Commenti
  - Traduzione
  - Server Actions
  - Database
  - i18n
slugs:
  - blog
  - multilingual-blog-nextjs
author: aymericzip
---

# Creare un blog multilingue con commenti in Next.js

Tradurre i pulsanti di un blog è facile: cambiano due volte l'anno e stanno in un file JSON. Gli articoli sono più difficili. Qualcuno corregge un refuso nella versione inglese, e quella francese non è più aggiornata. Poi un lettore commenta in spagnolo, e nessun altro lo capisce.

In questo articolo creiamo un piccolo blog che gestisce entrambe le cose. Scrivi un articolo in una lingua, i lettori commentano nella loro, e ognuno legge tutto nella propria.

Usiamo Next.js con l'App Router, e Intlayer Database per salvare e tradurre i record. `@intlayer/db` è ancora in anteprima, quindi oggi non ci sposterei un blog esistente.

<TOC />

## Cosa ti serve

- Un'app Next.js con `next-intlayer` e un segmento `[locale]`. Se parti da zero, segui prima [questa guida](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_16.md).
- Una chiave di accesso di [Intlayer Studio](https://studio.intlayer.org/projects#access-keys), come `INTLAYER_CLIENT_ID` e `INTLAYER_CLIENT_SECRET` nel tuo `.env`.
- Utenti che possono accedere, per i commenti. Va bene qualsiasi libreria di autenticazione.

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

## Due tabelle

Un articolo ha uno slug, un titolo e del Markdown. Un commento ha un testo, un articolo e un autore.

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

`translatable()` indica cosa viene tradotto. Lo slug e il nome dell'autore non ne hanno bisogno. `autoFill` avvia la traduzione dopo ogni scrittura, e `cascade` elimina i commenti di un articolo eliminato.

Nessuna delle due tabelle è leggibile dal browser. Le nostre pagine girano sul server, quindi non serve.

Invia le tabelle a Intlayer:

```bash
npx intlayer config push
```

## Il primo articolo

Apri la pagina **Database** in Studio, aggiungi un articolo e scrivilo in inglese.

<StudioView page="database" />

Le versioni francese e spagnola compaiono qualche secondo dopo. Correggi quelle che suonano male: una traduzione che modifichi tu non viene mai sovrascritta.

## L'elenco degli articoli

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

Qui `title` è una semplice stringa, perché abbiamo chiesto una lingua. `select` lascia fuori il contenuto, che l'elenco non mostra.

## L'articolo e i suoi commenti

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

`languages` scrive i tag `hreflang`, così Google manda i lettori francesi alla pagina francese. [La guida a hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/hreflang_guide_multilingual_seo.md) spiega le insidie.

## Salvare un commento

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

Il locale dice a Intlayer da quale lingua tradurre. Lo prendiamo dalla pagina: se qualcuno scrive in spagnolo sulla pagina inglese, il testo viene salvato come inglese e le traduzioni ne risentono. Se i tuoi lettori lo fanno spesso, aggiungi una scelta della lingua accanto al modulo.

Finché la traduzione non è pronta, un commento appare nella sua lingua originale.

## Prima di pubblicarlo

- **I commenti consumano crediti IA.** Ognuno viene tradotto in tutte le lingue. Limita il numero di commenti per utente, o imposta `autoFill: false` su `comment` e lasciali nella lingua originale.
- **Non c'è moderazione.** Aggiungi un campo `status`, usalo come filtro nella pagina e approva i commenti in Studio.
- **La ricerca è basilare.** `contains` trova una sottostringa in un titolo. Per una vera ricerca full-text serve un altro strumento.
- **Leggi qualche traduzione.** I titoli con giochi di parole sopravvivono di rado.

Se non usi Next.js, o vuoi scrivere i commenti direttamente dal browser, la documentazione copre gli altri casi:

- [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_database.md)
