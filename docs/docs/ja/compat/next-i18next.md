---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/next-i18next：next-i18next 互換アダプター"
description: "next-i18next のコードはそのままで Intlayer から配信：@intlayer/next-i18next をインストールし、インポートにエイリアスを設定して、アダプターが内部で何を変えるかを確認します。"
keywords:
  - next-i18next
  - nextjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - next-i18next
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Next.js 14 と 15 での `getT` の言語検出と、`getT`・`useT`・`<Trans>` のビルド用 caller を記載"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/next-i18next：next-i18next 互換アダプター

完全で詳細なステップバイステップのチュートリアルについては、[next-i18next移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_next-i18next_to_intlayer.md)をご参照ください。

- [next-i18next移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_next-i18next_to_intlayer.md)

このアダプターは Pages Router と App Router の両方に対応し、`next-i18next` のコードはそのまま使えます。

## 実行する内容

開始するには、以下を実行してください:

```bash
npx intlayer init --interactive
```

これにより、必要な Intlayer セットアップファイルが作成されます。バックグラウンドで Intlayer を使用するように切り替えるには、`next.config.ts` を更新してください:

```typescript fileName="next.config.ts"
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {}; // Pages Router: { i18n }

export default withIntlayer(nextConfig);
```

## 仕組みの詳細

`createNextI18nPlugin` は Next.js のネイティブな動作と core `next-intlayer` プラグインを合成し、`next-i18next`、`react-i18next`、`i18next` に必要なすべての Webpack/Turbopack エイリアスをインジェクトします。

- **`serverSideTranslations` と `appWithTranslation`:** `appWithTranslation` は `App` を `IntlayerProvider` でラップします。辞書はビルド時にコンパイルされるため、`serverSideTranslations` はページの props に JSON を読み込みません。ページが期待する `_nextI18Next` の形を返すだけです。
- **Client hooks:** `@intlayer/react-i18next` に直接委譲され、すべてのフォーマット、複数形、およびネストされた namespace 機能を保持します。
- **`getT`(App Router):** 言語は `lng` オプション、次に `localeParamName` の root param、`headerName` ヘッダー、`cookieName` cookie、`next-intlayer` が解決するロケール(`x-intlayer-locale` ヘッダー、ロケール cookie、`Accept-Language`)、最後に `fallbackLng` の順で決まります。プラグインが root params を有効にするのは、Next.js が `next/root-params` を提供する場合だけです: Next.js 16、または `experimental.rootParams` / `cacheComponents` を有効にした Next.js 15。Next.js 14、およびこのフラグのない 15 では `getT` がこのモジュールを import することはないため、ビルドに回避策は不要です: `lng` を渡すか、proxy にロケールヘッダーを設定させてください。
- **ビルドの最適化:** ビルドは `next-i18next/server` と `next-i18next/client` の `getT`、`useT`、`<Trans>` を認識し、`useIntlayer` と同じように辞書を保持・削減します。

> これらのライブラリがどのように生まれたのかを知るには、JavaScript i18n の歴史をご覧ください。

- [JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)
