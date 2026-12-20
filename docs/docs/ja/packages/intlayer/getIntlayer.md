---
createdAt: 2026-08-23
updatedAt: 2026-12-05
priority: 5
title: "getIntlayer 関数ドキュメント | intlayer"
description: "getIntlayer で、どこからでもロケールに応じた辞書のコンテンツを取得。同期的に読むことも、await して単一のロケールだけをオンデマンドで読み込むこともできます。"
keywords:
  - getIntlayer
  - dictionary
  - content
  - selector
  - Intlayer
  - intlayer
  - Internationalization
  - Documentation
  - JavaScript
  - TypeScript
slugs:
  - doc
  - packages
  - intlayer
  - getIntlayer
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "結果を await して単一のロケールをオンデマンドで読み込めるようになり、getIntlayerAsync を置き換え"
  - version: 9.5.12
    date: 2026-09-28
    changes: "ロケール省略時、デフォルトロケールより先にリクエストのロケールまたは保存済みロケールを解決"
  - version: 9.4.0
    date: 2026-08-23
    changes: "初期ドキュメント"
author: aymericzip
---

# Documentation: `intlayer` の `getIntlayer` 関数

## 説明

`getIntlayer` 関数は、キーによって1つの辞書を選択し、指定されたロケールで解釈されたコンテンツを返します。これは `useIntlayer` フックのフレームワーク非依存の対応物です：同じコンテンツ、同じセレクタですが、React コンテキストが利用できない場所ならどこでも使用可能です。Node スクリプト、サーバー関数、ルートローダー、メタデータビルダー、Express/Fastify ハンドラ、テスト。

Intlayer によって `.intlayer/` に生成された辞書を読み込むため、`key` 引数は型付けされており、独自のコンテンツ宣言から自動補完されます。返されるオブジェクトは各リーフまで完全な型安全性を提供します。

**主な機能：**

- 型付けされた辞書キーと型付けされた返されたコンテンツ
- すべてのコンテンツノードを解釈（`t()`、`enu()`、`cond()`、`insert()`、`nest()`、`md()`、`html()`、`file()`、`gender()`）
- ロケールまたはセレクタオブジェクト（collections、variants）を受け入れる
- 同期的に読み取るか、await して単一のロケールをオンデマンドで読み込む
- 結果は `key + locale + selector` ごとにメモ化される
- 開発時に辞書が見つからない場合、クラッシュする代わりに安全なプロキシにフォールバックする

## 関数シグネチャ

```typescript
getIntlayer(
  key: DictionaryKeys,                        // 必須
  localeOrSelector?: LocalesValues | DictionarySelector, // オプション
  plugins?: Plugins[]                         // オプション
): AwaitableContent<DeepTransformContent<...>>
```

## パラメータ

- `key: DictionaryKeys`
  - **説明**: コンテンツファイルで宣言されている、読み取る辞書のキー。
  - **型**: `DictionaryKeys`、すべての宣言された辞書キーの共用体。
  - **必須**: はい

- `localeOrSelector: LocalesValues | DictionarySelector`
  - **説明**: コンテンツを解釈するロケール、または[動的辞書](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/index.md)のセレクタオブジェクト。
    - `'fr'`：ロケール
    - `{ item: 2 }`：[collection](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/collections.md)アイテム（すべてのアイテムを配列として取得するには`item`を省略）
    - `{ variant: 'black-friday' }`：名前付き[variant](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/variants.md)（`default`の場合は省略）
    - `{ variant: { id: 'prod_abc', userId: '123' } }`：構造化variant
    - すべてのセレクタはロケールを持つことができます: `{ item: 2, locale: 'fr' }`
  - **型**: `LocalesValues | DictionarySelector`
  - **必須**: いいえ（任意）。省略した場合は[ロケールなし](#ロケールなし)を参照してください。

- `plugins: Plugins[]`
  - **説明**: ベースインタープリタプラグインを置き換えるカスタムノードトランスフォーマー。高度な使用のみ；デフォルトの動作を保つには省略してください。
  - **型**: `Plugins[]`
  - **必須**: いいえ（任意）

### 戻り値

- **型**: 宣言から型付けされた、辞書の解釈されたコンテンツ。
- **説明**: 辞書の `content` フィールドをミラーリングしたオブジェクト。すべての Intlayer ノードが要求されたロケールの最終値に解決されます。`await` することもでき、その場合はプレーンなコンテンツオブジェクトに解決されます。[コンテンツを await する](#コンテンツを-await-する)を参照してください。

## 使用例

### 基本的な使用法

```typescript fileName="src/app.content.ts" codeFormat="typescript"
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: t({
      ja: "こんにちは",
      en: "Hello",
      fr: "Bonjour",
    }),
  },
} satisfies Dictionary;

export default appContent;
```

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getIntlayer } from "intlayer";

const { title } = getIntlayer("app", "fr"); // "Bonjour"
```

### ロケールなし

ロケールが渡されない場合、`getIntlayer` はすぐにデフォルトロケールへフォールバックしません。次の順序で解決します。

1. **現在のリクエストのロケール**。サーバー上で Intlayer のインテグレーションがリクエストを処理している場合です: `express-intlayer`、`fastify-intlayer`、`hono-intlayer`、`adonis-intlayer`、`elysia-intlayer` の middleware、`remix-intlayer` と `astro-intlayer` の middleware、そして React Server Components の `IntlayerProvider` / `setLocale`。各リクエストは自身の cookies と headers から解決されるため、同時アクセスのユーザー同士がロケールを共有することはありません。
2. **ブラウザに保存されたロケール**（cookie、`localStorage`、`sessionStorage`）。ロケールスイッチャーが保存するロケールです。
3. [設定](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)で宣言した **`defaultLocale`**。

- [設定](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)

```typescript
import { getIntlayer } from "intlayer";

const { title } = getIntlayer("app"); // リクエストのロケール、なければ保存済みロケール、なければデフォルトロケール
```

同じ解決は `getDictionary`、[ビルドプラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)が書き換えた呼び出し、そして provider の外でレンダリングされる `useIntlayer` / `useDictionaryDynamic` にも適用されます。明示的に渡したロケールが常に優先されます。

- [ビルドプラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)

> `getIntlayer` はリアクティブではありません。ロケールを切り替えた後は、新しいロケールを読むためにもう一度呼び出してください。サーバーでレンダリングされるページでは、どの provider の外で呼び出してもサーバーではデフォルトロケール、ブラウザでは保存済みロケールがレンダリングされ、hydration mismatch の原因になることがあります。その場合はフレームワークの provider をマウントするか、ロケールを渡してください。

### コンテンツを await する

`getIntlayer` の結果は `await` できます。

```ts
const content = getIntlayer("my-key", "fr"); // フランス語のコンテンツを取得（ページが読み込むチャンクにすべてのロケールが含まれる）

const content = await getIntlayer("my-key", "fr"); // 動的インポートでフランス語のコンテンツを取得（チャンクには必要なロケールだけが読み込まれる）
```

- **要求されたロケールだけが読み込まれます。** [インポートモード](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md#インポートモード)が `dynamic` または `fetch` の辞書では、[ビルドプラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)が `await getIntlayer(...)`、`getIntlayer(...).then(...)`、`Promise.all([getIntlayer(...), ...])` を書き換え、すべてのロケールをバンドルする代わりに、そのロケール用の辞書チャンクを読み込みます。その他の呼び出しと `static` の辞書は、バンドルされた辞書を引き続き読み込みます。

- [インポートモード](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md#インポートモード)
- [ビルドプラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)

> レンダリング外でコンテンツを読み込む場所で使用してください: メタデータビルダー、ルートの `head`、ローダー、サーバー関数。

```typescript
import { getIntlayer } from "intlayer";

export const generateMetadata = async ({ params }) => {
  const { locale } = await params;
  const { title, description } = await getIntlayer("page-metadata", locale);

  return { title, description };
};
```

複数の辞書は、1つずつ順番に await するのではなく、`Promise.all` で並列に読み込みます:

```typescript
const [metadata, navigation] = await Promise.all([
  getIntlayer("page-metadata", locale),
  getIntlayer("navigation", locale),
]);
```

> `await` するとプレーンなコンテンツオブジェクトに解決されます。`await` せずに返された値は同期的に読み取れるため、既存のコードは変わりません。
>
> 結果をキャストするには、await した値をキャストする（`(await getIntlayer('doc-data', locale)) as Section`）か、`Promise.all` 内で `PromiseLike<Section>` にキャストします。

### サーバーハンドラー内

```typescript fileName="src/routes/greeting.ts" codeFormat="typescript"
import { getIntlayer, getLocale } from "intlayer";

export const greetingHandler = async (request: Request) => {
  const locale = await getLocale({
    getHeader: (name) => request.headers.get(name) ?? undefined,
  });

  const { title } = getIntlayer("app", locale);

  return Response.json({ title });
};
```

### セレクタ付き (コレクションとバリアント)

```typescript
import { getIntlayer } from "intlayer";

// 単一のコレクション項目
const secondPost = getIntlayer("blog-post", { item: 2, locale: "fr" });

// コレクションのすべての項目を順序付き配列として取得
const allPosts = getIntlayer("blog-post", { locale: "fr" });

// 名前付きバリアント
const banner = getIntlayer("banner", { variant: "black-friday", locale: "fr" });
```

## 動作に関する注記

### キャッシング

結果は `key + locale + selector` をキーとするモジュールレベルのキャッシュにメモ化されます。`getIntlayer("app", "fr")` を繰り返し呼び出すと、辞書は一度だけ解釈され、その後は同じオブジェクトが返されます。

### 欠落している辞書

開発中に、生成された辞書がないキーをリクエストすると、警告が1回ログされ、安全なフォールバックプロキシが返されます。`content.title`を読み取ると、エラーをスローする代わりに文字列`"app.title"`が返されます。これにより、欠落している宣言が修正されている間、ページを使用可能な状態に保つことができます。Intlayerビルド（またはdevサーバー）を実行して、辞書を生成します。

### バンドルサイズ

同期的に読み込む場合、`getIntlayer` は**すべての**ロケールを保持するマージされた辞書を読み込みます。クライアントバンドルでは、[ビルドプラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)が呼び出しを書き換え、必要なコンテンツのみがシップされます。単一のロケールをオンデマンドで読み込むには、[呼び出しを await してください](#コンテンツを-await-する)。

- [ビルドプラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)

## 関連関数

- [`getDictionaryAsync`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/intlayer/getDictionaryAsync.md)
- [`getDictionary`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/intlayer/getDictionary.md)
- [`useIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/react-intlayer/useIntlayer.md)

## TypeScript

```typescript
function getIntlayer<
  const T extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelector = DeclaredLocales,
>(
  key: T,
  localeOrSelector?: A,
  plugins?: Plugins[]
): AwaitableContent<
  DeepTransformContent<
    DictionaryRegistryResult<T, A>,
    IInterpreterPluginState,
    ExtractSelectorLocale<A>
  >
>;

/** 同期的に読み取れ、await すると同じコンテンツに解決される */
type AwaitableContent<Content> = Content extends object
  ? Content & PromiseLike<Content>
  : Content;
```
