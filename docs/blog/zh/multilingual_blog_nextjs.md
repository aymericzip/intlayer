---
createdAt: 2026-12-28
updatedAt: 2026-12-28
priority: 7
title: "用 Next.js 搭建带评论的多语言博客"
description: "搭建一个文章和评论都能自动翻译的 Next.js 博客：两张表、两个页面、一个评论表单，以及每种语言的 SEO 标签。"
keywords:
  - 多语言博客
  - Next.js
  - App Router
  - 评论
  - 翻译
  - Server Actions
  - 数据库
  - i18n
slugs:
  - blog
  - multilingual-blog-nextjs
author: aymericzip
---

# 用 Next.js 搭建带评论的多语言博客

翻译博客的按钮很简单：一年改两次，一个 JSON 文件就够了。文章就难多了。有人在英文版里改了一个错别字，法文版就过时了。接着一位读者用西班牙语评论，其他人都看不懂。

这篇文章里，我们搭建一个能同时解决这两个问题的小博客。你用一种语言写文章，读者用自己的语言评论，每个人都用自己的语言阅读全部内容。

我们使用 Next.js 的 App Router，并用 Intlayer Database 存储和翻译记录。`@intlayer/db` 仍是预览版，所以我今天还不会把现有博客迁移过去。

<TOC />

## 准备工作

- 一个使用 `next-intlayer` 并带有 `[locale]` 路由段的 Next.js 应用。如果从零开始，请先跟着[这篇指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_16.md)做。
- 一个 [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) 访问密钥，在 `.env` 中设为 `INTLAYER_CLIENT_ID` 和 `INTLAYER_CLIENT_SECRET`。
- 可以登录的用户，用于评论。任何认证库都可以。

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

## 两张表

文章有 slug、标题和 Markdown 正文。评论有文本、所属文章和作者。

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

`translatable()` 标记需要翻译的内容。slug 和作者名不需要。`autoFill` 在每次写入后启动翻译，`cascade` 会在文章删除时一并删除其评论。

两张表都不能从浏览器读取。我们的页面在服务器上运行，所以不需要。

把数据表发送到 Intlayer：

```bash
npx intlayer config push
```

## 第一篇文章

在 Studio 中打开 **Database** 页面，添加一篇文章，用英文写。

<StudioView page="database" />

几秒后就会出现法语版和西班牙语版。把读起来别扭的地方改掉：你亲手修改过的翻译永远不会被覆盖。

## 文章列表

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

这里的 `title` 是普通字符串，因为我们指定了语言。`select` 排除了列表中不显示的正文。

## 文章及其评论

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

`languages` 会生成 `hreflang` 标签，让 Google 把法语读者带到法语页面。[hreflang 指南](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/hreflang_guide_multilingual_seo.md)介绍了常见的坑。

## 保存评论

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

locale 告诉 Intlayer 从哪种语言翻译。我们从页面获取它：如果有人在英文页面上用西班牙语写，内容会被存为英语，翻译质量就会受影响。如果你的读者经常这样做，可以在表单旁加一个语言选择器。

翻译完成之前，评论以原文显示。

## 上线之前

- **评论会消耗 AI 额度。** 每条评论都会翻译成所有语言。请限制每个用户的评论数量，或者在 `comment` 上设置 `autoFill: false`，让评论保持原文。
- **没有任何审核。** 添加 `status` 字段，在页面中按它筛选，并在 Studio 中审核评论。
- **搜索功能很基础。** `contains` 只能在标题中查找子字符串。真正的全文搜索需要其他工具。
- **读几篇译文。** 带双关语的标题很少能翻译得好。

如果你不使用 Next.js，或者想直接从浏览器写入评论，文档中介绍了其他情况：

- [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_database.md)
