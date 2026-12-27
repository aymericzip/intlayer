---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "ファイルコンテンツ：外部ファイルを埋め込む"
description: "file() 関数で Markdown やテキストなどの外部ファイルを Intlayer の辞書に埋め込み、元ファイルと同期させます。"
keywords:
  - ファイル
  - 国際化
  - ドキュメント
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - file
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON の例で `nodeType` に代わる `$file` キーを使用"
  - version: 5.5.10
    date: 2025-06-29
    changes: "履歴の初期化"
author: aymericzip
---

# Intlayerでのファイルコンテンツ / ファイルの埋め込み

`file()` 関数は外部ファイルを辞書に埋め込みます。Intlayer はソースファイルを把握しているため、Intlayer Visual Editor と Studio で利用できます。

## `import`、`require`、`fs` ではなく `file` を使う理由

`import`、`require`、`fs` と違い、`file` はファイルを辞書に関連付けます。Intlayer がファイルを追跡し、編集するとコンテンツを更新するため、Visual Editor や Studio との連携に優れます。

## ファイルコンテンツの設定

コンテンツファイルで `file()` を呼び出します。

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, type Dictionary } from "intlayer";

const myFileContent = {
  key: "my-key",
  content: {
    myFile: file("./path/to/file.txt"),
  },
} satisfies Dictionary;

export default myFileContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myFile": {
      "$file": "./path/to/file.txt",
    },
  },
}
```

> `.content.json` および `.content.yaml` ファイルでは、TypeScript の `file()` と同じように、`$file` キーにファイルのパスを指定します。[JSON と YAML のコンテンツノード](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md#json-と-yaml-のコンテンツノード)を参照してください。

## React Intlayerでのファイルコンテンツの使用

<Tabs group="framework">
  <Tab label="React" value="react">

`react-intlayer` の `useIntlayer` で読み込みます。

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Client Component では `useIntlayer` で読み込みます。

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

`useIntlayer` で読み込みます。

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myFile } = useIntlayer("my-key");
</script>

<template>
  <div>
    <pre>{{ myFile }}</pre>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

`useIntlayer` で読み込み、`$` でストアにアクセスします。

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-key");
</script>

<div>
  <pre>{$content.myFile}</pre>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

`useIntlayer` で読み込みます。

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

`useIntlayer` で読み込みます。

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const FileComponent: Component = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

`useIntlayer` で読み込みます。

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-file",
  template: `
    <div>
      <pre>{{ content().myFile }}</pre>
    </div>
  `,
})
export class FileComponent {
  content = useIntlayer("my-key");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

`vanilla-intlayer` では `useIntlayer` で読み込みます。

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("file-content")!.textContent = newContent.myFile;
});

// Initial render
document.getElementById("file-content")!.textContent = content.myFile;
```

  </Tab>
</Tabs>

## 多言語対応Markdownの例

`file` を `t()` および `md()` と組み合わせ、言語ごとに編集可能な Markdown ファイルを宣言します。

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, t, md, type Dictionary } from "intlayer";

const myMultilingualContent = {
  key: "my-multilingual-key",
  content: {
    myContent: md(
      t({
        en: file("src/components/test.en.md"),
        fr: file("src/components/test.fr.md"),
        es: file("src/components/test.es.md"),
      })
    ),
  },
} satisfies Dictionary;

export default myMultilingualContent;
```

コンテンツはユーザーの言語に従います。Visual Editor と Studio は、内容がこれらの Markdown ファイルに由来することを認識し、編集可能な状態を保ちます。

## パスの種類

`file` は 3 種類のパスを受け付けます。

- `file("./path/to/file.txt")` - 現在のファイルからの相対パス
- `file("path/to/file.txt")` - プロジェクトのルートディレクトリからの相対パス
- `file("/users/username/path/to/file.txt")` - 絶対パス

## Intlayerがファイルコンテンツを処理する方法

`file` は Node.js の `fs` モジュールでファイルを読み込み、辞書に挿入します。Visual Editor や Studio では、Intlayer が両者の関係を追跡するため、次のことができます。

- コンテンツが特定のファイルから来ていることを認識する。
- リンクされたファイルが編集されたときに辞書のコンテンツを自動的に更新する。
- ファイルと辞書の同期を確保し、コンテンツの整合性を維持する。

## よくある質問

<FAQ>

<Question title="Intlayer の `file()` 関数はブラウザで動作しますか？">

はい。ブラウザはファイルを読み込まないためです。`file()` は Intlayer が辞書をビルドするときに Node.js で実行され、ファイルを UTF-8 テキストとして読み込み、そのテキストを辞書に保存します。React、Vue、Svelte のコンポーネントは文字列を受け取るだけで、クライアントに `fs` モジュールや bundler の loader は不要です。

</Question>

<Question title="`file()` に渡したファイルが存在しない場合はどうなりますか？">

コンテンツ宣言の読み込みが失敗し、ビルド出力に `File not found` エラーが表示され、そのファイルからは辞書がビルドされません。パスの書き方を確認してください。`./` と `../` はコンテンツファイルからの解決、それらがないパスはプロジェクトルートからの解決で、絶対パスは同じフォルダ構成を持つマシンでのみ動作します。

</Question>

<Question title="`file()` で大きなファイルを読み込むとバンドルサイズは増えますか？">

はい。ファイルのテキストは辞書の一部になるため、長い記事は直接書いた場合と同じ重さになり、言語ごとに加算されます。長いドキュメントには、辞書に `importMode: 'dynamic'` を設定して、必要なときに現在のロケールだけを読み込んでください。[バンドル最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)を参照してください。

</Question>

</FAQ>

## 追加リソース

- [Intlayer CLI ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)
- [React Intlayer ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_create_react_app.md)
- [Next Intlayer ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_15.md)
- [Markdown コンテンツ ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/markdown.md)
- [翻訳コンテンツ ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/translation.md)
