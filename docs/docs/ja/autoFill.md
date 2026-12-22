---
createdAt: 2025-03-13
updatedAt: 2026-12-20
priority: 8
title: "Auto Fill：不足しているコンテンツを自動翻訳"
description: "Intlayer の auto fill で、ソースロケールから不足している翻訳を生成し、適切なコンテンツファイルに書き込みます。"
keywords:
  - 自動入力
  - コンテンツ自動化
  - 動的コンテンツ
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - auto-fill
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`dictionary.fill` をコンテンツルールの `fill` に置き換え。メッセージファイル（next-intl、i18next…）も fill されます"
  - version: 6.0.0
    date: 2025-09-20
    changes: "グローバル設定の追加"
  - version: 6.0.0
    date: 2025-09-17
    changes: "`{{fileName}}` 変数の追加"
  - version: 5.5.10
    date: 2025-06-29
    changes: "履歴の初期化"
author: aymericzip
---

# コンテンツ宣言ファイルの翻訳を自動入力

**CI でのコンテンツ宣言ファイルの自動入力**は、開発ワークフローを高速化する方法です。

## 動作の理解

`fill` コマンドには2つのモードがあります：

- **Complete**: 各ロケールのすべての欠落コンテンツを自動的に入力し、現在のファイルまたは指定された別のファイルを編集します。つまり、完全モードは既に翻訳されている既存コンテンツのスキップします。
- **Review**: 各ロケールのすべてのコンテンツを自動的に入力し、特定のファイルまたは指定された別のファイルを生成します。

`fill` コマンドはすべてのロケールコンテンツ宣言ファイルを処理します。つまり、Studioからのリモートコンテンツは処理しません。Studioは独自の翻訳管理を含んでいます。
[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)で読み込んだメッセージファイル（next-intl、i18next、vue-i18n、react-intl、Lingui…）も、それぞれの形式で fill されます。

新しく生成されたファイルには、辞書メタデータとして `filled` 命令が含まれています。この命令は、Intlayerがファイルが自動入力されたかどうかを判定し、存在する場合はこのファイルを再度翻訳の対象からスキップするために使用されます。

Intlayerは自動入力に関して以下の命令を考慮します：

- `.content.{ts|js|json}` ファイルから → `fill` 命令
- 設定ファイル `intlayer.config.ts` から → ファイルのコンテンツルールの `fill`
- それ以外の場合はデフォルトで `true` に設定されます

ロケールごとのコンテンツ宣言ファイルの場合、他の各ロケールはその隣に書き込まれます：`example.en.content.ts` から `example.fr.content.json`、`example.es.content.json`… が作られます。

## デフォルト動作

デフォルトでは、`fill`はグローバルに`true`に設定されています。これは、Intlayerがすべてのコンテンツファイルを自動的に入力し、ファイル自体を編集することを意味します。この動作は、いくつかの方法でカスタマイズできます。

### グローバル設定オプション

1. **`fill: true` (デフォルト)** - すべてのロケールを自動的に埋め、現在のファイルを編集します
2. **`fill: false`** - このコンテンツファイルの自動埋めを無効にします
3. **`fill: "./relative/path/to/file"`** - 現在のファイルを編集せずに指定されたファイルを作成/更新します。相対パスは現在のファイルの場所に基づいて解決されます
4. **`fill: "/absolute/path/to/file"`** - 現在のファイルを編集せずに指定されたファイルを作成/更新します。相対パスは基本ディレクトリの場所に基づいて解決されます（設定ファイル `.intlayer.config.ts` の `baseDir` フィールド）
5. **`fill: "C:\\absolute\path\to\file"`** - 現在のファイルを編集せずに指定されたファイルを作成/更新します。絶対パスはお使いのオペレーティングシステムに基づいて解決されます
6. **`fill: { [key in Locales]?: string }`** - 各ロケールについて指定されたファイルを作成/更新します

### v7 の動作変更

v7 では、`fill` コマンドの動作が更新されました：

- **`fill: true`** - 現在のファイルを全ロケールの埋め込みコンテンツで上書きします
- **`fill: "path/to/file"`** - 指定されたファイルを埋め込みますが、現在のファイルは変更しません
- **`fill: false`** - 自動埋め込みを完全に無効にします

別のファイルに書き込むためのパスオプションを使用する場合、埋め込みメカニズムはコンテンツ宣言ファイル間の _マスター・スレーブ_ 関係を通じて機能します。メインファイル（マスター）が情報源として機能し、更新されると、Intlayer はパスで指定されたスレーブの宣言ファイルに変更を自動的に適用します。

### ロケールごとのカスタマイズ

オブジェクトを使用して、各ロケールの動作をカスタマイズすることもできます：

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // Property 'pl' is missing in type '{ en: string; xxx } on your t function if を回避することをお勧めします
  },
  content: {
    content: "**/*.content.*",
    fill: {
      en: true, // 英語の現在のファイルを埋める・編集する
      fr: "./translations/fr.json", // フランス語用に別ファイルを作成
      pl: false, // ポーランド語の fill を無効化
    },
  },
};
```

これにより、同じプロジェクト内の異なるロケールに対して異なるfill動作を設定できます。

```ts fileName="src/components/example/example.content.ts"
import { Locales, type Dictionary } from "intlayer";

const exampleContent = {
  key: "example",
  locale: Locales.ENGLISH,
  fill: "./example.content.json",
  content: {
    contentExample: "This is an example of content",
  },
} satisfies Dictionary;

export default exampleContent;
```

ここに `fill` 命令を使用した[ロケール単位のコンテンツ宣言ファイル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/per_locale_file.md)があります。

- [ロケール単位のコンテンツ宣言ファイル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/per_locale_file.md)

次に、以下のコマンドを実行します：

```bash packageManager="npm"
npx intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="yarn"
yarn intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="pnpm"
pnpm intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="bun"
bun x intlayer fill --file 'src/components/example/example.content.ts'
```

Intlayerは `src/components/example/example.content.json` に派生宣言ファイルを自動生成し、メインファイルでまだ宣言されていないすべてのロケールを埋めます。

```json5 fileName="src/components/example/example.content.json"
{
  "key": "example",
  "content": {
    "contentExample": {
      "nodeType": "translation",
      "translation": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
}
```

その後、両方の宣言ファイルが単一の辞書にマージされ、標準の `useIntlayer("example")` hook（react）/composable（vue）を使用してアクセスできます。

## グローバル設定

翻訳の書き込み先は、`intlayer.config.ts` の[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)の `fill` フィールドで設定します。`fill: true` がデフォルトで、`fill: false` で fill を無効にします。

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH, Locales.FRENCH],
  },
  content: [
    {
      // すべての .content ファイル：翻訳を別ファイルに書き込む
      content: "**/*.content.*",
      fill: ({ fileName }) => `./${fileName}Filled.content.ts`,
    },
    {
      // ライブラリのメッセージファイル：ロケールごとに 1 ファイル
      format: "i18next",
      content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
    },
    {
      // 読み取り専用のソース、翻訳は別フォルダーに
      content: ({ key }) => `/vendor/en/${key}.json`,
      readOnly: true,
      fill: {
        fr: ({ key }) => `/locales/fr/${key}.json`,
        es: false, // スペイン語なし
      },
    },
  ],
};

export default config;
```

翻訳は次の順で書き込まれます：コンテンツファイルの `fill`、そのルールの `fill`、`{{locale}}` に依存する場合はルールの `content`、それ以外は同じファイル。

## 自動補完されたファイル形式

自動補完された宣言ファイルに推奨される形式は **JSON** であり、これによりフォーマットの制約を回避できます。ただし、Intlayer は `.ts`、`.js`、`.mjs`、`.cjs` などの他の形式もサポートしています。

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  autoFill: "./example.filled.content.ts",
  content: {
    // あなたのコンテンツ
  },
};
```

これにより、以下のファイルが生成されます：

```
src/components/example/example.filled.content.ts
```

> `.js`、`.ts`、および類似のファイルの生成は以下のように動作します：
>
> - ファイルがすでに存在する場合、Intlayer は AST（抽象構文木）を使用して各フィールドを特定し、欠落している翻訳を挿入します。
> - ファイルが存在しない場合、Intlayerはデフォルトのコンテンツ宣言ファイルテンプレートを使用して生成します。

## 絶対パス

`autoFill` フィールドは絶対パスもサポートしています。

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  autoFill: "/messages/example.content.json",
  content: {
    // あなたのコンテンツ
  },
};
```

これにより、以下のファイルが生成されます：

```
/messages/example.content.json
```

## ロケール別コンテンツ宣言ファイルの自動生成

`autoFill` フィールドは、**ロケール別**のコンテンツ宣言ファイルの生成もサポートしています。

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  autoFill: {
    fr: "./example.fr.content.json",
    es: "./example.es.content.json",
  },
  content: {
    // あなたのコンテンツ
  },
};
```

これにより、2つの別々のファイルが生成されます：

- `src/components/example/example.fr.content.json`
- `src/components/example/example.es.content.json`

> この場合、オブジェクトにすべてのロケールが含まれていない場合、Intlayerは残りのロケールの生成をスキップします。

## 特定のロケールの自動入力をフィルタリングする

`autoFill` フィールドにオブジェクトを使用すると、フィルターを適用して特定のロケールファイルのみを生成できます。

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  autoFill: {
    fr: "./example.fr.content.json",
  },
  content: {
    // あなたのコンテンツ
  },
};
```

これにより、フランス語の翻訳ファイルのみが生成されます。

## パス変数

`autoFill` パス内で変数を使用して、生成されるファイルのターゲットパスを動的に解決することができます。

**使用可能な変数:**

- `{{locale}}` – ロケールコード（例: `fr`, `es`）
- `{{fileName}}` – ファイル名（例: `index`）
- `{{key}}` – 辞書キー（例: `example`）

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  autoFill: "/messages/{{locale}}/{{key}}.content.json",
  content: {
    // あなたのコンテンツ
  },
};
```

これにより、以下のファイルが生成されます:

- `/messages/fr/example.content.json`
- `/messages/es/example.content.json`

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  autoFill: "./{{fileName}}.content.json",
  content: {
    // あなたのコンテンツ
  },
};
```

これにより、以下のファイルが生成されます:

- `./index.content.json`
- `./index.content.json`
