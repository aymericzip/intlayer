---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: getTranslation 関数ドキュメント | intlayer
description: "getTranslation で翻訳マップから指定ロケールのコンテンツを取得します。フォールバックロケールも任意で指定できます。"
keywords:
  - getTranslation
  - 翻訳
  - Intlayer
  - intlayer
  - 国際化
  - ドキュメント
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getTranslation
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "非推奨のエクスポートを削除"
  - version: 5.5.10
    date: 2025-06-29
    changes: "履歴の初期化"
author: aymericzip
---

# ドキュメント: `intlayer` の `getTranslation` 関数

## 説明

`getTranslation` 関数（`t` の実行時版）は、カスタマイズ可能な言語コンテンツのセットから特定のロケールのコンテンツを取得します。ロケールが見つからない場合は `fallback` ロケールのコンテンツを返し、指定がなければ `undefined` を返します。

翻訳の宣言方法の詳細については、[翻訳ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/translation.md)を参照してください。

- [翻訳ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/translation.md)

## パラメーター

- `languageContent: CustomizableLanguageContent<Content>`
  - **説明**: 複数のロケールの翻訳を含むオブジェクトです。各キーはロケールを表し、その値が対応するコンテンツです。
  - **型**: `CustomizableLanguageContent<Content>`
    - `Content` は任意の型で、デフォルトは `string` です。

- `locale: Locales`
  - **説明**: コンテンツを取得する対象のロケールです。
  - **型**: `Locales`

- `fallback?: Locales`
  - **説明**: `locale` のコンテンツがない場合に使うロケール。
  - **型**: `Locales`

## 戻り値

- **型**: `Content`
- **説明**: 指定ロケールのコンテンツ。なければ `fallback` ロケールのコンテンツ。

## 使用例

### 基本的な使用例

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.FRENCH
);

console.log(content); // 出力: "Bonjour"
```

### ロケールが見つからない場合:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.SPANISH,
  Locales.ENGLISH
);

console.log(content); // 出力: "Hello" (フォールバックロケールのコンテンツ)
```

### カスタムコンテンツタイプの使用:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const customContent = getTranslation<Record<string, string>>(
  {
    en: { greeting: "Hello" },
    fr: { greeting: "Bonjour" },
  },
  Locales.FRENCH
);

console.log(customContent.greeting); // 出力: "Bonjour"
```

## エッジケース

- **ロケールが見つからない場合:**
  - `locale`（およびその基本言語、`fr-CA` なら `fr`）が `languageContent` にない場合、関数は `fallback` ロケールのコンテンツを返します。
- **不完全な言語コンテンツ:**
  - 部分的なオブジェクトは、基本言語と `fallback` ロケールとディープマージされます。
- **TypeScriptの強制:**
  - `languageContent`内のロケールがプロジェクトの設定と一致しない場合、TypeScriptはすべての必須ロケールが定義されていることを強制し、コンテンツが完全かつ型安全であることを保証します。
