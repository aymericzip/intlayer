---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "React Intl から Intlayer への移行"
description: "compat アダプターを使用して、React アプリケーションを react-intl から Intlayer に移行する方法を学びます。"
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "プラグイン名を `reactIntl()` に変更"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# React IntlからIntlayerへの移行

互換アダプターはICU MessageFormatと`react-intl`（FormatJS）の既存の`Formatted*`コンポーネントすべてに対応するため、ReactアプリをIntlayerへ移行できます。

## やること

まずプロジェクトで初期化コマンドを実行します：

```bash
npx intlayer init --interactive
```

Viteでは`reactIntl()`を追加します。ビルド時に`react-intl`を`@intlayer/react-intl`へエイリアスします。Next.jsなど別のバンドラーでは、インポートを自分で書き換え、そのバンドラー向けのIntlayerプラグイン（`next-intlayer/server`の`withIntlayer`）を追加してください。

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

### Astro

Astro では `astro-intlayer/compat` のインテグレーションを使用します。`intlayer()` と Vite プラグインの代わりになり、`react-intl` のインポートはそのまま使えます:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactIntl } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactIntl()],
  });
```

## 内部的な動作

`IntlProvider`は`messages`プロパティを外してそのまま使います。ビルドがキーを抽出し、メッセージは実行時にIntlayer辞書から取得されます。`react-intl`のままのインポートは元の型を保ちます。メッセージIDを型付けするには`@intlayer/react-intl`からインポートしてください。

- **ICU MessageFormat:** Intlayer は `resolveMessage(..., 'icu')` リゾルバを使用しており、ICU の複数形化、選択、日付/数値フォーマット、リッチテキストタグをネイティブに完全にサポートしています。
- **Method & JSX callers:** `intl.formatMessage({ id: 'a.b' })` と `<FormattedMessage id="a.b">` は Intlayer コンパイラプラグイン (`@intlayer/babel` / `@intlayer/swc`) によって識別され、フラットなドット記号キーを変換して最初のセグメントが Intlayer ディクショナリキーに正しく解決されるようにします。
- **Formatters:** `<FormattedNumber>`、`<FormattedDate>` など、ネイティブな `core/formatters` を `Intl` を使用してブリッジします。

> これらのライブラリがどのように生まれたのかを知るには、JavaScript i18n の歴史をご覧ください。

- [JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)

ステップごとのセットアップは [react-intl 移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_react-intl_to_intlayer.md) を参照してください。

## よくある質問

<FAQ>

<Question title="react-intl の `lang/en.json` ファイルをそのまま使えますか？">

はい。`./src/lang/${locale}.json` のようなファイルを指し、`format: "react-intl"` を指定した [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md) を宣言してください。各 id の最初のセグメントが Intlayer の辞書になるので、`home.title` は `home` 辞書に入ります。Intlayer が翻訳を書き戻すとき、ファイルはフラットな形を維持します。

</Question>

<Question title="Intlayer では `createIntl` を React コンポーネントの外で使えますか？">

はい。`@intlayer/react-intl` の `createIntl` は、コンパイル済み辞書に基づく `IntlShape` を返すため、サーバールートやユーティリティで利用できます。`messages` と `cache` 引数は受け付けられますが使用されません。

```ts
import { createIntl } from "@intlayer/react-intl";

const intl = createIntl({ locale: "fr" });
intl.formatMessage({ id: "home.title" });
```

</Question>

<Question title="`formats`、`defaultRichTextElements`、`onError` は引き続き適用されますか？">

はい。`timeZone` と合わせて、これまでどおり `IntlProvider` や `createIntl` に渡してください。すべてのメッセージとフォーマッターに適用されます。`messages` と `onWarn` は API 互換のために受け付けますが何もしません。Intlayer は独自の辞書からメッセージを読み込むためです。バンドルに含まれないように、`messages` に使っていた JSON の import は削除してください。

</Question>

</FAQ>
