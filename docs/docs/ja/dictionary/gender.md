---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Intlayer の性別に応じたコンテンツ"
description: "Intlayer の gender() ノードで読み手の性別にメッセージを合わせます。男性、女性、デフォルトのバリエーションを一か所で宣言。"
keywords:
  - 性別に基づくコンテンツ
  - 動的レンダリング
  - ドキュメント
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - gender
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON の例で `nodeType` に代わる `$gender` キーを使用"
  - version: 5.7.2
    date: 2025-07-27
    changes: "性別に基づくコンテンツの導入"
author: aymericzip
---

# 性別に基づくコンテンツ / Intlayerにおける性別

## 性別の仕組み

`gender()` 関数は性別の値（`male`、`female`）をコンテンツに対応付けます。React Intlayer または Next Intlayer では、実行時に渡した性別に応じてコンテンツが選ばれます。

## 性別に基づくコンテンツの設定

コンテンツファイルで性別のバリアントを宣言します。

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { gender, type Dictionary } from "intlayer";

const myGenderContent = {
  key: "my-key",
  content: {
    myGender: gender({
      male: "男性ユーザー向けのコンテンツ",
      female: "女性ユーザー向けのコンテンツ",
      fallback: "性別が指定されていない場合のコンテンツ", // オプション
    }),
  },
} satisfies Dictionary;

export default myGenderContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myGender": {
      "$gender": {
        "male": "男性ユーザー向けのコンテンツ",
        "female": "女性ユーザー向けのコンテンツ",
        "fallback": "性別が指定されていない場合のコンテンツ", // オプション
      },
    },
  },
}
```

> `.content.json` および `.content.yaml` ファイルでは、TypeScript の `gender()` と同じように、`$gender` キーで性別ノードを宣言します。[JSON と YAML のコンテンツノード](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md#json-と-yaml-のコンテンツノード)を参照してください。

> `fallback` がない場合、性別が未指定または不明なときは最後に宣言したキーが使われます。

## React Intlayerでの性別ベースのコンテンツの使用

<Tabs group="framework">
  <Tab label="React" value="react">

`useIntlayer`（`react-intlayer`）が返すノードを、性別を渡して呼び出します。

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: my content for male users */
          myGender("male")
        }
      </p>
      <p>
        {
          /* Output: my content for female users */
          myGender("female")
        }
      </p>
      <p>
        {
          /* Output: my content for male users */
          myGender("m")
        }
      </p>
      <p>
        {
          /* Output: my content for female users */
          myGender("f")
        }
      </p>
      <p>
        {
          /* Output: my content when gender is not specified */
          myGender("")
        }
      </p>
      <p>
        {
          /* Output: my content when gender is not specified */
          myGender(undefined)
        }
      </p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Client Component では `useIntlayer` で読み込みます。

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

`useIntlayer` で読み込みます。

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myGender } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myGender("male") }}</p>
    <p>{{ myGender("female") }}</p>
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
  <p>{$content.myGender("male")}</p>
  <p>{$content.myGender("female")}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

`useIntlayer` で読み込みます。

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

`useIntlayer` で読み込みます。

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const GenderComponent: Component = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

`useIntlayer` で読み込みます。

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-gender",
  template: `
    <div>
      <p>{{ content().myGender("male") }}</p>
      <p>{{ content().myGender("female") }}</p>
    </div>
  `,
})
export class GenderComponent {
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
  document.getElementById("gender-male")!.textContent =
    newContent.myGender("male");
  document.getElementById("gender-female")!.textContent =
    newContent.myGender("female");
});

// Initial render
document.getElementById("gender-male")!.textContent = content.myGender("male");
document.getElementById("gender-female")!.textContent =
  content.myGender("female");
```

  </Tab>
</Tabs>

## よくある質問

<FAQ>

<Question title="Intlayer でノンバイナリや性別不明のケースを扱うにはどうすればよいですか？">

`gender()` ノードは `male`、`female`、`fallback` を認識します。`fallback` に性別を問わない文を書いておくと、性別が未指定または不明な場合に使われます。製品がより多くの値を保持し、それぞれに別の文が必要な場合は、任意の文字列ケースを受け付ける [`select()` ノード](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/select.md)を使用してください。

</Question>

<Question title="性別に応じたメッセージをフランス語、スペイン語などの言語に翻訳するにはどうすればよいですか？">

各性別ケースの中に `t()` を置きます。文が性によって変化しない言語では、同じテキストを繰り返します：

```ts
welcome: gender({
  male: t({ en: "Welcome", fr: "Bienvenu" }),
  female: t({ en: "Welcome", fr: "Bienvenue" }),
  fallback: t({ en: "Welcome", fr: "Bienvenue à vous" }),
});
```

</Question>

<Question title="性別とユーザー名のような変数を組み合わせられますか？">

はい。各ケースを [`insert()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/insertion.md) で宣言します。例：`female: insert("{{name}} updated her profile")`。コンポーネントでは、まず性別を選び、次に値を渡します：`profileUpdate("female")({ name: "Alice" })`。各ケースを翻訳するために `insert()` の中で `t()` を使うこともできます。

</Question>

</FAQ>

## 追加リソース

- [Intlayer CLI ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)
- [React Intlayer ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_create_react_app.md)
- [Next Intlayer ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_15.md)
