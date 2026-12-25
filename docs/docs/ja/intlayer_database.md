---
createdAt: 2026-12-13
updatedAt: 2026-12-23
priority: 8
title: "Intlayer Database：AI が翻訳する多言語テーブル"
description: "Zod で宣言した型付きテーブルに商品、記事、ユーザー投稿を保存できます。Auto Fill が多言語フィールドを翻訳し、ユーザーはブラウザや React Native アプリから自分のレコードを編集できます。"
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
  - version: 9.12.0
    date: 2026-12-13
    changes: "初版"
author: aymericzip
---

# Intlayer Database

Intlayer Database は、商品や記事、レストランのページといったアプリのデータを型付きテーブルに保存します。多言語フィールドは [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/autoFill.md) が翻訳します。`intlayer.config.ts` に Zod でテーブルを宣言し、`@intlayer/db` クライアントで読み書きします。[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md) からも編集できます。

> Intlayer Database はプレビュー版です。`@intlayer/db` は 10.0.0 の canary 版のみ公開されており、API は今後変わる可能性があります。

## 目次

<TOC />

<StudioView page="database" />

## Intlayer Database を使う理由

<AccordionGroup>
<Accordion header="コンテンツとデータを一元管理">

UI の文言はコード内で[辞書](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)として宣言します。一方、商品や記事、ユーザーの投稿は日々変わるため、コードに書くのには向きません。通常は別の Studio や独自のデータベースに保存し、翻訳の手順も別途用意します。

Intlayer Database を使えば、両方を同じプロジェクトで管理し、ロケール、Studio、Auto Fill、アクセスキーを共有できます。

</Accordion>
<Accordion header="自動翻訳">

1 つの言語でレコードを書き込むと、数秒後に Auto Fill が多言語フィールドをプロジェクト内の他のロケールに翻訳します。翻訳 API を呼び出す必要はありません。手動の訳は上書きされず、原文を変更すると再翻訳されます。

</Accordion>
<Accordion header="使用例">

- 商品ページでは、販売者がフランス語で書いた説明を顧客が英語、スペイン語、ドイツ語で読めます。
- Reddit のようなフォーラムでは、投稿とコメントが閲覧者の言語で表示されます。
- 記事やランディングページは、編集者が 1 つの言語で執筆して全ロケールで公開できます。
- 店舗情報やプロフィール、賃貸物件、求人などをユーザーがウェブサイトや React Native アプリから登録できます（「[ユーザー所有のレコード](#ユーザー所有のレコード)」を参照）。

</Accordion>
</AccordionGroup>

## 辞書とテーブルの使い分け

| 種類                                                                                             | 用途                                                           |
| ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| [辞書](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md) | コンポーネントのそばで宣言する UI の文言                       |
| テーブル                                                                                         | 商品、記事、レビューなど、一括で作成、一覧表示、編集するデータ |

各レコードに ID があり、`list` で絞り込み、並べ替え、ページ分割ができます。テーブルは `db.<table>` で読み取ります。`useIntlayer` は使いません。

## セットアップ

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
<Step number={2} title="テーブルを宣言する">

`schemas` にデータ構造を定義します。`database.tables` にはテーブルとして使うスキーマとそのオプションを指定します。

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
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  schemas: {
    author: z.object({
      name: z.string().max(80),
      bio: translatable(z.string().max(500)),
    }),
    blogPost: z.object({
      slug: z.string().regex(/^[a-z0-9-]+$/),
      title: translatable(z.string().max(120)),
      content: translatable(z.string(), { format: "markdown" }),
      authorId: id("author"),
      publishedAt: z.date(),
    }),
  },
  database: {
    tables: {
      author: { autoFill: true },
      blogPost: {
        autoFill: true,
        publicRead: true,
        indexes: [{ fields: ["slug"], unique: true }, ["publishedAt"]],
        relations: { author: { field: "authorId" } },
      },
    },
  },
};

export default config;
```

</Step>
<Step number={3} title="アクセスキーを設定する">

[Intlayer Studio](https://studio.intlayer.org/projects#access-keys) でアクセスキーを作成し、`.env` に追加します。

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

シークレットはサーバーで保管します。ブラウザには公開用の `clientId` だけを渡します。

</Step>
<Step number={4} title="テーブルをプッシュする">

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

`--dry-run` を付けると、変更を適用せずに内容を確認できます。Studio の環境ごとにテーブルとデータは独立しています。

</Step>
<Step number={5} title="クライアントを作成する">

```ts fileName="src/db.ts"
import { createDB } from "@intlayer/db";

export const db = createDB();
```

サーバー、ブラウザ、React Native のどこでもこのファイルをインポートできます。`db.<table>` の型は設定から推論されます。

</Step>
</Steps>

## テーブルの宣言

- テーブル名は `schemas` のキーです。先頭は英字で、その後に英数字または `_` を最大 63 文字続けられます。
- テーブルスキーマのルートは `z.object` です。フィールド名の先頭に `_` は使えず、`.` と `$` も含められません。
- 対応する型は `string`、`number`、`boolean`、`date`、`enum`、`literal`、`array`、ネストした `object`、`optional`、`nullable`、`default`、および `id()` と `translatable()` です。
- バックエンドは `refine` と `transform` を検証しません。検証するのは `createDB({ schemas })` で作成したサーバークライアントだけです。
- スキーマやフィールドに `.describe('…')` を追加すると、翻訳する AI に文脈を伝えられます。

`database.tables` ではテーブルごとに次のオプションを指定できます。

| オプション   | 既定値  | 動作                                                                                                                                                                                         |
| ------------ | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | なし    | `['price']` または `{ fields: ['slug'], unique: true }` を指定します。翻訳可能なフィールドの一意性はロケールごとに保証されます。                                                             |
| `autoFill`   | `false` | 書き込みのたびに多言語フィールドを翻訳します。`{ locales, mode, overwriteManual }` を指定でき、`mode` は `'complete'` または `'review'` です。                                               |
| `publicRead` | `false` | `true` にするとブラウザからテーブルを読み取れます。`{ where, fields }` で公開するレコードとフィールドを制限します。「[ユーザー所有のレコード](#ユーザー所有のレコード)」を参照してください。 |
| `owner`      | なし    | ユーザーが自分のレコードをブラウザで編集できます。「[ユーザー所有のレコード](#ユーザー所有のレコード)」を参照してください。                                                                  |
| `relations`  | なし    | `include` で読み込める名前付きのリレーションです。「[リレーション](#リレーション)」を参照してください。                                                                                      |
| `variants`   | `false` | レコードのバリアントを有効にします。「[レコードのバリアント](#レコードのバリアント)」を参照してください。                                                                                    |

## レコードの読み取り

```ts
const post = await db.blogPost.get(postId, { locale: "fr" }); // null when not found

const { items, cursor } = await db.blogPost.list({
  where: { publishedAt: { gte: new Date("2026-01-01") } },
  orderBy: { publishedAt: "desc" },
  limit: 20,
  cursor: previousCursor,
  locale: "fr",
  select: ["slug", "title"],
});
```

- `select` は指定されたフィールドだけを返し、戻り値の型もそれに応じて変わります。
- `limit` の既定値は 20、上限は 100 です。最後のページでは `cursor` が `null` になります。
- すべてのレコードに `_id`、`_createdAt`、`_updatedAt` が含まれます。

絞り込みには `eq`、`ne`、`in`、`nin`、`gt`、`gte`、`lt`、`lte`、`exists`、`contains`（大文字と小文字を区別しない）、`has`（配列に値が含まれる）、`and`、`or` を使えます。

```ts
where: {
  title: { contains: 'intlayer' }, // translatable: searched in `locale`
  or: [{ slug: 'hello' }, { slug: 'welcome' }],
}
```

URL パラメーターなど信頼できない文字列を ID に変換するには `normalizeId` を使います。コンポーネントでレコードの型を指定するには `TableRecord` を使います。

```tsx
import type { TableRecord } from "@intlayer/db";

const postId = db.blogPost.normalizeId(searchParams.get("post")); // Id<'blogPost'> | null

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

## レコードの書き込み

```ts
const postId = await db.blogPost.insert(
  {
    slug: "hello-world",
    title: "Hello world",
    content: "# Hello",
    authorId,
    publishedAt: new Date(),
  },
  { locale: "en" } // applies to the translatable fields only
);

await db.blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await db.blogPost.delete(postId);
```

- `insertMany` は 1 回のリクエストで複数のレコードを挿入します。
- `update` は更新後のレコードを返します。`expectedUpdatedAt` を渡すと、その間に別の人がレコードを変更した場合に更新を拒否できます。

`db.batch` は 1 トランザクションで最大 500 件の書き込みを実行します。挿入時の `id` は同じバッチ内の後続の操作で使えます。

```ts
const authorInsert = db.author.insertOperation(
  { name: "Ada", bio: "Writes about i18n." },
  { locale: "en" }
);

await db.batch([
  authorInsert,
  db.blogPost.insertOperation(
    {
      slug: "first-post",
      title: "First post",
      content: "…",
      authorId: authorInsert.id,
      publishedAt: new Date(),
    },
    { locale: "en" }
  ),
]);
```

## サーバーとブラウザ

`createDB()` の API はどの環境でも同じですが、実行できる操作は環境によって異なります。

|                      | サーバー（Node、Bun、エッジ、サーバーコンポーネント） | ブラウザと React Native                                             |
| -------------------- | ----------------------------------------------------- | ------------------------------------------------------------------- |
| 読み取り             | 全テーブル                                            | `publicRead` を設定したテーブルとログイン中のユーザー自身のレコード |
| 書き込み             | 全テーブル                                            | `owner` を設定したテーブルでログイン中のユーザーが所有するレコード  |
| バリアントのメソッド | 利用可                                                | 利用不可。`SERVER_ONLY` エラーになります                            |
| `functions.<name>()` | ハンドラーを実行                                      | エンドポイントを呼び出す                                            |

ブラウザからのそれ以外の書き込みは、リクエストを送る前に `SERVER_ONLY` で失敗します。サーバーサイドレンダリングでは、ローダー、サーバーコンポーネント、API ルートのいずれかで非公開テーブルを読み、データを props として渡します。

`createDB` には次のオプションがあります。

| オプション                 | 動作                                                                                                                  |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `variant`                  | 読み取り時の既定のバリアント（「[レコードのバリアント](#レコードのバリアント)」を参照）                               |
| `schemas`                  | zod スキーマ。サーバーからの書き込みは、`refine` と `transform` を含めてまずローカルで検証されます                    |
| `auth`                     | `createEndUserAuth()` から取得したログイン中のユーザー（「[ユーザー所有のレコード](#ユーザー所有のレコード)」を参照） |
| `backendURL`               | バックエンドの URL。既定値は `studio.backendURL`                                                                      |
| `clientId`、`clientSecret` | アクセスキー。既定では `auth.clientId` と `INTLAYER_CLIENT_SECRET` を使用                                             |

## ユーザー所有のレコード

レストランのページ、プロフィール、募集情報など、各レコードに所有者がいる場合は、独自の API を用意せずに、ユーザーがサイトや React Native アプリから自分のレコードを作成、編集、削除できるように設定できます。

ログインは認証プロバイダーが担当し、Intlayer はプロバイダーが発行したトークンを検証します。`RS256`、`ES256`、`EdDSA` のいずれかで JWT に署名し、公開鍵を公開するプロバイダーに対応しています。たとえば `jwt` プラグインを使う Better Auth、Clerk、Firebase Auth、Supabase Auth、Auth0 などです。トークンの `sub` がユーザー ID です。

<Steps>
<Step number={1} title="認証プロバイダーを接続する">

```ts fileName="intlayer.config.ts"
database: {
  auth: {
    jwt: {
      jwksURL: 'https://my-app.com/api/auth/jwks', // public keys of your provider
      issuer: 'https://my-app.com', // `iss` of the tokens
      audience: 'intlayer', // `aud` of the tokens
    },
  },
},
```

`issuer` と `audience` はトークンの値と完全に一致する必要があります。プロバイダーを移行する際には `jwt` に配列も渡せます。

</Step>
<Step number={2} title="レコードの所有者を指定する">

```ts fileName="intlayer.config.ts"
schemas: {
  restaurant: z.object({
    name: z.string().max(80),
    description: translatable(z.string().max(2000)),
    city: z.string().max(80),
    ownerId: z.string(),
    status: z.enum(['draft', 'published']).default('draft'),
  }),
},
database: {
  tables: {
    restaurant: {
      autoFill: true,
      indexes: [['ownerId'], ['status']],
      // Visitors see the published restaurants, without ownerId and status
      publicRead: {
        where: { status: 'published' },
        fields: ['name', 'description', 'city'],
      },
      owner: {
        field: 'ownerId',
        allow: ['read', 'insert', 'update', 'delete'],
        writableFields: ['name', 'description', 'city'],
      },
    },
  },
},
```

- `field` はユーザー ID を保持する、インデックス付きの `z.string()` フィールドです。
- `writableFields` にはユーザーが書き込めるフィールドを列挙します。その他のフィールド（`ownerId`、`status`）はサーバーだけが書き込めます。たとえば、審査後にレストランを公開する `mutation` で更新します。

</Step>
<Step number={3} title="ユーザーのトークンをクライアントに渡す">

```ts fileName="src/db.ts"
import { createDB, createEndUserAuth } from "@intlayer/db";

export const db = createDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT of the signed-in user, or null
  }),
});
```

クライアントは有効期限までトークンを保持します。サーバーではアクセスキーにすべての権限があるため、`auth` は無視されます。

</Step>
</Steps>

```ts
// Visitors: published restaurants, public fields only
const { items } = await db.restaurant.list({ locale: "es" });

// The signed-in user: their restaurants, every field
const myRestaurants = await db.restaurant.list({
  where: { ownerId: userId },
});

const restaurantId = await db.restaurant.insert(
  { name: "Casa Pepe", description: "Tapas", city: "Madrid" },
  { locale: "es" } // Auto Fill translates the description
);

await db.restaurant.update(restaurantId, { description: "Tapas y vinos" });
```

- `ownerId` は挿入時にトークンから設定され、その後は変わりません。
- 他のユーザーのレコードに対する操作はすべて `RECORD_NOT_FOUND` を返します。
- `writableFields` にないフィールドに書き込むと `PERMISSION_DENIED` で失敗します。
- 公開データの読み取りでは、`where` と `orderBy` には公開フィールドだけを使えます。
- 認証プロバイダーが停止していても、発行済みのトークンは有効期限まで(最長 24 時間)使えます。

## 多言語フィールドと Auto Fill

既定では、すべてのロケールでフィールドの値を共有します。フィールドを `translatable()` で囲むと、ロケールごとに値を保存し、Auto Fill で翻訳できます。スラッグ、価格、日付は AI に送信されず、AI クレジットを消費しません。

```ts
title: translatable(z.string().max(120)),
content: translatable(z.string(), { format: 'markdown' }),
slug: translatable(z.string().regex(/^[a-z0-9-]+$/), { autoFill: false }),
```

| `translatable()` のオプション                                 | 動作                                                             |
| ------------------------------------------------------------- | ---------------------------------------------------------------- |
| `format` に `'text'`、`'markdown'`、`'html'` のいずれかを指定 | Studio のエディターと AI への指示を決定                          |
| `autoFill: false`                                             | ロケールごとに手動でのみ値を入力（ローカライズしたスラッグなど） |

`locale` を指定すると翻訳可能なフィールドの型は `string` になります。省略するとロケールごとの値を持つオブジェクトになります。

```ts
// Hand-written translations, in one write
await db.tag.insert({ label: { en: "Database", fr: "Base de données" } });

// Every locale of the title
const post = await db.blogPost.get(postId, { select: ["title"] });
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde', es: '…' }
```

- `locale` を指定して書き込んだ文字列が原文になります。テーブルで `autoFill` を有効にすると、数秒後に他のロケールに翻訳されます。
- 別のロケールで書き込んだ値は手動の翻訳です。テーブルに `overwriteManual: true` を設定しない限り、Auto Fill は上書きしません。
- 原文が変わると Auto Fill は自動翻訳をやり直し、手動の訳には `stale` が付きます。
- `locale` で指定した値が見つからない場合、`fallbackLocale`、既定のロケール、原文のロケールの順に探します。

`withTranslationStatus: true` を渡すと、翻訳可能な各フィールドの状態が `_translation` に入ります。状態は `source`、`manual`、`auto`、`pending`、`stale`（原文が変更済み）、`failed`、`missing` のいずれかです。

## リレーション

`id('table')` で別のテーブルまたは同じテーブルのレコードへの参照を宣言します。書き込みのたびに参照先が存在するか確認されます。

```ts
schemas: {
  tag: z.object({ label: translatable(z.string().max(40)) }),
  blogPost: z.object({
    title: translatable(z.string().max(120)),
    authorId: id('author'), // many to one
    tagIds: z.array(id('tag', { onDelete: 'unlink' })).max(20), // many to many
  }),
  comment: z.object({
    postId: id('blogPost', { onDelete: 'cascade' }),
    body: z.string().max(2000),
    authorId: z.string(), // user id of your auth
  }),
},
database: {
  tables: {
    tag: {},
    comment: {},
    blogPost: {
      relations: {
        author: { field: 'authorId' }, // direct
        tags: { field: 'tagIds' }, // direct, an array
        comments: { table: 'comment', field: 'postId' }, // inverse
      },
    },
  },
},
```

参照先のレコードが削除される際の動作を `onDelete` で指定します。

| `onDelete`             | 動作                                                 |
| ---------------------- | ---------------------------------------------------- |
| `'restrict'`（既定値） | 参照しているレコードがある限り削除に失敗             |
| `'cascade'`            | 参照元のレコードも削除                               |
| `'unlink'`             | 省略可能なフィールドを削除するか、配列から ID を削除 |

`include` は同じリクエスト内で同じロケールとバリアントを使ってリレーションを読み込みます。

```ts
const post = await db.blogPost.get(postId, {
  locale: "fr",
  include: {
    author: { select: ["name"] },
    tags: true,
    comments: { orderBy: { _createdAt: "desc" }, limit: 10 },
  },
});

post?.author?.name;
post?.comments.items; // 10 comments, post.comments.cursor for the next ones
```

- 逆方向のリレーションでは `get` が 1 ページ分の `{ items, cursor }` を返します。`list` で `{ count: true }` を指定すると件数を取得できます。
- 1 リクエストにつき最大 5 件、深さは 2 階層までです。
- ブラウザでは、含めるテーブルにも読み取り権限（`publicRead` または `owner`）が必要です。

## レコードのバリアント

[辞書のバリアント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/variants.md)と同様に、レコードにも一部のフィールドを上書きするバリアントを用意できます。主な用途はタイトルや説明文の A/B テストです。

```ts fileName="intlayer.config.ts"
database: {
  tables: {
    blogPost: { variants: { names: ['short_title'] } },
  },
},
```

```ts
// Group B only overrides the title. Auto Fill translates it.
await db.blogPost.upsertVariant(
  postId,
  "short_title",
  { title: "Intlayer in 5 minutes" },
  { locale: "en" }
);

// Your app picks the group of the visitor: a cookie, a feature flag
const post = await db.blogPost.get(postId, { locale: "fr", variant: group }); // 'default' or 'short_title'
```

- バリアントには上書きしたフィールドだけを保存し、残りは元のレコードから取得します。
- 指定したバリアントがない場合は元のレコードを返します。
- `variant` にはオブジェクト（`{ tenant: 'school1' }`）や優先順位を示す配列（`['black_friday', 'short_title']`）も渡せます。オブジェクト形式のバリアントを書き込むには、`variants: { objects: true }` を設定します。
- `createDB({ variant: { blogPost: 'short_title' } })` で読み取り時の既定のバリアントを指定できます。

テスト終了時には `promoteVariant(postId, 'short_title')` で勝ったバリアントを採用するか、`deleteVariant` で削除します。

## query 関数と mutation 関数

`query` と `mutation` はサーバーの処理をまとめ、引数を Zod で検証します。1 つのモジュールで宣言し、そのモジュールを設定に指定します。

```ts fileName="intlayer.config.ts"
database: {
  functions: "./src/db/functions.ts",
  tables: { /* … */ },
},
```

```ts fileName="src/db/functions.ts"
import { DatabaseError, mutation } from "@intlayer/db";
import { id } from "@intlayer/db/schema";
import { z } from "zod";

export const addComment = mutation({
  validation: {
    postId: id("blogPost"),
    body: z.string().min(1).max(2000),
  },
  handler: async ({ db, request }, { postId, body }) => {
    const user = await getAppUser(request); // your own auth
    if (!user) throw new DatabaseError("UNAUTHORIZED");

    return db.comment.insert({ postId, body, authorId: user.id });
  },
});
```

サーバーコンポーネント、API ルート、クライアントコンポーネント、React Native のどこからでも同じように呼び出せます。

```ts
import { functions } from "@intlayer/db";

await functions.addComment({ postId, body: "Great post!" }, { locale: "en" });
```

- サーバーではハンドラーが同じプロセス内で実行されます。ブラウザと React Native では、呼び出しはアプリへの `POST` になります。ハンドラーやその zod スキーマ、インポートがクライアントバンドルに含まれることはありません。
- `intlayer build` がモジュールから `functions` の型を生成します。
- ハンドラーは `{ db, locale, request }` を受け取ります。サーバーでは、呼び出しオプションに `request` を渡して独自のセッションを確認します。
- `query` のハンドラーは読み取り専用のクライアントを受け取ります。アトミックな書き込みには `db.batch` を使います。

ブラウザからの呼び出しは 1 つのエンドポイントで受けます。

```ts fileName="app/api/intlayer-db/route.ts"
import { createDBHandler } from "@intlayer/db/handler";

export const POST = createDBHandler();
```

- これらの関数は誰でも呼び出せるため、ハンドラー内でセッションを確認してください。
- React Native にはページのオリジンがありません。エンドポイントを一度設定します。`configureDBFunctions({ url: "https://myapp.com/api/intlayer-db", headers: async () => ({ Authorization: `Bearer ${token}` }) })`
- サーバーでは、呼び出しはハンドラーの値をそのまま返します。ブラウザからは JSON を経由するため、`Date` は文字列で届きます。
- クライアントコードから `src/db/functions.ts` 自体をインポートすると `SERVER_ONLY` で失敗するため、ハンドラーが気付かないうちにクライアントへ配信されることはありません。

## スキーマの変更とマイグレーション

`intlayer config push` は各テーブルを前回プッシュしたバージョンと比較します。

- テーブルの追加、省略可能なフィールドや `default` を持つフィールドの追加、制約の緩和はそのまま適用されます。
- フィールドを `translatable` に変更すると、既存の値は既定のロケールの値として残ります。
- 取り除いたテーブルは削除されず、アーカイブされます。
- 必須フィールドの追加や型の変更などは、全レコードが引き続き検証に通る場合のみ適用されます。通らない場合はプッシュ時にマイグレーションを求められます。

マイグレーションは `db/migrations` 内のファイルで、コードと一緒にコミットします。

```ts fileName="db/migrations/20261213_rename_published_at.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "publishedAt is renamed publishedOn",
  steps: [transform.rename("publishedAt", "publishedOn")],
});
```

使用できるステップは `rename`、`wrap`、`unwrap`、`toArray`、`cast`、`toTranslatable`、`fromTranslatable`、`setDefault`、`mapEnum`、`drop` です。独自の処理が必要なら、`up: (record) => newRecord` 関数を `steps` の代わりに記述します。

## よくある質問

<FAQ>

<Question title="テーブルの保存先はどこですか？自分のデータベースは使えますか？">

Intlayer のバックエンドが Intlayer クラウドに保存します。[Intlayer をセルフホストする](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)場合は自分のサーバーに保存されます。独自の SQL データベース（PostgreSQL、MySQL、SQLite）への接続は今後対応予定です。

</Question>
<Question title="翻訳料金はいくらですか？">

Auto Fill はプランの AI クレジットを使用します。AI に送られるのは `translatable()` で囲んだフィールドだけで、スラッグ、価格、日付は無料です。`autoFill: { locales }` で対象ロケールを絞るか、手動翻訳するフィールドに `autoFill: false` を指定すると費用を抑えられます。セルフホストでは自分の AI キーを使います。

</Question>
<Question title="どれくらいのデータを保存できますか？">

容量はプランごとに決まり、組織内の全プロジェクトと全環境で共有します。無料プランは 100 MB、Premium は 500 MB、Enterprise とセルフホストは無制限です。10 KB の記事を 5 言語で保存すると約 50 KB なので、100 MB で約 2,000 本保存できます。

</Question>
<Question title="Intlayer がユーザーのログインを処理しますか？">

いいえ。認証プロバイダーがログインを処理し、Intlayer は発行されたトークンを検証します。「[ユーザー所有のレコード](#ユーザー所有のレコード)」を参照してください。

</Question>
<Question title="複数人で同じレコードを編集できますか？">

ブラウザではできません。所有者は 1 レコードにつき 1 人です。共同編集や利用上限などのルールは `mutation` に実装し、アクセスキーで全レコードに書き込めるサーバーから呼び出してください。

</Question>
<Question title="公開前にユーザーの投稿を確認するには？">

[レストランの例](#ユーザー所有のレコード)のように `status` を `writableFields` から除外し、その値で `publicRead` を絞り込みます。サーバーが `status: 'published'` を設定するまで新しいレコードは訪問者に表示されません。

</Question>
<Question title="関連テーブルのフィールドで絞り込めますか？">

いいえ。まず関連テーブルから ID を取得し、次に `in` で絞り込むという 2 回の読み取りが必要です。

```ts
const { items: authors } = await db.author.list({ where: { name: "Ada" } });

const { items: posts } = await db.blogPost.list({
  where: { authorId: { in: authors.map((author) => author._id) } },
});
```

</Question>
<Question title="リアルタイム更新、全文検索、集計に対応していますか？">

いいえ。`contains` で大文字と小文字を区別せず部分文字列を検索でき、`{ count: true }` で逆方向のリレーションのレコード数を取得できます。

</Question>
<Question title="リクエストの上限は？">

- 1 ページあたり最大 100 件、既定では 20 件です。
- 1 バッチあたり 500 操作までです。
- 1 リクエストあたりリレーションは 5 件、深さは 2 階層までです。

</Question>
<Question title="@intlayer/db でブラウザ用バンドルが重くなりますか？">

影響はわずかです。ブラウザ用クライアントは gzip 圧縮後で 3 KB 未満です。`createEndUserAuth` を使う場合、書き込み用コードは初回の書き込み時にだけダウンロードされます。

</Question>

</FAQ>
