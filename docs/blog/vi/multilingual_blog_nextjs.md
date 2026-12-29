---
createdAt: 2026-12-28
updatedAt: 2026-12-28
priority: 7
title: "Xây dựng blog đa ngôn ngữ có bình luận với Next.js"
description: "Xây dựng một blog Next.js có bài viết và bình luận được dịch tự động: hai bảng, hai trang, một form bình luận và các thẻ SEO cho từng ngôn ngữ."
keywords:
  - Blog đa ngôn ngữ
  - Next.js
  - App Router
  - Bình luận
  - Dịch thuật
  - Server Actions
  - Cơ sở dữ liệu
  - i18n
slugs:
  - blog
  - multilingual-blog-nextjs
author: aymericzip
---

# Xây dựng blog đa ngôn ngữ có bình luận với Next.js

Dịch các nút của một blog thì dễ: chúng thay đổi hai lần mỗi năm và nằm gọn trong một file JSON. Bài viết thì khó hơn. Ai đó sửa một lỗi chính tả trong bản tiếng Anh, thế là bản tiếng Pháp lỗi thời. Rồi một độc giả bình luận bằng tiếng Tây Ban Nha, và không ai khác hiểu được.

Trong bài này, chúng ta xây dựng một blog nhỏ giải quyết cả hai. Bạn viết bài bằng một ngôn ngữ, độc giả bình luận bằng ngôn ngữ của họ, và ai cũng đọc được mọi thứ bằng ngôn ngữ của mình.

Chúng ta dùng Next.js với App Router, và Intlayer Database để lưu và dịch các bản ghi. `@intlayer/db` vẫn đang ở bản xem trước, nên hôm nay tôi chưa chuyển một blog có sẵn sang đó.

<TOC />

## Những gì bạn cần

- Một ứng dụng Next.js có `next-intlayer` và segment `[locale]`. Nếu bắt đầu từ con số không, hãy làm theo [hướng dẫn này](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md) trước.
- Một khóa truy cập từ [Intlayer Studio](https://studio.intlayer.org/projects#access-keys), đặt làm `INTLAYER_CLIENT_ID` và `INTLAYER_CLIENT_SECRET` trong `.env`.
- Người dùng có thể đăng nhập, để bình luận. Thư viện xác thực nào cũng được.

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

## Hai bảng

Một bài viết có slug, tiêu đề và nội dung Markdown. Một bình luận có nội dung, bài viết và tác giả.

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

`translatable()` đánh dấu những gì cần dịch. Slug và tên tác giả không cần. `autoFill` bắt đầu dịch sau mỗi lần ghi, và `cascade` xóa các bình luận của bài viết đã xóa.

Cả hai bảng đều không đọc được từ trình duyệt. Các trang của chúng ta chạy trên server nên không cần điều đó.

Gửi các bảng đến Intlayer:

```bash
npx intlayer config push
```

## Bài viết đầu tiên

Mở trang **Database** trong Studio, thêm một bài viết và viết bằng tiếng Anh.

<StudioView page="database" />

Bản tiếng Pháp và tiếng Tây Ban Nha xuất hiện sau vài giây. Hãy sửa những chỗ nghe chưa ổn: bản dịch do chính bạn sửa sẽ không bao giờ bị ghi đè.

## Danh sách bài viết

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

Ở đây `title` là một string thuần, vì chúng ta đã yêu cầu một ngôn ngữ. `select` bỏ qua phần nội dung mà danh sách không hiển thị.

## Bài viết và các bình luận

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

`languages` tạo các thẻ `hreflang`, để Google đưa độc giả Pháp đến trang tiếng Pháp. [Hướng dẫn về hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/hreflang_guide_multilingual_seo.md) nói rõ các lỗi thường gặp.

## Lưu bình luận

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

Locale cho Intlayer biết cần dịch từ ngôn ngữ nào. Chúng ta lấy nó từ trang: nếu ai đó viết tiếng Tây Ban Nha trên trang tiếng Anh, nội dung sẽ được lưu là tiếng Anh, và bản dịch sẽ kém đi. Nếu độc giả của bạn hay làm vậy, hãy thêm một ô chọn ngôn ngữ cạnh form.

Trong khi chờ bản dịch, bình luận hiển thị bằng ngôn ngữ gốc.

## Trước khi đưa lên production

- **Bình luận tốn credit AI.** Mỗi bình luận được dịch sang mọi ngôn ngữ. Hãy giới hạn số bình luận của mỗi người dùng, hoặc đặt `autoFill: false` cho `comment` và giữ chúng ở ngôn ngữ gốc.
- **Không có kiểm duyệt.** Thêm trường `status`, lọc theo trường đó trong trang, và duyệt bình luận trong Studio.
- **Tìm kiếm còn đơn giản.** `contains` tìm một chuỗi con trong tiêu đề. Để tìm kiếm toàn văn thực sự, bạn cần một công cụ khác.
- **Hãy đọc thử vài bản dịch.** Tiêu đề chơi chữ hiếm khi còn nguyên ý.

Nếu bạn không dùng Next.js, hoặc muốn ghi bình luận trực tiếp từ trình duyệt, tài liệu có hướng dẫn cho các trường hợp khác:

- [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_database.md)
