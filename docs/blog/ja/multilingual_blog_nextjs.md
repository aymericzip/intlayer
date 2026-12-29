---
createdAt: 2026-12-28
updatedAt: 2026-12-28
priority: 7
title: "Next.js でコメント付きの多言語ブログを作る"
description: "記事もコメントも自動で翻訳される Next.js ブログを作ります。テーブル 2 つ、ページ 2 つ、コメントフォーム、言語ごとの SEO タグで完成です。"
keywords:
  - 多言語ブログ
  - Next.js
  - App Router
  - コメント
  - 翻訳
  - Server Actions
  - データベース
  - i18n
slugs:
  - blog
  - multilingual-blog-nextjs
author: aymericzip
---

# Next.js でコメント付きの多言語ブログを作る

ブログのボタンを翻訳するのは簡単です。変わるのは年に 2 回ほどで、JSON ファイル 1 つに収まります。記事はもっと大変です。誰かが英語版の誤字を直すと、フランス語版は古くなります。そのうち読者がスペイン語でコメントを書き、他の誰にも読めません。

この記事では、その両方に対応する小さなブログを作ります。記事は 1 つの言語で書き、読者は自分の言語でコメントし、誰もがすべてを自分の言語で読めます。

Next.js の App Router と、レコードの保存と翻訳を担う Intlayer Database を使います。`@intlayer/db` はまだプレビュー版なので、既存のブログを今すぐ移行するのはおすすめしません。

<TOC />

## 必要なもの

- `next-intlayer` と `[locale]` セグメントのある Next.js アプリ。ゼロから始める場合は、先に[このガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_16.md)を進めてください。
- [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) のアクセスキー。`.env` に `INTLAYER_CLIENT_ID` と `INTLAYER_CLIENT_SECRET` として設定します。
- コメント用に、ログインできるユーザー。認証ライブラリは何でもかまいません。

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

## 2 つのテーブル

記事には slug、タイトル、Markdown の本文があります。コメントにはテキスト、記事、投稿者があります。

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

`translatable()` は翻訳する対象を示します。slug と投稿者名には不要です。`autoFill` は書き込みのたびに翻訳を開始し、`cascade` は記事が削除されるとそのコメントも削除します。

どちらのテーブルもブラウザからは読めません。ページはサーバーで動くので、その必要がないからです。

テーブルを Intlayer に送信します：

```bash
npx intlayer config push
```

## 最初の記事

Studio で **Database** ページを開き、記事を追加して英語で書きます。

<StudioView page="database" />

数秒後にフランス語版とスペイン語版が現れます。不自然な箇所は直しましょう。自分で編集した翻訳が上書きされることはありません。

## 記事の一覧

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

言語を指定しているので、ここでの `title` は単純な文字列です。`select` で、一覧に表示しない本文を除いています。

## 記事とコメント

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

`languages` が `hreflang` タグを出力し、Google はフランス語の読者をフランス語のページに案内します。落とし穴については [hreflang ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/hreflang_guide_multilingual_seo.md)で解説しています。

## コメントを保存する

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

locale は、どの言語から翻訳するかを Intlayer に伝えます。ここではページから取得しています。英語のページでスペイン語を書いた場合は英語として保存され、翻訳の質が落ちます。そうした読者が多いなら、フォームの横に言語の選択欄を付けましょう。

翻訳ができるまで、コメントは元の言語で表示されます。

## 公開する前に

- **コメントは AI クレジットを消費します。** 1 件ごとにすべての言語へ翻訳されます。ユーザーごとのコメント数を制限するか、`comment` に `autoFill: false` を設定して元の言語のままにしてください。
- **モデレーションはありません。** `status` フィールドを追加してページで絞り込み、Studio でコメントを承認してください。
- **検索は基本的なものだけです。** `contains` はタイトルの部分文字列を検索します。本格的な全文検索には別のツールが必要です。
- **翻訳をいくつか読んでみてください。** 言葉遊びのあるタイトルは、翻訳するとたいてい台無しになります。

Next.js を使わない場合や、ブラウザから直接コメントを書き込みたい場合については、ドキュメントで説明しています：

- [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_database.md)
