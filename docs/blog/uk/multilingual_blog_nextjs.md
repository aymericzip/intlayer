---
createdAt: 2026-12-28
updatedAt: 2026-12-28
priority: 7
title: "Багатомовний блог із коментарями на Next.js"
description: "Створіть блог на Next.js, де статті й коментарі перекладаються автоматично: дві таблиці, дві сторінки, форма коментаря та SEO-теги для кожної мови."
keywords:
  - Багатомовний блог
  - Next.js
  - App Router
  - Коментарі
  - Переклад
  - Server Actions
  - База даних
  - i18n
slugs:
  - blog
  - multilingual-blog-nextjs
author: aymericzip
---

# Багатомовний блог із коментарями на Next.js

Перекласти кнопки блогу легко: вони змінюються двічі на рік і вміщуються в JSON-файл. Зі статтями складніше. Хтось виправляє одруківку в англійській версії, і французька застаріває. Потім читач залишає коментар іспанською, і більше ніхто його не розуміє.

У цій статті ми зробимо невеликий блог, який дає раду і тому, й іншому. Ви пишете статтю однією мовою, читачі коментують своєю, і кожен читає все рідною.

Ми використовуємо Next.js з App Router та Intlayer Database, щоб зберігати й перекладати записи. `@intlayer/db` поки в попередній версії, тож наявний блог я б сьогодні на нього не переносив.

<TOC />

## Що знадобиться

- Застосунок Next.js з `next-intlayer` і сегментом `[locale]`. Якщо починаєте з нуля, спершу пройдіть [цей посібник](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_16.md).
- Ключ доступу з [Intlayer Studio](https://studio.intlayer.org/projects#access-keys), записаний як `INTLAYER_CLIENT_ID` і `INTLAYER_CLIENT_SECRET` у `.env`.
- Користувачі, які можуть увійти, для коментарів. Підійде будь-яка бібліотека автентифікації.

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

## Дві таблиці

Стаття має slug, заголовок і текст у Markdown. Коментар має текст, статтю й автора.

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

`translatable()` позначає те, що перекладається. Для slug та імені автора це не потрібно. `autoFill` запускає переклад після кожного запису, а `cascade` видаляє коментарі видаленої статті.

Жодну з таблиць не можна прочитати з браузера. Наші сторінки працюють на сервері, тож це й не потрібно.

Надішліть таблиці в Intlayer:

```bash
npx intlayer config push
```

## Перша стаття

Відкрийте сторінку **Database** у Studio, додайте статтю й напишіть її англійською.

<StudioView page="database" />

Французька та іспанська версії з'являться за кілька секунд. Виправте те, що звучить дивно: переклад, який ви відредагували самі, ніколи не перезаписується.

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

Тут `title` це звичайний рядок, бо ми запитали конкретну локаль. `select` вилучає текст статті, якого в списку немає.

## Стаття та коментарі до неї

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

`languages` створює теги `hreflang`, щоб Google спрямовував французьких читачів на французьку сторінку. [Посібник з hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/hreflang_guide_multilingual_seo.md) розбирає типові помилки.

## Збереження коментаря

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

Локаль повідомляє Intlayer, з якої мови перекладати. Ми беремо її зі сторінки: якщо хтось пише іспанською на англійській сторінці, текст зберігається як англійський, і переклади від цього страждають. Якщо ваші читачі часто так роблять, додайте біля форми вибір мови.

Доки переклад не готовий, коментар показується мовою оригіналу.

## Перед запуском

- **Коментарі витрачають ШІ-кредити.** Кожен перекладається всіма мовами. Обмежте кількість коментарів на користувача або задайте `autoFill: false` для `comment` і залиште їх мовою оригіналу.
- **Модерації немає.** Додайте поле `status`, фільтруйте за ним на сторінці й схвалюйте коментарі в Studio.
- **Пошук простий.** `contains` знаходить підрядок у заголовку. Для справжнього повнотекстового пошуку потрібен інший інструмент.
- **Прочитайте кілька перекладів.** Заголовки з грою слів рідко переживають переклад.

Якщо ви не використовуєте Next.js або хочете надсилати коментарі просто з браузера, решту випадків описано в документації:

- [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_database.md)
