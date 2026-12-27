---
createdAt: 2025-03-13
updatedAt: 2026-12-26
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
  - version: 7.0.0
    date: 2025-10-23
    changes: "`autoFill` を `fill` に名称変更し、動作を更新"
  - version: 6.0.0
    date: 2025-09-20
    changes: "グローバル設定の追加。`{{fileName}}` 変数の追加"
  - version: 5.5.10
    date: 2025-06-29
    changes: "履歴の初期化"
author: aymericzip
---

# コンテンツ宣言ファイルの翻訳を自動入力

CI でコンテンツ宣言ファイルを自動入力して、開発を高速化できます。

![npx intlayer fillコマンドがタイトルを英語、フランス語、スペイン語に翻訳する様子](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

## 動作の理解

`fill` コマンドには `--mode` で指定する2つのモードがあります：

- **Complete**（デフォルト）：各ロケールの不足しているコンテンツだけを、現在のファイルまたは指定したファイルに入力します。既存の翻訳はスキップされます。
- **Review**：各ロケールの**すべての**コンテンツを、現在のファイルまたは指定したファイルに入力します。

`fill` コマンドはローカルのコンテンツ宣言ファイルを処理します。独自に翻訳を管理する Studio のリモートコンテンツは対象外です。
[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)で読み込んだメッセージファイル（next-intl、i18next、vue-i18n、react-intl、Lingui…）も、それぞれの形式で fill されます。

コンテンツ宣言の隣に生成されるファイルは、辞書メタデータに `filled` を持ちます。Intlayer はそのようなファイルを再翻訳しません。

Intlayer は次の順で自動入力の命令を読み取ります：

- `.content.{ts|js|json}` ファイルから → `fill` 命令
- 設定ファイル `intlayer.config.ts` から → ファイルのコンテンツルールの `fill`
- それ以外の場合はデフォルトで `true` に設定されます

ロケールごとのコンテンツ宣言ファイルの場合、他の各ロケールはその隣に書き込まれます：`example.en.content.ts` から `example.fr.content.json`、`example.es.content.json`… が作られます。

## デフォルト動作

`fill` はデフォルトで `true` です。コンテンツルールが別の場所を指定していない限り、`intlayer fill` は翻訳をコンテンツファイル自体に書き込みます。これは変更できます：

### グローバル設定オプション

1. **`fill: true` (デフォルト)** - すべてのロケールを自動的に埋め、現在のファイルを編集します
2. **`fill: false`** - このコンテンツファイルの自動埋めを無効にします
3. **`fill: "./relative/path/to/file"`** - このファイルに書き込みます。パスは現在のファイルを基準に解決され、現在のファイルは変更されません
4. **`fill: "/absolute/path/to/file"`** - このファイルに書き込みます。パスはプロジェクトルート（`intlayer.config.ts` の `baseDir`）を基準に解決されます
5. **`fill: "C:\\absolute\\path\\to\\file"`** - プロジェクト内にある、お使いの OS のこの絶対パスに書き込みます
6. **`fill: { [key in Locales]?: string }`** - 各ロケールについて指定されたファイルを作成/更新します

### v7 の動作変更

v7 で `autoFill` は `fill` に名称変更され、動作も変わりました：

- **`fill: true`** - 現在のファイルを全ロケールの埋め込みコンテンツで上書きします
- **`fill: "path/to/file"`** - 指定されたファイルを埋め込みますが、現在のファイルは変更しません
- **`fill: false`** - 自動埋め込みを完全に無効にします

パスを指定すると、コンテンツ宣言ファイルは _マスター・スレーブ_ 関係になります。メイン（マスター）ファイルが唯一の情報源です。更新したら `intlayer fill` を実行して、派生（入力済み）ファイルに変更を反映してください。

### ロケールごとのカスタマイズ

オブジェクトを使用して、各ロケールの動作をカスタマイズすることもできます：

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // 推奨：t() の型エラー "Property 'pl' is missing" を防ぎます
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

export default config;
```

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

上のファイルは、`fill` 命令を使った[ロケール単位のコンテンツ宣言ファイル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/per_locale_file.md)です。

- [ロケール単位のコンテンツ宣言ファイル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/per_locale_file.md)

実行します：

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
  "$schema": "https://intlayer.org/schema.json",
  "key": "example",
  "content": {
    "contentExample": {
      "$t": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
  "filled": true,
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
  fill: "./example.filled.content.ts",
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

`fill` フィールドは絶対パスもサポートしています。パスはプロジェクトルート（`baseDir`）を基準に解決されます。

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/example.content.json",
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

`fill` フィールドは、**ロケール別**のコンテンツ宣言ファイルの生成もサポートしています。

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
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

`fill` フィールドにオブジェクトを使用すると、フィルターを適用して特定のロケールファイルのみを生成できます。

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
  },
  content: {
    // あなたのコンテンツ
  },
};
```

これにより、フランス語の翻訳ファイルのみが生成されます。

## パス変数

`fill` パス内で変数を使用して、生成されるファイルのターゲットパスを動的に解決することができます。

**使用可能な変数:**

- `{{locale}}` – ロケールコード（例: `fr`, `es`）
- `{{fileName}}` – ファイル名（例: `index`）
- `{{key}}` – 辞書キー（例: `example`）

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/{{locale}}/{{key}}.content.json",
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
  fill: "./{{fileName}}.{{locale}}.content.json",
  content: {
    // あなたのコンテンツ
  },
};
```

これにより、以下のファイルが生成されます:

- `./index.fr.content.json`
- `./index.es.content.json`

## よくある質問

<FAQ>

<Question title="Intlayer は next-intl や i18next の JSON ファイルを AI で自動翻訳できますか？">

はい。[content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md) でファイルを宣言してから、`npx intlayer fill` を実行します。このコマンドは、不足している翻訳をそのライブラリの形式で書き込み、既存の翻訳は保持します。

```ts fileName="intlayer.config.ts"
content: {
  format: "i18next",
  content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},
```

</Question>

<Question title="intlayer fill は既存の翻訳を上書きしますか？">

デフォルトでは上書きしません。`complete` モードは各ロケールで不足しているものだけを埋め、既存の翻訳はスキップします。各ロケールのすべてのコンテンツを AI に再確認させたい場合は、`--mode review` を指定してください。特定のファイルを完全に保護するには、そのコンテンツ宣言、またはそのファイルを対象とする content rule に `fill: false` を設定します。

</Question>

<Question title="intlayer fill が一部のコンテンツファイルをスキップするのはなぜですか？">

3 つの点を確認してください。そのファイルまたは content rule に `fill: false` が設定されている可能性があります。以前の実行で生成されたファイルはメタデータに `filled: true` を持ち、Intlayer は再翻訳しないため、代わりにソースファイルを編集してください。最後に、このコマンドはローカルの宣言ファイルだけを読み込みます。Studio で管理されるコンテンツには専用の翻訳ワークフローがあります。

</Question>

</FAQ>
