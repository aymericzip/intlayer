---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: useIntlayer フック ドキュメント | react-intlayer
description: "React の useIntlayer で辞書のローカライズされたコンテンツをキーで取得。コンテンツ宣言ファイルから型付けされます。"
keywords:
  - useIntlayer
  - 辞書
  - キー
  - Intlayer
  - 国際化
  - ドキュメント
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - react-intlayer
  - useIntlayer
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "履歴初期化"
author: aymericzip
---

# useIntlayer フック ドキュメント

`useIntlayer` フックは、key を使って dictionary からローカライズされた content を取得します。`useDictionary` を基にしていますが、生成された宣言から最適化版の dictionary を自動的に注入します。

## 使い方

```tsx
import { useIntlayer } from "react-intlayer";

const MyComponent = () => {
  const content = useIntlayer("my-dictionary-key");

  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
};
```

## 説明

このフックは次の処理を行います。

1. **ロケール検出**: `IntlayerProvider` コンテキストの現在のロケールを使用します。
2. **dictionary の注入**: Intlayer コンパイラが生成した最適化済みの宣言を使い、指定した key の dictionary の content を自動的に注入します。
3. **翻訳処理**: 検出したロケールに基づいて content を解決し、dictionary 内の `t()`、`enu()` などの定義を処理します。
