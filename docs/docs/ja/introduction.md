---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 10
title: "Intlayer を始める：あらゆるフレームワークの i18n"
description: "Next.js、React、Vue、Svelte、Angular、AstroのアプリやNode.jsバックエンドをIntlayerで多言語化できます。コードの書き方を確認して、お使いのフレームワークのガイドを開いてください。"
keywords:
  - はじめに
  - 始め方
  - Intlayer
  - アプリケーション
  - パッケージ
slugs:
  - doc
  - get-started
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Init history"
author: aymericzip
---

# ドキュメント

ここでは、Next.js、React、Vite、Express、またはその他のJavaScript環境を使用しているかどうかにかかわらず、国際化（i18n）のすべてのニーズに合わせてIntlayerを統合、構成、およびマスターするために必要なすべてを見つけることができます。

## はじめに

### Intlayerとは何ですか？

Intlayerは、JavaScriptとTypeScriptアプリ向けのオープンソースの国際化（i18n）ライブラリです。コンポーネントのテキストを隣のファイルに全言語分宣言し、1つのフックで読み込みます。

Intlayerには、コンテンツを簡単に編集および管理できるオプションのビジュアルエディタも用意されています。

### 使用例

![コンポーネントHome.tsxとコンテンツファイルhome.content.tsが入ったHomeフォルダ](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

```bash
.
└── components
    └── Home
        ├── home.content.ts
        └── Home.tsx
```

コンポーネントのテキストを宣言します。

```tsx fileName="src/components/Home/home.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
      ja: "こんにちは世界",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

```json fileName="src/components/Home/home.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home",
  "content": {
    "title": {
      "$t": {
        "en": "Hello World",
        "fr": "Bonjour le monde",
        "es": "Hola Mundo",
        "ja": "こんにちは世界"
      }
    }
  }
}
```

次に、`useIntlayer`で読み込みます。

```tsx fileName="src/components/Home/Home.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const Home: FC = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

Intlayerはビルド時にコンテンツファイルを型付きの辞書にコンパイルするため、エディタで各フィールドが補完されます。詳しくは[Intlayerの仕組み](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/how_works_intlayer.md)をご覧ください。

### なぜ他の選択肢よりもIntlayerなのか？

`next-intl`や`i18next`と比較して、Intlayerには次の最適化が組み込まれています：

<AccordionGroup>
<Accordion header="バンドルサイズ">

巨大なJSONファイルをページに読み込む代わりに、必要なコンテンツのみを読み込みます。Intlayerは**バンドルとページのサイズを最大50%削減**するのに役立ちます。

![Next.jsでのライブラリサイズ（gzip）：next-intlayerは5.2 KiB、linguiは12.2、next-intlは13.2、next-i18nextは21.3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="保守性">

アプリケーションのコンテンツのスコープを限定することは、大規模なアプリケーションの**保守を容易にします**。コンテンツのコードベース全体を確認するという認知的負荷をかけることなく、単一の機能フォルダを複製または削除できます。さらに、Intlayerはコンテンツの正確性を確保するために**完全な型安全性（fully typed）**されています。

</Accordion>
<Accordion header="AIエージェント">

コンテンツをコンポーネントと同一ディレクトリに配置（Co-location）することで、大規模言語モデル（LLM）によって**必要なコンテキストを減らします**。Intlayerには、不足している翻訳をテストするための**CLI**、**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)**、**[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)**、および**[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)**などの一連のツールも付属しており、AIエージェント向けのデベロッパーエクスペリエンス（DX）をさらにスムーズにします。

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)

</Accordion>
<Accordion header="自動化">

CI/CDパイプラインでの翻訳に、自前の AI プロバイダーの API 利用料でお好みのLLMを使用して自動化を利用できます。Intlayerはまた、コンテンツ抽出を自動化するための**コンパイラー**や、**バックグラウンド翻訳**を支援する[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)を提供します。

- [ウェブプラットフォーム](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

![npx intlayer fillコマンドがタイトルを英語、フランス語、スペイン語に翻訳する様子](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

</Accordion>
<Accordion header="パフォーマンス">

巨大なJSONファイルをコンポーネントに接続すると、パフォーマンスやレンダリング性能や反応性の低下が発生する可能性があります。Intlayerはビルド時にコンテンツの読み込みを最適化します。

</Accordion>
<Accordion header="開発者以外とのスケール">

Intlayerは単なるi18nソリューションではありません。**セルフホスト可能な[ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)**や**[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)**を提供し、多言語コンテンツを**リアルタイム**で管理するのに役立ち、翻訳者、コピーライター、その他のチームメンバーとのコラボレーションをシームレスにします。コンテンツはローカルおよび/またはリモートに保存できます。

- [ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

![ビジュアルエディタ：アプリ上で選択したテキストと、サイドパネルに表示された英語、フランス語、スペイン語の値](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## 主な機能

| やりたいこと                                          | 使うもの                                                                                                                                                                                      |
| :---------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 翻訳者がアプリ上で直接テキストを編集できるようにする  | [ビジュアルエディタ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)                                                                                 |
| 再デプロイせずにコンテンツを変更する                  | [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)                                                                                           |
| 好きなLLMで不足しているコンテンツを翻訳する           | [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/fill.md)                                                                                              |
| 不足している翻訳をローカルやCIで見つける              | [`npx intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/testing.md)                                                                                               |
| 既存のコンポーネントからテキストを抽出する            | [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md), [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md) |
| `i18next`、`next-intl`、`vue-i18n`のAPIをそのまま使う | [互換アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)                                                                                               |
| IDEでコンテンツファイルに移動し、翻訳をプレビューする | [VS Code拡張機能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)            |
| AIエージェントにドキュメントとコマンドを渡す          | [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md), [エージェントスキル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)       |
| ハードコードされたテキストを検出する                  | [ESLintプラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/eslint.md)                                                                                                   |
| ロケールとルーティングを設定する、コマンドを調べる    | [設定](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md), [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)                     |

## コアコンセプト

### 辞書

コードの近くに多言語コンテンツを整理し、すべてを一貫性があり保守可能に保ちます。

- [始め方](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)
- [翻訳](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/translation.md)
- [複数形](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/plurial.md)
- [選択 (Select)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/select.md)
- [列挙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/enumeration.md)
- [条件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/condition.md)
- [性別](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/gender.md)
- [挿入](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/insertion.md)
- [ファイル埋め込み](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/file.md)
- [ネスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/nesting.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/markdown.md)
- [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/html.md)
- [関数フェッチ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/function_fetching.md)
- [スキーマ検証](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/schema.md)

### 環境と統合

各ガイドでは、インストールから多言語アプリが動くまでを説明します。

#### Next.js

- [Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_16.md)
- [Next.js 15](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_15.md)
- [Next.js 14 (App Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_14.md)
- [Next.js Page Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_page_router.md)
- [vinext](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vinext.md)
- [next-intl と Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/intlayer_with_next-intl.md)
- [next-i18next と Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/intlayer_with_next-i18next.md)

#### React

- [Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_tanstack.md)
- [React Router v7](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_react_router_v7.md)
- [Create React App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_create_react_app.md)
- [React Native + Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_react_native+expo.md)
- [Lynx + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_lynx+react.md)

#### Vue, Svelte, Angular, Solid

- [Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nuxt.md)
- [Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+svelte.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_svelte_kit.md)
- [Angular 22](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_angular_21.md)
- [Angular 19](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_angular_19.md)
- [Analog](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_analog.md)
- [Vite + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+solid.md)
- [SolidStart](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_solid_start.md)
- [TanStack Start + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_tanstack+solid.md)

#### Astro

- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_astro.md)
- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_astro_svelte.md)
- [Astro + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_astro_solid.md)
- [Astro + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_astro_preact.md)
- [Astro + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_astro_lit.md)

#### その他のフロントエンド構成

- [Remix 3](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_remix_3.md)
- [Vite + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+preact.md)
- [Vite + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+lit.md)
- [Vite + Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+vanilla.md)
- [Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vanilla.md)
- [htmx](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_htmx.md)
- [Storybook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_storybook.md)

#### バックエンド

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_express.md)
- [NestJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nestjs.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_hono.md)
- [AdonisJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_adonisjs.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_elysia.md)

## 貢献とフィードバック

間違いや足りないガイドを見つけたら、[GitHub](https://github.com/aymericzip/intlayer)でissueまたはプルリクエストを作成してください。

## よくある質問

<FAQ>

<Question title="Intlayerは何に使われますか？">

Intlayerは、JavaScriptおよびTypeScriptアプリケーション向けの国際化（i18n）ライブラリです。コンポーネントのコンテンツを`.content.ts`ファイルでそのコンポーネントの隣に宣言すると、Intlayerはビルド時にそれらの宣言を型付き辞書にコンパイルし、コンポーネントは`useIntlayer`などのhookを通じてそれらを読み込みます。翻訳、複数形ルール、性別、Markdown、ロケール対応ルーティング、SEOメタデータ、AI支援翻訳、および非開発者向けのビジュアルエディタをカバーしています。

</Question>
<Question title="i18nはバンドルサイズにどの程度追加されますか？">

Next.jsでは、ライブラリのサイズはgzipで5.2 KBです。`next-intl`は13.2 KB、`next-i18next`は21.3 KBです（[Next.jsベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/nextjs.md)）。残りはアプリ自身のテキストです。[動的辞書](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/index.md)で1言語ずつ読み込み、`purge`オプションで未使用のフィールドを削除できます（[バンドル最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)）。

- [Dynamic dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/index.md)
- [bundle optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md)

</Question>
<Question title="`i18next`、`next-intl`、または`react-i18next`からコンポーネントを書き直さずに移行できますか？">

はい。[互換アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)は`i18next`、`react-i18next`、`next-i18next`、`next-intl`、`use-intl`、`react-intl`、`vue-i18n`、`Lingui`と同じAPIを提供し、Intlayerの辞書を読み込みます。コンポーネントはそのままです。`useIntlayer`へ段階的に移行する場合は、[移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration.md)に従ってください。

- [i18next migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_i18next_to_intlayer.md)
- [next-intl migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_next-intl_to_intlayer.md)
- [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)

</Question>
<Question title="既存のJSON翻訳ファイルを保持できますか？">

はい。[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)でJSONやgettext POファイルを指定すると、Intlayerがそのファイルを直接読み書きします。v9では[sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md)と[sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-po.md)プラグインを使用してください。`.content`ファイルも[言語ごと](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/per_locale_file.md)に分割できます。

- [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md)
- [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-po.md)
- [per locale files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/per_locale_file.md)

</Question>
<Question title="コンテンツをキーごとに移動する必要がありますか？">

いいえ。[`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)がコンポーネントからテキストを抽出し、それぞれの隣に`.content`ファイルを書き出します。

- [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)

[コンパイラー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)は同じことをビルドのたびに行います。APIのメッセージなど、実行時にしか存在しないテキストは引き続き宣言が必要です。

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)

</Question>
<Question title="どのようなエディタとAIエージェントツールが利用可能ですか？">

5つあり、すべてオプションです：

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)**: `useIntlayer`キーからそれを宣言するコンテンツファイルにジャンプし、コンポーネントからコンテンツを抽出し、コマンドパレットまたは専用のIntlayerタブからビルド、fill、test、push、pullを実行します。
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)**: LSPを話す任意のエディタで同じ認識を提供し、定義へのジャンプ、すべての参照を検索、翻訳値のホバープレビュー、キーとフィールドのオートコンプリート、キーがどこにも宣言されていない場合の警告があります。また、`i18next`、`react-i18next`、`next-intl`、`use-intl`呼び出しも解決し、移行中に役立ちます。
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)**: IntlayerドキュメントとCLIをCursor、VS Code、Claude Desktop、Claude Code、ChatGPTに公開するため、アシスタントは推測する代わりに現在のドキュメントから回答でき、`intlayer fill`などのコマンドを自分で実行できます。
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)**: `intlayer-config`、`intlayer-cli`、`intlayer-content`などの焦点を絞ったスキル、およびフレームワークごとに1つのスキルがあり、エージェントにルーティング設定とコンテンツノードタイプを教えます。
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/eslint.md)**: `no-raw-text`はハードコードされた文字列にフラグを立て、静的辞書キーと未使用コンテンツのさらなるルールがあります。

</Question>
<Question title="JavaScriptアプリを国際化するために利用可能なさまざまなソリューションは何ですか？">

このフィールドは3つの世代に分かれています：

- **Runtime catalog libraries**: `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate`。成熟しているが、デフォルトでは型がなく、namespace全体が読み込まれる。
- **Compile time message libraries**: `Lingui`, `Paraglide`, `react-intl`, `next-intl`。バンドルは軽く、ある程度型も付くが、カタログは中央集約のまま。`next-intl`には抽出ステップが必要。
- **Content layer libraries**: `Intlayer`。型、ツリーシェイキング、編集ツールが同じコンテンツファイルを使う。

詳細な比較については[why Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/interest_of_intlayer.md)を参照し、測定されたバンドルとパフォーマンス数については[benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md)を参照してください。

- [why Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/interest_of_intlayer.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md)

</Question>
<Question title="Intlayerはどのフレームワークをサポートしていますか？">

React、Next.js、Vite、TanStack Start、React Router、Remix、Vue、Nuxt、Svelte、SvelteKit、Angular、Solid、Preact、Lit、Astro（すべてのislandフレームワーク付き）、React Native（Expo付き）、Lynx、およびサーバー上ではExpress、Fastify、NestJS、Hono、Elysia、AdonisJS。各フレームワークは[environments](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/introduction.md)の下に独自のガイドがあります。

- [environments](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/introduction.md)

</Question>
<Question title="コンテンツを中央のJSONファイルではなくコンポーネントの隣に宣言するのはなぜですか？">

理由は3つあります。ページは名前空間全体ではなく、コンポーネントがレンダリングするエントリのみを配布するため、バンドルが小さくなります。機能フォルダはまるごとコピーや削除ができ、共有カタログに孤立したキーが残りません。また、コンポーネントを編集するAIエージェントは、同じフォルダでそのコンテンツを見つけられます。[how Intlayer works](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/how_works_intlayer.md)を参照してください。

- [how Intlayer works](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/how_works_intlayer.md)

</Question>
<Question title="AIでアプリを自動的に翻訳するにはどうすればよいですか？">

[`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/fill.md)を実行します。自分のAIプロバイダーとAPIキーで、不足しているコンテンツを翻訳します。[CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/CI_CD.md)では、`--git-diff`を付けるとブランチで変更された部分だけを翻訳します。

- [fill command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/fill.md)
- [CI/CD integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/CI_CD.md)

</Question>
<Question title="欠落している翻訳を見つけるにはどうすればよいですか？">

`npx intlayer test`を実行してください。宣言されたロケールがコンテンツを欠いている場合は失敗するため、翻訳されていない文字列は本番環境に到達しません。[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)は同じエラーをインラインで表示し、[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/eslint.md)は`no-raw-text`ルールでハードコードされた文字列にフラグを立てます。[testing your content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/testing.md)を参照してください。

- [VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)
- [ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/eslint.md)
- [testing your content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/testing.md)

</Question>
<Question title="ロケールをURLに入れる必要がありますか？">

いいえ。`routing.mode`には`"prefix-no-default"`（デフォルト：`/about`と`/fr/about`）、`"prefix-all"`、`"no-prefix"`、`"search-params"`を指定できます。言語ごとに[専用のドメイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/custom_domains.md)を割り当てることもできます。どの場合も、`getMultilingualUrls`が`hreflang`リンクを生成します。[設定](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)をご覧ください。

- [configuration reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)

</Question>
<Question title="翻訳者とコンテンツエディタはコードに触れずに作業できますか？">

[ビジュアルエディタ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)では、実行中のアプリのテキストをクリックして編集すると、変更がコンテンツファイルに書き込まれます。[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)ではコードの外でコンテンツを管理し、[Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/live-sync.md)がデプロイなしでアプリを更新します。

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)
- [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/live.md)

</Question>
<Question title="Intlayer は無料でオープンソースですか？">

はい。Apache 2.0ライセンスで、商用プロジェクトでも利用できます。対象はライブラリ、CLI、コンパイラー、ビジュアルエディタです。ホスト版のIntlayer Studioは任意の有料サービスで、[セルフホスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)もできます。

- [セルフホスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)

</Question>

</FAQ>
