<p align="center">
  <a href="https://intlayer.org" rel="">
    <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/cover.webp" width="60%" alt="Intlayer ロゴ" />
  </a>
</p>

<h1 align="center">
  <strong>コンポーネントごとの i18n</strong>
</h1>
<h2 align="center">
  <strong>AI 駆動の翻訳。ビジュアルエディター。Intlayer Studio。</strong>
</h2>

<br />

<p align="center">
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md" rel="">Docs</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_16.md" rel="">Next.js</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+react.md" rel="">React + Vite</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md" rel="">Studio</a> •
  <a href="https://discord.gg/7uxamYVeCk" rel="noopener noreferrer nofollow">Discord</a>
</p>
<p align="center" style="margin-top:15px;">
  <a href="https://www.npmjs.com/package/intlayer" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/npm/v/intlayer?style=for-the-badge&labelColor=FFFFFF&color=000000&logoColor=FFFFFF" alt="npm バージョン" height="24"/></a>
  <a href="https://github.com/aymericzip/intlayer/stargazers" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/stars/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logo=github&logoColor=FFD700" alt="GitHub スター" height="24"/></a>
  <a href="https://www.npmjs.org/package/intlayer" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/npm/dm/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="月間ダウンロード数" height="24"/></a>
  <a href="https://github.com/aymericzip/intlayer/blob/main/LICENSE" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/license/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="ライセンス"/></a>
  <a href="https://github.com/aymericzip/intlayer/commits/main" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/last-commit/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="最終コミット"/>
  </a>
</p>

![ビデオを見る](https://github.com/aymericzip/intlayer/blob/main/docs/assets/demo_video.gif)

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md" rel="">
  <img src="https://img.shields.io/badge/はじめに-FFFFFF?style=for-the-badge&logo=rocket&logoColor=black" />
</a>

## Intlayer とは何ですか？

ほとんどの i18n ライブラリは、複雑すぎるか、柔軟性に欠けるか、または最新のフレームワーク向けに設計されていません。

Intlayer は、ウェブおよびモバイルアプリ向けの**最新の i18n ソリューション**です。  
Intlayer はさまざまなフレームワークに対応し、**AI 翻訳**と無料の**ビジュアルエディター**を提供します。

**ロケールごとのコンテンツファイル**、**TypeScript の自動補完**、**ツリーシェイカブルな辞書**、および **CI/CD 統合**により、Intlayer は国際化を**より速く、よりクリーンに、よりスマートに**します。

## Intlayer の主な利点：

| 機能                                                                                                                                             | 説明                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/frameworks.svg" alt="Feature" width="1100">              | **マルチフレームワーク対応**<br><br>Intlayer は、Next.js、React、Solid、Remix、Vue.js、Nuxt、Preact、Express など、主要なフレームワークやライブラリすべてに対応しています。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/content.svg" alt="Feature" width="1100">                 | **JavaScript 駆動のコンテンツ管理**<br><br>JavaScript の柔軟性を活用して、コンテンツを効率的に定義および管理します。<br><br> - [コンテンツ宣言](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/compiler.svg" alt="Feature" width="1100">                | **コンパイラ**<br><br>Intlayer コンパイラは、コンポーネントからコンテンツを自動的に抽出し、辞書ファイルを作成します。<br><br> - [コンパイラ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/autocomplete.svg" alt="Feature" width="1100">            | **型安全な環境**<br><br>TypeScript を活用して、コンテンツ定義やコードのエラーを防ぎつつ、IDE の自動補完機能も利用できます。<br><br> - [TypeScript の設定](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/config.svg" alt="Feature" width="1100">                  | **簡素化されたセットアップ**<br><br>最小限の設定で迅速に開始できます。国際化、ルーティング、AI、ビルド、コンテンツ管理の設定を簡単に調整可能です。<br><br> - [Next.js 統合を探る](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/hook.svg" alt="Feature" width="1100">                    | **簡素化されたコンテンツ取得**<br><br>各コンテンツごとに `t` 関数を呼び出す必要はありません。単一のフックを使ってすべてのコンテンツを直接取得できます。<br><br> - [React 統合](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/server.svg" alt="Feature" width="1100">                  | **一貫したサーバーコンポーネントの実装**<br><br>Next.js のサーバーコンポーネントに完全に適合し、クライアントコンポーネントとサーバーコンポーネントの両方で同じ実装を使用できます。各サーバーコンポーネントに `t` 関数を渡す必要はありません。<br><br> - [サーバーコンポーネント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                                                                                                   |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/files.svg" alt="Feature" width="1100">                   | **整理されたコードベース**<br><br>コードベースをより整理された状態に保ちます：1つのコンポーネント = 同じフォルダ内の1つの辞書。翻訳をそれぞれのコンポーネントの近くに配置することで、保守性と明確さを向上させます。<br><br> - [Intlayer の仕組み](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                                                                                           |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/routing.svg" alt="Feature" width="1100">                 | **強化されたルーティング**<br><br>Next.js、React、Vite、Vue.js などの複雑なアプリケーション構造にシームレスに対応し、アプリのルーティングを完全にサポートします。<br><br> - [Next.js 統合を探る](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/markdown.svg" alt="Feature" width="1100">                | **Markdown サポート**<br><br>多言語コンテンツ（プライバシーポリシー、ドキュメントなど）向けに、ロケールファイルやリモートの Markdown をインポートして解釈します。Markdown のメタデータを解釈し、コード内でアクセス可能にします。<br><br> - [コンテンツファイル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/file.md)                                                                                                                                                                                                                                                                                                                                                                                                |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/editor.svg" alt="Feature" width="1100">                  | **無料のビジュアルエディター**<br><br>アプリ内のテキストをクリックすると、実際の画面で文脈を確認しながら翻訳を編集できます。変更をコンテンツファイルに保存し、Git でレビューできます。<br><br> - [Intlayer エディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/studio.svg" alt="Intlayer Studio" width="1100">          | **Intlayer Studio**<br><br>多言語データベースの管理、翻訳の自動化、A/B テスト、言語別のコンバージョン分析ができます。Studio はホスト版とセルフホスト版から選べます。<br><br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md) <br> - [データベース（プレビュー）](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_database.md) <br> - [A/B テスト（プレビュー）](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/ab_testing.md) <br> - [アクセス解析](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/analytics.md)                                                                                                                      |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/self-hosting.svg" alt="セルフホスティング" width="1100"> | **セルフホスティング**<br><br>Docker または Docker Compose を使って、自社のインフラで Studio とその API を実行できます。Intlayer Cloud アカウントは不要です。<br><br> - [セットアップガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md) <br> - [`intlayer init infra`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/infra.md)                                                                                                                                                                                                                                                                                                                                                           |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/ai.svg" alt="Feature" width="1100">                      | **AI 駆動の翻訳**<br><br>お好みの AI エージェントを接続して、231 言語に翻訳できます。ご自身の API キーを使う場合、かかる費用はプロバイダーが定めるトークン料金だけです。Intlayer の翻訳手数料はかかりません。<br><br> - [CI/CD 統合](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/CI_CD.md) <br> - [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md) <br> - [自動入力](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/autoFill.md)                                                                                                                                                                                                                                      |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/mcp.svg" alt="Feature" width="1100">                     | **AI エージェント向けの設計**<br><br>Intlayer のスキルは、Claude Code などのエージェントに設定手順を示します。MCP サーバーを使えば、エージェントが辞書のビルドや未翻訳の項目の翻訳を行えます。LSP プラグインを使うと、Claude Code は辞書キーの定義と参照箇所を検索できます。<br><br> - [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md) <br> - [MCP サーバー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md) <br> - [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)                                                                                                                                                                       |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/vscode.svg" alt="Feature" width="1100">                  | **VS Code 拡張機能**<br><br>辞書のキーやフィールドにカーソルを合わせて `F12` を押すと、`.content.ts` ファイル内の定義にジャンプできます。<br><br> - [VS Code 拡張機能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/interop.svg" alt="Feature" width="1100">                 | **相互運用性**<br><br>react-i18next、next-i18next、next-intl, react-intl, vue-i18n との相互運用性を可能にします。<br><br> - [Intlayer と react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/intlayer_with_react-intl.md) <br> - [Intlayer と next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/intlayer_with_next-intl.md) <br> - [Intlayer と next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/intlayer_with_next-i18next.md) <br> - [Intlayer と vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/intlayer_with_vue-i18n.md) <br> - [Intlayer の互換アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md) |

| 軽量なバンドル                                                                                                                                                                                                                                                                                                  | パフォーマンスとベンチマーク                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle.svg" alt="Next.js · Gzip (KiB)" width="1100">                                                                                                                                                                    | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark.svg" alt="Next.js · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle-react.svg" alt="TanStack Start (React) · Gzip (KiB)" width="1100">                                                                                                                                               | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark-react.svg" alt="TanStack Start (React) · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle-vue.svg" alt="Vue · Gzip (KiB)" width="1100">                                                                                                                                                                    | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark-vue.svg" alt="Vue · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle-svelte.svg" alt="Svelte · Gzip (KiB)" width="1100">                                                                                                                                                              | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark-svelte.svg" alt="Svelte · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Intlayer はコンポーネントごとに翻訳を読み込み、未使用の辞書をバンドルから除外します。<br><br> - [ビルドの最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/how_works_intlayer.md#アプリビルドの最適化) <br> - [intlayer-org/benchmark-i18n](https://github.com/intlayer-org/benchmark-i18n) | フレームワークごとに、4 つの i18n ライブラリでページの読み込みと言語の切り替えにかかる時間を比較できます。<br><br> - [すべてのベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md) <br> - [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/nextjs.md) · [TanStack Start (React)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/tanstack.md) · [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/vue.md) · [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/solid.md) · [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/svelte.md) |

## 📦 インストール

今日から Intlayer を始めて、よりスムーズで強力な国際化アプローチを体験しましょう。

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md" rel="">
  <img src="https://img.shields.io/badge/はじめに-FFFFFF?style=for-the-badge&logo=rocket&logoColor=black" />
</a>

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

⚡ クイックスタート (React)

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```ts fileName="app/home.content.ts"
import { t, type Dictionary } from "intlayer";

const content = {
  key: "home",
  content: {
    title: t({
      en: "Home",
      fr: "Accueil",
      es: "Inicio",
    }),
  },
} satisfies Dictionary;

export default content;
```

```tsx fileName="app/page.tsx"
import { useIntlayer } from "react-intlayer";

const HomePage = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+react.md"> 完全ガイドを見る → </a>

## 🎥 YouTube でのライブチュートリアル

[![Intlayer を使ったアプリケーションの国際化方法](https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/tutorial.svg)](https://youtu.be/e_PPG7PTqGU?si=GyU_KpVhr61razRw)

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md" rel="">
  <img src="https://img.shields.io/badge/はじめに-FFFFFF?style=for-the-badge&logo=rocket&logoColor=black" />
</a>

## 目次

Intlayer の包括的なドキュメントを探索し、Intlayer の使い始め方やプロジェクトへの統合方法を学びましょう。

<details open>
<summary style="font-size:16px; font-weight:bold;">📘 はじめに</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/interest_of_intlayer.md" rel=''>なぜ Intlayer なのか？</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/introduction.md" rel=''>イントロダクション</a></li>
</ul>
</details>

<details open>
<summary style="font-size:16px; font-weight:bold;">🧩 Intlayer の製品</summary>
<ul>
  <li><a href="https://intlayer.org/ja/tms" rel=''>TMS</a></li>
  <li><a href="https://intlayer.org/ja/ab-testing" rel=''>A/B テスト</a></li>
  <li><a href="https://intlayer.org/ja/database" rel=''>データベース</a></li>
  <li><a href="https://intlayer.org/ja" rel=''>i18n ライブラリ</a></li>
  <li><a href="https://intlayer.org/ja/translate" rel=''>CLI</a></li>
  <li><a href="https://intlayer.org/ja/markdown" rel=''>Markdown</a></li>
</ul>
</details>

<details>
<summary style="font-size:16px; font-weight:bold;">⚙️ コンセプト</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/how_works_intlayer.md" rel=''>Intlayer の仕組み</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md" rel=''>設定</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md" rel=''>Intlayer CLI</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md" rel=''>コンパイラ</a></li>

  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md" rel=''>Intlayer エディター</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md" rel=''>Intlayer Studio</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md">セルフホスティング</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md" rel=''>辞書</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/per_locale_file.md" rel=''>ロケール別コンテンツ宣言ファイル</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/translation.md" rel=''>翻訳</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/enumeration.md" rel=''>列挙</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/condition.md" rel=''>条件</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/nesting.md" rel=''>ネスティング</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/markdown.md" rel=''>マークダウン</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/function_fetching.md" rel=''>関数フェッチング</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/insertion.md" rel=''>挿入</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/file.md" rel=''>ファイル</a></li>
    </ul>
  </li>
</ul>
</details>

<details open>
<summary style="font-size:16px; font-weight:bold;">🌐 環境</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_16.md" rel=''>Next.js 16 と Intlayer</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_15.md" rel=''>Next.js 15</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_14.md" rel=''>Next.js 14（App Router）</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_page_router.md" rel=''>Next.js Page Router</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_16.md" rel=''>コンパイラを使用した Next.js</a></li>
    </ul>
  </li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_create_react_app.md" rel=''>React CRA</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+react.md" rel=''>Vite + React</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+react.md" rel=''>コンパイラを使用した Vite + React</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_react_router_v7.md" rel=''>React-router-v7</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_remix_3.md" rel=''>Remix 3</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_tanstack.md" rel=''>Tanstack start</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_tanstack+solid.md" rel=''>Solid</a></li>
    </ul>
  </li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_astro.md" rel=''>Astro</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_astro_react.md" rel=''>React</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_astro_vue.md" rel=''>Vue</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_astro_svelte.md" rel=''>Svelte</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_astro_solid.md" rel=''>Solid</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_astro_lit.md" rel=''>Lit</a></li>
    </ul>
  </li>

  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_react_native+expo.md" rel=''>React Native</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+svelte.md" rel=''>Vite + Svelte</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_svelte_kit.md" rel=''>SvelteKit</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+preact.md" rel=''>Vite + Preact</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+vue.md" rel=''>Vite + Vue</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nuxt.md" rel=''>Vite + Nuxt</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+solid.md" rel=''>Vite + Solid</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_solid_start.md" rel=''>Solid Start</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_angular_21.md" rel=''>Angular</a></li>  <li>
     <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_express.md" rel=''>バックエンド</a>
     <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_express.md" rel=''>Express</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nestjs.md" rel=''>NestJS</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_fastify.md" rel=''>Fastify</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_adonisjs.md" rel=''>AdonisJS</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_hono.md" rel=''>Hono</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_elysia.md" rel=''>Elysia</a></li>
    </ul>
  </li>
</ul>
</details>

<details>
<summary style="font-size:16px; font-weight:bold;">📊 ベンチマーク</summary>
<table>
  <tr>
    <th width="50%">軽量なバンドル</th>
    <th width="50%">パフォーマンスとベンチマーク</th>
  </tr>
  <tr>
    <td valign="top"><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/how_works_intlayer.md#アプリビルドの最適化">ビルドの最適化</a><br><a href="https://github.com/intlayer-org/benchmark-i18n">intlayer-org/benchmark-i18n</a></td>
    <td valign="top"><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md">すべてのベンチマーク</a><br><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/nextjs.md">Next.js</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/tanstack.md">TanStack Start (React)</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/vue.md">Vue</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/solid.md">Solid</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/svelte.md">Svelte</a></td>
  </tr>
</table>
</details>

<details>
<summary style="font-size:16px; font-weight:bold;">📰 ブログ</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/what_is_internationalization.md" rel=''>i18n とは何ですか？</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/internationalization_and_SEO.md" rel=''>i18n と SEO</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/intlayer_with_next-i18next.md" rel=''>Intlayer と i18next</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/intlayer_with_react-i18next.md" rel=''>Intlayer と react-intl</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/intlayer_with_next-intl.md" rel=''>Intlayer と next-intl</a></li>
</ul>
</details>

## Intlayer Studio

コンテンツと機能フラグを一元管理できます。たとえば、商品説明を自動翻訳し、2 種類の見出しのどちらがより多くのコンバージョンにつながるかを言語別に検証できます。

[Intlayer Studio](https://studio.intlayer.org) · [多言語コンテンツ管理システム](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

![Studio Preview](https://github.com/aymericzip/intlayer/blob/main/docs/assets/Studio.webp?raw=true)

### セルフホスティング

試用には単一の Docker コンテナが便利です。サービスを個別に実行するには Docker Compose を使います。セットアップウィザードを起動し、Docker の構成を選んでください。

```bash
npx intlayer init infra
```

セットアップウィザードに独自ドメインを入力します。たとえば `example.com` と入力すると、Studio のアドレスとして `studio.example.com` が提案されます。

[セットアップガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)

## 🌐 他言語の Readme

<p align="center">
  <a href="https://github.com/aymericzip/intlayer/blob/main/README.md">English</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/readme.md">简体中文</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/readme.md">Русский</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/readme.md">日本語</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/readme.md">Français</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/readme.md">한국어</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/readme.md">Español</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/readme.md">Deutsch</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/readme.md">العربية</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/readme.md">Italiano</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/readme.md">English (UK)</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/readme.md">Português</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/readme.md">हिन्दी</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/readme.md">Türkçe</a>
</p>

## 🤝 コミュニティ

Intlayer はコミュニティと共に、そしてコミュニティのために構築されており、皆様のご意見をお待ちしています！

- ご提案はありますか？ [Issue を開く](https://github.com/aymericzip/intlayer/issues)
- バグや改善点を見つけましたか？[PR を送信する](https://github.com/aymericzip/intlayer/pulls)
- ヘルプが必要ですか？またはつながりたいですか？[Discord に参加する](https://discord.gg/7uxamYVeCk)

また、以下でもフォローできます：

  <div>
    <br/>
    <p align="center">
      <a href="https://discord.gg/528mBV4N" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/discord-5865F2.svg?style=for-the-badge&logo=discord&logoColor=white"
         alt="Intlayer Discord" height="30"/></a>
      <a href="https://www.linkedin.com/company/intlayerorg" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/linkedin-%231DA1F2.svg?style=for-the-badge&logo=linkedin&logoColor=white"
         alt="Intlayer LinkedIn" height="30"/></a>
      <a href="https://www.instagram.com/intlayer/" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/instagram-%23E4405F.svg?style=for-the-badge&logo=Instagram&logoColor=white"
         alt="Intlayer Instagram" height="30"/></a>
      <a href="https://x.com/Intlayer183096" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/x-1DA1F2.svg?style=for-the-badge&logo=x&logoColor=white"
         alt="Intlayer X" height="30"/></a>
      <a href="https://www.youtube.com/@intlayer" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/youtube-FF0000.svg?style=for-the-badge&logo=youtube&logoColor=white"
         alt="Intlayer YouTube" height="30"/></a>
      <a href="https://www.tiktok.com/@intlayer" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/tiktok-000000.svg?style=for-the-badge&logo=tiktok&logoColor=white"
         alt="Intlayer TikTok" height="30"/></a>
      <br>
    </p>
</div>

### 貢献

このプロジェクトへの貢献に関する詳細なガイドラインについては、[`CONTRIBUTING.md`](https://github.com/aymericzip/intlayer/blob/main/CONTRIBUTING.md) ファイルをご参照ください。開発プロセス、コミットメッセージの規約、リリース手順などの重要な情報が含まれています。皆様の貢献は私たちにとって非常に価値があり、このプロジェクトをより良くするためのご尽力に感謝いたします！

[GitHub](https://github.com/aymericzip/intlayer)、[GitLab](https://gitlab.com/ay.pineau/intlayer)、または [Bitbucket](https://bitbucket.org/intlayer/intlayer/) を通じて貢献してください。

### ご支援ありがとうございます

Intlayer を気に入っていたいただけましたら、GitHub で ⭐ をお願いします。これにより他の方々がプロジェクトを見つけやすくなります！ [GitHub スターがなぜ重要なのかを知る](https://github.com/aymericzip/intlayer/blob/main/CONTRIBUTING.md#why-github-stars-matter-)。

[![スター履歴チャート](https://api.star-history.com/svg?repos=aymericzip/intlayer&type=Date)](https://star-history.com/#aymericzip/intlayer&Date)
