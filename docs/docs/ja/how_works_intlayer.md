---
createdAt: 2024-08-12
updatedAt: 2026-12-12
priority: 8
title: "Intlayer の仕組み：アーキテクチャ概要"
description: Intlayerが内部でどのように機能するかを学びます。Intlayerを強力にするアーキテクチャとコンポーネントを理解しましょう。
keywords:
  - Intlayer
  - どのように機能するか
  - アーキテクチャ
  - コンポーネント
  - 内部動作
slugs:
  - doc
  - concept
  - how-works-intlayer
history:
  - version: 9.11.0
    date: 2026-12-12
    changes: "非推奨の `getIntlayerAsync` の代わりに `await getIntlayer` を使用"
  - version: 9.10.0
    date: 2026-12-07
    changes: "互換アダプターを追加、パッケージをカテゴリ別に整理、依存関係グラフを更新、@intlayer/editor-reactを@intlayer/design-systemに統合"
  - version: 5.5.10
    date: 2025-06-29
    changes: "初期履歴"
author: aymericzip
---

# Intlayerの仕組み

## 目次

<TOC/>

## 概要

Intlayerの主なアイデアは、コンポーネントごとのコンテンツ管理を採用することです。そのため、Intlayerの背後にある考え方は、コンテンツをコードベースのどこにでも、例えばコンポーネントと同じディレクトリ内に宣言できるようにすることです。

```bash
.
└── Components
    └── MyComponent
        ├── index.content.ts
        └── index.tsx
```

これを実現するために、Intlayerの役割は、プロジェクト内に存在するさまざまな形式の`コンテンツ宣言ファイル`をすべて見つけ出し、それらから`辞書`を生成することです。

したがって、主に2つのステップがあります：

- ビルドステップ
- 解釈ステップ

### 辞書のビルドステップ

ビルドステップは以下の3つの方法で実行できます：

- CLIを使用して`npx intlayer build`を実行
- [vscode拡張機能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)を使用
- [`vite-intlayer`パッケージ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/vite-intlayer/exports.md)などのアプリプラグインを使用、または[Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/next-intlayer/exports.md)用の同等のプラグインを使用。これらのプラグインのいずれかを使用すると、アプリケーションを開始（開発）またはビルド（本番）する際に、Intlayerが自動的に辞書をビルドします。

1. コンテンツファイルの宣言
   - コンテンツファイルは、TypeScript、ECMAScript、CommonJS、JSONなど、さまざまな形式で定義できます。
   - コンテンツファイルはプロジェクト内のどこにでも定義でき、これによりメンテナンス性とスケーラビリティが向上します。コンテンツファイルの拡張子の規約を守ることが重要です。この拡張子はデフォルトで`*.content.{js|cjs|mjs|ts|tsx|json}`ですが、[設定ファイル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)で変更できます。

2. `辞書`の生成
   - 辞書はコンテンツファイルから生成されます。デフォルトでは、Intlayer辞書はプロジェクトの`.intlayer/dictionaries`ディレクトリに生成されます。
   - これらの辞書は、すべてのニーズに対応し、アプリケーションのパフォーマンスを最適化するために、さまざまな形式で生成されます。

3. 辞書型の生成

4. 辞書型の生成
   `辞書`に基づいて、Intlayerはアプリケーションで使用可能な型を生成します。

- 辞書型はIntlayerの`コンテンツ宣言ファイル`から生成されます。デフォルトでは、Intlayer辞書型はプロジェクトの`.intlayer/types`ディレクトリに生成されます。

- Intlayerの[モジュール拡張](https://www.typescriptlang.org/docs/handbook/declaration-merging.html)は、Intlayerに追加の型を定義できるTypeScriptの機能です。これにより、利用可能な引数や必要な引数を提案することで開発体験が向上します。
  生成された型の中には、Intlayer辞書型や言語設定型が含まれ、`types/intlayer.d.ts`ファイルに追加され、他のパッケージで使用されます。これを行うには、`tsconfig.json`ファイルがプロジェクトの`types`ディレクトリを含むように設定されている必要があります。

### 辞書の解釈ステップ

Intlayerを使用すると、`useIntlayer`フックを使ってアプリケーション内でコンテンツにアクセスできます。

```tsx
const MyComponent = () => {
  const content = useIntlayer("my-component");
  return <div>{content.title}</div>;
};
```

このフックはロケールの検出を管理し、現在のロケールに対応するコンテンツを返します。このフックを使用すると、Markdownの解釈、複数形の管理なども可能です。

> Intlayerのすべての機能を見るには、[辞書ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)を参照してください。

- [辞書ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)

## 遠隔コンテンツ

Intlayerを使用すると、コンテンツをローカルで宣言し、それをCMSにエクスポートして非技術的なチームが編集できるようにすることができます。

そのため、Gitでコードを操作するのと同様に、CMSからアプリケーションにコンテンツをプッシュおよびプルすることが可能です。

CMSを使用して外部化された辞書の場合、Intlayerは基本的なフェッチ操作を行い、遠隔の辞書を取得してローカルの辞書とマージします。プロジェクトで設定されている場合、Intlayerはアプリケーションの起動（開発）やビルド（本番）時にCMSからのコンテンツ取得を自動的に管理します。

## ビジュアルエディタ

Intlayerは、視覚的にコンテンツを編集できるビジュアルエディタも提供しています。この[ビジュアルエディタ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)は、外部の`intlayer-editor`パッケージで利用可能です。

- [ビジュアルエディタ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)

![ビジュアルエディタ](https://github.com/aymericzip/intlayer/blob/main/docs/assets/visual_editor.gif?raw=true)

- サーバーは、クライアントからのリクエストを受け取り、`dictionaries`やクライアント側でアクセス可能にするための設定など、アプリケーションのコンテンツを取得するシンプルなExpressアプリケーションです。
- 一方、クライアントは視覚的なインターフェースを使ってコンテンツとやり取りするためのReactアプリケーションです。
  `useIntlayer`を使ってコンテンツを呼び出し、エディタが有効になっている場合、文字列は自動的に`IntlayerNode`という名前のProxyオブジェクトでラップされます。このノードは、ビジュアルエディタのインターフェースを含むラップされたiframeと通信するために`window.postMessage`を使用します。
  エディタ側では、これらのメッセージを受信してコンテンツとの実際のインタラクションをシミュレートし、アプリケーションのコンテキスト内で直接テキストを編集できるようにします。

`useIntlayer`を使用してコンテンツを呼び出し、エディタが有効になっている場合、文字列は`IntlayerNode`という名前のProxyオブジェクトで自動的にラップされます。このノードは`window.postMessage`を使用して、ビジュアルエディタインターフェースを含むラップされたiframeと通信します。
エディタ側では、エディタはこれらのメッセージをリッスンし、コンテンツとの実際のインタラクションをシミュレートして、アプリケーションのコンテキスト内でテキストを直接編集できるようにします。

## アプリビルドの最適化

アプリケーションのバンドルサイズを最適化するために、Intlayerはアプリケーションのビルドを最適化するための2つのプラグイン(`@intlayer/babel`および`@intlayer/swc`プラグイン)を提供しています。

アプリケーションのバンドルサイズを最適化するために、Intlayerはアプリケーションのビルドを最適化するための2つのプラグインを提供しています：`@intlayer/babel`と`@intlayer/swc`プラグイン。
BabelおよびSWCプラグインは、アプリケーションの抽象構文木（AST）を解析してIntlayer関数の呼び出しを最適化されたコードに置き換えることで動作します。このプロセスにより、実際に使用されている辞書のみがインポートされるようになり、チャンクの最適化とバンドルサイズの削減が行われるため、本番環境での最終バンドルが軽量化されます。

開発モードでは、Intlayerは辞書の集中型静的インポートを使用して開発体験を簡素化します。

[設定](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)で`importMode = "dynamic"`オプションを有効にすると、Intlayerは動的インポートを使用して辞書をロードします。このオプションは、アプリケーションのレンダリング時に非同期処理を回避するためにデフォルトで無効になっています。

- [設定](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)

> `@intlayer/babel`は`vite-intlayer`パッケージでデフォルトで利用可能です。

> `@intlayer/swc`は、Next.jsでSWCプラグインがまだ実験的であるため、`next-intlayer`パッケージにはデフォルトでインストールされていません。

アプリケーションのビルドを設定する方法については、[設定ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)を参照してください。

- [設定ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)

## パッケージ

Intlayerは、翻訳プロセスにおいて特定の役割を持つ複数のパッケージで構成されています。このパッケージの構造を示す図は以下の通りです：

<Tabs group="framework">
  <Tab label="React" value="react">

![intlayerのパッケージ: React](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_react.svg?raw=true)

  </Tab>
  <Tab label="Next.js" value="nextjs">

![intlayerのパッケージ: Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_nextjs.svg?raw=true)

  </Tab>
  <Tab label="Vue" value="vue">

![intlayerのパッケージ: Vue](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vue.svg?raw=true)

  </Tab>
  <Tab label="Svelte" value="svelte">

![intlayerのパッケージ: Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_svelte.svg?raw=true)

  </Tab>
  <Tab label="Solid" value="solid">

![intlayerのパッケージ: Solid](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_solid.svg?raw=true)

  </Tab>
  <Tab label="Angular" value="angular">

![intlayerのパッケージ: Angular](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_angular.svg?raw=true)

  </Tab>
  <Tab label="Astro" value="astro">

![intlayerのパッケージ: Astro](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_astro.svg?raw=true)

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

![intlayerのパッケージ: Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vanilla.svg?raw=true)

  </Tab>
  <Tab label="バックエンド" value="backend">

![intlayerのパッケージ: バックエンド](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_backend.svg?raw=true)

  </Tab>
  <Tab label="開発ツール" value="dev-tools">

![intlayerのパッケージ: 開発ツール](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_dev-tools.svg?raw=true)

  </Tab>
</Tabs>

### intlayer

`intlayer`パッケージは、コンテンツファイル内でコンテンツを宣言するためにアプリケーションで使用されます。

### フロントエンドフレームワーク

<Tabs group="framework">
  <Tab label="React" value="react">

`react-intlayer`パッケージは、Intlayer辞書を解釈し、Reactアプリケーションで使用可能にします。

  </Tab>
  <Tab label="Next.js" value="nextjs">

`next-intlayer`パッケージは、`react-intlayer`の上にレイヤーを構築し、Next.jsアプリケーションでIntlayer辞書を使用可能にします。翻訳ミドルウェア、ルーティング、または`next.config.js`ファイルの設定など、Next.js環境でIntlayerを動作させるための重要な機能を統合しています。

  </Tab>
  <Tab label="Vue" value="vue">

`vue-intlayer`パッケージは、Intlayer辞書を解釈し、Vueアプリケーションで使用可能にします。

  </Tab>
  <Tab label="Nuxt" value="nuxt">

`nuxt-intlayer`パッケージは、NuxtモジュールとしてIntlayer辞書をNuxtアプリケーションで使用可能にします。翻訳ミドルウェア、ルーティング、`nuxt.config.js`ファイルの設定など、Nuxt環境でIntlayerを動作させるための重要な機能を統合しています。

  </Tab>
  <Tab label="Svelte" value="svelte">

`svelte-intlayer`パッケージは、Intlayer辞書を解釈し、Svelteアプリケーションで使用可能にします。

  </Tab>
  <Tab label="Solid" value="solid">

`solid-intlayer`パッケージは、Intlayer辞書を解釈し、Solid.jsアプリケーションで使用可能にします。

  </Tab>
  <Tab label="Preact" value="preact">

`preact-intlayer`パッケージは、Intlayer辞書を解釈し、Preactアプリケーションで使用可能にします。

  </Tab>
  <Tab label="Angular" value="angular">

`angular-intlayer`パッケージは、Intlayer辞書を解釈し、Angularアプリケーションで使用可能にします。

  </Tab>
  <Tab label="Astro" value="astro">

`astro-intlayer` パッケージは、IntlayerをAstroアプリケーションに統合するために必要なツールを提供します。ロケールベースのルーティングと辞書管理を設定します。

  </Tab>
  <Tab label="Remix" value="remix">

`remix-intlayer` パッケージは、IntlayerをRemixアプリケーションに統合するために必要なツールを提供します。ロケールベースのルーティング、サーバー側のコンテキスト、辞書管理を設定します。

  </Tab>
  <Tab label="React Native" value="react-native">

`react-native-intlayer`パッケージは、MetroバンドラーでIntlayerを動作させるためのプラグインを統合するツールを提供します。

  </Tab>
  <Tab label="Lit" value="lit">

`lit-intlayer` パッケージは、Lit アプリケーションで Intlayer 辞書を解釈して使用するためのツールとコンポーネントを提供します。

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

`vanilla-intlayer` パッケージは、Intlayer をバニラ JavaScript、HTML、または PHP アプリケーションに統合するためのツールを提供します。

  </Tab>
</Tabs>

### バックエンドフレームワーク

<Tabs group="backend">
  <Tab label="Express" value="express">

`express-intlayer`パッケージは、Express.jsバックエンドでIntlayerを使用するために使用されます。

  </Tab>
  <Tab label="Fastify" value="fastify">

`fastify-intlayer` パッケージは Fastify アプリケーション向けのプラグインを提供し、国際化を扱います。ユーザーのロケールを検出し、request オブジェクトをデコレートします。

  </Tab>
  <Tab label="Hono" value="hono">

`hono-intlayer` パッケージは、国際化を処理するための Hono アプリケーション用ミドルウェアを提供します。ユーザーのロケールを検出し、コンテキスト オブジェクトに入力します。

  </Tab>
  <Tab label="Elysia" value="elysia">

`elysia-intlayer` パッケージは Elysia アプリケーション向けのプラグインを提供し、国際化を扱います。ユーザーのロケールを検出し、ルートコンテキストに `intlayer` オブジェクトを注入します。

  </Tab>
  <Tab label="AdonisJS" value="adonis">

`adonis-intlayer` パッケージは、国際化を処理するための AdonisJS アプリケーション用ミドルウェアを提供します。ユーザーのロケールを検出し、翻訳機能を提供します。

  </Tab>
</Tabs>

### 互換アダプター

互換アダプターは、既存のi18nライブラリのAPIを維持したまま、Intlayerの辞書からコンテンツを提供します。そのため、コンポーネントを書き直さずに移行できます。

- [互換アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)

<Tabs group="compat">
  <Tab label="i18next" value="i18next">

- `@intlayer/i18next`パッケージは、`i18next`のAPI（`init`, `t`, `changeLanguage`）を提供します。[i18nextアダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/i18next.md)を参照してください。
- `@intlayer/react-i18next`パッケージは、`react-i18next`のAPI（`useTranslation`, `Trans`, `I18nextProvider`）を提供します。[react-i18nextアダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/react-i18next.md)を参照してください。
- `@intlayer/next-i18next`パッケージは、`next-i18next`のAPI（`appWithTranslation`, `serverSideTranslations`, `useTranslation`）を提供します。[next-i18nextアダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/next-i18next.md)を参照してください。

  </Tab>
  <Tab label="next-intl" value="next-intl">

- `@intlayer/next-intl`パッケージは、`next-intl`のAPI（`useTranslations`, `getTranslations`, `NextIntlClientProvider`）を提供します。[next-intlアダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/next-intl.md)を参照してください。
- `@intlayer/use-intl`パッケージは、`use-intl`のAPI（`useTranslations`, `useFormatter`, `IntlProvider`）を提供します。`@intlayer/next-intl`はこのパッケージをベースにしています。

  </Tab>
  <Tab label="react-intl" value="react-intl">

`@intlayer/react-intl`パッケージは、`react-intl`のAPI（`useIntl`, `FormattedMessage`, `IntlProvider`）を提供します。[react-intlアダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/react-intl.md)を参照してください。

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

`@intlayer/vue-i18n`パッケージは、`vue-i18n`のAPI（`createI18n`, `useI18n`）を提供します。[vue-i18nアダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/vue-i18n.md)を参照してください。

  </Tab>
  <Tab label="@nuxtjs/i18n" value="nuxtjs-i18n">

`@intlayer/nuxtjs-i18n`パッケージは、`@nuxtjs/i18n`のAPI（`useI18n`, `useLocalePath`, `NuxtLinkLocale`）を提供します。[@nuxtjs/i18nアダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/nuxtjs-i18n.md)を参照してください。

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

`@intlayer/svelte-i18n`パッケージは、`svelte-i18n`のAPI（`_`, `locale`, `format`）を提供します。[svelte-i18nアダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/svelte-i18n.md)を参照してください。

  </Tab>
  <Tab label="Lingui" value="lingui">

`@intlayer/lingui`パッケージは、`Lingui`のAPI（`useLingui`, `Trans`, `I18nProvider`）を提供します。[Linguiアダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/lingui.md)を参照してください。

  </Tab>
  <Tab label="ngx-translate" value="ngx-translate">

`@intlayer/ngx-translate`パッケージは、`ngx-translate`のAPI（`TranslateService`, `TranslatePipe`, `provideTranslateService`）を提供します。[ngx-translateアダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/ngx-translate.md)を参照してください。

  </Tab>
</Tabs>

### 内部パッケージ

これらのパッケージは他のIntlayerパッケージを支えています。通常、自分でインストールする必要はありません。

<Tabs group="internal">
  <Tab label="@intlayer/core" value="core">

`@intlayer/core`パッケージは、Intlayerの主要なパッケージです。翻訳および辞書管理機能が含まれています。`@intlayer/core`はマルチプラットフォームであり、他のパッケージによって辞書の解釈を実行するために使用されます。

  </Tab>
  <Tab label="@intlayer/cli" value="cli">

`@intlayer/cli`パッケージは、Intlayerコマンドラインインターフェースに関連するスクリプトを宣言するために使用されるNPMパッケージです。すべてのIntlayer CLIコマンドの一貫性を確保します。このパッケージは特に、[intlayer-cli](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/intlayer-cli/exports.md)や[intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/intlayer/exports.md)パッケージによって使用されます。

  </Tab>
  <Tab label="@intlayer/engine" value="engine">

`@intlayer/engine`パッケージは、コンテンツファイルを監視し、変更があるたびに修正された辞書を再生成するために使用されます。

  </Tab>
  <Tab label="@intlayer/dictionaries-entry" value="dictionaries-entry">

`@intlayer/dictionaries-entry`パッケージは、Intlayer辞書のエントリパスを返します。ルートからのマージされた辞書、および`/unmerged`、`/remote`、`/dynamic`、`/fetch`サブパスからの未マージ、リモート、動的、fetchの辞書です。ブラウザからファイルシステムを検索することは不可能なため、WebpackやRollupのようなバンドラーを使用して辞書のエントリパスを取得することはできません。このパッケージとそのサブパスはエイリアスとして設計されており、Vite、Webpack、Turbopackなどのさまざまなバンドラーでのバンドル最適化を可能にします。

  </Tab>
  <Tab label="@intlayer/config" value="config">

`@intlayer/config`パッケージは、利用可能な言語、Next.jsミドルウェアパラメーター、または統合エディター設定など、Intlayerの設定を構成するために使用されます。

  </Tab>
  <Tab label="@intlayer/types" value="types">

`@intlayer/types`パッケージには、Intlayerパッケージ間で共有されるTypeScriptの型が含まれています。

  </Tab>
  <Tab label="@intlayer/api" value="api">

`@intlayer/api`パッケージは、バックエンドとやり取りするためのAPI SDKです。

  </Tab>
  <Tab label="@intlayer/backend-contract" value="backend-contract">

`@intlayer/backend-contract`パッケージは、IntlayerバックエンドAPIのルートとスキーマを定義します。バックエンド、`@intlayer/api`、OpenAPIドキュメントで共有されています。

  </Tab>
  <Tab label="@intlayer/editor" value="editor">

`@intlayer/editor`パッケージは、辞書エディターに関連するユーティリティを提供します。特に、アプリケーションとIntlayerエディターを連携させるためのAPIや、辞書を操作するためのユーティリティが含まれています。このパッケージはクロスプラットフォーム対応です。

  </Tab>
  <Tab label="@intlayer/design-system" value="design-system">

`@intlayer/design-system`パッケージは、CMSとビジュアルエディター間でUIコンポーネントを共有します。また、アプリケーションをビジュアルエディターに接続するReactのステート、コンテキスト、フックを`@intlayer/design-system/editor`から提供します。

  </Tab>
</Tabs>

### Devtools

ターミナル、コードエディター、リンター、AIエージェント向けのツールです。

<Tabs group="devtools">
  <Tab label="intlayer-cli" value="intlayer-cli">

`intlayer-cli`パッケージは、`npx intlayer dictionaries build`コマンドを使用して辞書を生成するために使用できます。`intlayer`がすでにインストールされている場合、CLIは自動的にインストールされ、このパッケージは必要ありません。

  </Tab>
  <Tab label="@intlayer/mcp" value="mcp">

`@intlayer/mcp`パッケージは、Intlayerエコシステム向けにAI搭載のIDE支援を提供するMCP（Model Context Protocol）サーバーを提供します。ドキュメントを自動的に読み込み、Intlayer CLIと統合されます。
`@intlayer/mcp`パッケージは、Intlayerエコシステムに特化したAI搭載のIDE支援を提供するMCP（Model Context Protocol）サーバーを提供します。ドキュメントを自動的に読み込み、Intlayer CLIと統合されます。

  </Tab>
  <Tab label="@intlayer/lsp" value="lsp">

`@intlayer/lsp` パッケージは、Intlayer 専用にカスタマイズされた Language Server Protocol (LSP) サーバーを提供します。定義への移動、すべての参照の検索、ホバープレビュー、辞書キーの自動補完、診断警告などの IDE 機能をあらゆる LSP 対応エディタにもたらします。

  </Tab>
  <Tab label="eslint-plugin-intlayer" value="eslint-plugin-intlayer">

`eslint-plugin-intlayer` パッケージは、未翻訳の文字列の検出、辞書定義の検証、i18n のベストプラクティスの適用を行う ESLint および oxlint ルールを提供します。

  </Tab>
  <Tab label="prettier-plugin-intlayer" value="prettier-plugin-intlayer">

`prettier-plugin-intlayer`パッケージは、コンテンツ宣言ファイルをフォーマットします。`t()`のロケール、`plural()`のカテゴリ、`enu()`の条件を並べ替えます。[Prettierプラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/prettier.md)を参照してください。

  </Tab>
</Tabs>

### 拡張パッケージ

Intlayerに機能を追加したり、バンドルを最適化したりするオプションのパッケージです。

<Tabs group="extensions">
  <Tab label="intlayer-editor" value="intlayer-editor">

`intlayer-editor`パッケージは、ビジュアルエディターの使用を可能にするために使用されます。このパッケージはオプションであり、アプリケーションにインストールして`react-intlayer`パッケージによって使用されます。
2つの部分で構成されています：サーバーとクライアント。

クライアントには、`react-intlayer`で使用されるUI要素が含まれています。

Expressに基づいたサーバーは、ビジュアルエディターのリクエストを受信し、コンテンツファイルを管理または変更するために使用されます。

  </Tab>
  <Tab label="@intlayer/ai" value="ai">

`@intlayer/ai` パッケージは、Intlayer アプリケーション向けの SDK 機能を提供し、自動翻訳と AI によるコンテンツ生成を可能にします。

  </Tab>
  <Tab label="@intlayer/analytics" value="analytics">

`@intlayer/analytics` パッケージは、コンテンツのインプレッション指標、ページ/ロケールおよびノードレベルの分析を収集し、コンテンツの A/B テストを支援するツールを提供します。

  </Tab>
  <Tab label="@intlayer/babel" value="babel">

`@intlayer/babel`パッケージは、ViteおよびWebpackベースのアプリケーション向けに辞書のバンドルを最適化するツールを提供します。

  </Tab>
  <Tab label="@intlayer/swc" value="swc">

`@intlayer/swc`パッケージは、Next.jsアプリケーション向けに辞書のバンドルを最適化するツールを提供します。

  </Tab>
  <Tab label="@intlayer/vue-compiler" value="vue-compiler">

`@intlayer/vue-compiler`パッケージにより、Intlayerコンパイラーと`extract`コマンドでVueファイルを処理できます。

  </Tab>
  <Tab label="@intlayer/svelte-compiler" value="svelte-compiler">

`@intlayer/svelte-compiler`パッケージにより、Intlayerコンパイラーと`extract`コマンドでSvelteファイルを処理できます。

  </Tab>
</Tabs>

### フレームワーク互換パッケージ

これらのパッケージは、Intlayerをバンドラーに統合します。

<Tabs group="bundlers">
  <Tab label="vite-intlayer" value="vite-intlayer">

Viteバンドラー([Vite](https://vite.dev/guide/why.html#why-bundle-for-production))とIntlayerを統合するためのViteプラグイン、およびユーザーの優先ロケールを検出し、クッキーを管理し、URLリダイレクトを処理するためのミドルウェアを含みます。

  </Tab>
  <Tab label="@intlayer/webpack" value="webpack">

`@intlayer/webpack`パッケージは、WebpackベースのアプリケーションをIntlayerと連携させるためのWebpack設定を提供します。このパッケージは、既存のWebpackアプリケーションに追加するプラグインも提供します。

  </Tab>
  <Tab label="react-scripts-intlayer" value="react-scripts-intlayer">

`react-scripts-intlayer`パッケージには、Create React AppベースのアプリケーションとIntlayerを統合するためのコマンドとプラグインが含まれています。これらのプラグインは[craco](https://craco.js.org/)に基づいており、[Webpack](https://webpack.js.org/)バンドラーの追加設定も含まれています。

  </Tab>
</Tabs>

### プラグイン

プラグインは、設定ファイルの`plugins`フィールドに追加します。

<Tabs group="plugins">
  <Tab label="@intlayer/sync-json-plugin" value="sync-json-plugin">

`@intlayer/sync-json-plugin`パッケージは、JSON翻訳ファイルをIntlayerの辞書と同期します。[sync JSONプラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md)を参照してください。

  </Tab>
  <Tab label="@intlayer/sync-po-plugin" value="sync-po-plugin">

`@intlayer/sync-po-plugin`パッケージは、gettextの`.po`ファイルに対して同じことを行います。[sync POプラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-po.md)を参照してください。

  </Tab>
</Tabs>

## スマートドキュメントとチャットする

- [スマートドキュメントに質問する](https://intlayer.org/doc/chat)

## よくある質問

<FAQ>

<Question title="辞書はビルド時とランタイム時のどちらで構築されますか？">

ビルド時です。bundler plugin、または `npx intlayer build` は、`.content.ts` ファイルをスキャンし、それらを `.intlayer` フォルダー内の辞書に解決し、対応するTypeScript型を生成します。ランタイム時には、コンポーネントは結果を読み取るだけなので、リクエストパス上でパースやファイルの読み込みは発生しません。

</Question>
<Question title="i18nはbundleサイズにどのくらい影響しますか？">

名前空間ベースのセットアップよりもはるかに少ないです。なぜなら、ページはレンダリングしないカタログをダウンロードすることがないからです。サーバーレンダリングされたマークアップはサーバー上でそのコンテンツを解決し、ビルド時コンパイラは `useIntlayer` の呼び出しをコンポーネントが使用する正確な辞書エントリに置き換えるため、未使用のキーや未使用の言語は削除されます。[動的辞書](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/index.md)は、残りをロケールごとに分割します。一般的な代替手段と比較して、Intlayerはbundleとページサイズを最大50%削減します。[bundle最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)と[ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md)を参照してください。

- [動的辞書](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/index.md)
- [bundle最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)
- [ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md)

</Question>
<Question title="コンポーネントを書き直さずに、`i18next`、`next-intl`、`react-i18next` から移行できますか？">

はい、2つの方法があります。[i18next移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_i18next_to_intlayer.md)または[next-intl移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_next-intl_to_intlayer.md)を使用して、コンテンツを段階的に移行できます。または、現在のAPIを完全に維持することもできます。[互換アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)は、`i18next`、`react-i18next`、`next-intl`、`next-i18next`、`react-intl`、`use-intl`、`vue-i18n`、`Lingui` とまったく同じAPIを公開しますが、Intlayer辞書によって提供されるため、importは変更されますが、コンポーネントコードは変更されません。

- [i18next移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_i18next_to_intlayer.md)
- [next-intl移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_next-intl_to_intlayer.md)
- [互換アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)

</Question>
<Question title="既存のJSON翻訳ファイルを維持できますか？">

はい。[sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md)は、`/messages/{locale}/{namespace}.json` ファイルを信頼できる情報源として保持し、それらからIntlayer辞書を双方向に生成します。[sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-po.md)はgettextカタログに対しても同様の処理を行い、[ロケールごとのファイル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/per_locale_file.md)を使用すると、1つのファイルにロケールをグループ化する代わりに、言語ごとにコンテンツを分割できます。

- [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md)
- [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-po.md)
- [ロケールごとのファイル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/per_locale_file.md)

</Question>
<Question title="コンテンツをキーごとに移動する必要がありますか？">

いいえ。`npx intlayer extract` を実行すると、Intlayerはソースファイルを読み取り、ユーザー向けの文字列を抽出し、それぞれの隣に `.content` ファイルを書き込みます。これにより、文字列をカタログに1つずつコピーする代わりに、差分を確認できます。[extractコマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)を参照してください。

- [extractコマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)

完全に自動化されたパイプラインの場合、[Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)は、JSX、TSX、Vue、Svelteのソースに対してビルド時に同じ処理を行い、変更があるたびに辞書を生成するため、手動でキーを管理する必要がありません。これは静的解析によって機能するため、ランタイム時にのみ存在する文字列は対象外となり、ユーザー向けのテキストとアプリケーションロジックを区別するためにいくつかのannotationが必要です。

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)

</Question>
<Question title="利用可能なエディターおよびAIエージェントツールは何ですか？">

5つのツールがあり、すべてオプションです。

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)**: `useIntlayer` キーからそれを宣言するコンテンツファイルにジャンプしたり、コンポーネントからコンテンツを抽出したり、コマンドパレットまたは専用のIntlayerタブからbuild、fill、test、push、pullを実行したりできます。
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)**: LSPをサポートする任意のエディターで同様の認識機能を提供します。定義へのジャンプ、すべての参照の検索、翻訳された値のホバープレビュー、キーとフィールドのオートコンプリート、およびキーがどこにも宣言されていない場合の警告が含まれます。また、`i18next`、`react-i18next`、`next-intl`、`use-intl` の呼び出しも解決するため、移行中に役立ちます。
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)**: IntlayerのドキュメントとCLIをCursor、VS Code、Claude Desktop、Claude Code、ChatGPTに公開します。これにより、アシスタントは推測ではなく現在のドキュメントから回答し、`intlayer fill` などのコマンドを自身で実行できます。
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)**: `intlayer-config`、`intlayer-cli`、`intlayer-content` などの特化したスキルに加え、フレームワークごとのスキルがあり、エージェントにルーティング設定とコンテンツノードの型を教えます。
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/eslint.md)**: `no-raw-text` はハードコードされた文字列にフラグを立て、静的辞書キーと未使用のコンテンツに対する追加のルールを提供します。

</Question>
<Question title=".intlayerフォルダーとは何ですか？コミットすべきですか？">

これは生成された出力であり、コンパイルされた辞書と生成された型が含まれます。コンテンツファイルから派生するため、`.gitignore` にリストし、`dist` フォルダーとまったく同じようにビルドステップで再構築されるべきです。

</Question>
<Question title="アクティブなロケールはどのように決定されますか？">

`routing.storage` にリストされているソースから、次の順序で決定されます: `routing.mode` がURL prefixを使用する場合のそれ、次にcookie、次に`Accept-Language` header、そしてデフォルトのロケールです。ユーザーが明示的に選択したロケールは永続化され、次回の訪問時にも維持されます。[設定リファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)を参照してください。

- [設定リファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)

</Question>
<Question title="ローカル辞書とリモート辞書の違いは何ですか？">

ローカル辞書はコードベースで宣言され、アプリケーションとともにコンパイルされます。リモート辞書は[CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_CMS.md)で管理され、ランタイム時に解決されるため、デプロイなしで変更できます。どちらも同じhooksを通じて読み取られ、リモートコンテンツが利用できない場合はローカル宣言にフォールバックします。

- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_CMS.md)

</Question>
<Question title="IntlayerはTypeScriptなしで動作しますか？">

はい。コンテンツファイルはTypeScript、JavaScript、ESM、CommonJS、またはJSONで記述できます。TypeScriptは生成された型とオートコンプリートを可能にするため、推奨されるセットアップですが、必須ではありません。

</Question>
<Question title="サーバーレンダリングとクライアントレンダリングはどのように同じコンテンツを共有しますか？">

サーバーはサーバーレンダリングされたコンポーネントのコンテンツを直接解決するため、そのマークアップに対して辞書がクライアントに送信されることはありません。クライアントコンポーネントは、サーバーで解決されたロケールを受け取るproviderを通じて同じ辞書を読み取ります。これにより、最初のクライアントレンダリングはサーバーHTMLと一致し、異なる言語がちらつくことはありません。

</Question>
<Question title="Intlayerはロケールでのhydrationミスマッチをどのように回避しますか？">

ロケールはサーバーで一度解決され、providerに渡されます。ブラウザで再度検出されることはありません。クライアントはサーバーがレンダリングしたのと同じロケールから開始するため、マークアップが一致します。これは通常、クライアント側のロケール検出で問題となる点です。

</Question>
<Question title="グローバルな provider なしで Intlayer を使えますか？">

はい。`getIntlayer` と `getDictionary` は provider を必要としない通常の関数で、`useIntlayer` も provider の外で動作します。ロケールが渡されない場合、サーバーでは現在のリクエストのロケール（Express、Fastify、Hono、AdonisJS、Elysia、Remix、Astro 向けの Intlayer middleware、または React Server Components の `IntlayerProvider` 経由）、次にロケールスイッチャーがブラウザに保存したロケール、最後に `defaultLocale` を解決します。`await` を付けた `getIntlayer` は、Next.js の `headers()` や `cookies()` のようにリクエストのロケールが非同期でしか読めない場合、それを待つこともできます。各リクエストは自身の cookies と headers を解決するため、同時アクセスのユーザー同士がロケールを共有することはありません。[`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/intlayer/getIntlayer.md) を参照してください。

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/intlayer/getIntlayer.md)

違いはコンテンツではなく、リアクティビティとレンダリングコストにあります。

- **provider あり**の場合、ロケールはフレームワークの state に置かれます。各 `useIntlayer` がそれを購読するため、ロケールを切り替えるとリロードなしでコンポーネントがその場で再レンダリングされます。サーバーでレンダリングされるページでは、provider がサーバーのレンダリングしたロケールをクライアントに渡すため、マークアップは常に一致します。コストは bundle 内の provider のコードと、切り替えのたびの consumer の再レンダリングです。
- **provider なし**の場合、読み取りはメモ化された関数呼び出しです。context の参照も購読もなく、同じ `key + locale` には同じオブジェクトが返されます。ロケールを切り替えても何も再レンダリングされず、新しいロケールは次の呼び出し、通常はナビゲーションやリロードの後に反映されます。保存済みロケールは一度だけ読み取られ、次の切り替えまでキャッシュされます。これは Intlayer をすでに含む bundle に約 100 バイト（gzip）を追加します。トレードオフは、リクエストのインテグレーションの外にあるサーバーレンダリングのページです。サーバーは `defaultLocale` をレンダリングし、ブラウザは保存済みロケールを読むため、hydration mismatch が起こる可能性があります。

その場でロケールを切り替える、またはサーバーでレンダリングするインタラクティブなアプリでは provider を使い続けてください。バックエンド、スクリプト、URL からロケールを得る静的ページ（明示的に渡してください）、コンテンツを一度だけ読むコードでは provider なしで構いません。

</Question>
<Question title="翻訳を追加するたびに再ビルドする必要がありますか？">

開発環境では、いいえ。pluginはコンテンツファイルを監視し、保存時に影響を受ける辞書を再ビルドします。本番環境では、コンテンツがリモートでない限り、辞書はビルドの一部です。リモートコンテンツの場合は、[CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_CMS.md)と[live sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/live.md)がデプロイなしで変更を適用します。

- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_CMS.md)
- [live sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/live.md)

</Question>

</FAQ>
