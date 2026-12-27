---
createdAt: 2025-09-09
updatedAt: 2026-12-26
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
    changes: '抽出したコンテンツの書き込み先をコンテンツルールで選択。`compiler.output`、`compiler.noMetadata`、`compiler.dictionaryKeyPrefix` は置き換えられます。抽出は出力パスなしでも、next-intl、i18next、vue-i18n、react-intl、Lingui のメッセージファイルに対しても動作します。Angular テンプレートと Vue の Pug テンプレートを抽出、`translate="no"` をスキップ、Flow ファイルを解析、`intlayer extract --check` を追加'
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

**Intlayer コンパイラー**は国際化（i18n）を自動化します。ソースコード（JSX、TSX、JS、TS、Vue、Svelte、Astro、および `intlayer extract` による Angular テンプレート）をスキャンしてコンテンツを抽出し、辞書ファイルを生成します。コンテンツはコンポーネントのそばに置いたまま、Intlayer が辞書を同期します。

![Intlayer コンパイラーは Home.tsx のテキストを home.content.ts ファイルに変換します](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true)

## なぜ Intlayer コンパイラーを使うのか？

- **自動化**: コンテンツを辞書に手動でコピー＆ペーストする手間を排除します。
- **高速化**: 最適化されたコンテンツ抽出により、ビルドプロセスの高速化を実現します。
- **開発者体験**: コンテンツ宣言を使用箇所にそのまま保持し、保守性を向上させます。
- **ライブアップデート**：ホットモジュールリプレースメント（HMR）にフックし、編集したコンポーネントを開発中に再抽出します。

より詳しい比較については、[Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/compiler_vs_declarative_i18n.md) のブログ記事をご覧ください。

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/compiler_vs_declarative_i18n.md)

## Intlayer コンパイラーを使わない理由

コンパイラーはそのまま使えますが、次のトレードオフがあります。

- **ヒューリスティックの曖昧さ**：コンパイラーは、何がユーザーに表示されるコンテンツで何がアプリのロジックか（`className="active"`、ステータスコード、製品 ID など）を推測する必要があります。複雑なコードベースでは誤検出や抽出漏れが起こるため、アノテーションや例外指定で対処します。
- **静的抽出のみ**：抽出は静的解析に依存します。実行時にしか存在しない文字列（API のエラーコード、CMS のフィールドなど）は検出も翻訳もできないため、それらにはランタイムの i18n 戦略が別途必要です。

より深いアーキテクチャの比較については、ブログ記事[Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/compiler_vs_declarative_i18n.md)を参照してください。

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/compiler_vs_declarative_i18n.md)

コンテンツを完全に管理しながら i18n を自動化するには、代わりに `intlayer extract` コマンド（[CLI ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)を参照）か、Intlayer VS Code 拡張機能の `Intlayer: extract content to Dictionary` コマンド（[VS Code 拡張機能のドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)を参照）を実行できます。

- [CLIドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)
- [VS Code拡張機能ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)

## 使い方

> コンパイラーを最も手早く組み込むには `npx intlayer init --interactive` を使います：コンテンツの宣言方法を聞かれたら構成を選ぶと、対応するコンテンツルールが書き込まれます。[`init` コマンドのリファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/init.md)を参照してください。Next.js と Vite では、`compiler.enabled` を設定するとコンパイラーが有効になります。ルールがない場合、抽出したコンテンツは各コンポーネントの隣の `./{{fileName}}.content.ts` に書き込まれます。

<Tabs>
 <Tab value='vite'>

### Vite

Vite アプリ（React、Vue、Svelte など）では、コンパイラーは `vite-intlayer` の `intlayer()` プラグインに含まれています。別途登録するプラグインはありません。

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

チュートリアル全体はこちら： [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+react.md)

#### フレームワークサポート

Vite プラグインは異なるファイルタイプを自動的に検出して処理します:

- **React / JSX / TSX**: ネイティブに対応。

- **Vue**: `vue-intlayer` に含まれる `@intlayer/vue-compiler` が処理します。

- **Svelte**: `svelte-intlayer` に含まれる `@intlayer/svelte-compiler` が処理します。

- **Pug を使う Vue**（`<template lang="pug">`）: コンパイル用にプロジェクトがすでにインストールしている `pug` パッケージ経由で読み取ります。

追加のパッケージは不要です。どちらの抽出器も、インストール済みのフレームワークパッケージに同梱されています。

 </Tab>
 <Tab value='nextjs'>

### Next.js

Next.js では、コンパイラーはバンドラーのローダー `next-intlayer/extractor-loader` として動作します。`withIntlayer` が Turbopack と webpack の**両方**に登録するため、`babel.config.js` を書く必要はありません。

#### インストール

```bash
npm install @intlayer/babel
```

#### 設定

`@intlayer/babel` をインストールし、`next.config.ts` を `withIntlayer` でラップするとローダーが登録されます。

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

ローダーは `.tsx`、`.jsx`、`.js` ファイルに適用されます（Next.js 16 より前の Turbopack では `.tsx` と `.jsx` のみ）。`.ts` は対象外です。`next-swc-loader` より前に実行されるため、元の JSX を読み取ります。各ファイルのコンパイル時に、コンテンツが `.content` ファイルに抽出され、`.intlayer` にビルドされます。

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

こうしてコンポーネントのコンテンツは、ビルド時に辞書へ抽出されます。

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

`intlayer.config.ts` の `compiler` ブロックで次の項目を設定します。

- **enabled**:
  - _タイプ_: `boolean | 'build-only'`
  - _デフォルト_: `false`
  - _説明_: コンパイラーを有効にするかどうかを示します。

- **saveComponents**:
  - _タイプ_: `boolean`
  - _デフォルト_: `false`
  - _説明_: 変換後にコンポーネントを保存するかどうかを示します。
    - `true` の場合、コンパイラーはディスク上のコンポーネントファイルを書き換えます。変更は永続的なので、その後コンパイラーを削除できます。
    - `false` の場合、`useIntlayer()` の呼び出しはビルド出力にのみ、メモリ上で注入されます。ソースファイルは変更されません。

- **extractAttributes**:
  - _タイプ_: `string[]`
  - _デフォルト_: `undefined`
  - _説明_：組み込みの `title`、`description`、`placeholder`、`alt`、`aria-label`、`label` に加えて、すべての要素から抽出する属性。React、Vue、Svelte、Angular のコンポーネントに適用されます。
  - _例_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _タイプ_: `boolean`
  - _デフォルト_: `false`
  - _説明_: `<SettingsRow hint="Shown in the sidebar" />` のような、コンポーネントの文章のような文字列 props も抽出します。
  - _注_: 大文字で始まる要素 (`SettingsRow`、`Menu.Item`) と、2 語以上の値にのみ適用されます。識別子やスタイルの props は抽出されません: `className`、`variant`、`href`、`type`、`size`、`*Id`、`data-*`、`on*`…

- **cache**:
  - _タイプ_: `boolean`
  - _デフォルト_: `true`
  - _説明_：ソース、コンパイラー設定、コンテンツ宣言が前回のビルドから変わっていなければ、コンポーネントの抽出結果を再利用します。結果は `.intlayer/cache/compiler` に保存されます。
  - _注_: コンポーネント、またはその抽出先のコンテンツファイルを編集すると、そのコンポーネントだけが再抽出されます。ビルドごとにすべてのコンポーネントを抽出するには `false` に設定してください。

### 抽出される属性

JSX、Vue、Svelte、Angular のテンプレートでは、コンパイラーはすべての要素から次の属性の文字列値を抽出します：`title`、`description`、`placeholder`、`alt`、`aria-label`、`label`。

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

`compiler.extractAttributes` で属性を追加するか、`compiler.extractComponentProps` でコンポーネントの文章のような props をコンパイラーに選ばせることができます。特定の値を辞書に含めないようにするには、`intlayer-ignore-next-line` を付けてください (下記参照)。

### モジュールレベルで宣言された文字列

コンポーネントの外で宣言された文字列（定数や設定配列）は、モジュールの読み込み時に一度だけ読まれます。そのためコンパイラーはアクセスのたびに辞書を読み、ロケールの切り替えに追従させます。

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

オブジェクトのプロパティは getter になり、関数は呼び出し時に辞書を読みます。モジュールレベルで一度だけ計算される値（`const LABEL = "Theme"` や配列内の文字列）はその時点のロケールのままになり、ビルドが警告に列挙します。ロケールに追従させるには、コンポーネント、関数、またはオブジェクトのプロパティに移してください。

### 抽出から文字列を除外する

コンパイラーは、`Save`、`Settings`、`Counter` のような単語 1 つであっても、ユーザー向けの文言に見える文字列をすべて抽出します。ラベルと固有名詞やブランド名は区別できないため、コメントディレクティブで指定してください。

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

[VS Code 拡張機能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)がこれらのコメントを代わりに書きます。React、Vue、Svelte、Angular のファイルでは、ハードコードされたテキストを含む各行の末尾に `Extract · Ignore` が表示されます（`Ignore` はコンパイラーが有効な場合に表示されます）。

- [VS Code 拡張機能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)

`translate="no"` を付けた要素は、JSX、Vue、Svelte、Angular のテンプレートのいずれでも、テキストと属性がそのまま残ります:

```html
<span translate="no">Intlayer</span>
```

ESLint ルール `intlayer/no-raw-text` も同じディレクティブを読み取るため、スキップした文字列は報告されません。

### 欠落した翻訳を埋める

CLI で不足している翻訳を検出し、補完します。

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

コードからコンテンツを抽出するには、次を実行します。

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

Angular プロジェクトでは、`intlayer extract` は各コンポーネントを、インライン（`template`）または `templateUrl` ファイルのテンプレートと一緒に書き換えます。クラスは signal フィールド `content = useIntlayer('key')` を通じてコンテンツを読みます。テンプレートでは `content().title`、メソッドでは `this.content().title.value` です。テキストのフィールドはロケールに追従するよう getter になり、コードが代入するフィールドは生成時のロケールのままです。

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

## よくある質問

<FAQ>

<Question title="ハードコードされた文字列を翻訳ファイルに自動で抽出するにはどうすればよいですか？">

`npx intlayer extract` を実行すると、コンポーネントのテキストを一度だけコンテンツファイルに移せます。ビルドのたびに行うには、`intlayer.config.ts` で `compiler.enabled: true` を設定します。Vite では `intlayer()` プラグインが抽出を処理し、Next.js では `@intlayer/babel` をインストールすれば `withIntlayer` が処理します。デフォルトでは、各コンポーネントの隣に `.content.ts` ファイルが作られます。

</Question>

<Question title="Intlayer Compiler で一部のハードコードされたテキストが抽出されないのはなぜですか？">

抽出は静的解析に依存するため、API のエラーメッセージのように実行時にのみ存在するテキストは検出できません。独自の属性には `compiler.extractAttributes` が必要で、コンポーネントの prop として渡す文章には `compiler.extractComponentProps` が必要な場合があります。`translate="no"` や `intlayer-ignore` コメントがないかも確認してください。Next.js では、loader は `.ts` ファイルを処理しません。

</Question>

<Question title="Intlayer Compiler はコンテンツを翻訳しますか？">

抽出と翻訳は別の 2 ステップです。compiler はテキストを、書かれた言語のまま辞書に移します。他のロケールを追加するには、`npx intlayer test` で不足している翻訳を一覧表示し、次に [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/fill.md) で AI 翻訳します。生成された翻訳は、他のコード変更と同じようにレビューしてください。

</Question>

<Question title="Intlayer Compiler は next-intl や i18next の JSON ファイルに書き込めますか？">

はい。`format` を指定した content rule により、抽出したテキストは `.content.ts` ファイルではなく next-intl、i18next、vue-i18n、react-intl、Lingui のメッセージファイルに送られます。`code` glob でコンポーネントを指定するので、アプリの一部では現在のファイル構成を維持できます。[content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)を参照してください。

</Question>

</FAQ>
