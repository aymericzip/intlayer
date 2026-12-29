---
createdAt: 2026-12-28
updatedAt: 2026-12-28
priority: 7
title: "Next.js로 댓글이 있는 다국어 블로그 만들기"
description: "글과 댓글이 자동으로 번역되는 Next.js 블로그를 만들어 보세요. 테이블 두 개, 페이지 두 개, 댓글 폼, 언어별 SEO 태그면 충분합니다."
keywords:
  - 다국어 블로그
  - Next.js
  - App Router
  - 댓글
  - 번역
  - Server Actions
  - 데이터베이스
  - i18n
slugs:
  - blog
  - multilingual-blog-nextjs
author: aymericzip
---

# Next.js로 댓글이 있는 다국어 블로그 만들기

블로그의 버튼을 번역하기는 쉽습니다. 일 년에 두 번 바뀌고 JSON 파일 하나에 들어가니까요. 글은 더 어렵습니다. 누군가 영어판의 오타를 고치면 프랑스어판은 낡은 버전이 됩니다. 그러다 한 독자가 스페인어로 댓글을 남기면 다른 사람은 아무도 이해하지 못합니다.

이 글에서는 두 가지를 모두 해결하는 작은 블로그를 만듭니다. 글은 한 언어로 쓰고, 독자는 자신의 언어로 댓글을 달고, 모두가 모든 내용을 자신의 언어로 읽습니다.

Next.js의 App Router와, 레코드를 저장하고 번역하는 Intlayer Database를 사용합니다. `@intlayer/db`는 아직 프리뷰 단계라서, 저라면 지금 기존 블로그를 옮기지는 않겠습니다.

<TOC />

## 준비물

- `next-intlayer`와 `[locale]` 세그먼트가 있는 Next.js 앱. 처음부터 시작한다면 먼저 [이 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_16.md)를 따라 하세요.
- [Intlayer Studio](https://studio.intlayer.org/projects#access-keys)의 액세스 키. `.env`에 `INTLAYER_CLIENT_ID`와 `INTLAYER_CLIENT_SECRET`으로 넣습니다.
- 댓글을 위해 로그인할 수 있는 사용자. 인증 라이브러리는 무엇이든 괜찮습니다.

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

## 테이블 두 개

글에는 slug, 제목, Markdown 본문이 있습니다. 댓글에는 텍스트, 글, 작성자가 있습니다.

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

`translatable()`은 번역할 대상을 표시합니다. slug와 작성자 이름에는 필요 없습니다. `autoFill`은 쓸 때마다 번역을 시작하고, `cascade`는 삭제된 글의 댓글을 삭제합니다.

두 테이블 모두 브라우저에서 읽을 수 없습니다. 페이지가 서버에서 실행되므로 그럴 필요가 없습니다.

테이블을 Intlayer로 보내세요:

```bash
npx intlayer config push
```

## 첫 번째 글

Studio에서 **Database** 페이지를 열고 글을 추가해 영어로 작성하세요.

<StudioView page="database" />

몇 초 뒤 프랑스어판과 스페인어판이 나타납니다. 어색한 부분은 고치세요. 직접 수정한 번역은 절대 덮어쓰지 않습니다.

## 글 목록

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

언어를 지정했으므로 여기서 `title`은 단순한 문자열입니다. `select`는 목록에 표시하지 않는 본문을 제외합니다.

## 글과 댓글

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

`languages`는 `hreflang` 태그를 작성해 Google이 프랑스 독자를 프랑스어 페이지로 보내게 합니다. 주의할 점은 [hreflang 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/hreflang_guide_multilingual_seo.md)에서 다룹니다.

## 댓글 저장하기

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

locale은 어떤 언어에서 번역할지 Intlayer에 알려 줍니다. 여기서는 페이지에서 가져옵니다. 영어 페이지에서 스페인어로 쓰면 영어로 저장되고 번역 품질이 떨어집니다. 독자들이 자주 그런다면 폼 옆에 언어 선택기를 추가하세요.

번역이 준비될 때까지 댓글은 원래 언어로 표시됩니다.

## 배포하기 전에

- **댓글은 AI 크레딧을 소모합니다.** 댓글마다 모든 언어로 번역됩니다. 사용자당 댓글 수를 제한하거나, `comment`에 `autoFill: false`를 설정해 원래 언어로 두세요.
- **검수 기능은 없습니다.** `status` 필드를 추가해 페이지에서 필터링하고, Studio에서 댓글을 승인하세요.
- **검색은 기본적인 수준입니다.** `contains`는 제목에서 부분 문자열을 찾습니다. 본격적인 전문 검색에는 다른 도구가 필요합니다.
- **번역을 몇 개 읽어 보세요.** 말장난이 들어간 제목은 살아남는 경우가 드뭅니다.

Next.js를 쓰지 않거나 브라우저에서 바로 댓글을 쓰고 싶다면, 문서에서 다른 경우를 확인하세요:

- [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_database.md)
