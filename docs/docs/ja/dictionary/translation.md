---
createdAt: 2024-08-11
updatedAt: 2026-12-26
priority: 8
title: "翻訳コンテンツ：t() 関数"
description: "Intlayer の t() 関数でロケールごとの翻訳を宣言。型チェックによりビルド時に不足しているロケールを検出します。"
keywords:
  - 翻訳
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
  - translation
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON の例で `nodeType` に代わる `$t` キーを使用"
  - version: 5.5.10
    date: 2025-06-29
    changes: "初期履歴"
author: aymericzip
---

# 翻訳

## 翻訳の定義

`t` は複数言語でコンテンツを宣言します。翻訳が欠けていると TypeScript がエラーを出します。

例:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

interface Content {
  welcomeMessage: string;
}

export default {
  key: "multi-lang",
  content: {
    welcomeMessage: t({
      en: "Welcome to our application",
      fr: "Bienvenue dans notre application",
      es: "Bienvenido a nuestra aplicación",
    }),
  },
} satisfies Dictionary<Content>;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "multi-lang",
  "content": {
    "welcomeMessage": {
      "$t": {
        "en": "Welcome to our application",
        "fr": "Bienvenue dans notre application",
        "es": "Bienvenido a nuestra aplicación"
      }
    }
  }
}
```

> `.content.json` および `.content.yaml` ファイルでは、TypeScript の `t()` と同じように、`$t` キーで翻訳を宣言します。[JSON と YAML のコンテンツノード](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md#json-と-yaml-のコンテンツノード)を参照してください。

## ロケールの設定

対応する言語を `intlayer.config.ts` で設定します:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

## ロケールの設定

<Tabs group="framework">
  <Tab label="React" value="react">

React コンポーネントでは `react-intlayer` を使います:

```jsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

コンポーネントは現在のロケールの翻訳をレンダリングします。

  </Tab>
  <Tab label="Next.js" value="nextjs">

`next-intlayer` では、React Server Components と Client Components の両方で使えます。Client Component の例:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Vue コンポーネントでは `vue-intlayer` を使います:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const content = useIntlayer("multi-lang");
</script>

<template>
  <div>
    <p>{{ content.welcomeMessage }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

このフックは Svelte ストアを返します。Svelte コンポーネントでは `svelte-intlayer` を使います:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("multi-lang");
</script>

<div>
  <p>{$content.welcomeMessage}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Preact コンポーネントでは `preact-intlayer` を使います:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

SolidJS コンポーネントでは `solid-intlayer` を使います:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const MyComponent: Component = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Angular コンポーネントでは `angular-intlayer` を使います:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-my-component",
  template: `
    <div>
      <p>{{ content().welcomeMessage }}</p>
    </div>
  `,
})
export class MyComponent {
  content = useIntlayer("multi-lang");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

`vanilla-intlayer` では、コンテンツの変更を購読します:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("multi-lang").onChange((newContent) => {
  document.getElementById("welcome-message")!.textContent = String(
    newContent.welcomeMessage
  );
});

// Initial render
document.getElementById("welcome-message")!.textContent = String(
  content.welcomeMessage
);
```

  </Tab>
</Tabs>

## よくある質問

<FAQ>

<Question title="Intlayer であるロケールの翻訳がない場合はどうなりますか？">

必須ロケールが欠けていると、TypeScript がエラーを報告します。デフォルトでは `locales` のすべてのロケールが必須で、`requiredLocales` で対象を絞るか、`strictMode` でチェックを緩められます。実行時には Intlayer がデフォルトロケールにフォールバックするため、ユーザーには引き続きコンテンツが表示されます。[設定リファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)を参照してください。

</Question>

<Question title="Intlayer の `t()` 関数は文字列だけでなくオブジェクトや配列も翻訳できますか？">

はい。`t()` ノードの各ロケールには、文字列、オブジェクト、配列、または `plural()` や `gender()` などの別のコンテンツノードを指定できます。コンポーネントで読み取る値の型を保つため、すべてのロケールで同じ形にしてください。一部だけ翻訳されたオブジェクトの場合、Intlayer は不足しているキーをフォールバックロケールから補います。

</Question>

<Question title="Intlayer で `en-GB` や `fr-CA` のような地域バリアントを扱うにはどうすればよいですか？">

`locales` に地域ロケールを宣言し、そのキーを `t()` に追加します。Intlayer は完全一致のロケール（`en-GB`）、次に基本言語（`en`）、次にデフォルトロケールの順に検索します。オブジェクトのコンテンツでは、地域のエントリは異なるキーだけを指定でき、残りは `en` から取得されます。そのバリアントが必須ロケールの場合、TypeScript はキーの指定を引き続き求めます。

</Question>

</FAQ>
