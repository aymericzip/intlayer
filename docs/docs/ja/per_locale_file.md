---
createdAt: 2025-04-18
updatedAt: 2026-12-26
priority: 8
title: "ロケールごとのコンテンツ宣言ファイル"
description: Intlayerでロケール別にコンテンツを宣言する方法を解説します。異なるフォーマットやユースケースを理解するためのドキュメントに従ってください。
keywords:
  - 国際化
  - ドキュメント
  - Intlayer
  - ロケール別
  - TypeScript
  - JavaScript
slugs:
  - doc
  - concept
  - per-locale-file
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "履歴初期化"
author: aymericzip
---

# Intlayerにおける「ロケール別」コンテンツ宣言

Intlayerは多言語コンテンツを宣言するために2つの方法をサポートしています：

- すべての翻訳を含む単一ファイル
- ロケールごとに1ファイル（ロケール別フォーマット）

これにより次のことができます:

- 他のi18nツールからの容易な移行
- 自動翻訳ワークフローのサポート
- 翻訳をロケール別のファイルに明確に整理

## 複数翻訳を含む単一ファイル

次の場合にこの形式を使います:

- コード内での迅速な反復作業
- Studioとのシームレスな統合

`locale` フィールドを設定して、言語ごとに 1 ファイルを書きます:

```tsx fileName="hello-world.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```js fileName="hello-world.content.cjs" contentDeclarationFormat="commonjs"
const { t } = require("intlayer");

/** @type {import('intlayer').Dictionary} */
// helloWorldContentオブジェクトは多言語コンテンツを含む辞書型として定義されています
const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
};

module.exports = helloWorldContent;
```

```json5 fileName="hello-world.ja.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "ja", // 重要
  "content": {
    "multilingualContent": "私のコンポーネントのタイトル",
  },
}
```

```json fileName="hello-world.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "en": "Title of my component",
        "es": "Título de mi componente"
      }
    }
  }
}
```

> 重要: `locale` フィールドは、ファイルがどの言語かを Intlayer に伝えます。

> 注: どちらの形式でも、ファイル名は `*.content.{ts,tsx,js,jsx,mjs,cjs,json}` に一致する必要があります。`.[locale]` サフィックスは任意の命名規則です。

### ロケールごとのファイルのグローバル設定

言語別ファイルのデフォルトロケールは `intlayer.config.ts` で設定します:

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    locale: Locales.ENGLISH,
  },
};

export default config;
```

これで言語別ファイルは英語がデフォルトになります。`extract` コマンドとコンパイラが生成する `.content` ファイルも同様です。(参照: [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md), [Extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md).)

- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)

## ロケール別フォーマット

適した用途:

- 翻訳を独立してバージョン管理または上書きしたい場合。
- 機械翻訳や人力翻訳のワークフローを統合している場合。

ほとんどの場合に推奨: すべての翻訳を 1 か所で管理できます。

```tsx fileName="hello-world.en.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH, // 重要
  content: { multilingualContent: "Title of my component" },
} satisfies Dictionary;

export default helloWorldContent;
```

```tsx fileName="hello-world.es.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.SPANISH, // 重要
  content: { multilingualContent: "Título de mi componente" },
} satisfies Dictionary;

export default helloWorldContent;
```

```json5 fileName="hello-world.es.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "es", // 重要
  "content": {
    "multilingualContent": "Título de mi componente",
  },
}
```

> Intlayer のビジュアルエディタを使う場合や、翻訳をコードで管理する場合に最適です。

## フォーマットの混在

同じコンテンツキーで両方の形式を併用できます。例:

- index.content.ts のようなファイルでベースコンテンツを静的に宣言する。
- index.fr.content.ts や index.content.json のような別ファイルで特定の翻訳を追加または上書きする。

次の場合に便利です:

- 初期のコンテンツ構造をコード内で定義したい場合。
- 後からStudioや自動化ツールを使って翻訳を充実させたり完成させたりする予定がある場合。

```bash codeFormat="typescript"
.
└── Components
    └── MyComponent
        ├── index.content.ts
        ├── index.content.json
        └── index.ts
```

### 例

同じキーを持つ言語別ファイルと多言語ファイル:

```tsx fileName="Components/MyComponent/index.content.ts"
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH,
  content: {
    multilingualContent: "私のコンポーネントのタイトル",
    projectName: "私のプロジェクト",
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```json fileName="Components/MyComponent/index.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "fr": "Titre de mon composant",
        "es": "Título de mi componente"
      }
    }
  }
}
```

Intlayerは多言語ファイルとロケール別ファイルを自動的にマージします。

```tsx fileName="Components/MyComponent/index.ts"
import { getIntlayer, Locales } from "intlayer";

const intlayer = getIntlayer("hello-world"); // デフォルトのロケールはENGLISHなので、ENGLISHのコンテンツが返されます

console.log(JSON.stringify(intlayer, null, 2));
// 結果:
// {
//  "multilingualContent": "Title of my component",
//  "projectName": "My project"
// }

const spanishContent = getIntlayer("hello-world", Locales.SPANISH);

console.log(JSON.stringify(spanishContent, null, 2));
// 結果:
// {
//  "multilingualContent": "Título de mi componente",
//  "projectName": "My project"
// }

const frenchContent = getIntlayer("hello-world", Locales.FRENCH);

console.log(JSON.stringify(frenchContent, null, 2));
// 結果:
// {
//  "multilingualContent": "Titre de mon composant",
//  "projectName": "My project"
// }
```

### 自動翻訳生成

[intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md) を使うと、好みのサービスで不足している翻訳を補完できます。

- [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)

## よくある質問

<FAQ>

<Question title="Intlayer で言語ファイルの 1 つに翻訳がない場合はどうなりますか？">

不足しているフィールドは `defaultLocale` から読み取られます。`fr-CA` のような地域ロケールでは、Intlayer はまず `fr` を試します。フォールバックせずに不足している値を生成するには、`npx intlayer fill` を実行してください。[fill コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/fill.md)を参照してください。

</Question>

<Question title="2 つのコンテンツファイルが同じキーとフィールドを宣言した場合、どちらが優先されますか？">

Intlayer はキーを共有するすべての辞書をマージするため、異なるフィールドは結合されます。同じフィールドでは、`priority` が高い辞書が優先され、手書きの辞書は自動生成された辞書より優先されます。デフォルトでは、ローカルファイルはリモートコンテンツより優先されます。[辞書のマージ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)を参照してください。

</Question>

</FAQ>
