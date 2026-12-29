---
createdAt: 2026-12-28
updatedAt: 2026-12-28
priority: 7
title: "Многоязычный блог с комментариями на Next.js"
description: "Создайте блог на Next.js, где статьи и комментарии переводятся автоматически: две таблицы, две страницы, форма комментария и SEO-теги для каждого языка."
keywords:
  - Многоязычный блог
  - Next.js
  - App Router
  - Комментарии
  - Перевод
  - Server Actions
  - База данных
  - i18n
slugs:
  - blog
  - multilingual-blog-nextjs
author: aymericzip
---

# Многоязычный блог с комментариями на Next.js

Перевести кнопки блога легко: они меняются дважды в год и помещаются в JSON-файл. Со статьями сложнее. Кто-то исправляет опечатку в английской версии, и французская устаревает. Потом читатель оставляет комментарий на испанском, и больше его никто не понимает.

В этой статье мы сделаем небольшой блог, который справляется и с тем, и с другим. Вы пишете статью на одном языке, читатели комментируют на своём, и каждый читает всё на родном.

Мы используем Next.js с App Router и Intlayer Database, чтобы хранить и переводить записи. `@intlayer/db` пока в предварительной версии, поэтому существующий блог я бы сегодня на него не переносил.

<TOC />

## Что понадобится

- Приложение Next.js с `next-intlayer` и сегментом `[locale]`. Если начинаете с нуля, сначала пройдите [это руководство](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md).
- Ключ доступа из [Intlayer Studio](https://studio.intlayer.org/projects#access-keys), записанный как `INTLAYER_CLIENT_ID` и `INTLAYER_CLIENT_SECRET` в `.env`.
- Пользователи, которые могут войти, для комментариев. Подойдёт любая библиотека аутентификации.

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

## Две таблицы

У статьи есть slug, заголовок и текст в Markdown. У комментария есть текст, статья и автор.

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

`translatable()` отмечает то, что переводится. Для slug и имени автора это не нужно. `autoFill` запускает перевод после каждой записи, а `cascade` удаляет комментарии удалённой статьи.

Ни одну из таблиц нельзя прочитать из браузера. Наши страницы работают на сервере, так что это и не нужно.

Отправьте таблицы в Intlayer:

```bash
npx intlayer config push
```

## Первая статья

Откройте страницу **Database** в Studio, добавьте статью и напишите её на английском.

<StudioView page="database" />

Французская и испанская версии появятся через несколько секунд. Исправьте то, что звучит странно: перевод, который вы отредактировали сами, никогда не перезаписывается.

## Список статей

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

Здесь `title` это обычная строка, потому что мы запросили конкретную локаль. `select` исключает текст статьи, который в списке не показан.

## Статья и комментарии к ней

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

`languages` создаёт теги `hreflang`, чтобы Google отправлял французских читателей на французскую страницу. [Руководство по hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/hreflang_guide_multilingual_seo.md) разбирает типичные ошибки.

## Сохранение комментария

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

Локаль сообщает Intlayer, с какого языка переводить. Мы берём её со страницы: если кто-то пишет по-испански на английской странице, текст сохраняется как английский, и переводы от этого страдают. Если ваши читатели часто так делают, добавьте рядом с формой выбор языка.

Пока перевод не готов, комментарий показывается на языке оригинала.

## Перед запуском

- **Комментарии расходуют ИИ-кредиты.** Каждый переводится на все языки. Ограничьте число комментариев на пользователя или задайте `autoFill: false` для `comment` и оставьте их на языке оригинала.
- **Модерации нет.** Добавьте поле `status`, фильтруйте по нему на странице и одобряйте комментарии в Studio.
- **Поиск простой.** `contains` находит подстроку в заголовке. Для настоящего полнотекстового поиска нужен другой инструмент.
- **Прочитайте несколько переводов.** Заголовки с игрой слов редко переживают перевод.

Если вы не используете Next.js или хотите отправлять комментарии прямо из браузера, остальные случаи описаны в документации:

- [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_database.md)
