---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/react-i18next：react-i18next 互換アダプター"
description: "react-i18next のコードはそのままで Intlayer から配信：@intlayer/react-i18next をインストールし、インポートにエイリアスを設定して、アダプターが内部で何を変えるかを確認します。"
keywords:
  - react-i18next
  - i18next
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "プラグイン名を `reactI18next()` に変更"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/react-i18next：react-i18next 互換アダプター

完全で詳細なステップバイステップチュートリアルについては、[react-i18next 移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_react-i18next_to_intlayer.md)をご覧ください。

- [react-i18next 移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_react-i18next_to_intlayer.md)

Intlayer の compat adapter を使用することで、ソースコードのインポート変更なしに `react-i18next` から移行できます。

## 何をするか

プロジェクトを初期化するには、次を実行します：

```bash
npx intlayer init --interactive
```

初期化中に、Intlayer は `@intlayer/react-i18next` をインストールし、`intlayer.config.ts` を作成します。バンドラー（Vite など）で、Intlayer プラグインを適用します：

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactI18next } from "@intlayer/react-i18next/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactI18next()],
  });
```

### Astro

Astro では `astro-intlayer/compat` のインテグレーションを使用します。`intlayer()` と Vite プラグインの代わりになり、`react-i18next` のインポートはそのまま使えます:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactI18next } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactI18next()],
  });
```

## 内部的な動作

`reactI18next()` は、コアの `vite-intlayer` プラグインをラップし、`react-i18next` と `i18next` のリゾルブエイリアスを注入して、`@intlayer/react-i18next` と `@intlayer/i18next` にリダイレクトします。

- **`useTranslation` と `withTranslation`:** Intlayer のネイティブ hook をベースに書き直されており、辞書キーを TypeScript が補完します。namespace（例: `t('namespace:key')`）と、`initReactI18next` で登録した i18next インスタンスの `fallbackNS` に対応します。i18next の `CustomTypeOptions['fallbackNS']` で宣言した namespace のキーも型チェックを通ります。React が描画テキストをエスケープするため、補間される値は HTML エスケープされません。
- **Plurals & Context:** i18next のサフィックスベースの複数形処理 (`key_one`、`key_other`) をネイティブ `Intl.PluralRules` とコンテキストサフィックス (`key_male`) を使用して処理します。
- **`<Trans>` コンポーネント:** `components` prop、オブジェクト形式と配列形式、React ノードに直接対応する番号付きタグ `<1>...</1>`（入れ子のタグ `<1>a <1>b</1></1>` を含む）に対応するよう再実装されています。`defaults` がない場合は children がデフォルトメッセージになり、`i18nKey` もない場合はキーになります。`values` で渡した値はテキストとして描画されます。react-i18next と同じく、値の中のマークアップが要素になることはありません。
- **`i18n` インスタンス:** 大きな JSON ファイルを取得せず Intlayer からキーを直接解決するため、bundle サイズが大幅に小さくなります。`initReactI18next` で登録した、または `I18nextProvider` に渡したインスタンスの言語がコンポーネントを制御します。`init({ lng })` と `i18n.changeLanguage()` でロケールが切り替わり、Intlayer provider のロケール（ルーティング、ストレージ）も同期されます。

> これらのライブラリがどのように生まれたのかを知るには、JavaScript i18n の歴史をご覧ください。

- [JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)

## よくある質問

<FAQ>

<Question title="Intlayer で `initReactI18next` と `I18nextProvider` を使い続けられますか？">

はい。`initReactI18next` で登録した、または `I18nextProvider` に渡したインスタンスの言語がコンポーネントを制御し、`i18n.changeLanguage()` でロケールが切り替わります。Intlayer の provider はそれと同期されます。`resources` オプションとその JSON の import は削除してください。アダプターはこれらを無視し、コンパイル済みの辞書を読み込みます。

</Question>

<Question title="`useTranslation` で翻訳した値が HTML エスケープされないのはなぜですか？">

React はレンダリングするテキストをすでにエスケープするため、`useTranslation` と `<Trans>` は補間した値をエスケープしません。二重にエスケープすると、画面に `&amp;` などのエンティティが表示されてしまいます。`values` で `<Trans>` に渡した値もテキストとしてレンダリングされるため、ユーザー入力の値に含まれるマークアップが要素になることはありません。

</Question>

<Question title="`react-i18next` と `i18next` に独自の Vite alias は必要ですか？">

いいえ。`@intlayer/react-i18next/plugin` の `reactI18next()` が両方の alias を追加して Intlayer のビルドを実行するので、import はそのままで構いません。TypeScript は bundler の alias を追跡しないため、キーを辞書に対してチェックしたい箇所では `@intlayer/react-i18next` から import してください。

</Question>

</FAQ>
