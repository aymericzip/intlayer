---
createdAt: 2024-08-14
updatedAt: 2026-12-23
priority: 8
title: "なぜ Intlayer？他の i18n ライブラリとの違い"
description: プロジェクトでIntlayerを使用するメリットと利点をご紹介します。他のフレームワークの中でIntlayerが選ばれる理由を理解しましょう。
keywords:
  - メリット
  - 利点
  - Intlayer
  - フレームワーク
  - 比較
slugs:
  - doc
  - why
history:
  - version: 8.11.2
    date: 2026-05-31
    changes: "代替案に対するIntlayerの利点セクションを追加"
  - version: 7.3.1
    date: 2025-11-27
    changes: "コンパイラのリリース"
  - version: 5.8.0
    date: 2025-08-19
    changes: "比較表の更新"
  - version: 5.5.10
    date: 2025-06-29
    changes: "履歴の初期化"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1317s
---

# なぜIntlayerを検討すべきなのか？

<iframe title="i18nのすべて：Web国際化の完全ガイド" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1317&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Intlayerとは？

**Intlayer**は、JavaScript開発者向けに特別に設計された国際化（i18n）ライブラリです。コード内のあらゆる場所でコンテンツを宣言することができます。多言語コンテンツの宣言を構造化された辞書に変換し、コードに簡単に統合できるようにします。TypeScriptを使用することで、**Intlayer**は開発をより強力かつ効率的にします。

## なぜ他の選択肢ではなくIntlayerなのか？

`next-intl`や`i18next`と比べて、Intlayerには次の最適化が組み込まれています：

<AccordionGroup>
<Accordion header="バンドルサイズ">

ページはJSONファイル全体ではなく、使うコンテンツだけを読み込みます。これにより**バンドルサイズとページサイズを最大50%削減**できます。

![Next.jsの13種類のi18n構成（staticとscoped dynamic）で1ページあたりにダウンロードされるJavaScript。next-intlayerの145.2 KBからtolgeeの281.4 KBまで。i18nなしは144.3 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

</Accordion>
<Accordion header="保守性">

コンテンツは機能ごとに分かれるため、大規模アプリの**保守が容易**です。全コンテンツを見直さずに機能フォルダを複製・削除できます。またIntlayerは**完全に型付け**されているので、コンテンツの正確性が保たれます。

</Accordion>
<Accordion header="AI Agent">

コロケーションされたコンテンツは、大規模言語モデル（LLM）に必要な**コンテキストを減らします**。AIエージェントは、翻訳漏れを検出する**CLI**、**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)**、**[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)**、**[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)**も利用できます。

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)

</Accordion>
<Accordion header="機能性">

他のi18nソリューションにない機能：[Markdownサポート](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/markdown.md)、[外部コンテンツの取得](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/function_fetching.md)、[ファイルコンテンツの読み込み](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/file.md)、[ライブコンテンツ更新](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/live.md)、[ビジュアルエディタ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)など。

- [Markdownサポート](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/markdown.md)
- [外部コンテンツの取得](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/function_fetching.md)
- [ファイルコンテンツの読み込み](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/file.md)
- [ライブコンテンツ更新](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/live.md)
- [ビジュアルエディタ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)

</Accordion>
<Accordion header="自動化">

CI/CDパイプラインで好みのLLMを使い、利用中のAIプロバイダーの料金で翻訳できます。**コンパイラ**がコンテンツを自動抽出し、[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)が**バックグラウンド翻訳**を支援します。

- [ウェブプラットフォーム](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

</Accordion>
<Accordion header="パフォーマンス">

大きなJSONファイルをコンポーネントにつなぐと、パフォーマンスと反応性が落ちることがあります。Intlayerはビルド時にコンテンツの読み込みを最適化します。

</Accordion>
<Accordion header="非開発環境でのスケーリング">

セルフホストの**[ビジュアルエディタ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)**と**[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)**により、翻訳者、コピーライター、チームメンバーが**リアルタイム**でコンテンツを管理できます。コンテンツはローカル、リモート、または両方に保存できます。

- [ビジュアルエディタ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

</Accordion>
<Accordion header="クロスフレームワークデザイン">

複数のフレームワーク（React、React Native、Vue、Angular、Svelteなど）を使っていますか？Intlayerは**主要なフロントエンドフレームワークで共通の構文と実装**を提供し、デザインシステム、アプリ、バックエンド間でコンテンツ宣言を共有できます。

</Accordion>
</AccordionGroup>
## なぜIntlayerが作られたのか？

Intlayerは、`next-intl`、`react-i18next`、`react-intl`、`next-i18next`、`vue-i18n`といった一般的なi18nライブラリに共通する問題を解決します。これらはコンテンツを一か所で集中管理します。例：

```bash
.
├── locales
│   ├── en.json
│   ├── es.json
│   └── fr.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

または、名前空間（namespaces）を使用する場合：

```bash
.
├── locales
│   ├── en
│   │  ├── footer.json
│   │  └── navbar.json
│   ├── fr
│   │  ├── footer.json
│   │  └── navbar.json
│   └── es
│      ├── footer.json
│      └── navbar.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

このアーキテクチャは開発を遅くし、コードベースの保守を難しくします：

1. **新しいコンポーネントを作成するたびに以下を行う必要があります：**
   - `locales`フォルダに新しいリソース/名前空間を作成する
   - ページに新しい名前空間をインポートすることを忘れないようにする
   - コンテンツを翻訳する（AIプロバイダーから手動でコピー＆ペーストすることが多い）

2. **コンポーネントに変更を加えるたびに以下を行う必要があります：**
   - 関連するリソース/名前空間を探す（コンポーネントから離れている）
   - コンテンツを翻訳する
   - すべてのロケールでコンテンツが最新であることを確認する
   - 名前空間に未使用のキー/値が含まれていないか検証する
   - JSONファイルの構造がすべてのロケールで同一であることを確認する

業務プロジェクトでは翻訳管理にローカライゼーションプラットフォームを追加することが多く、規模が大きくなるほど高コストになります。

Intlayerはコンテンツをコンポーネント単位に分け、コンポーネントのそばに置きます。CSS（`styled-components`）、型、ドキュメント（`storybook`）、単体テスト（`jest`）でよく行うのと同じです。

```bash codeFormat="typescript"
.
└── components
    └── MyComponent
        ├── index.content.ts
        ├── index.test.tsx
        ├── index.stories.tsx
        └── index.tsx
```

```bash codeFormat="commonjs"
.
└── components
    └── MyComponent
        ├── index.content.cjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```bash codeFormat="esm"
.
└── components
    └── MyComponent
        ├── index.content.mjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```tsx fileName="./components/MyComponent/index.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const componentExampleContent = {
  key: "component-example",
  content: {
    myTranslatedContent: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
    }),
  },
} satisfies Dictionary;

export default componentExampleContent;
```

```tsx fileName="./components/MyComponent/index.tsx" codeFormat={["typescript", "esm"]}
import { useIntlayer } from "react-intlayer";

export const ComponentExample = () => {
  const { myTranslatedContent } = useIntlayer("component-example");

  return <span>{myTranslatedContent}</span>;
};
```

このアプローチにより、以下のことが可能になります：

1. **開発スピードの向上**
   - `.content.{ts|js|mjs|cjs|json|tsx|jsx|md|mdx|yaml|yml}`ファイルはVSCode拡張機能を使用して作成できます
   - IDEのAI補完ツール（GitHub Copilotなど）がコンテンツの宣言を支援し、コピー＆ペーストを削減します

2. **コードベースのクリーンアップ**
   - 複雑さを軽減
   - メンテナンス性を向上

3. **コンポーネントとそれに関連するコンテンツの複製がより容易に（例：ログイン/登録コンポーネントなど）**
   - 他のコンポーネントのコンテンツに影響を与えるリスクを限定
   - 外部依存関係なしに、あるアプリケーションから別のアプリケーションへコンテンツをコピー＆ペースト可能

4. **未使用のコンポーネント用コードベースに未使用のキー/値が残るのを防止**
   - コンポーネントを使用しない場合、Intlayerは関連するコンテンツをインポートしません
   - コンポーネントを削除する場合、関連するコンテンツも同じフォルダに存在するため、削除し忘れが防げます

5. **多言語コンテンツを宣言するAIエージェントの推論コストを削減**
   - AIエージェントはコンテンツをどこに実装すべきか知るためにコードベース全体をスキャンする必要がありません
   - IDEのAI補完ツール（GitHub Copilotなど）で簡単に翻訳を行えます

6. **読み込みパフォーマンスの最適化**
   - コンポーネントが遅延読み込み（lazy-loaded）される場合、関連するコンテンツも同時に読み込まれます

> これらのライブラリがどのように生まれたのかを知るには、JavaScript i18n の歴史をご覧ください。

- [JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)

## Intlayerの追加機能

| 機能                                                                                                                            | 説明                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/frameworks.svg?raw=true)                                | **クロスフレームワークサポート**<br><br>Next.js、React、Vite、Vue.js、Nuxt、Preact、Expressなど、主要なフレームワークとライブラリに対応します。                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/content.svg?raw=true)                            | **JavaScriptによるコンテンツ管理**<br><br>JavaScriptの柔軟性でコンテンツを定義・管理できます。<br><br> - [コンテンツ宣言](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                                        |
| <img src="https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true" alt="Feature" width="700"> | **コンパイラ**<br><br>コンポーネントからコンテンツを抽出し、辞書ファイルを生成します。<br><br> - [コンパイラ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                   |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/per-locale.svg?raw=true)                         | **ロケールごとのコンテンツ宣言ファイル**<br><br>自動生成の前にコンテンツを一度宣言するだけで、開発が速くなります。<br><br> - [ロケールごとのコンテンツ宣言ファイル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/per_locale_file.md)                                                                                                                                                                                                                                                                                                                                      |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)                       | **型安全な環境**<br><br>TypeScriptがコンテンツとコードのエラーを検出し、IDEが自動補完します。<br><br> - [TypeScript設定](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                                                   |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/config.svg?raw=true)                             | **シンプルなセットアップ**<br><br>最小限の設定で始められます。国際化、ルーティング、AI、ビルド、コンテンツ処理は調整できます。<br><br> - [Next.js統合の探索](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                     |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/hook.svg?raw=true)                               | **シンプルなコンテンツ取得**<br><br>1つのhookですべてのコンテンツを取得でき、文字列ごとの`t`呼び出しは不要です。<br><br> - [React統合](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                                    |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/server.svg?raw=true)                             | **一貫したサーバーコンポーネントの実装**<br><br>クライアントコンポーネントとNext.jsサーバーコンポーネントで同じコードを使え、`t`関数を渡す必要はありません。<br><br> - [サーバーコンポーネント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                              |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)                              | **整理されたコードベース**<br><br>1コンポーネント = 同じフォルダの1辞書。翻訳を見つけやすく保守しやすくなります。<br><br> - [Intlayerの仕組み](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/routing.svg?raw=true)                            | **強化されたルーティング**<br><br>Next.js、React、Vite、Vue.jsなどで、複雑な構造を含むルーティングを完全にサポートします。<br><br> - [Next.js統合の探索](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                         |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/markdown.svg?raw=true)                           | **Markdownサポート**<br><br>プライバシーポリシーやドキュメントなどの多言語ページ向けにローカルファイルやリモートMarkdownを取り込み、Markdownのメタデータをコードから参照できます。<br><br> - [コンテンツファイル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/file.md)                                                                                                                                                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)                             | **無料のビジュアルエディタとIntlayer Studio**<br><br>コンテンツ担当者は、ローカライゼーションプラットフォームなしで無料のビジュアルエディタとIntlayer Studioを使えます。Gitで同期するか、一部またはすべてをIntlayer Studioに移せます。<br><br> - [Intlayerエディタ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md) <br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)                                                                                                                    |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/bundle.webp?raw=true)                                   | **Tree-shakableコンテンツ**<br><br>コンポーネント単位でコンテンツを読み込み、未使用分はバンドルに含めません。遅延読み込みに対応します。<br><br> - [アプリビルドの最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/how_works_intlayer.md#app-build-optimization)                                                                                                                                                                                                                                                                                                       |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/static-rendering.svg?raw=true)                   | **静的レンダリング**<br><br>静的レンダリングをブロックしません。<br><br> - [Next.js統合](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                         |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)                                 | **AI支援の翻訳**<br><br>自分のAIプロバイダーとAPIキーで、ワンクリックで231言語に翻訳できます。<br><br> - [CI/CD統合](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/CI_CD.md) <br> - [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md) <br> - [自動入力](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/autoFill.md)                                                                                                                                                                                                |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/mcp.svg?raw=true)                                | **MCPサーバー統合**<br><br>IDEからコンテンツとi18nワークフローを管理するMCP（Model Context Protocol）サーバーです。<br><br> - [MCPサーバー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)                                                                                                                                                                                                                                                                                                                                                                   |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)                             | **VSCode拡張機能**<br><br>コンテンツと翻訳の管理、辞書のビルド、翻訳などができます。<br><br> - [VSCode拡張機能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/interoperability.svg?raw=true)                          | **相互運用性**<br><br>react-i18next、next-i18next、next-intl、react-intlと連携できます。<br><br> - [Intlayerとreact-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/intlayer_with_react-intl.md) <br> - [Intlayerとnext-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/intlayer_with_next-intl.md) <br> - [Intlayerとnext-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/intlayer_with_next-i18next.md) <br> - [Intlayer の互換アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md) |
| 翻訳漏れのテスト（CLI/CI）                                                                                                      | ✅ CLI: npx intlayer content test（CIフレンドリーな監査）                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |

## Intlayerと他のソリューションの比較

| 機能                                                    | `intlayer`                                                                                                             | `react-i18next`                                                                      | `react-intl` (FormatJS)                                                                            | `lingui`                                                       | `next-intl`                                                    | `next-i18next`                                                                       | `vue-i18n`                                                              |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| **コンポーネント近くの翻訳**                            | ✅ あり、コンテンツは各コンポーネントと同じ場所                                                                        | ❌ なし                                                                              | ❌ なし                                                                                            | ❌ なし                                                        | ❌ なし                                                        | ❌ なし                                                                              | ✅ あり - `Single File Components` (SFC) を使用する場合                 |
| **TypeScript統合**                                      | ✅ 高度、自動生成された厳格な型定義                                                                                    | ⚠️ 基本的；安全性のために追加設定が必要                                              | ✅ 良好だが厳格さは劣る                                                                            | ⚠️ 型定義あり、設定が必要                                      | ✅ 良好                                                        | ⚠️ 基本的                                                                            | ✅ 良好（型定義あり；キーの安全性には設定が必要）                       |
| **翻訳漏れの検出**                                      | ✅ TypeScriptエラー強調およびビルド時のエラー/警告                                                                     | ⚠️ 主に実行時のフォールバック文字列                                                  | ⚠️ フォールバック文字列                                                                            | ⚠️ 追加の設定が必要                                            | ⚠️ 実行時フォールバック                                        | ⚠️ 実行時フォールバック                                                              | ⚠️ 実行時フォールバック/警告（設定可能）                                |
| **リッチコンテンツ（JSX/Markdown/コンポーネント）**     | ✅ 直接サポート                                                                                                        | ⚠️ 制限あり / 補間のみ                                                               | ⚠️ ICU構文、本物のJSXではない                                                                      | ⚠️ 制限あり                                                    | ❌ リッチノード向けに設計されていない                          | ⚠️ 制限あり                                                                          | ⚠️ 制限あり（`<i18n-t>`経由のコンポーネント、プラグイン経由のMarkdown） |
| **AI支援の翻訳**                                        | ✅ あり、複数のAIプロバイダーをサポート。独自のAPIキーで使用可能。アプリケーションのコンテキストとコンテンツ範囲を考慮 | ❌ なし                                                                              | ❌ なし                                                                                            | ❌ なし                                                        | ❌ なし                                                        | ❌ なし                                                                              | ❌ なし                                                                 |
| **ビジュアルエディタ**                                  | ✅ あり、ローカルビジュアルエディタ ＋ オプションのIntlayer Studio；コードベースコンテンツの外部化が可能；埋め込み可能 | ❌ なし / 外部ローカリゼーションプラットフォーム経由で利用可能                       | ❌ なし / 外部ローカリゼーションプラットフォーム経由で利用可能                                     | ❌ なし / 外部ローカリゼーションプラットフォーム経由で利用可能 | ❌ なし / 外部ローカリゼーションプラットフォーム経由で利用可能 | ❌ なし / 外部ローカリゼーションプラットフォーム経由で利用可能                       | ❌ なし / 外部ローカリゼーションプラットフォーム経由で利用可能          |
| **ローカライズされたルーティング**                      | ✅ あり、ロケール付きパスを標準サポート（Next.jsおよびViteで動作）                                                     | ⚠️ 標準機能なし、プラグイン（例：`next-i18next`）またはカスタムルーター設定が必要    | ❌ なし、メッセージ形式のみ、ルーティングは手動                                                    | ⚠️ 標準機能なし、プラグインまたは手動設定が必要                | ✅ 標準搭載、App Routerは`[locale]`セグメントをサポート        | ✅ 標準搭載                                                                          | ❌ 提供なし（Nuxt i18nが提供）                                          |
| **動的ルート生成**                                      | ✅ あり                                                                                                                | ⚠️ プラグイン/エコシステムまたは手動設定                                             | ❌ 提供なし                                                                                        | ⚠️ プラグイン/手動                                             | ✅ あり                                                        | ✅ あり                                                                              | ❌ 提供なし（Nuxt i18nが提供）                                          |
| **複数形化**                                            | ✅ `plural()` (CLDR), `enu()`                                                                                          | ✅ 設定可能（i18next-icuなどのプラグイン）                                           | ✅ (ICU)                                                                                           | ✅ (ICU/messageformat)                                         | ✅ 良好                                                        | ✅ 良好                                                                              | ✅ 標準の複数形ルール                                                   |
| **書式設定（日付、数値、通貨）**                        | ✅ 最適化されたフォーマッタ（内部でIntlを使用）                                                                        | ⚠️ プラグインまたはカスタムIntl使用経由                                              | ✅ ICUフォーマッタ                                                                                 | ✅ ICU/CLIヘルパー                                             | ✅ 良好（Intlヘルパー）                                        | ✅ 良好（Intlヘルパー）                                                              | ✅ 標準の日付/数値フォーマッタ（Intl）                                  |
| **コンテンツ形式**                                      | ✅ .tsx, .ts, .js, .json, .md, .txt, .yaml                                                                             | ⚠️ .json                                                                             | ✅ .json, .js                                                                                      | ⚠️ .po, .json                                                  | ✅ .json, .js, .ts                                             | ⚠️ .json                                                                             | ✅ .json, .js                                                           |
| **ICUサポート**                                         | ✅ `format: "icu"`, `"next-intl"`, `"react-intl"`                                                                      | ⚠️ プラグイン経由（i18next-icu）                                                     | ✅ あり                                                                                            | ✅ あり                                                        | ✅ あり                                                        | ⚠️ プラグイン経由（`i18next-icu`）                                                   | ⚠️ カスタムフォーマッタ/コンパイラ経由                                  |
| **SEOヘルパー（hreflang, sitemap）**                    | ✅ 標準ツール：サイトマップ、robots.txt、メタデータのヘルパー                                                          | ⚠️ コミュニティプラグイン/手動                                                       | ❌ コア機能にない                                                                                  | ❌ コア機能にない                                              | ✅ 良好                                                        | ✅ 良好                                                                              | ❌ コア機能にない（Nuxt i18nがヘルパーを提供）                          |
| **エコシステム / コミュニティ**                         | ⚠️ 小規模だが急速に成長中かつ高反応                                                                                    | ✅ 最大かつ成熟                                                                      | ✅ 大規模                                                                                          | ⚠️ 小規模                                                      | ✅ 中規模、Next.js重視                                         | ✅ 中規模、Next.js重視                                                               | ✅ Vueエコシステムで大規模                                              |
| **サーバーサイドレンダリング & サーバーコンポーネント** | ✅ あり、SSR / React Server Components向けに最適化                                                                     | ⚠️ ページレベルでサポートされているが、子サーバーコンポーネントにt関数を渡す必要あり | ⚠️ 追加設定ありのページレベルでサポートされているが、子サーバーコンポーネントにt関数を渡す必要あり | ✅ サポートあり、設定が必要                                    | ✅ `useTranslations` / `getTranslations` (Server Components)   | ⚠️ ページレベルでサポートされているが、子サーバーコンポーネントにt関数を渡す必要あり | ✅ Nuxt/Vue SSR経由のSSR（RSCなし）                                     |
| **Tree-shaking（使用コンテンツのみ読み込み）**          | ✅ あり、Babel/SWCプラグイン経由でビルド時にコンポーネントごとに実施                                                   | ⚠️ 通常はすべて読み込み（名前空間/コード分割で改善可能）                             | ⚠️ 通常はすべて読み込み                                                                            | ❌ デフォルトではない                                          | ⚠️ 部分的                                                      | ⚠️ 部分的                                                                            | ⚠️ 部分的（コード分割/手動設定あり）                                    |
| **遅延読み込み（Lazy loading）**                        | ✅ あり、ロケールごと / 辞書ごと                                                                                       | ✅ あり（例：オンデマンドのバックエンド/名前空間）                                   | ✅ あり（ロケールバンドルの分割）                                                                  | ✅ あり（動的カタログインポート）                              | ✅ あり（ルートごと / ロケールごと）、名前空間の管理が必要     | ✅ あり（ルートごと / ロケールごと）、名前空間の管理が必要                           | ✅ あり（非同期ロケールメッセージ）                                     |
| **未使用コンテンツの削除**                              | ✅ あり、ビルド時に辞書ごとに実施                                                                                      | ❌ なし、手動の名前空間分割経由のみ                                                  | ❌ なし、宣言されたすべてのメッセージが同梱される                                                  | ✅ あり、ビルド時に未使用のキーを検出してドロップ              | ❌ なし、名前空間管理で手動管理可能                            | ❌ なし、名前空間管理で手動管理可能                                                  | ❌ なし、手動の遅延読み込み経由のみ可能                                 |
| **大規模プロジェクトの管理**                            | ✅ モジュール化を促進、デザインシステムに最適                                                                          | ⚠️ 優れたファイル規律が必要                                                          | ⚠️ 中央カタログが肥大化する可能性あり                                                              | ⚠️ 複雑になる可能性あり                                        | ✅ 設定ありのモジュール式                                      | ✅ 設定ありのモジュール式                                                            | ✅ Vue Router/Nuxt i18n設定ありのモジュール式                           |

## GitHubスター数

GitHubのスターは人気、コミュニティの信頼、長期的な価値の指標です。技術的な品質を測るものではありませんが、どれだけの開発者がプロジェクトを有用と考え、追い、採用しうるかを示し、勢いやエコシステムの成長の比較に役立ちます。

<GithubStars repositories="aymericzip/intlayer,formatjs/formatjs,i18next/react-i18next,i18next/i18next,i18next/next-i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

## コミット数

スター数は人気を示し、コミット数はプロジェクトに注がれた作業量を示します。執筆時点で Intlayer のコミット数は約 7,500 件で、ここで比較している多くのライブラリを上回り、`next-intl` や `next-i18next` の約 5 倍です。

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

> Intlayer はモノレポのため、この数には各フレームワーク向けパッケージ、CLI、ドキュメントがすべて含まれます。コミット数は品質ではなく活動量の指標として捉えてください。

## npm ダウンロード数

<NpmDownloads packages="intlayer,i18next,react-intl,@lingui/core,next-intl,vue-i18n,typesafe-i18n,@inlang/paraglide-js" period="last-6-months" />

ダウンロード数は古いソリューションに有利です。何年も前に公開されたライブラリは、当時採用した全プロジェクト、すべてのCI実行、依存するすべてのpackageから今もインストールされます。この数字は新たな選択より惰性を測っています。

AIアシスタントはこれを増幅します。`next-intl`、`i18next`、`vue-i18n`は学習コードに大量に含まれるため、代替を比較せず既定で提案し、その提案が次を呼びます。ダウンロード数ではなくベンチマークで比較してください。

## 相互運用性

`intlayer`は`react-intl`、`react-i18next`、`next-intl`、`next-i18next`、`vue-i18n`のネームスペースも管理できます。お使いのライブラリの形式でコンテンツを宣言すると、Intlayerが指定の場所にネームスペースを生成します（例：`/messages/{{locale}}/{{namespace}}.json`）。

現在のライブラリのAPIを維持するには**compat adapters**を使います。`react-i18next`、`next-intl`、`react-intl`、`vue-i18n`などと同じAPIを持ち、Intlayerの辞書で動くパッケージです。コードを書き直さず段階的に移行できます。[compat adaptersのドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)を参照してください。

- [互換アダプターのドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)

## よくある質問

<FAQ>

<Question title="JavaScriptアプリを国際化するための異なるソリューションにはどのようなものがありますか？">

3つの世代が共存しています。

- **ランタイムカタログライブラリ**: `i18next`、`react-i18next`、`next-i18next`、`vue-i18n`、`ngx-translate`、`svelte-i18n`。ランタイムにJSON名前空間をロードします。成熟しており、フレームワークに依存せず、型付けされておらず、ページ全体に提供されます。
- **コンパイル時メッセージライブラリ**: `Lingui`、`Paraglide`、および抽出ステップを伴う`next-intl`または`react-intl`。より良いbundle動作と部分的な型付けを提供しますが、依然として集中型カタログです。
- **コンテンツレイヤーライブラリ**: `Intlayer`。コンテンツはコンポーネントごとに宣言およびコンパイルされるため、型付け、tree shaking、編集ツール、AI翻訳はすべて同じ宣言から得られます。

</Question>
<Question title="i18nはbundleサイズにどれくらい影響しますか？">

ネームスペース方式よりずっと小さくなります。ページは描画しないカタログをダウンロードしません。サーバーレンダリングされたマークアップはサーバー側でコンテンツを解決し、コンパイラはビルド時に`useIntlayer`の呼び出しをコンポーネントが使う辞書エントリに置き換え、未使用のキーと言語を除きます。残りは[動的辞書](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/index.md)がロケールごとに分割します。一般的な代替手段と比べ、バンドルとページのサイズは最大50%削減されます。[バンドル最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)と[ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md)を参照してください。

- [動的辞書](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/index.md)
- [bundle最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)
- [ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md)

</Question>
<Question title="`i18next`、`next-intl`、または`react-i18next`からコンポーネントを書き直さずに移行できますか？">

はい、方法は2つあります。[i18next移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_i18next_to_intlayer.md)か[next-intl移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_next-intl_to_intlayer.md)でコンテンツを段階的に移行するか、現在のAPIを維持します。[compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)は`i18next`、`react-i18next`、`next-intl`、`next-i18next`、`react-intl`、`use-intl`、`vue-i18n`、`Lingui`と同じAPIで、Intlayerの辞書で動きます。変わるのはimportだけで、コンポーネントのコードは変わりません。

- [i18next移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_i18next_to_intlayer.md)
- [next-intl移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_next-intl_to_intlayer.md)
- [互換アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)

</Question>
<Question title="既存のJSON翻訳ファイルを保持できますか？">

はい。[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)で指定します。例：`content: { format: "i18next", content: "/messages/{{locale}}/{{key}}.json" }`。ファイルは引き続き信頼できる唯一の情報源で、翻訳はそこに書き戻されます。gettextの`.po`カタログも同様に使え、[ロケール別ファイル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/per_locale_file.md)を使えば全ロケールを1ファイルにまとめず言語ごとに分割できます。[sync JSONプラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md)と[sync POプラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-po.md)はv10でも動作しますが非推奨で、今後のバージョンで削除されます。

- [コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)
- [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md)
- [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-po.md)
- [ロケールごとのファイル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/per_locale_file.md)

</Question>
<Question title="コンテンツをキーごとに移動する必要がありますか？">

いいえ。`npx intlayer extract`がソースファイルのユーザー向け文字列を、それぞれの隣の`.content`ファイルに抽出します。文字列を手でコピーせず、diffを確認するだけです。[extractコマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)を参照してください。

- [extractコマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)

完全に自動化するには、[Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)がJSX、TSX、Vue、Svelteに対してビルド時に同じ処理を行い、変更のたびに辞書を再生成します。保守するキーはありません。静的解析に基づくため、実行時にしか存在しない文字列は対象外で、ユーザー向けテキストとアプリのロジックを区別する注釈がいくつか必要です。

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)

</Question>
<Question title="利用可能なエディターおよびAIエージェントツールにはどのようなものがありますか？">

5つのツールがあり、すべてオプションです。

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)**: `useIntlayer`キーからそれを宣言するコンテンツファイルにジャンプしたり、コンポーネントからコンテンツを抽出したり、コマンドパレットまたは専用のIntlayerタブからビルド、フィル、テスト、プッシュ、プルを実行したりできます。
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)**: LSPをサポートする任意のエディターで同様の認識機能を提供します。定義へのジャンプ、すべての参照の検索、翻訳された値のホバープレビュー、キーとフィールドのオートコンプリート、およびキーがどこにも宣言されていない場合の警告が含まれます。また、`i18next`、`react-i18next`、`next-intl`、`use-intl`の呼び出しも解決するため、移行中に役立ちます。
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)**: IntlayerのドキュメントとCLIをCursor、VS Code、Claude Desktop、Claude Code、ChatGPTに公開します。これにより、アシスタントは推測ではなく現在のドキュメントから回答し、`intlayer fill`などのコマンドを自分で実行できます。
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)**: `intlayer-config`、`intlayer-cli`、`intlayer-content`などの特化されたスキルと、フレームワークごとのスキルがあり、エージェントにルーティング設定とコンテンツノードタイプを教えます。
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/eslint.md)**: `no-raw-text`はハードコードされた文字列にフラグを立て、静的辞書キーと未使用コンテンツに対する追加のルールを提供します。

</Question>
<Question title="Intlayerはnext-intlとどう違いますか？">

`next-intl`はNext.js向けのメッセージレイヤーで、ロケールごとのJSONファイルを`useTranslations`で読みます。Intlayerはコンテンツレイヤーです。宣言はコンポーネントの隣に置かれ、宣言そのものから型付けされ、コンポーネント単位でコンパイルされるため、ページは描画する分だけを配信します。さらに`next-intl`では自分で用意する部分、つまりAI翻訳、ビジュアルエディタ、Intlayer Studio、CIでの翻訳漏れチェックもカバーします。`next-intl`のAPIを維持するには[compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)を使います。

- [互換アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)

</Question>
<Question title="Intlayerはi18nextおよびreact-i18nextとどう違いますか？">

`i18next`は文字列キーを実行時にネームスペースから解決します。名前を変えた、または誤記したキーは黙って失敗し、ページが触れるネームスペースは丸ごとダウンロードされます。Intlayerはビルド時に生成された型に対してコンテンツを解決するため、誤ったキーはコンパイルエラーになり、描画されるエントリだけがバンドルに入ります。`i18next`はプラグインエコシステムが大きく実績も長い一方、Intlayerには型付け、バンドルサイズ、編集と自動化のツールがあります。[i18next移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_i18next_to_intlayer.md)か[compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)を参照してください。

- [i18next移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_i18next_to_intlayer.md)
- [互換アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)

</Question>
<Question title="Intlayerは他の代替手段よりも高速または軽量ですか？">

バンドルとページのサイズでは、はい。ネームスペース方式より最大50%小さくなります。[ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md)は[Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/nextjs.md)、[TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/tanstack.md)、[Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/vue.md)、[Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/svelte.md)などフレームワークごとの手法と数値を公開しているので、再現できます。

- [ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/nextjs.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/tanstack.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/vue.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/svelte.md)

</Question>
<Question title="既存のアプリを移行する価値はありますか？">

今の課題次第です。バンドルサイズ、気づかれない翻訳漏れ、開発者がいないと作業できない翻訳者が問題なら、移行は見合います。カタログが小さく安定しているなら効果は小さめです。書き直しは不要です。[compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)がAPIを維持し、[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)が両レイヤー共存中もJSONファイルを唯一の情報源に保ちます（[sync JSONプラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md)はv10で非推奨）。

- [コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)
- [互換アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)
- [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md)

</Question>
<Question title="Intlayerが他のi18nライブラリにはない機能は何ですか？">

[Markdown content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/markdown.md)、[外部ソースからフェッチされたコンテンツ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)、ファイルコンテンツのロード、[ライブコンテンツ更新](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/live.md)、[ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)、[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)、既存のコンポーネントからコンテンツを抽出する[コンパイラ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)、A/Bテスト用の[コンテンツバリアント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/variants.md)、コンテンツ露出に関する[アナリティクス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/analytics.md)、[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)、[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)および[エージェントスキル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)。

- [Markdown content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/markdown.md)
- [外部ソースからフェッチされたコンテンツ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)
- [ライブコンテンツ更新](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/live.md)
- [ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)
- [コンパイラ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)
- [コンテンツバリアント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/variants.md)
- [アナリティクス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/analytics.md)
- [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)
- [エージェントスキル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)

</Question>
<Question title="Intlayerを翻訳マネージャーとしてのみ使用し、現在のライブラリを保持できますか？">

はい。Intlayerは、現在のライブラリが期待する形式と場所（例：`/messages/{locale}/{namespace}.json`）で名前空間を生成できます。これにより、アプリケーションコードが既存のi18nライブラリを使い続ける間も、AI翻訳、エディター、CIチェックを利用できます。

</Question>
<Question title="Intlayerは無料でオープンソースですか？">

はい、Apache 2.0 licenseの下で、商用利用も含まれます。ホスト型Studioはオプションの有料サービスですが、[セルフホスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)することも可能です。

- [セルフホスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)

</Question>

</FAQ>
