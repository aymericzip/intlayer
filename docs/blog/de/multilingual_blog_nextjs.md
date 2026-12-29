---
createdAt: 2026-12-28
updatedAt: 2026-12-28
priority: 7
title: "Einen mehrsprachigen Blog mit Kommentaren in Next.js bauen"
description: "Baue einen Next.js-Blog, dessen Artikel und Kommentare automatisch übersetzt werden: zwei Tabellen, zwei Seiten, ein Kommentarformular und die SEO-Tags für jede Sprache."
keywords:
  - Mehrsprachiger Blog
  - Next.js
  - App Router
  - Kommentare
  - Übersetzung
  - Server Actions
  - Datenbank
  - i18n
slugs:
  - blog
  - multilingual-blog-nextjs
author: aymericzip
---

# Einen mehrsprachigen Blog mit Kommentaren in Next.js bauen

Die Buttons eines Blogs zu übersetzen ist einfach: Sie ändern sich zweimal im Jahr und passen in eine JSON-Datei. Artikel sind schwieriger. Jemand korrigiert einen Tippfehler in der englischen Version, und die französische ist veraltet. Dann kommentiert ein Leser auf Spanisch, und niemand sonst versteht es.

In diesem Artikel bauen wir einen kleinen Blog, der beides löst. Du schreibst einen Artikel in einer Sprache, Leser kommentieren in ihrer, und alle lesen alles in der eigenen.

Wir verwenden Next.js mit dem App Router und Intlayer Database, um die Datensätze zu speichern und zu übersetzen. `@intlayer/db` ist noch eine Vorschau, daher würde ich heute keinen bestehenden Blog umziehen.

<TOC />

## Was du brauchst

- Eine Next.js-App mit `next-intlayer` und einem `[locale]`-Segment. Wenn du bei null anfängst, folge zuerst [dieser Anleitung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_16.md).
- Einen Zugriffsschlüssel aus [Intlayer Studio](https://studio.intlayer.org/projects#access-keys), als `INTLAYER_CLIENT_ID` und `INTLAYER_CLIENT_SECRET` in deiner `.env`.
- Nutzer, die sich anmelden können, für die Kommentare. Jede Auth-Bibliothek funktioniert.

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

## Zwei Tabellen

Ein Artikel hat einen Slug, einen Titel und etwas Markdown. Ein Kommentar hat einen Text, einen Artikel und einen Autor.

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

`translatable()` markiert, was übersetzt wird. Der Slug und der Name des Autors brauchen das nicht. `autoFill` startet die Übersetzung nach jedem Schreiben, und `cascade` löscht die Kommentare eines gelöschten Artikels.

Keine der beiden Tabellen ist aus dem Browser lesbar. Unsere Seiten laufen auf dem Server, also ist das nicht nötig.

Sende die Tabellen an Intlayer:

```bash
npx intlayer config push
```

## Der erste Artikel

Öffne die Seite **Database** in Studio, füge einen Artikel hinzu und schreibe ihn auf Englisch.

<StudioView page="database" />

Die französische und die spanische Version erscheinen ein paar Sekunden später. Korrigiere, was holprig klingt: Eine Übersetzung, die du selbst bearbeitest, wird nie überschrieben.

## Die Liste der Artikel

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

`title` ist hier ein einfacher String, weil wir eine Sprache angefragt haben. `select` lässt den Inhalt weg, den die Liste nicht zeigt.

## Der Artikel und seine Kommentare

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

`languages` schreibt die `hreflang`-Tags, damit Google französische Leser auf die französische Seite schickt. [Der hreflang-Leitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/hreflang_guide_multilingual_seo.md) erklärt die Fallstricke.

## Einen Kommentar speichern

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

Die Locale sagt Intlayer, aus welcher Sprache übersetzt wird. Wir nehmen sie von der Seite: Wer auf der englischen Seite Spanisch schreibt, dessen Text wird als Englisch gespeichert, und die Übersetzungen leiden. Machen deine Leser das oft, füge neben dem Formular eine Sprachauswahl hinzu.

Bis die Übersetzung fertig ist, erscheint ein Kommentar in seiner Originalsprache.

## Bevor du online gehst

- **Kommentare kosten KI-Credits.** Jeder wird in alle Sprachen übersetzt. Begrenze die Zahl der Kommentare pro Nutzer oder setze `autoFill: false` bei `comment` und lass sie in ihrer Originalsprache.
- **Nichts wird moderiert.** Füge ein Feld `status` hinzu, filtere auf der Seite danach und gib Kommentare in Studio frei.
- **Die Suche ist einfach gehalten.** `contains` findet einen Teilstring in einem Titel. Für echte Volltextsuche brauchst du ein anderes Werkzeug.
- **Lies ein paar Übersetzungen.** Titel mit Wortspielen überleben selten.

Wenn du kein Next.js verwendest oder Kommentare direkt aus dem Browser schreiben willst, findest du die anderen Fälle in der Dokumentation:

- [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_database.md)
