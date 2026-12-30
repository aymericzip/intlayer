---
createdAt: 2026-12-13
updatedAt: 2026-12-30
priority: 8
title: "Intlayer Database：AI が翻訳する多言語テーブル"
description: "zod で宣言した型付きテーブルに、記事、商品、コメントを保存できます。Auto Fill が翻訳し、ユーザーはブラウザや React Native アプリから自分のレコードを書き込めます。"
keywords:
  - データベース
  - 多言語データベース
  - 翻訳可能なフィールド
  - Auto Fill
  - ユーザー所有のレコード
  - A/B テスト
  - Zod
  - Studio
  - Intlayer
slugs:
  - doc
  - concept
  - database
history:
  - version: 10.0.0
    date: 2026-12-13
    changes: "初版"
author: aymericzip
---

# Intlayer Database

Intlayer Database は、記事、商品、コメントなど毎日変わるコンテンツを保存します。1 つの言語でレコードを書くと、[Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/autoFill.md) が他の言語に翻訳します。

テーブルからコメントまでの完全な例：

- [Next.js でコメント付きの多言語ブログを作る](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/multilingual_blog_nextjs.md)

> `@intlayer/db` はプレビュー版です。10.0.0 の canary としてのみ公開されており、API は今後変わる可能性があります。

## 目次

<TOC />

## 辞書とテーブルのどちらを使う？

ボタンの文言は、コンポーネントの隣の[辞書](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)に置きます。ブログ記事はテーブルに置きます。記事には id があり、絞り込み、並べ替え、一括編集ができます。

## はじめに

<Steps>
<Step number={1} title="パッケージをインストールする">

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

</Step>
<Step number={2} title="アクセスキーを設定する">

[Intlayer Studio](https://studio.intlayer.org/projects#access-keys) でアクセスキーを作成し、`.env` に追加します：

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

シークレットはサーバーにとどまります。ブラウザが受け取るのは、公開情報である `clientId` だけです。

</Step>
<Step number={3} title="記事のテーブルを宣言する">

`schemas` が記事の形を定義し、`database.tables` が保存します：

```ts fileName="intlayer.config.ts"
import { translatable } from "@intlayer/db/schema";
import { type IntlayerConfig, Locales } from "intlayer";
import { z } from "zod";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    applicationURL: process.env.APPLICATION_URL, // e.g. https://my-app.com
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  schemas: {
    blogPost: z.object({
      slug: z.string().regex(/^[a-z0-9-]+$/),
      title: translatable(z.string().max(120)),
      content: translatable(z.string(), { format: "markdown" }),
    }),
  },
  database: {
    tables: {
      blogPost: {
        autoFill: true, // translates the `translatable()` fields
        publicRead: true, // lets the browser read the posts
        indexes: [{ fields: ["slug"], unique: true }],
      },
    },
  },
};

export default config;
```

</Step>
<Step number={4} title="プッシュする">

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="bun"
bun intlayer config push
```

</Step>
<Step number={5} title="Studio で記事を書く">

[Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md) の **Database** ページを開き、英語で記事を追加します。数秒後に他の言語も揃います。

<StudioView page="database" />

</Step>
<Step number={6} title="記事を表示する">

各テーブルは `@intlayer/db` からエクスポートされ、設定に基づいて型が付きます：

<Tabs group="framework">
  <Tab label="Next.js" value="nextjs">

```tsx fileName="src/app/[locale]/blog/page.tsx"
import { blogPost } from "@intlayer/db";

const BlogPage = async ({
  params,
}: {
  params: Promise<{ locale: string }>;
}) => {
  const { locale } = await params;
  const { items } = await blogPost.list({ locale });

  return (
    <ul>
      {items.map(({ _id, title }) => (
        <li key={_id}>{title}</li>
      ))}
    </ul>
  );
};

export default BlogPage;
```

  </Tab>
  <Tab label="React" value="react">

```tsx fileName="src/blog/BlogPosts.tsx"
import { blogPost } from "@intlayer/db";
import { useQuery } from "@tanstack/react-query";
import { useLocale } from "react-intlayer";

export const BlogPosts = () => {
  const { locale } = useLocale();
  const { data } = useQuery({
    queryKey: ["blogPost", locale],
    queryFn: () => blogPost.list({ locale }),
  });

  return (
    <ul>
      {data?.items.map(({ _id, title }) => (
        <li key={_id}>{title}</li>
      ))}
    </ul>
  );
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/blog/BlogPosts.vue"
<script setup lang="ts">
import { blogPost } from "@intlayer/db";
import { shallowRef, watchEffect } from "vue";
import { useLocale } from "vue-intlayer";

const { locale } = useLocale();
const posts = shallowRef<{ _id: string; title?: string }[]>([]);

watchEffect(async () => {
  const { items } = await blogPost.list({ locale: locale.value });
  posts.value = items;
});
</script>

<template>
  <ul>
    <li v-for="post in posts" :key="post._id">{{ post.title }}</li>
  </ul>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/blog/BlogPosts.svelte"
<script lang="ts">
  import { blogPost } from "@intlayer/db";
  import { useLocale } from "svelte-intlayer";

  const { locale } = useLocale();
</script>

{#await blogPost.list({ locale: $locale }) then { items }}
  <ul>
    {#each items as post (post._id)}
      <li>{post.title}</li>
    {/each}
  </ul>
{/await}
```

  </Tab>
</Tabs>

</Step>
</Steps>

## 読み取り

クエリを変更して、返ってくる結果を確認してみましょう：

<DatabaseView view="query" />

1 件のレコードを読むには `get` を使います。レコードがない場合は `null` を返します：

```ts
const post = await blogPost.get(postId, { locale: "fr" });
```

<AccordionGroup>
<Accordion header="フィルターとページネーション">

```ts
const { items, cursor } = await blogPost.list({
  where: {
    title: { contains: "train" }, // searched in `locale`
    or: [{ slug: "night-trains" }, { slug: "slow-bread" }],
  },
  limit: 20, // 20 by default, 100 at most
  cursor: previousCursor, // `null` on the last page
  locale: "fr",
});
```

演算子：`eq`、`ne`、`in`、`nin`、`gt`、`gte`、`lt`、`lte`、`exists`、`contains`（大文字と小文字を区別しない）、`has`（配列が値を含む）、`and`、`or`。

すべてのレコードに `_id`、`_createdAt`、`_updatedAt` が付きます。

</Accordion>
<Accordion header="型と、URL から受け取る id">

```tsx
import { blogPost, type TableRecord } from "@intlayer/db";

const postId = blogPost.normalizeId(searchParams.get("post")); // null when invalid

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

</Accordion>
</AccordionGroup>

## 書き込み

サーバーからはすべてのテーブルに書き込めます：

```ts
const postId = await blogPost.insert(
  { slug: "hello-world", title: "Hello world", content: "# Hello" },
  { locale: "en" }
);

await blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await blogPost.delete(postId);
```

<AccordionGroup>
<Accordion header="複数の書き込みをまとめて行う">

`insertMany` は 1 つのテーブルに複数のレコードを挿入します。`db.batch` は任意のテーブルに対する最大 500 件の書き込みを、1 つのトランザクションで実行します：

```ts
import { blogPost, comment, db } from "@intlayer/db";

const post = blogPost.insertOperation(
  { slug: "first-post", title: "First post", content: "…" },
  { locale: "en" }
);

await db.batch([
  post,
  comment.insertOperation(
    { postId: post.id, body: "First!", authorId },
    { locale: "en" }
  ),
]);
```

</Accordion>
<Accordion header="他の人の変更を上書きしない">

読み取った `_updatedAt` を `expectedUpdatedAt` として渡します。その後レコードが変更されていれば、更新は失敗します。

</Accordion>
</AccordionGroup>

## 翻訳

フィールドを `translatable()` で囲むと、言語ごとに値を保存します。slug や価格などの他のフィールドは値が 1 つだけで、AI に送信されることはありません。

<DatabaseView view="languages" />

- `locale` を付けて書いた値が原文です。原文が変わると、Auto Fill が再翻訳します。
- 手動で書いた翻訳は保持され、原文が変わると `stale` と表示されます。
- 翻訳がない場合は、`fallbackLocale`、デフォルトの言語、原文の順に使われます。

<AccordionGroup>
<Accordion header="すべての言語を一度に読み書きする">

`locale` を省略します：

```ts
await blogPost.insert({
  slug: "hello-world",
  title: { en: "Hello world", fr: "Bonjour le monde" },
  content: { en: "# Hello", fr: "# Bonjour" },
});

const post = await blogPost.get(postId);
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde' }
```

</Accordion>
<Accordion header="translatable() のオプション">

| オプション                                 | 効果                                             |
| ------------------------------------------ | ------------------------------------------------ |
| `format`：`'text'`、`'markdown'`、`'html'` | Studio で使うエディターと、AI への指示           |
| `autoFill: false`                          | 手動でのみ入力。言語ごとに異なる slug などに使用 |

</Accordion>
<Accordion header="各翻訳のステータス">

`withTranslationStatus: true` を付けて読み取ると、`_translation` に各フィールドの状態として `source`、`manual`、`auto`、`pending`、`stale`、`failed`、`missing` のいずれかが入ります。

</Accordion>
</AccordionGroup>

## ユーザーに自分のレコードを書き込ませる

サーバーは何でも書き込めます。ブラウザと React Native アプリは、レコードの所有者を保持するフィールドを指定するまで、`publicRead` のテーブルを読むことしかできません。

次のルールを設定すると、ログイン中のユーザーは自分のコメントだけを追加、編集、削除できます：

```ts fileName="intlayer.config.ts"
schemas: {
  // ...blogPost
  comment: z.object({
    postId: id("blogPost", { onDelete: "cascade" }), // deleted with its post
    body: translatable(z.string().min(1).max(2000)),
    authorId: z.string(),
  }),
},
database: {
  auth: {
    jwt: {
      jwksURL: "https://my-app.com/api/auth/jwks", // public keys of your auth provider
      issuer: "https://my-app.com",
      audience: "intlayer",
    },
  },
  tables: {
    // ...blogPost
    comment: {
      autoFill: true,
      indexes: [["postId"], ["authorId"]],
      publicRead: { fields: ["postId", "body"] }, // hides `authorId`
      owner: {
        field: "authorId", // user id, set from the token
        allow: ["read", "insert", "update", "delete"],
        writableFields: ["postId", "body"],
      },
    },
  },
},
```

アプリの起動時に、ユーザーのトークンを一度だけクライアントに渡します：

```ts fileName="src/main.ts"
import { configureDB, createEndUserAuth } from "@intlayer/db";

configureDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT, or null when signed out
  }),
});
```

あとは、どのコンポーネントからでも書き込めます：

```ts
await comment.insert({ postId, body }, { locale });
```

<AccordionGroup>
<Accordion header="どの認証プロバイダーが使えますか？">

`RS256`、`ES256`、`EdDSA` のいずれかで JWT に署名し、公開鍵を公開しているプロバイダーなら使えます。`jwt` プラグインを入れた Better Auth、Clerk、Firebase Auth、Supabase Auth、Auth0 などです。`issuer` と `audience` はトークンと完全に一致する必要があり、`sub` がユーザー id になります。

`jwt` には配列も渡せるので、プロバイダーの移行に使えます。プロバイダーが停止していても、発行済みのトークンは期限が切れるまで、最長 24 時間使えます。

</Accordion>
<Accordion header="エラー">

- `RECORD_NOT_FOUND`：レコードが他のユーザーのものです。
- `PERMISSION_DENIED`：フィールドが `writableFields` に含まれていません。
- `SERVER_ONLY`：テーブルに `owner` ルールがないため、サーバーからしか書き込めません。

公開の読み取りでは、公開フィールドでのみ絞り込みと並べ替えができます。

</Accordion>
<Accordion header="公開前にコメントを確認する">

`status` フィールドを追加し、`writableFields` には含めず、公開済みのものだけを表示します：

```ts
comment: {
  // status: z.enum(['pending', 'published']).default('pending') in the schema
  publicRead: { where: { status: 'published' }, fields: ['postId', 'body'] },
  owner: { field: 'authorId', allow: ['insert'], writableFields: ['postId', 'body'] },
},
```

ステータスは Studio またはサーバーから変更します。

</Accordion>
</AccordionGroup>

## サーバーで独自のコードを実行する

独自のセッションの確認、メールの送信、モデレーションルールの適用を行うには、書き込みがサーバーを経由する必要があります。

<Tabs group="database-functions">
  <Tab label="Intlayer Live" value="live">

[Intlayer Live](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/live-sync.md) は、どのフレームワークでも関数を実行できます。`.db.ts` ファイルに関数を書きます：

```ts fileName="src/comments/comments.db.ts"
import { DatabaseError, mutation } from "@intlayer/db";
import { id } from "@intlayer/db/schema";
import { z } from "zod";

export const addComment = mutation({
  key: "comment",
  validation: {
    postId: id("blogPost"),
    body: z.string().min(1).max(2000),
  },
  handler: async ({ db, request, locale }, { postId, body }) => {
    const user = await getAppUser(request); // your own session
    if (!user) throw new DatabaseError("UNAUTHORIZED");

    return db.comment.insert({ postId, body, authorId: user.id }, { locale });
  },
});
```

有効にして、開発環境でも本番環境でも [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/live-sync.md#live-contentを有効にする) でアプリを起動します：

```ts fileName="intlayer.config.ts"
liveContent: { enabled: true },
database: { exposeFunctions: true /* ... */ },
```

あとは、どのコンポーネントからでも `key` の名前で呼び出せます：

```ts
import { comment } from "@intlayer/db";

await comment.addComment({ postId, body }, { locale });
```

> `exposeFunctions` を有効にすると、どの訪問者も `.db` ファイルのすべての関数を呼び出せます。それぞれの関数でセッションを確認してください。

<AccordionGroup>
<Accordion header=".db ファイルの仕組み">

- `key` はテーブル名でも、それ以外の名前でもかまいません。`key: "blog"` とすると `blog.addComment()` になります。ビルド時に読み取られるため、単純な文字列で書いてください。
- 読み取りだけの関数には、`mutation` の代わりに `query` を使います。
- これらのファイルのコードがブラウザに届くことはありません。直接インポートせず、`@intlayer/db` から `key` をインポートしてください。
- サーバーでは、`comment.addComment()` は Intlayer Live なしで動作します。セッションを確認するには `request` を渡します。
- バンドラーなしで Node.js が実行するスクリプトは、`node --import @intlayer/db/register` で起動します。

</Accordion>
<Accordion header="制限">

- 関数はフレームワークの外で実行されるため、Next.js の `cookies()` や `revalidateTag()` は動作しません。代わりに `request` を読み取ってください。
- レスポンスは JSON で送信されるため、`Date` は文字列として届きます。
- `liveContent.url` がサイトと別のオリジンにある場合、ブラウザは Cookie を送信しません。`configureDBFunctions({ headers })` でトークンを送信してください。

</Accordion>
<Accordion header="代わりに自分のサーバーを使う">

`createDBHandler()` は標準の `Request` を受け取り、`Response` を返します：

```ts fileName="server.ts"
import { createDBHandler } from "@intlayer/db/handler";

const handler = createDBHandler();

app.post("/api/intlayer-db", (context) => handler(context.req.raw)); // Hono
```

```ts fileName="src/main.ts"
import { configureDBFunctions } from "@intlayer/db";

configureDBFunctions({ url: "https://my-app.com/api/intlayer-db" });
```

</Accordion>
</AccordionGroup>

  </Tab>
  <Tab label="Framework server functions" value="framework">

<Tabs group="framework">
  <Tab label="Next.js" value="nextjs">

```ts fileName="src/comments/addComment.ts"
"use server";

import { comment, type Id } from "@intlayer/db";
import { getLocale } from "next-intlayer/server";

export const addComment = async (postId: Id<"blogPost">, body: string) => {
  const user = await getUser(); // your own session
  if (!user) throw new Error("Unauthorized");

  return comment.insert(
    { postId, body, authorId: user.id },
    { locale: await getLocale() }
  );
};
```

  </Tab>
  <Tab label="TanStack Start" value="tanstackstart">

```ts fileName="src/comments/addComment.ts"
import { comment } from "@intlayer/db";
import { id } from "@intlayer/db/schema";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const addComment = createServerFn({ method: "POST" })
  .validator(
    z.object({ postId: id("blogPost"), body: z.string(), locale: z.string() })
  )
  .handler(async ({ data: { locale, ...values } }) => {
    const user = await getUser(); // your own session
    if (!user) throw new Error("Unauthorized");

    return comment.insert({ ...values, authorId: user.id }, { locale });
  });
```

  </Tab>
  <Tab label="React Router" value="reactrouter">

```ts fileName="app/routes/post.ts"
import { blogPost, comment } from "@intlayer/db";
import type { ActionFunctionArgs } from "react-router";

export const action = async ({ request, params }: ActionFunctionArgs) => {
  const user = await getUser(request); // your own session
  const postId = blogPost.normalizeId(params.postId);
  if (!user || !postId) throw new Response("Unauthorized", { status: 401 });

  const formData = await request.formData();

  return comment.insert(
    { postId, body: String(formData.get("body")), authorId: user.id },
    { locale: params.locale }
  );
};
```

  </Tab>
  <Tab label="Nuxt" value="nuxt">

```ts fileName="server/api/comments.post.ts"
import { blogPost, comment } from "@intlayer/db";

export default defineEventHandler(async (event) => {
  const user = await getUser(event); // your own session
  const { postId, body, locale } = await readBody(event);
  const id = blogPost.normalizeId(postId);
  if (!user || !id) throw createError({ statusCode: 401 });

  return comment.insert({ postId: id, body, authorId: user.id }, { locale });
});
```

  </Tab>
  <Tab label="SvelteKit" value="sveltekit">

```ts fileName="src/routes/[locale]/blog/[postId]/+page.server.ts"
import { blogPost, comment } from "@intlayer/db";
import { error } from "@sveltejs/kit";
import type { Actions } from "./$types";

export const actions: Actions = {
  addComment: async ({ request, params, locals }) => {
    const postId = blogPost.normalizeId(params.postId);
    if (!locals.user || !postId) error(401); // your own session

    const formData = await request.formData();

    await comment.insert(
      { postId, body: String(formData.get("body")), authorId: locals.user.id },
      { locale: params.locale }
    );
  },
};
```

  </Tab>
  <Tab label="Astro" value="astro">

```ts fileName="src/actions/index.ts"
import { comment } from "@intlayer/db";
import { id } from "@intlayer/db/schema";
import { ActionError, defineAction } from "astro:actions";
import { z } from "astro/zod";

export const server = {
  addComment: defineAction({
    input: z.object({
      postId: id("blogPost"),
      body: z.string(),
      locale: z.string(),
    }),
    handler: async ({ locale, ...values }, { locals }) => {
      if (!locals.user) throw new ActionError({ code: "UNAUTHORIZED" });

      return comment.insert(
        { ...values, authorId: locals.user.id },
        { locale }
      );
    },
  }),
};
```

  </Tab>
</Tabs>

  </Tab>
</Tabs>

React Query や SWR では、これらの呼び出しをそのまま渡し、キーに言語を含めます：

<Tabs group="data-fetching">
  <Tab label="React Query" value="react-query">

```tsx
const queryKey = ["comment", postId, locale];

const { data } = useQuery({
  queryKey,
  queryFn: () => comment.list({ where: { postId }, locale }),
});

const { mutate } = useMutation({
  mutationFn: (body: string) =>
    comment.addComment({ postId, body }, { locale }),
  onSuccess: () => queryClient.invalidateQueries({ queryKey }),
});
```

  </Tab>
  <Tab label="SWR" value="swr">

```tsx
const key = ["comment", postId, locale];

const { data } = useSWR(key, () => comment.list({ where: { postId }, locale }));

const { trigger } = useSWRMutation(
  key,
  (_key, { arg: body }: { arg: string }) =>
    comment.addComment({ postId, body }, { locale })
);
```

  </Tab>
</Tabs>

## リレーション

`id("author")` は別のテーブルのレコードを参照します。テーブルでリレーションに名前を付けると、記事と一緒に読み込めます：

```ts fileName="intlayer.config.ts"
schemas: {
  author: z.object({ name: z.string().max(80) }),
  blogPost: z.object({
    // ...slug, title, content
    authorId: id("author"),
  }),
},
database: {
  tables: {
    author: { publicRead: true },
    blogPost: {
      relations: {
        author: { field: "authorId" },
        comments: { table: "comment", field: "postId" }, // the other way round
      },
    },
  },
},
```

```ts
const post = await blogPost.get(postId, {
  locale: "fr",
  include: { author: true, comments: { limit: 10 } },
});

post?.author?.name;
post?.comments.items;
```

<AccordionGroup>
<Accordion header="参照先のレコードが削除されたとき">

| `id()` の `onDelete`       | 効果                                                     |
| -------------------------- | -------------------------------------------------------- |
| `'restrict'`（デフォルト） | 参照しているレコードがある間は、削除が失敗する           |
| `'cascade'`                | 参照しているレコードも削除される                         |
| `'unlink'`                 | 任意フィールドが削除されるか、配列から id が取り除かれる |

</Accordion>
<Accordion header="1 つの記事に複数のタグ">

id の配列 `tagIds: z.array(id("tag", { onDelete: "unlink" })).max(20)` を使い、続いて `relations: { tags: { field: "tagIds" } }` を指定します。

</Accordion>
<Accordion header="制限">

- 1 リクエストにつきリレーションは 5 つ、深さは 2 階層までです。
- `list` では、`comments` のようなリレーションは件数の取得だけができます：`comments: { count: true }`。
- ブラウザでは、含めるテーブルも読み取り可能である必要があります。
- 関連テーブルのフィールドでは絞り込めません。先に id を読み取り、`in` で絞り込んでください。

</Accordion>
</AccordionGroup>

## レコードのバリアント

バリアントは、タイトルの A/B テストなどのために、レコードの一部のフィールドを置き換えます。テーブルに `variants: { names: ["short_title"] }` と宣言してから、次のように使います：

```ts
await blogPost.upsertVariant(
  postId,
  "short_title",
  { title: "Night trains" },
  { locale: "en" }
);

// Your app picks the group of the visitor
const post = await blogPost.get(postId, { locale, variant: "short_title" });
```

他のフィールドは元のレコードから取得されます。テストを終えるときは、バリアントを採用するなら `promoteVariant`、しないなら `deleteVariant` を呼び出します。

<Accordion header="オブジェクトによるバリアントとデフォルトのバリアント">

- テーブルに `variants: { objects: true }` があれば、`variant` には `{ tenant: "school1" }` のようなオブジェクトも渡せます。
- `["black_friday", "short_title"]` のような配列を渡すと、最初に見つかったバリアントが使われます。
- `configureDB({ variant: { blogPost: "short_title" } })` はすべての読み取りに適用されます。

</Accordion>

## テーブルを変更する

スキーマを編集して、もう一度プッシュします。新しいテーブル、任意フィールド、`default` のあるフィールドはそのまま適用されます。取り除いたテーブルは削除されず、アーカイブされます。

名前の変更などで既存のレコードが合わなくなると、プッシュ時にマイグレーションを求められます：

```ts fileName="db/migrations/20261213_rename_slug.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "slug is renamed path",
  steps: [transform.rename("slug", "path")],
});
```

<Accordion header="マイグレーションのステップ">

`rename`、`wrap`、`unwrap`、`toArray`、`cast`、`toTranslatable`、`fromTranslatable`、`setDefault`、`mapEnum`、`drop` があります。それ以外の処理には、`steps` の代わりに `up: (record) => newRecord` を書きます。

</Accordion>

## オプション

`database.tables` に書くテーブルのオプション：

| オプション   | デフォルト | 効果                                                                                                                                       |
| ------------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `indexes`    | none       | `['price']`、または `{ fields: ['slug'], unique: true }`。翻訳可能なフィールドのユニークインデックスは、言語ごとに適用されます。           |
| `autoFill`   | `false`    | 書き込みのたびに多言語フィールドを翻訳します。`{ locales, mode, overwriteManual }` も指定でき、`mode` は `'complete'` か `'review'` です。 |
| `publicRead` | `false`    | `true` にすると、ブラウザからテーブルを読めます。`{ where, fields }` で、見えるレコードとフィールドを制限します。                          |
| `owner`      | none       | 各ユーザーがブラウザから自分のレコードを編集できるようにします。                                                                           |
| `relations`  | none       | `include` で読み込める名前付きリレーション。[リレーション](#リレーション)を参照してください。                                              |
| `variants`   | `false`    | レコードのバリアントを許可します。[レコードのバリアント](#レコードのバリアント)を参照してください。                                        |

<AccordionGroup>
<Accordion header="対応しているフィールドの型">

`string`、`number`、`boolean`、`date`、`enum`、`literal`、`array`、ネストした `object`、`optional`、`nullable`、`default`、そして `id()` と `translatable()`。

- テーブル名は英字で始まり、英数字または `_` を使って 64 文字以内にします。
- フィールド名は `_` で始めることができず、`.` や `$` を含めることもできません。
- `refine` と `transform` は、`configureDB({ schemas })` を設定したサーバーでのみ実行されます。
- `.describe("…")` は、フィールドを翻訳する AI に文脈を伝えます。

</Accordion>
<Accordion header="configureDB() のオプション">

| オプション                 | 効果                                                                   |
| -------------------------- | ---------------------------------------------------------------------- |
| `auth`                     | `createEndUserAuth()` から取得した、ログイン中のユーザー               |
| `variant`                  | すべての読み取りで使うデフォルトのバリアント                           |
| `schemas`                  | サーバーの書き込みを先にローカルで検証するための zod スキーマ          |
| `backendURL`               | バックエンドの URL。デフォルトは `auth.backendURL`                     |
| `clientId`, `clientSecret` | アクセスキー。デフォルトは `auth.clientId` と `INTLAYER_CLIENT_SECRET` |

</Accordion>
</AccordionGroup>

## FAQ

<FAQ>

<Question title="テーブルはどこに保存されますか？自分のデータベースを使えますか？">

Intlayer のバックエンドが保存します。場所は Intlayer のクラウド、または [Intlayer をセルフホスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)している場合は自分のサーバーです。自前の SQL データベース（PostgreSQL、MySQL、SQLite）への接続は計画中です。

</Question>
<Question title="翻訳にはいくらかかりますか？">

Auto Fill はプランの AI クレジットを使います。AI に送信されるのは `translatable()` で囲んだフィールドだけで、slug、価格、日付には費用がかかりません。費用を抑えるには、`autoFill: { locales }` で対象の言語を絞るか、手動で翻訳するフィールドに `autoFill: false` を設定します。セルフホスト環境では、自分の AI キーを使います。

</Question>
<Question title="どれくらいのデータを保存できますか？">

容量はプランによって異なり、組織のすべてのプロジェクトと環境で共有されます。無料プランは 50 MB、Premium は 500 MB、Business と買い切りプランは 10 GB、セルフホスト環境は無制限です。目安として、10 KB の記事を 5 言語で保存すると約 50 KB になるので、50 MB には約 1,000 件の記事が入ります。

</Question>
<Question title="リアルタイム更新、全文検索、集計には対応していますか？">

いいえ。`contains` は大文字と小文字を区別せずに部分文字列を検索し、`{ count: true }` は逆方向のリレーションのレコード数を数えます。

</Question>
<Question title="データベースを使うのに Intlayer Live は必要ですか？">

いいえ。必要なのは、`.db` ファイルの関数をブラウザから呼び出すときだけです。Intlayer Live は、公開の読み取り結果をテーブルが変わるまでメモリに保持する役割も担います。

</Question>

</FAQ>
