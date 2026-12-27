---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: URLから取得したロケールが誤っている
description: "Next.js で URL から「en」ではなく「about」のような誤ったロケールが読まれる問題を、Intlayer が想定する [locale] フォルダー構成で解消します。"
keywords:
  - ロケール
  - URL
  - intlayer
  - next.js
  - vite
  - フレームワーク
  - ミドルウェア
  - 設定
  - prefixDefault
  - noPrefix
slugs:
  - frequent-questions
  - locale-incorect-in-url
author: aymericzip
---

# URLから取得したロケールが誤っている

## 問題の説明

URLからロケールパラメータにアクセスしようとすると、ロケールの値が誤っている問題が発生することがあります：

```js
const { locale } = await params;
console.log(locale); // 期待されるロケールの代わりに "about" を返します
```

## 解決策

### 1. ファイル構造の確認

Next.jsのアプリルーターのパスが以下の構造になっていることを確認してください：

```bash
src/app/[locale]/about/page.tsx
```

### 2. ミドルウェア設定の確認

この問題は、ミドルウェアが存在しないか、トリガーされていない場合によく発生します。ミドルウェアファイルは以下の場所にある必要があります：

```bash
src/proxy.ts      # Next.js 16+
src/middleware.ts # Next.js 15 and below
```

デフォルトの `prefix-no-default` モードでは、このミドルウェアがプレフィックスのないルートを書き換えます。例えば `/about` を内部的に `/en/about` に書き換えます。

### 3. 設定に基づくURLパターン

#### デフォルト設定（`routing.mode: 'prefix-no-default'`）

- 英語: `/about`
- フランス語: `/fr/about`
- スペイン語: `/es/about`

#### `routing.mode: 'prefix-all'` の場合

- 英語: `/en/about`
- フランス語: `/fr/about`
- スペイン語: `/es/about`

#### `routing.mode: 'no-prefix'` の場合

- 英語: `/about`
- フランス語: `/about`
- スペイン語: `/about`

これらの設定オプションの詳細については、[設定ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)を参照してください。
