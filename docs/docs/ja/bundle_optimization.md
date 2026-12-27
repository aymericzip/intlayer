---
createdAt: 2025-11-25
updatedAt: 2026-12-26
priority: 8
title: i18nバンドルサイズとパフォーマンスの最適化
description: 国際化（i18n）コンテンツを最適化し、アプリケーションのバンドルサイズを削減します。Intlayerを使用して辞書のツリーシェイキングと遅延読み込みを活用する方法を学びます。
keywords:
  - バンドル最適化
  - コンテンツ自動化
  - 動的コンテンツ
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - bundle-optimization
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "コンポーネント外で読み込むコンテンツにもインポートモードを適用するため、`getIntlayer` を await する"
  - version: 9.10.0
    date: 2026-12-03
    changes: "動的モードの節に読み込み最適化ドキュメントへのリンクを追加"
  - version: 9.2.1
    date: 2026-08-09
    changes: "`purge` と `minify` が `@intlayer/swc` を通じて Next.js で動作するようになりました。`babel.config.js` は不要です"
  - version: 8.12.0
    date: 2026-06-24
    changes: "リファレンス表で Babel プラグインを必要なパイプライン順（extract → purge → minify → optimize）で列挙。Babel/Webpack用の `intlayerPurgeBabelPlugin` と `intlayerMinifyBabelPlugin` を追加、プラグインのパイプラインを明確化"
  - version: 8.7.0
    date: 2026-04-08
    changes: "ビルド設定に `minify` と `purge` オプションを追加"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=260s
---

# i18nバンドルサイズとパフォーマンスの最適化

<iframe title="i18nのすべて：Web国際化の完全ガイド" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=260&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

JSONファイルに依存するi18nライブラリでは、コンテンツを手作業でnamespaceに分割しない限り、1ページを表示するためだけに全ページ、場合によっては全言語の翻訳をダウンロードすることがよくあります。

**Intlayerはこれをビルド時に解決します。** 各コンポーネントが使う辞書を検出し、そのコンテンツだけをバンドルに注入します。

## 目次

<TOC />

## 考慮すべき問題

i18nソリューションは、主に5つの要因によってバンドルサイズを肥大化させます。Intlayerはそのすべてに対処します：

1. **ライブラリのコード。** Intlayerの関数は小さく、ロジックを共有し、tree-shaking可能です。使わない関数はバンドラーが削除します。

2. **他のページやロケールのコンテンツ。** 平均的なi18nライブラリは5 KB〜25 KB程度ですが、JSチャンク内のページのテキストコンテンツは20 KB〜60 KBに達します。本当のコストは「コンテンツリーク」です。10ロケールで10ページを持つアプリでは、**1ページ**しか必要ないにもかかわらず100ページ分のコンテンツが配信されてしまう可能性があります。ビルド時（Babel / SWC / Viteプラグイン）に、Intlayerは現在のページのコンテンツだけを読み込み、インポートモード `dynamic` では現在のロケールだけを読み込みます。

   ![アーキテクチャ別の理論上のコンテンツリーク](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

   このグラフは、1ページあたり約30 KBのテキストを含む、1〜10ロケールにおける1〜10ページの理論的なコストを推定しています。動的インポートによりロケール軸が排除され、コンポーネントごとのコンテンツによりページ軸が排除され、両者の組み合わせによってのみペイロードを一定に保つことができます。

3. **未使用の機能。** Cookie、local storage、URLプレフィックス、コンテンツのフォールバック、ICUメッセージフォーマットは、それぞれロジックを増やします。Paraglideのようにコードベースにコードを生成する代わりに、Intlayerはビルド時に設定から環境変数を注入するため、使わない機能はバンドラーが削除します。

4. **未使用で冗長なコンテンツ。** ViteとNext.jsでは、コードが一度も読まない辞書フィールドを[パージ](#パージpurging---未使用フィールドの削除)し、残りのキーを[ミニファイ](#最小化minification---フィールドキーの名前変更)できます。

5. **重複したコンテンツ。** 複数の`.content`ファイルに由来する場合でも、ローカルやリモート（[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)）ソースに由来する場合でも、同じキーを共有する辞書は1つの辞書に統合されます。

## 仕組み

Intlayerは**コンポーネントごとのアプローチ**を使用します。グローバルなJSONファイルとは異なり、コンテンツはコンポーネントの横、またはコンポーネント内に定義されます。ビルドプロセス中に、Intlayerは以下を実行します。

1. **分析**: コードを分析して、`useIntlayer` の呼び出しを見つけます。
2. **構築**: 対応する辞書コンテンツを構築します。
3. **置換**: 設定に基づいて、`useIntlayer` の呼び出しを最適化されたコードに置き換えます。

これにより、以下が保証されます。

- コンポーネントがインポートされていない場合、そのコンテンツはバンドルに含まれません（デッドコードの削除）。
- コンポーネントが遅延読み込みされる場合、そのコンテンツも遅延読み込みされます。

## プラットフォーム別の設定

<Tabs>
 <Tab value="nextjs">

### Next.js

Next.js はビルドに SWC を使用するため、`@intlayer/swc` プラグインが必要です。**v9.2.1** 以降、このパッケージ 1 つでパイプライン全体（最適化（インポート書き換え）、パージ、ミニファイ）をカバーします。

> SWCプラグインはNext.jsではまだ実験的であるため、このプラグインはデフォルトではインストールされません。将来的に変更される可能性があります。

> **Next.js 14.2.x、または 15.2.0 以降が必要です。** Wasm プラグインは、その形式に対応した SWC を持つ Next.js でしか読み込めません。そのため `@intlayer/swc` はバージョン範囲ごとのビルドを同梱し、`withIntlayer` が適切なものを選びます。それ以外のバージョン（14.2 未満、15.0、15.1）ではプラグインは登録されません。その場合もビルドは成功し、バンドル最適化が行われないだけです。

<Tabs>
 <Tab value="npm">

```bash packageManager="npm"
npm install -D @intlayer/swc
```

```bash packageManager="yarn"
yarn add -D @intlayer/swc
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/swc
```

```bash packageManager="bun"
bun add -d @intlayer/swc
```

 </Tab>
 <Tab value="Crates.io (rust)">

```toml fileName="Cargo.toml"
[dependencies]
intlayer-swc-plugin = "*"
```

[View on Crates.io](https://crates.io/crates/intlayer-swc-plugin)

 </Tab>
</Tabs>

インストールされると、Intlayerはプラグインを自動的に検出して使用します。

**パージとミニファイ**のパス（フィールドの削除とリネーム）には、追加パッケージも `babel.config.js` も不要です。設定を `withIntlayer` でラップし、`intlayer.config.ts` でフラグを有効にしてください:

```typescript fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {/* あなたの設定 */};

export default withIntlayer(nextConfig);
```

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // バンドルされた JSON から未使用のコンテンツフィールドを削除します
    minify: true, // コンテンツフィールドのキーを短いエイリアスにリネームします
  },
};

export default config;
```

`next build` の実行中、`withIntlayer` はソースを解析し、コンパイル済み辞書を書き換え、生成されたフィールドのリネームテーブルを `@intlayer/swc` に渡します。プラグインはコード内の該当するプロパティアクセスを更新します。

> `withIntlayerSync` ではなく、非同期の `withIntlayer` を使用してください。同期版は解析パイプラインを実行しないため、パージとミニファイは効果がありません。

> パージとミニファイは `next build` 時にのみ実行されます。最適化パイプラインは `next dev` 中は無効です。

**それ以前のバージョン（9.2.1 より前）** では `@intlayer/babel` と、`intlayerPurgeBabelPlugin` および `intlayerMinifyBabelPlugin` を宣言する `babel.config.js` が必要でした。このファイルはもう不要で、削除できます。

 </Tab>
 <Tab value="vite">

### Vite

Viteは `vite-intlayer` の依存関係である `@intlayer/babel` を使うため、登録するプラグインはありません。インポートの書き換えは本番ビルドでデフォルトで実行されます。パージとミニファイは、有効にするまでオフです。

`intlayer.config.ts` で対応するフラグを設定して、パージとミニファイを有効にします。

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // バンドルされたJSONから未使用のコンテンツフィールドを削除
    minify: true, // コンテンツフィールドキーを短いエイリアスに変更
  },
};

export default config;
```

 </Tab>
 <Tab value="webpack">

### Webpack (および Babel を使用した Next.js)

`@intlayer/babel` をインストールします。

```bash packageManager="npm"
npm install -D @intlayer/babel
```

```bash packageManager="yarn"
yarn add -D @intlayer/babel
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/babel
```

```bash packageManager="bun"
bun add -d @intlayer/babel
```

正しい順序で4つすべてのプラグインを `babel.config.js` に追加します。

```javascript fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerPurgeBabelPlugin,
  intlayerMinifyBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getPurgePluginOptions,
  getMinifyPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  plugins: [
    // Extract: ハードコードされたコンテンツを辞書に移す（compiler.enabledの場合）
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],

    // Purge: .intlayer/**/*.json から未使用のフィールドを削除
    //    (intlayer.config.ts の build.purge フラグを読み取ります)
    [intlayerPurgeBabelPlugin, getPurgePluginOptions()],

    // Minify: JSON + ソースコード内のフィールドキーの名前を変更
    //    (intlayer.config.ts の build.minify フラグを読み取ります)
    [intlayerMinifyBabelPlugin, getMinifyPluginOptions()],

    // Optimize: useIntlayer('key') → useDictionary(hash) に書き換え
    //    辞書キーを消去するため、最後に配置する必要があります。
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

 </Tab>
</Tabs>

## プラグインリファレンス

Intlayerのビルド最適化は、それぞれ単一の責任を持つ複数の個別のプラグインに分割されています。それぞれが何を行うかを理解することで、設定時の混乱を防ぐことができます。

### Babel プラグイン (`@intlayer/babel`)

これらは、Webpackベースのセットアップ（Babelを使用したNext.js、CRA、カスタムWebpackなど）の `babel.config.js` で直接使用されます。

以下の表は、必要なパイプライン順（`babel.config.js` に記述しなければならない順序と同じ）で列挙しています:

| プラグイン                    | 役割                                                                                                                                                              |
| :---------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayerExtractBabelPlugin`  | Compiler: コンポーネント内のハードコードされたコンテンツを辞書に抽出します（`compiler.enabled` を設定した場合のみ）                                               |
| `intlayerPurgeBabelPlugin`    | すべてのソースファイルをスキャンし、コンパイルされた `.intlayer/**/*.json` から**未使用のフィールド**を削除します                                                 |
| `intlayerMinifyBabelPlugin`   | ソースコード内の**コンテンツフィールドキーを**短いアルファベットのエイリアス（`title` → `a`）に**リネーム**します（JSONファイル内はパージのパスがリネームします） |
| `intlayerOptimizeBabelPlugin` | `useIntlayer('key')` を `useDictionary(hash)` に書き換え、一致する辞書の `import` を注入します                                                                    |

> **プラグインの順序は重要です。** `babel.config.js` では、purgeとminifyのプラグインは、optimizeのプラグインの**前**に記述する必要があります。最適化パスは `useIntlayer('key')` を不透明な `useDictionary(hash)` 呼び出しに置き換えるため、purgeパスとminifyパスが使用されているフィールドを識別するために必要な辞書キー情報が消去されてしまいます。

各Babelプラグインには、設定読み込み時に `intlayer.config.ts` を1回読み込み、事前解決された値を返す対応するオプションヘルパーがあります。

| オプションヘルパー           | 一緒に使用するプラグイン      |
| :--------------------------- | :---------------------------- |
| `getExtractPluginOptions()`  | `intlayerExtractBabelPlugin`  |
| `getPurgePluginOptions()`    | `intlayerPurgeBabelPlugin`    |
| `getMinifyPluginOptions()`   | `intlayerMinifyBabelPlugin`   |
| `getOptimizePluginOptions()` | `intlayerOptimizeBabelPlugin` |

### Vite プラグイン (`vite-intlayer`)

Viteユーザーは**これらを直接設定することはありません**。これらは、`vite.config.ts` で `intlayer()` を呼び出したときに自動的に設定されます。`intlayer.config.ts` の `build.purge` および `build.minify` フラグは、追加のプラグイン登録なしに対応する動作を切り替えます。

| 内部の Vite プラグイン | 同等の動作                                                                              |
| :--------------------- | :-------------------------------------------------------------------------------------- |
| Usage analyzer         | `intlayerPurgeBabelPlugin` の分析パスと同じ                                             |
| Dictionary prune       | `intlayerPurgeBabelPlugin` のJSON書き込みパスと同じ                                     |
| Dictionary minify      | `intlayerPurgeBabelPlugin` のJSONリネームパスと同じ                                     |
| Babel transform        | `intlayerMinifyBabelPlugin` のソースコード名変更 + `intlayerOptimizeBabelPlugin` と同じ |

### SWC プラグイン (`@intlayer/swc`)

Next.js ユーザーも**これらを直接設定することはありません**。**v9.2.1** 以降、`next.config.ts` の `withIntlayer()` が `build.purge` と `build.minify` フラグだけを元に、パージ・ミニファイ・インポート書き換えというパイプライン全体を実行します。

SWC の Wasm プラグインは一度に 1 ファイルしか変換できず、ファイルシステムにアクセスできないため、処理は 2 つに分かれています:

| パス                                        | 実行場所                      | 処理内容                                                                                                         |
| :------------------------------------------ | :---------------------------- | :--------------------------------------------------------------------------------------------------------------- |
| 使用状況の解析 + JSON のパージ/ミニファイ   | Node、`withIntlayer()` の内部 | すべてのコンポーネントのソースファイルを読み取り、`.intlayer/**/*.json` を書き換え、リネームテーブルを生成します |
| ソースの書き換え (`content.title` → `.a`)   | `@intlayer/swc` (Wasm)        | リネームテーブルをコード内の該当するプロパティアクセスに適用します                                               |
| インポートの書き換え (`useIntlayer` → dict) | `@intlayer/swc` (Wasm)        | `intlayerOptimizeBabelPlugin` と同じ                                                                             |

_どの_ フィールドが未使用か、そして各フィールドが _どの_ エイリアスを受け取るかを決定するには、ファイル横断の状態とファイル I/O が必要です。そのためこの半分は Node 上で実行され、SWC プラグインは生成されたテーブルだけを受け取ります。

## 設定

`intlayer.config.ts` の `build` プロパティを介して、Intlayerがバンドルを最適化する方法を制御できます。

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.JAPANESE],
    defaultLocale: Locales.ENGLISH,
  },
  dictionary: {
    importMode: "dynamic",
  },
  build: {
    // ビルド時にuseIntlayer()の呼び出しを直接の辞書インポートに置き換えます。
    // undefined = auto (本番環境で有効), true = 常に有効, false = 常に無効。
    optimize: undefined,

    // コンパイルされた辞書内のコンテンツフィールドキーを短いアルファベットのエイリアスに
    // 名前変更します（例：title → a）。JSONサイズを縮小します。optimizeが必要です。
    minify: true,

    // ソースコードでアクセスされないコンテンツフィールドを削除します。
    // optimizeが必要です。
    purge: true,
  },
};

export default config;
```

> ほとんどの場合、`optimize` にはデフォルト値（`undefined`）を保持することをお勧めします。

> すべてのオプションについては、設定リファレンスを参照してください：[設定](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)

- [設定](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)

### ビルドオプション

| プロパティ     | 型                    | デフォルト  | 説明                                                                                                                                                                                                                 |
| :------------- | :-------------------- | :---------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`optimize`** | `boolean / undefined` | `undefined` | インポートの書き換えパスを有効にします。`undefined` = 本番ビルドでのみアクティブになります。`false` の場合、purgeとminifyも無効になります。                                                                          |
| **`minify`**   | `boolean`             | `false`     | コンパイルされたJSONファイル内のコンテンツフィールドキーを短いアルファベットのエイリアスに名前変更します。ソースコード内の対応するプロパティアクセスも書き換えます。`optimize` が `false` の場合は効果がありません。 |
| **`purge`**    | `boolean`             | `false`     | コンパイルされたJSONファイルから、ソースコードで静的にアクセスされないコンテンツフィールドを削除します。`optimize` が `false` の場合は効果がありません。                                                             |

### 最小化（Minification - フィールドキーの名前変更）

`build.minify` はJavaScriptバンドルを最小化**しません**。それはバンドラーが処理します。代わりに、ユーザー定義の各コンテンツフィールドキーを短いアルファベットのエイリアスに置き換えることで、コンパイルされた辞書のJSONファイルを縮小します。

```
// 最小化前
{ "title": "こんにちは", "subtitle": "世界" }

// 最小化後
{ "a": "こんにちは", "b": "世界" }
```

ソースコード内のすべてのプロパティアクセスにも同じ名前の変更が適用されるため、コンパイルされた出力では `content.title` が `content.a` になります。実行時の動作は同じです。

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    minify: true,
  },
};

export default config;
```

> `optimize` が `false` の場合、最小化はスキップされます。`editor.enabled` が `true` の場合でも実行されますが、フィールドのリネーム処理は行われません、ビジュアルエディタは `keyPath` で編集内容を解決するため、元のフィールド名を維持する必要があります。

> Next.js では、`@intlayer/swc` がインストールされていない、または読み込めない場合（Next.js < 14.2, 15.0, 15.1）にもミニファイはスキップされます。ソース側のアクセスを書き換えるのはこのプラグインなので、これなしで辞書をリネームすると、コードが存在しないフィールド名を読むことになります。

> `importMode: 'fetch'` 経由で読み込まれた辞書の場合も最小化はスキップされます。これは、そのJSONが元のフィールド名を使用してリモートAPIから提供されるためであり、クライアント側のキーの名前を変更するとサーバー/クライアントの規約が壊れるためです。

### パージ（Purging - 未使用フィールドの削除）

`build.purge` は、ソースコード内で実際にアクセスされているコンテンツフィールドを分析し、コンパイルされたJSONファイルから他のすべてのフィールドを削除します。

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true,
  },
};

export default config;
```

**例:** 5つのフィールドがあり、そのうち2つだけが使用されている辞書：

```
// パージ前
{ "title": "…", "subtitle": "…", "cta": "…", "footer": "…", "badge": "…" }

// パージ後（ソース内でアクセスされるのはtitleとsubtitleのみ）
{ "title": "…", "subtitle": "…" }
```

> `optimize` が `false` の場合、パージはスキップされます。`editor.enabled` が `true` の場合でも有効なままです。パージされたフィールドはどのコンポーネントからも読み取られないため、エディタがそれを描画することはありません。Next.jsでは、`@intlayer/swc` が利用できない場合もスキップされます。compatアダプターのcallerはパージを無効にしません。

> ソースファイルが解析できない場合、または `useIntlayer` の結果が変数に割り当てられ、静的アナライザーが追跡できない方法（例：オブジェクトへのスプレッド、分割代入せずにプロップとして渡すなど）で渡された場合も、パージは保守的にスキップされます。このような場合は、完全な辞書が保持されます。

### インポートモード

ページやロケールが複数あると、JSONがバンドルの大きな割合を占めることがあります。`importMode` オプションで辞書の読み込み方を制御します。

### グローバル定義

インポートモードは、`intlayer.config.ts` ファイルでグローバルに定義できます。

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic", // デフォルトは 'static'
  },
};

export default config;
```

### 辞書ごとの定義

個々の辞書のインポートモードを、その `.content.{{ts|tsx|js|jsx|mjs|cjs|json|jsonc|json5|md|mdx|yaml|yml}}` ファイルで上書きすることができます。

```ts
import { type Dictionary, t } from "intlayer";

const appContent: Dictionary = {
  key: "app",
  importMode: "dynamic", // デフォルトのインポートモードを上書き
  content: {
    // ...
  },
};

export default appContent;
```

| プロパティ       | 型                                 | デフォルト | 説明                                           |
| :--------------- | :--------------------------------- | :--------- | :--------------------------------------------- |
| **`importMode`** | `'static'`, `'dynamic'`, `'fetch'` | `'static'` | 辞書の読み込み方法を決定します（以下を参照）。 |

`importMode` は辞書のコンテンツがコンポーネントに届く方法を決めます。`intlayer.config.ts` の `dictionary` でグローバルに、または各辞書の `.content` ファイルで設定します。

### 1. 静的モード (`default`)

静的モードでは、Intlayerは `useIntlayer` を `useDictionary` に置き換え、辞書をJavaScriptバンドルに直接注入します。

- **メリット:** 即時レンダリング（同期）、ハイドレーション時の追加のネットワークリクエストなし。
- **デメリット:** バンドルには、その特定のコンポーネントで利用可能な**すべて**の言語の翻訳が含まれます。
- **最適なケース:** シングルページアプリケーション（SPA）。

**変換されたコードの例:**

```tsx
// あなたのコード
const content = useIntlayer("my-key");

// 変換後の最適化されたコードの図解（Static）
// これは図解のみを目的としており、最適化の理由により実際のコードは異なります
const content = useDictionary({
  key: "my-key",
  content: {
    $t: {
      en: "My title",
      ja: "私のタイトル",
    },
  },
});
```

### 2. 動的モード

動的モードでは、Intlayerは `useIntlayer` を `useDictionaryDynamic` に置き換えます。これにより、`import()`（Suspenseのようなメカニズム）を使用して、現在のロケールのJSONを特別に遅延読み込みします。

- **メリット:** **ロケールレベルでのツリーシェイキング。** 英語バージョンを表示しているユーザーは、英語の辞書**のみ**をダウンロードします。日本語の辞書は読み込まれません。
- **短所:** ハイドレーション中に辞書ごとに1回のネットワークリクエストが発生します（Viteはページのセクションごとにまとめます）。
- **最適なケース:** バンドルサイズが重要な大規模なテキストブロック、記事、または多くの言語をサポートするアプリケーション。

**変換されたコードの例:**

```tsx
// あなたのコード
const content = useIntlayer("my-key");

// 変換後の最適化されたコードの図解（Dynamic）
// これは図解のみを目的としており、最適化の理由により実際のコードは異なります
const content = useDictionaryDynamic(
  {
    en: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/en.json").then(
        (mod) => mod.default
      ),
    ja: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/ja.json").then(
        (mod) => mod.default
      ),
  },
  "my-key"
);
```

> 本番ビルドでは、Intlayer がダウンロードを先行開始し、完了を待ってからページを表示します。そのため動的モードでもローディング用のフォールバックは表示されません。例外は、Next.js 14と、Turbopackを使うNext.js 15です。[読み込みの最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/load_optimization.md)を参照してください。

> `importMode: 'dynamic'` を使用する場合、1つのページに `useIntlayer` を使用するコンポーネントが100個あると、ブラウザは100回の個別のフェッチを試みます。このリクエストの「ウォーターフォール」を避けるために、アトムコンポーネントごとに1つではなく、より少ない数の `.content` ファイル（例：ページのセクションごとに1つの辞書）にコンテンツをグループ化してください。同じキーを使用する複数の `.content` ファイルを使用することもできます。Intlayerはそれらを1つの辞書に統合します。

### 3. Fetchモード

動的モードと同様に動作しますが、最初に Intlayer Live Content API から辞書を取得しようとします。API呼び出しが失敗した場合、またはコンテンツがライブ更新の対象としてマークされていない場合は、動的インポートにフォールバックします。

**変換されたコードの例:**

```tsx
// あなたのコード
const content = useIntlayer("my-key");

// 最適化されたコードの図解（Fetch）
const content = useDictionaryDynamic(
  {
    en: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/en"
      ).then((res) => res.json()),
    ja: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/ja"
      ).then((res) => res.json()),
  },
  "my-key"
);
```

> 詳細については、Studioのドキュメントを参照してください：[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

> fetchモードは、リモートAPIが配信するJSONをパージもリネームもしません。JSONは元のフィールド名のままです。

### コンポーネント外でのコンテンツの読み込み

クライアント側の関数で読み込むコンテンツを最適化するには、`getIntlayer("my-key", locale)` を async な呼び出し `await getIntlayer("my-key", locale)` に置き換えます。`dynamic` と `fetch` モードでは、必要なコンテンツだけが読み込まれます。

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/intlayer/getIntlayer.md#コンテンツを-await-する)

## 要約: 静的 vs 動的

| 機能                       | 静的モード                                     | 動的モード                            |
| :------------------------- | :--------------------------------------------- | :------------------------------------ |
| **JSバンドルサイズ**       | より大きい（コンポーネントの全言語が含まれる） | 最小（コードのみ、コンテンツなし）    |
| **初期読み込み**           | 即時（コンテンツはバンドル内）                 | わずかな遅延（JSONを取得）            |
| **ネットワークリクエスト** | 追加のリクエストなし                           | 辞書キーごとに1つのリクエスト         |
| **ツリーシェイキング**     | コンポーネントレベル                           | コンポーネントレベル + ロケールレベル |
| **最適なユースケース**     | UIコンポーネント、小規模アプリ                 | テキストが多いページ、多言語          |

## バンドルの分析

バンドルアナライザーは、コンパイル後のコードのツリーマップを描画します。どのJSONファイルが重いか、どのライブラリが最も容量を使うか、どこでコード分割すべきかがわかります。

<Tabs>
 <Tab value="vite">

### Vite / Rollup

Viteは内部でRollupを使用しています。`rollup-plugin-visualizer`を使用すると、グラフ内のすべてのモジュールのサイズを示すインタラクティブなHTMLファイルが生成されます。

```bash
npm install -D rollup-plugin-visualizer
```

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig({
  plugins: [
    visualizer({
      open: true, // ブラウザでレポートを自動的に開く
      filename: "stats.html",
      gzipSize: true,
      brotliSize: true,
    }),
  ],
});
```

 </Tab>
 <Tab value="nextjs (turbopack)">

### Next.js (Turbopack)

App RouterとTurbopackを使用しているプロジェクトの場合、Next.jsは追加の依存関係を必要としない組み込みの実験的なアナライザーを提供しています。

```bash packageManager='npm'
npx next experimental-analyze
```

```bash packageManager='yarn'
yarn next experimental-analyze
```

```bash packageManager='pnpm'
pnpm next experimental-analyze
```

```bash packageManager='bun'
bun next experimental-analyze
```

 </Tab>
 <Tab value="nextjs (Webpack)">

### Next.js (Webpack)

Next.jsをWebpackでビルドする場合は、公式のbundle analyzerを使います。ビルド時に環境変数で有効にします。

```bash packageManager='npm'
npm install -D @next/bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D @next/bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D @next/bundle-analyzer
```

```bash packageManager='bun'
bun add -d @next/bundle-analyzer
```

```javascript fileName="next.config.js"
const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
});

module.exports = withBundleAnalyzer({
  // Next.jsの設定
});
```

**使用方法:**

```bash
ANALYZE=true npm run build
```

 </Tab>
 <Tab value="Webpack (CRA / Angular / etc)">

### 標準の Webpack

Create React App (ejected)、Angular、またはカスタムのWebpackセットアップの場合は、業界標準の `webpack-bundle-analyzer` を使用します。

```bash packageManager='npm'
npm install -D webpack-bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D webpack-bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D webpack-bundle-analyzer
```

```bash packageManager='bun'
bun add -d webpack-bundle-analyzer
```

```typescript fileName="webpack.config.ts"
import { BundleAnalyzerPlugin } from "webpack-bundle-analyzer";

export default {
  plugins: [
    new BundleAnalyzerPlugin({
      analyzerMode: "static",
      reportFilename: "bundle-analyzer.html",
      openAnalyzer: false,
    }),
  ],
};
```

 </Tab>
</Tabs>

## よくある質問

<FAQ>

<Question title="翻訳の JSON ファイルを tree-shake するにはどうすればよいですか？">

文字列による検索で読み込まれる JSON ファイルから、bundler が未使用のキーを削除することはできません。Intlayer はビルド時に処理します。各 `useIntlayer('key')` 呼び出しをその辞書だけの import に置き換えるため、import していないコンポーネントのコンテンツは含まれません。未使用のフィールドも削除するには `build.purge: true` を、ロケールを 1 つずつ読み込むには `dictionary.importMode: 'dynamic'` を設定してください。

</Question>

<Question title="purge を有効にしても未使用の翻訳フィールドがバンドルに残るのはなぜですか？">

本番ビルドを確認していること、そして `build.optimize` が `false` でないことを確認してください。Next.js では `@intlayer/swc` をインストールし、`withIntlayerSync` ではなく `withIntlayer` を使います。また、ソースファイルを解析できない場合や、`useIntlayer` の結果がオブジェクトに展開されるなど静的解析が追跡できない形で受け渡される場合、purge は辞書全体を保持します。

</Question>

<Question title="バンドルに不要な翻訳が含まれていないかを確認するにはどうすればよいですか？">

本番用にビルドしてから、バンドルアナライザーを開きます。Vite は `rollup-plugin-visualizer`、Turbopack は `next experimental-analyze`、Webpack は `@next/bundle-analyzer` と `webpack-bundle-analyzer` です。次に、あるページが読み込む chunk 内で、別のページの文章と別の言語の翻訳を検索してください。どちらかが見つかれば、コンテンツがリークしています。

</Question>

</FAQ>
