---
createdAt: 2025-02-07
updatedAt: 2026-12-25
priority: 5
title: useDictionary フック - React Intlayer ドキュメント
description: "React の useDictionary で自分で宣言した辞書オブジェクトを解釈し、翻訳や列挙などを解決します。"
keywords:
  - useDictionary
  - React
  - フック
  - intlayer
  - ローカリゼーション
  - i18n
  - 辞書
  - 翻訳
slugs:
  - doc
  - packages
  - react-intlayer
  - useDictionary
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "履歴初期化"
author: aymericzip
---

# useDictionary フック ドキュメント

`useDictionary` フックは、dictionary のようなオブジェクト（key と content を持つ）を処理し、その中の翻訳や列挙などを扱います。生成された dictionary 宣言向けの `useIntlayer` とは異なり、`useDictionary` はより柔軟で、dictionary 構造に従うどんなオブジェクトにも使えます。

## 使い方

```tsx
import { useDictionary } from "react-intlayer";
import { t } from "intlayer";

const MyComponent = () => {
  const content = useDictionary({
    key: "my-key",
    content: {
      myTranslation: t({
        en: "Hello",
        fr: "Bonjour",
      }),
    },
  });

  return (
    <div>
      <p>{content.myTranslation}</p>
    </div>
  );
};
```

## 説明

このフックは次の処理を行います。

1. **ロケール検出**: `IntlayerProvider` コンテキストの現在のロケールを使用します。
2. **翻訳処理**: 検出したロケールに基づいて content を解決し、オブジェクト内の `t()`、`enu()` などの定義を処理します。
3. **柔軟な content**: 渡されたオブジェクトをそのまま扱うため、事前ビルドされた dictionary に含まれないオブジェクトに適しています。結果は dictionary の `key` とロケールでメモ化されるため、`content` だけを変更しても再計算されません。
