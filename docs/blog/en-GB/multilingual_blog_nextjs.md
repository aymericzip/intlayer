---
createdAt: 2026-12-28
updatedAt: 2026-12-28
priority: 7
title: "Build a Multilingual Blog with Comments in Next.js"
description: "Build a Next.js blog whose posts and comments are translated automatically: two tables, two pages, a comment form, and the SEO tags for each language."
keywords:
  - Multilingual Blog
  - Next.js
  - App Router
  - Comments
  - Translation
  - Server Actions
  - Database
  - i18n
slugs:
  - blog
  - multilingual-blog-nextjs
author: aymericzip
---

# Build a Multilingual Blog with Comments in Next.js

Translating the buttons of a blog is easy: they change twice a year and fit in a JSON file. Posts are harder. Someone fixes a typo in the English version, and the French one is out of date. Then a reader comments in Spanish, and nobody else understands it.

In this post we build a small blog that handles both. You write a post in one language, readers comment in theirs, and everyone reads everything in their own.

We use Next.js with the App Router, and Intlayer Database to store and translate the records. `@intlayer/db` is still in preview, so I wouldn't move an existing blog to it today.

<TOC />

## What you need

- A Next.js app with `next-intlayer` and a `[locale]` segment. If you start from zero, follow [this guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nextjs_16.md) first.
- An access key from [Intlayer Studio](https://studio.intlayer.org/projects#access-keys), as `INTLAYER_CLIENT_ID` and `INTLAYER_CLIENT_SECRET` in your `.env`.
- Users who can sign in, for the comments. Any auth library works.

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

## Two tables

A post has a slug, a title and some Markdown. A comment has a text, a post and an author.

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

`translatable()` marks what gets translated. The slug and the author's name don't need it. `autoFill` starts the translation after each write, and `cascade` deletes the comments of a deleted post.

Neither table is readable from the browser. Our pages run on the server, so they don't need it.

Send the tables to Intlayer:

```bash
npx intlayer config push
```

## The first post

Open the **Database** page in Studio, add a post and write it in English.

<StudioView page="database" />

The French and Spanish versions appear a few seconds later. Correct the ones that sound off: a translation you edit yourself is never overwritten.

## The list of posts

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

`title` is a plain string here, because we asked for a locale. `select` leaves out the content, which the list doesn't show.

## The post and its comments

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

`languages` writes the `hreflang` tags, so that Google sends French readers to the French page. [The hreflang guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/hreflang_guide_multilingual_seo.md) covers the traps.

## Saving a comment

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

The locale tells Intlayer which language to translate from. We take it from the page: someone who writes in Spanish on the English page is stored as English, and the translations suffer. If your readers do that a lot, add a language picker next to the form.

Until the translation is ready, a comment shows in its original language.

## Before you ship it

- **Comments cost AI credits.** Each one is translated into every language. Limit the number of comments per user, or set `autoFill: false` on `comment` and keep them in their original language.
- **Nothing is moderated.** Add a `status` field, filter on it in the page, and approve comments in Studio.
- **Search is basic.** `contains` finds a substring in a title. For real full-text search you need another tool.
- **Read a few translations.** Titles with wordplay rarely survive.

If you don't use Next.js, or want comments written straight from the browser, the documentation has the other cases:

- [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_database.md)
