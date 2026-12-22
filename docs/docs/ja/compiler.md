---
createdAt: 2025-09-09
updatedAt: 2026-12-19
priority: 8
title: Intlayer コンパイラー | i18n のための自動コンテンツ抽出
description: "Intlayer コンパイラでコンポーネントからコンテンツを自動抽出し、Vite や Next.js などでの i18n をより速く。"
keywords:
  - Intlayer
  - コンパイラー
  - 国際化
  - i18n
  - 自動化
  - 抽出
  - 速度
  - Vite
  - Next.js
  - React
  - Vue
  - Svelte
slugs:
  - doc
  - compiler
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "抽出したコンテンツの書き込み先をコンテンツルールで選択。`compiler.output`、`compiler.noMetadata`、`compiler.dictionaryKeyPrefix` は置き換えられます。抽出は出力パスなしでも、next-intl、i18next、vue-i18n、react-intl、Lingui のメッセージファイルに対しても動作します"
  - version: 10.0.0
    date: 2026-12-19
    changes: 'Angular テンプレートと Vue の Pug テンプレートを抽出、`translate="no"` をスキップ、Flow ファイルを解析、`intlayer extract --check` を追加'
  - version: 9.11.0
    date: 2026-12-09
    changes: "`intlayer init --interactive` によるコンパイラー設定の説明を修正"
  - version: 9.9.7
    date: 2026-12-02
    changes: "デフォルトで `description` を抽出、`extractAttributes`、`extractComponentProps` と `cache` を追加、ロケール切り替え後のモジュールスコープの文字列について記載"
  - version: 9.7.4
    date: 2026-11-12
    changes: "Extract single capitalized words, add intlayer-ignore comment directives"
  - version: 8.2.0
    date: 2026-03-09
    changes: "コンパイラーオプションの更新、FilePathPattern のサポート追加"
  - version: 8.1.7
    date: 2026-02-25
    changes: "コンパイラーオプションの更新"
  - version: 7.3.1
    date: 2025-11-27
    changes: "コンパイラーリリース"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# Intlayer コンパイラー：i18n のための自動コンテンツ抽出

<iframe title="i18nのすべて：Web国際化の完全ガイド" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Intlayer コンパイラーとは？

**Intlayer コンパイラー**は、アプリケーションの国際化（i18n）プロセスを自動化するために設計された強力なツールです。ソースコード（JSX、TSX、Vue、Svelte）内のコンテンツ宣言をスキャンし、それらを抽出して必要な辞書ファイルを自動的に生成します。これにより、コンテンツをコンポーネントと共に配置したままにでき、Intlayer が辞書の管理と同期を担当します。

## なぜ Intlayer コンパイラーを使うのか？

- **自動化**: コンテンツを辞書に手動でコピー＆ペーストする手間を排除します。
- **高速化**: 最適化されたコンテンツ抽出により、ビルドプロセスの高速化を実現します。
- **開発者体験**: コンテンツ宣言を使用箇所にそのまま保持し、保守性を向上させます。
- **ライブアップデート**: 開発中に即時フィードバックを得られるホットモジュールリプレースメント（HMR）をサポートします。

- **Speed**: 最適化されたコンテンツ抽出により、ビルドプロセスの速度が維持されます。

- **Developer Experience**: コンテンツ宣言を使用される場所に保つことで、保守性を向上させます。

- **ライブ更新**: 開発中の即座なフィードバックのための Hot Module Replacement (HMR) をサポートしています。

より詳しい比較については、[Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/compiler_vs_declarative_i18n.md) のブログ記事をご覧ください。

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/compiler_vs_declarative_i18n.md)

## Intlayer コンパイラーを使わない理由

コンパイラーは優れた「そのまま動作する」体験を提供しますが、いくつかのトレードオフも導入します：

- **ヒューリスティックの曖昧さ**：コンパイラーは、ユーザー向けコンテンツとアプリケーションロジック（例：`className="active"`、ステータスコード、製品ID）を推測する必要があります。複雑なコードベースでは、これにより誤検出や見逃された文字列が発生し、手動での注釈と例外処理が必要になる場合があります。
- **静的抽出のみ**：コンパイラーベースの抽出は静的解析に依存しています。実行時のみ存在する文字列（APIエラーコード、CMSフィールドなど）は、コンパイラー単独では発見または翻訳できないため、補完的なランタイムi18n戦略が必要です。

- **静的のみの抽出**: コンパイラベースの抽出は静的分析に依存します。実行時にのみ存在する文字列（APIエラーコード、CMS フィールドなど）はコンパイラだけでは検出または翻訳できないため、補完的なランタイム i18n 戦略が必要です。

より深いアーキテクチャの比較については、ブログ記事[Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/compiler_vs_declarative_i18n.md)を参照してください。

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/compiler_vs_declarative_i18n.md)

代替として、コンテンツの完全な制御を維持しながらi18nプロセスを自動化するために、Intlayerは自動抽出コマンド `intlayer extract`（[CLIドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)を参照）またはIntlayer VS Code拡張機能の `Intlayer: extract content to Dictionary` コマンド（[VS Code拡張機能ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)を参照）も提供しています。

- [CLIドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)
- [VS Code拡張機能ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)

## 使い方

> コンパイラーを最も手早く組み込むには `npx intlayer init --interactive` を使います：コンテンツの宣言方法を聞かれたら構成を選ぶと、対応するコンテンツルールが書き込まれます。[`init` コマンドのリファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/init.md)を参照してください。Next.js と Vite では、`compiler.enabled` を設定するとコンパイラーが有効になります。ルールがない場合、抽出したコンテンツは各コンポーネントの隣の `./{{fileName}}.content.ts` に書き込まれます。

<Tabs>
 <Tab value='vite'>

### Vite

Viteベースのアプリケーション（React, Vue, Svelteなど）では、`vite-intlayer` プラグインを使うのが最も簡単な方法です。

#### インストール

```bash
npm install vite-intlayer
```

#### 設定

`intlayer()` プラグインにはすでにコンパイラーが含まれています。`intlayer.config.ts` で `compiler.enabled` を設定すると有効になります（後述の[カスタム設定](#カスタム設定)を参照）：

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> スタンドアロン `intlayerCompiler()` プラグインは、高度なセットアップのためにエクスポートされています。`intlayer()` と一緒に登録するのは安全です。コンパイラが自動的に重複を排除し、1 回だけ実行されます。

See complete tutorial: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+react.md)

#### フレームワークサポート

Vite プラグインは異なるファイルタイプを自動的に検出して処理します:

Viteプラグインは自動的に異なるファイルタイプを検出し処理します：

- **React / JSX / TSX**: ネイティブに対応。

- **Vue**: `vue-intlayer` に含まれる `@intlayer/vue-compiler` が処理します。

- **Svelte**: `svelte-intlayer` に含まれる `@intlayer/svelte-compiler` が処理します。

- **Pug を使う Vue**（`<template lang="pug">`）: コンパイル用にプロジェクトがすでにインストールしている `pug` パッケージ経由で読み取ります。

追加のパッケージは不要です。Vue と Svelte のエクストラクターは、プロジェクトに既にインストールされている `vue-intlayer` と `svelte-intlayer` に含まれています。

 </Tab>
 <Tab value='nextjs'>

### Next.js

Next.js では、コンパイラはバンドラーローダー `next-intlayer/extractor-loader` として動作します。`withIntlayer` が Turbopack と webpack の**両方**に登録するため、`babel.config.js` を記述する必要はありません。

#### インストール

```bash
npm install @intlayer/babel
```

#### 設定

設定は不要です。`next.config.ts` が `withIntlayer` を経由している限り、`@intlayer/babel` をインストールするだけでローダーが自動的に登録されます:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

ローダーは `next-swc-loader` の前に `.tsx` および `.jsx` ファイルに対して実行されるため、オリジナルの JSX を読み取ります。コンポーネント内で宣言されたコンテンツは `.content` ファイルに抽出され、ファイルがコンパイルされる際に `.intlayer` にビルドされます。

</Tab>

 <Tab value="Babel">

### Babel

Next.jsやその他の Webpack ベースの Babel を使用するアプリケーションでは、`@intlayer/babel`プラグインを使ってコンパイラーを設定できます。

#### インストール

```bash
npm install @intlayer/babel
```

#### 設定

`babel.config.js`（または `babel.config.json`）を更新して、抽出プラグインを含めます。Intlayerの設定を自動的に読み込むためのヘルパー `getExtractPluginOptions` を提供しています。

```js fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  presets: ["next/babel"],
  plugins: [
    // コンポーネントからコンテンツを抽出して辞書に変換
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],
    // useIntlayer を直接辞書インポートに置き換えてインポートを最適化
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

この設定により、コンポーネント内で宣言されたコンテンツが自動的に抽出され、ビルドプロセス中に辞書の生成に使用されます。

 </Tab>
</Tabs>

### カスタム設定

コンパイラーの動作をカスタマイズするには、プロジェクトのルートにある `intlayer.config.ts` ファイルを更新します。各コンポーネントのコンテンツの書き込み先、辞書キー、出力形式は[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)で設定します。コンポーネントに適用されるルールを確認するには `npx intlayer config explain <component>` を実行します。

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  /**
   * 抽出したコンテンツの書き込み先：最も精度の高い `code` の glob が優先されます。
   * ルールがない場合は、各コンポーネントの隣の `./{{fileName}}.content.ts`。
   */
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // ページは next-intl のメッセージファイルへ、コンポーネントごとに 1 キー
      code: "src/app/**/*.tsx",
      format: "next-intl",
    },
  ],

  compiler: {
    /**
     * コンパイラーを有効にするかどうかを示します。
     * 開発中のコンパイラーをスキップして起動時間を短縮するには、'build-only'に設定します。
     */
    enabled: true,

    /**
     * 変換後にコンポーネントを保存するかどうかを示します。
     * これにより、コンパイラーを1回だけ実行してアプリを変換し、その後削除することができます。
     */
    saveComponents: false,

    /**
     * 組み込みの `title`、`description`、`placeholder`、`alt`、`aria-label`、`label` に加えて、
     * すべての要素で抽出する属性。
     */
    extractAttributes: ["subtitle", "tooltip"],

    /**
     * コンポーネントの文章のような文字列 props も抽出します
     * (`<SettingsRow hint="Shown in the sidebar" />`)。
     */
    extractComponentProps: false,

    /**
     * 変更のないコンポーネントの抽出結果をビルド間で再利用します
     */
    cache: true,
  },
};

export default config;
```

### コンパイラー設定リファレンス

以下のプロパティは、`intlayer.config.ts`ファイルの`compiler`ブロックで設定できます。

- **enabled**:
  - _タイプ_: `boolean | 'build-only'`
  - _デフォルト_: `true`
  - _説明_: コンパイラーを有効にするかどうかを示します。

- **saveComponents**:
  - _タイプ_: `boolean`
  - _デフォルト_: `false`
  - _説明_: 変換後にコンポーネントを保存するかどうかを示します。

- **extractAttributes**:
  - _タイプ_: `string[]`
  - _デフォルト_: `undefined`
  - _説明_: 組み込みの `title`、`description`、`placeholder`、`alt`、`aria-label`、`label` に加えて、すべての要素で抽出する属性。React、Vue、Svelte のコンポーネントに適用されます。
  - _例_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _タイプ_: `boolean`
  - _デフォルト_: `false`
  - _説明_: `<SettingsRow hint="Shown in the sidebar" />` のような、コンポーネントの文章のような文字列 props も抽出します。
  - _注_: 大文字で始まる要素 (`SettingsRow`、`Menu.Item`) と、2 語以上の値にのみ適用されます。識別子やスタイルの props は抽出されません: `className`、`variant`、`href`、`type`、`size`、`*Id`、`data-*`、`on*`…

- **cache**:
  - _タイプ_: `boolean`
  - _デフォルト_: `true`
  - _説明_: 前回のビルド以降、コンポーネントのソース、コンパイラーの設定、コンテンツ宣言のいずれも変更されていない場合、その抽出結果を再利用します。これにより、2 回目のビルドで同じコンポーネントが再び抽出されることはありません。結果は `.intlayer/cache/compiler` に保存されます。
  - _注_: コンポーネント、またはその抽出先のコンテンツファイルを編集すると、そのコンポーネントだけが再抽出されます。ビルドごとにすべてのコンポーネントを抽出するには `false` に設定してください。

### 抽出される属性

JSX、Vue、Svelte のテンプレートでは、コンパイラーはすべての要素で次の属性の文字列値を抽出します: `title`、`description`、`placeholder`、`alt`、`aria-label`、`label`。

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

`compiler.extractAttributes` で属性を追加するか、`compiler.extractComponentProps` でコンポーネントの文章のような props をコンパイラーに選ばせることができます。特定の値を辞書に含めないようにするには、`intlayer-ignore-next-line` を付けてください (下記参照)。

### モジュールレベルで宣言された文字列

コンポーネントの外で宣言された文字列 (定数や設定用の配列) は、モジュールの読み込み時に読み取られます。コンパイラーは代わりにアクセスのたびに辞書を読み取るため、これらの文字列はロケールの切り替えに追従します:

```ts fileName="src/settings/labels.ts"
export const SETTINGS = [{ id: "theme", label: "Theme" }];

// コンパイル後:
const content = () => getIntlayer("labels");
export const SETTINGS = [
  {
    id: "theme",
    get label() {
      return content().theme;
    },
  },
];
```

オブジェクトのプロパティはゲッターになり、関数は呼び出された時点で辞書を読み取ります。`const LABEL = "Theme"` や配列内の文字列のように、モジュールレベルで一度だけ計算される値は、その時点のロケールのままになります。ビルドはこれらの文字列を警告として一覧表示します。ロケールに追従させるには、コンポーネント、関数、またはオブジェクトのプロパティに移動してください。

### 抽出から文字列を除外する

コンパイラは、ユーザーに表示されるテキストに見える文字列をすべて抽出します。`Save`、`Settings`、`Counter` のような単語ひとつの文字列も対象です。ラベルと固有名詞やブランド名を区別できないため、それらはコメントディレクティブで指定してください:

- `intlayer-ignore-next-line`: 次の行の文字列をスキップします。JSX、Vue、Svelte の要素の上に置くと、その要素のテキストと属性もスキップします。
- `intlayer-ignore-line`: その行自身の文字列をスキップします。
- `intlayer-ignore-file`: ファイル全体をスキップします。ファイルの先頭に置いてください。

```tsx fileName="src/components/Author.tsx"
export const Author = () => {
  const brand = "Intlayer"; // intlayer-ignore-line

  return (
    <div>
      {/* intlayer-ignore-next-line */}
      <p title="John Doe">John Doe</p>
      <p>Written with {brand}</p>
    </div>
  );
};
```

Vue、Svelte、Angular のテンプレートでは HTML コメントを使います: `<!-- intlayer-ignore-next-line -->`。Pug テンプレートでは `//- intlayer-ignore-next-line` を使います。

[VS Code 拡張機能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)がこれらのコメントを代わりに書きます。React、Vue、Svelte、Angular のファイルで、ハードコードされたテキストを含む各行の末尾に `Extract · Ignore` が表示されます。

- [VS Code 拡張機能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)

`translate="no"` を付けた要素は、JSX、Vue、Svelte、Angular のテンプレートのいずれでも、テキストと属性がそのまま残ります:

```html
<span translate="no">Intlayer</span>
```

ESLint ルール `intlayer/no-raw-text` も同じディレクティブを読み取るため、スキップした文字列は報告されません。

### 欠落した翻訳を埋める

Intlayerは、欠落した翻訳を埋めるためのCLIツールを提供しています。`intlayer`コマンドを使用して、コード内の欠落した翻訳をテストし、埋めることができます。

```bash packageManager="npm"
npx intlayer test         # 欠落した翻訳があるかテストする
```

```bash packageManager="yarn"
yarn intlayer test         # 欠落した翻訳があるかテストする
```

```bash packageManager="pnpm"
pnpm intlayer test         # 欠落した翻訳があるかテストする
```

```bash packageManager="bun"
bun x intlayer test         # 欠落した翻訳があるかテストする
```

```bash packageManager="npm"
npx intlayer fill         # 欠落した翻訳を埋める
```

```bash packageManager="yarn"
yarn intlayer fill         # 欠落した翻訳を埋める
```

```bash packageManager="pnpm"
pnpm intlayer fill         # 欠落した翻訳を埋める
```

```bash packageManager="bun"
bun x intlayer fill         # 欠落した翻訳を埋める
```

### 抽出

Intlayerは、コードからコンテンツを抽出するためのCLIツールを提供しています。`intlayer extract`コマンドを使用して、コードからコンテンツを抽出できます。

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

Angular プロジェクトでは、`intlayer extract` は各コンポーネントをテンプレートごと書き換えます。テンプレートはインライン（`template`）でも `templateUrl` のファイルでも構いません。クラスは signal フィールド `content = useIntlayer('key')` でコンテンツを読み取ります。テンプレートでは `content().title`、メソッドでは `this.content().title.value` です。テキストフィールドは、ロケールに追従するよう getter になります。コードが再代入するフィールドは、作成時のロケールのテキストを保持します。

### CI でのチェック

`intlayer extract --check` はすべてのコンポーネントをメモリ上で抽出し、何も書き込みません。テキストが辞書にない場合（ビルド時の抽出）、またはコンポーネントに抽出すべきテキストが残っている場合（`compiler.saveComponents`）、終了コード 1 で終了します。

```bash packageManager="npm"
npx intlayer extract --check
```

```bash packageManager="yarn"
yarn intlayer extract --check
```

```bash packageManager="pnpm"
pnpm intlayer extract --check
```

```bash packageManager="bun"
bun x intlayer extract --check
```

> 詳細については、[CLIドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)
> を参照してください。

- [CLIドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)
