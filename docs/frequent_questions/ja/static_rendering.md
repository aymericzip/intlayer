---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Next.jsにおけるi18nの静的レンダリングと動的レンダリングの比較
description: "next-intl のヘルパーが Next.js の i18n ルートを動的にしてしまう理由と、ローカライズされたページを静的レンダリングのまま保つ方法。"
keywords:
  - 静的
  - 動的
  - レンダリング
  - i18n
  - next.js
  - next-intl
  - intlayer
  - フレームワーク
  - ミドルウェア
  - 設定
slugs:
  - frequent-questions
  - static-rendering
author: aymericzip
---

# Next.jsにおけるi18nの静的レンダリングと動的レンダリングの比較

## **next-intl**に関する問題

- **何が起こるのか？**
  i18nルーティングされたアプリ（`/en/…`、`/fr/…`）のサーバーコンポーネント内で`useTranslations`、`getTranslations`、または任意のnext-intlヘルパーを使用すると、Next.jsはそのルート全体を**動的**としてマークします。([Next Intl][1])

- **なぜか？**
  next-intlは、リクエスト専用ヘッダー（`x-next-intl-locale`）から`headers()`を介して現在のロケールを取得します。`headers()`は**動的API**であるため、それに触れるコンポーネントは静的最適化を失います。([Next Intl][1], [Next.js][2])

- **公式の回避策（ボイラープレート）**
  1. サポートされているすべてのロケールで`generateStaticParams`をエクスポートします。
  2. `useTranslations`を呼び出す**前に**、**すべての**レイアウト/ページで`setRequestLocale(locale)`を呼び出します。([Next Intl][1])
     これでヘッダーへの依存はなくなりますが、保守するコードが増えます。

## **intlayer**が問題を回避する方法

**設計上の選択**

1. **ルートパラメータのみ** – ロケールはNext.jsがすでに各ページに渡している`[locale]`のURLセグメントから取得されます。
2. **コンパイル時バンドル** – 翻訳は通常のESモジュールとしてインポートされるため、ツリーシェイクされビルド時に埋め込まれます。
3. **動的APIなし** – `useIntlayer()`は`headers()`や`cookies()`からではなく、Reactコンテキストから読み取ります。
4. **追加設定はわずか** – ページを `app/[locale]/` 配下に置いたら、`export { generateStaticParams } from "next-intlayer";` を追加すると、Next.js がロケールごとに HTML ファイルをプリレンダリングします。

[1]: https://next-intl.dev/docs/routing/setup#static-rendering
[2]: https://nextjs.org/docs/app/api-reference/functions/headers
