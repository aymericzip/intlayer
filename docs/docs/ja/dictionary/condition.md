---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Intlayer の条件付きコンテンツ"
description: "Intlayer の cond() ノードで真偽値に応じて異なるコンテンツを表示。一度宣言し、レンダリング時に解決されます。"
keywords:
  - 条件内容
  - 動的レンダリング
  - 文書
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - condition
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON の例で `nodeType` に代わる `$cond` キーを使用"
  - version: 5.5.10
    date: 2025-06-29
    changes: "履歴の初期化"
author: aymericzip
---

# 条件付きコンテンツ / Intlayerの条件

## 条件の仕組み

`cond()` 関数は条件（通常は真偽値）をコンテンツに対応付けます。React Intlayer または Next Intlayer では、実行時に渡した値に応じてコンテンツが選ばれます。

## 条件付きコンテンツの設定

コンテンツファイルで条件を宣言します。

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { cond, type Dictionary } from "intlayer";

const myConditionalContent = {
  key: "my-key",
  content: {
    myCondition: cond({
      true: "条件がtrueの場合のコンテンツ",
      false: "条件がfalseの場合のコンテンツ",
      fallback: "条件が失敗した場合のコンテンツ", // オプション
    }),
  },
} satisfies Dictionary;

export default myConditionalContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myCondition": {
      "$cond": {
        "true": "条件がtrueの場合のコンテンツ",
        "false": "条件がfalseの場合のコンテンツ",
        "fallback": "条件が失敗した場合のコンテンツ", // オプション
      },
    },
  },
}
```

> `.content.json` および `.content.yaml` ファイルでは、TypeScript の `cond()` と同じように、`$cond` キーで条件を宣言します。[JSON と YAML のコンテンツノード](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md#json-と-yaml-のコンテンツノード)を参照してください。

> `fallback` がない場合、条件に一致しないときは最後に宣言したキーが使われます。

## React Intlayerでの条件付きコンテンツの使用

<Tabs group="framework">
  <Tab label="React" value="react">

`useIntlayer`（`react-intlayer`）が返すノードを、条件を渡して呼び出します。

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: my content when it's true */
          myCondition(true)
        }
      </p>
      <p>
        {
          /* Output: my content when it's false */
          myCondition(false)
        }
      </p>
      <p>
        {
          /* Output: my content when the condition fails */
          myCondition("")
        }
      </p>
      <p>
        {
          /* Output: my content when the condition fails */
          myCondition(undefined)
        }
      </p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Client Component では `useIntlayer` で読み込みます。

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

`useIntlayer` で読み込みます。

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myCondition } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myCondition(true) }}</p>
    <p>{{ myCondition(false) }}</p>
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
  <p>{$content.myCondition(true)}</p>
  <p>{$content.myCondition(false)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

`useIntlayer` で読み込みます。

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

`useIntlayer` で読み込みます。

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const ConditionalComponent: Component = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

`useIntlayer` で読み込みます。

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-conditional",
  template: `
    <div>
      <p>{{ content().myCondition(true) }}</p>
      <p>{{ content().myCondition(false) }}</p>
    </div>
  `,
})
export class ConditionalComponent {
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
  document.getElementById("true-content")!.textContent =
    newContent.myCondition(true);
  document.getElementById("false-content")!.textContent =
    newContent.myCondition(false);
});

// Initial render
document.getElementById("true-content")!.textContent =
  content.myCondition(true);
document.getElementById("false-content")!.textContent =
  content.myCondition(false);
```

  </Tab>
</Tabs>

## よくある質問

<FAQ>

<Question title="React でログイン中・ログアウト中のような条件付きメッセージを翻訳するにはどうすればよいですか？">

`cond()` の各分岐内で `t()` を使い、コンポーネントから boolean を渡します：

```ts
status: cond({
  true: t({ en: "Signed in", fr: "Connecté" }),
  false: t({ en: "Signed out", fr: "Déconnecté" }),
});
```

`status(isLoggedIn)` は現在のロケールの対応するテキストを返します。

</Question>

<Question title="Intlayer の `cond()`、`enu()`、`select()` の違いは何ですか？">

渡す値が異なります。`cond()` は boolean、`enu()` は数値を受け取って完全一致や範囲で判定し、`select()` はステータスやロールなどの文字列を受け取ります。男性・女性のバリエーションには `gender()` もあります。[enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/enumeration.md) と [select](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/select.md) を参照してください。

</Question>

<Question title="`cond()` にオブジェクトやユーザー変数を渡せますか？">

`cond()` は boolean を想定するため、先に値を変換してください：`myCondition(Boolean(user))` や `myCondition(items.length > 0)`。こうすることで判定はアプリケーションコードに、2 つのテキストはコンテンツファイルに保たれます。loading、empty、ready のように状態が 3 つ以上ある場合は、条件をネストするより `select()` が適しています。

</Question>

</FAQ>

## 追加リソース

- [Intlayer CLI ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)
- [React Intlayer ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_create_react_app.md)
- [Next Intlayer ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_15.md)
