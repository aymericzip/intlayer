---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Linguiからintlayerへの移行"
description: "compat adapterを使用してLinguiアプリケーションからIntlayerへ移行する方法を学びます。"
keywords:
  - lingui
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Astro のセットアップを追加"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Linguiからの移行 Intlayer

LinguiからIntlayerに移行しても、マクロのワークフローは維持されます。マクロはそのまま残り、メッセージはIntlayerのJSONコンパイルが提供します。

## 実施方法

まず、プロジェクトで Intlayer を初期化します:

```bash
npx intlayer init --interactive
```

これにより `intlayer.config.ts` が作成されます。`@lingui/babel-plugin-lingui-macro` / `@lingui/swc-plugin` はビルドに残し、Intlayer compiler の _前に_ 実行してください。次に、`@intlayer/lingui/plugin` の `lingui()` をViteの設定に追加します。これは `@lingui/core` と `@lingui/react` を `@intlayer/lingui` にエイリアスします。

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

### Astro

Astro では `astro-intlayer/compat` のインテグレーションを使用します。`intlayer()` と Vite プラグインの代わりになり、`@lingui/*` のインポートはそのまま使えます:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
  import babel from "@rolldown/plugin-babel";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), lingui()],
    vite: {
      // Compiles the Lingui macros
-     plugins: [lingui(), babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
+     plugins: [babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
    },
  });
```

## 内部動作

Linguiは、マクロ（`` t`Hello ${name}` ``および`<Trans>`など）を使用しており、これらは`i18n._(id, values)`のようなランタイム呼び出しにコンパイルされます。

内部動作:

- **マクロ:** これまで通りコンパイルされるため、ソースコードは変わりません。
- **ランタイム翻訳:** エイリアスされた `i18n._()` は、[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)がカタログから構築したIntlayerディクショナリを読み込みます。明示的なメッセージidを使ってください。ソーステキストから生成されたidはカタログで解決されません。
- **ICU機能:** IntlayerのICUパーサーが plural、select、その他のICUバリアントを処理し、レンダリング結果は同じです。

> これらのライブラリがどのように生まれたのかを知るには、JavaScript i18n の歴史をご覧ください。

- [JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)

ステップごとのセットアップは [Lingui 移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_lingui_to_intlayer.md) を参照してください。

## よくある質問

<FAQ>

<Question title="Lingui の `.po` カタログを Intlayer でそのまま使えますか？">

はい。`format: "lingui"` を指定した [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md) を宣言してください。`locales/en/messages.po` のようなファイルは `messages` 辞書になり、`@lingui/format-json` の JSON カタログも同じルールで扱えます。

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "lingui",
    content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
  },
],
```

</Question>

<Question title="`@intlayer/lingui` に切り替えても `i18n.load()` は動作しますか？">

はい、フォールバックとして動作します。`i18n.load()` や `loadAndActivate()` に渡したメッセージは、コンパイル済みの辞書に id がない場合に使われ、辞書が優先されます。これらのカタログはバンドルに含まれたままになり、開発時にはアダプターが警告を出すため、content rule でカバーできたら import を削除してください。

</Question>

<Question title="アプリで翻訳ではなく元のメッセージが表示されるのはなぜですか？">

id が見つからないため、アダプターはコードに書かれた `message`、次に id にフォールバックします。よくある原因は、元のテキストから生成された id です。`t({ id: "hero.title", message: "Welcome" })` や `<Trans id="hero.title">` のように、各メッセージにカタログと一致する明示的な id を指定してください。

</Question>

</FAQ>
