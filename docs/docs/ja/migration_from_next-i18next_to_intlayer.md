---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "next-i18next から Intlayer への移行"
description: "Next.js アプリを next-i18next から Intlayer へ段階的に移行。まず @intlayer/next-i18next アダプターで何も壊さずに始めます。"
keywords:
  - next-i18next
  - react-i18next
  - i18next
  - intlayer
  - 移行
  - 国際化
  - i18n
  - Next.js
  - React
  - JavaScript
slugs:
  - doc
  - migration
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`syncJSON` / `syncPO` プラグインの代わりにコンテンツルールでメッセージファイルを読み込む"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# next-i18nextからIntlayerへの移行

## なぜnext-i18nextからIntlayerに移行するのか？

<AccordionGroup>
<Accordion header="バンドルサイズ">

JSONファイル全体ではなく、各ページに必要なコンテンツだけを読み込みます。静的なNext.jsビルドでは、`next-intlayer`ライブラリはgzipで**5.2 KiB**、`next-i18next`は21.3 KiBです（[ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/nextjs.md)）。

![静的なNext.jsビルドにおけるgzip後のライブラリサイズ: next-intlayer 5.2 KiB、lingui 12.2、next-intl 13.2、next-i18next 21.3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="メンテナンス性">

コンテンツをスコープ化すると、大規模アプリの**保守が容易になります**。コンテンツのcodebase全体を見直さずに、機能フォルダを複製または削除できます。Intlayerは**完全に型付け**されており、コンテンツの正確性も保てます。

Intlayerはi18nエコシステムで**最も活発に開発**されています。迅速な修正、定期的な新しいフレームワークアダプター、本番環境のフィードバックで磨かれるコアAPIがあります。

</Accordion>
<Accordion header="AIエージェント">

コンテンツのコロケーションにより、LLMが必要とする**コンテキストが減ります**。不足している翻訳を検査する**CLI**、**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)**、**[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)**、**[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)**も、AIエージェントを使った開発体験を向上させます。

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)

</Accordion>
<Accordion header="自動化">

自前の AI プロバイダーの API 利用料で、お好みのLLMを使用してCI/CDパイプライン内で翻訳を自動化できます。Intlayerは、コンテンツ抽出を自動化するための**コンパイラ**や、**バックグラウンド翻訳**を支援する[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)も提供しています。

- [ウェブプラットフォーム](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

</Accordion>
<Accordion header="パフォーマンス">

コンポーネントに巨大なJSONファイルを接続すると、パフォーマンスやレンダリング性能や反応性の低下が発生する可能性があります。Intlayerはビルド時にコンテンツのロードを最適化します。

</Accordion>
<Accordion header="非開発者とのスケーラビリティ">

**セルフホスト型の[ビジュアルエディタ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)**と**[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)**により、翻訳者、コピーライター、チームメンバーが多言語コンテンツを**リアルタイム**で管理できます。コンテンツはローカル、リモート、またはその両方に保存できます。

- [ビジュアルエディタ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> これらのライブラリがどのように生まれたのかを知るには、JavaScript i18n の歴史をご覧ください。

- [JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)

## 移行戦略

`next-i18next`は裏側で`react-i18next`と`i18next`をラップしているため、Intlayerへ移行するための互いに補完する2つの戦略があります：

1. **互換性アダプター（既存のアプリに推奨）**：`@intlayer/next-i18next`、`@intlayer/react-i18next`、および`@intlayer/i18next`をインストールします。これらのパッケージはそれらと**全く同じAPI**を公開しますが、すべての翻訳作業をIntlayerに委譲します。`useTranslation`、`appWithTranslation`、`serverSideTranslations`、およびNext.jsのページルーティングに対する既存の呼び出しはそのまま保持されます。変更するのは初期化のみです。

2. **完全移行**：徐々に`next-i18next`のAPIをネイティブのIntlayerフック（`useIntlayer`）に置き換え、コンポーネントと一緒に`.content.ts`ファイル内にコンテンツを同一ディレクトリに配置（Co-location）します。

このガイドでは、まず**戦略1**（ドロップイン互換性アダプター）について解説し、その後オプションである完全移行について説明します。

## 目次

<TOC/>

## クイック移行

以下の手順は、ページやコンポーネントのコードを変更せずに、既存のNext.js Pages RouterアプリをIntlayer上で実行するために必要な最小限のステップです。

<Steps>
<Step number={1} title="`intlayer init` によるクイックセットアップ">

プロジェクトのルートで `init` コマンドを実行します：

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

`next-i18next` を検出し、コンポーネントを変更せずにその背後へ Intlayer を接続します：

- Intlayer と `@intlayer/next-i18next`、`@intlayer/react-i18next`、`@intlayer/i18next` アダプターをインストールする
- `next-i18next` を `devDependencies` に移動する（バンドル内ではアダプタがその代わりになるため）
- 既存のメッセージファイルを指す[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)を含む `intlayer.config.ts` を作成する
- `next.config.ts` をアダプタのプラグインでラップする
- ルート、プロバイダー、レイアウトには手を加えない

`--interactive` を付けると、オプションのツールも追加できます：AI 翻訳、GitHub Actions ワークフロー、エージェント用 skills、MCP サーバー、VS Code 拡張機能、Studio。

> AI エージェントや CI ジョブはプロンプトに回答できません。`--interactive` を付けずに `npx intlayer init` を実行してください。

設定済みの項目はスキップされるため、何度実行しても安全です。すべてのオプションとサブコマンドは [`init` コマンドのリファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/init.md) を参照してください。

- [`init` コマンドのリファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/init.md)

`init` を実行した場合、ステップ 2 から 4 は完了しています。生成されたファイルを確認すれば、クイック移行は完了です。

</Step>
<Step number={2} title="Intlayer パッケージのインストール">

Intlayerのコアパッケージと互換性アダプターをインストールします：

```bash packageManager="npm"
npm install intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

> `next-i18next`、`react-i18next`、`i18next`はインストールしたままにしてください。アダプターはこれらをpeer dependencyとして宣言し、その型を使用します（`devDependencies`で十分です）。

</Step>
<Step number={3} title="Intlayerの設定">

`intlayer init` コマンドは初期の `intlayer.config.ts` を作成します。既存のロケールに合わせて更新し、コンテンツルールを `next-i18next` のメッセージファイル（通常は `public/locales` 内）に向けてください：

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // 既存のすべてのロケールをここに追加します
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // i18nextのプレースホルダー構文 {{name}} に一致させます
      format: "i18next",
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> **`content`** は、プロジェクトのルートからのパスで、ロケールと namespace（`key`）をその JSON ファイルに対応付けます。Intlayer は開発中にこれらのファイルを監視します。`format: 'i18next'` オプションにより、`next-i18next` のプレースホルダーが正しくパースされます。

</Step>
<Step number={4} title="Next.js設定の更新">

既存の`next.config.ts`（または`.js`）を`@intlayer/next-i18next/plugin`の`createNextI18nPlugin`でラップします。このラッパーは`withIntlayer`を合成**しつつ**、`next-i18next` / `react-i18next` / `i18next` → `@intlayer/*`のエイリアスを注入するため、既存の`import { useTranslation } from 'next-i18next'`がビルド時に透過的にリダイレクトされます。ソースファイルの変更は不要です。

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";
// Pages Router: ロケールのルーティングを担う組み込みのi18nブロックは残します
import { i18n } from "./next-i18next.config";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = { i18n };

export default withIntlayer(nextConfig);
```

> **`next.config.ts`が`i18n`ブロックをインポートしている間は、`next-i18next.config.js`を残してください。** Pages Routerはこれでロケールをルーティングし、プラグインはこのファイルから`defaultNS`、`fallbackNS`、`keySeparator`、`nsSeparator`、`interpolation.escapeValue`を読み込みます。辞書の読み込みに設定は不要です。Intlayerはすべての辞書を**ビルド時**にコンパイルします。
>
> 通常の`next-intlayer/server`の`withIntlayer`を使用したい場合は、辞書はコンパイルされますがエイリアスは追加され**ません**、その場合、インポートを手動で`@intlayer/*`に変更する必要があります（ステップ5を参照）。

</Step>

</Steps>

これでクイック移行は完了です。Next.jsアプリは、`useTranslation`、`serverSideTranslations`、および`appWithTranslation`へのすべての呼び出しを保持したまま、Intlayer上で動作するようになります。

> **翻訳キーの型付け。** 辞書がコンパイルされたら、`@intlayer/next-i18next`から`useTranslation`、`@intlayer/i18next`からi18nextインスタンス（`getFixedT`用）をインポートしてください（ステップ5を参照）。コンテンツに基づいて型付けされ、IDEがキーを補完し、無効なパスはビルド時のTypeScriptエラーになります。変更していない`next-i18next` / `react-i18next` / `i18next`のインポートは、元のライブラリの型のままです。ほかの設定は不要です。
>
> ```tsx
> // Pages Router、'about' は登録済みの辞書のキーです
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ オートコンプリート
> t("does.not.exist"); // ✗ TypeScript エラー
>
> // getStaticProps / getServerSideProps (i18next インスタンス)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ 型付け済み
> ```

## 完全移行

以下のステップはオプションであり、段階的に行うことができます。これにより、ビジュアルエディタ、Intlayer Studio、型付けされたコンテンツファイル、AIを利用した翻訳自動化など、Intlayerの全機能が解放されます。

<Steps>
<Step number={5} title="インポートの明示的な変更（オプション）" isOptional={true}>

Intlayerプラグインは既にバンドラレベルでのエイリアス化を処理しています。ソースファイル内で依存関係を明示的にしたい場合は、手動でインポート名を変更できます：

| 変更前                                                                         | 変更後                                                            |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |
| `import { useTranslation } from 'react-i18next'`                               | `import { useTranslation } from '@intlayer/react-i18next'`        |

これらは**ドロップインの置き換え**であり、呼び出しシグネチャ、引数、または戻り値の型を変更する必要はありません。

</Step>
<Step number={6} title="AIを利用した翻訳自動化の有効化" isOptional={true}>

Intlayerが設定されたら、CLIを使用して不足している翻訳を自動入力することができます：

```bash packageManager="npm"
# 不足している翻訳をテスト（CIに追加）
npx intlayer test

# 不足している翻訳をAIで埋める
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

AI設定を`intlayer.config.ts`に追加します：

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    apiKey: process.env.OPENAI_API_KEY,
    provider: "openai",
    model: "gpt-5.6-terra",
  },
  content: [
    {
      format: "i18next",
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> 利用可能なすべてのオプションについては、[Intlayer CLIドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)を確認してください。

- [Intlayer CLIドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)

</Step>

</Steps>

## 移行後に削除できるもの

互換性アダプターが導入されると、以下の`next-i18next`のボイラープレートコードは削除できます：

| ファイル / パターン                        | 不要になる理由                                                                                                                                       |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `next-i18next.config.js`                   | 辞書の読み込みは`intlayer.config.ts`に移ります。`i18n`ルーティングブロックや`fallbackNS`などのランタイムオプションのためにファイルは残してください。 |
| `package.json`内の`next-i18next`           | `devDependencies`に移動します。バンドル内では`@intlayer/next-i18next`が置き換わりますが、peer dependencyとして引き続き宣言されています。             |
| JSON言語バンドル (`public/locales/*.json`) | JSON バンドルが必要なのは、コンテンツルールがそれを読み込んでいる間だけです。`.content.ts` ファイルに移行したら、JSON フォルダーは削除できます。     |

さらに、Intlayerはcodebase内の**すべての`.content.ts`と`.content.json`ファイルを検出**します（`node_modules`とビルド出力を除くプロジェクト内のどこでも）。`my-component.content.ts`を`MyComponent.tsx`の隣に置けば、ビルド時に認識されます。設定、インポート、登録、中央のインデックスは不要です。

## TypeScriptの設定

Intlayerはモジュール拡張を使用して、翻訳キーに対する完全なTypeScriptのIntelliSense（自動補完）を提供します。`tsconfig.json`に自動生成された型が含まれていることを確認してください：

```json5 fileName="tsconfig.json"
{
  // ... 既存のTypeScript設定
  "include": [
    // ... 既存のTypeScript設定
    ".intlayer/**/*.ts", // 自動生成された型を含める
  ],
}
```

## Git設定

Intlayerによって生成されたディレクトリを`.gitignore`に追加します：

```plaintext fileName=".gitignore"
# Intlayer生成ファイルを無視
.intlayer
```

## よくある質問

<FAQ>

<Question title="App Router に移行せずに next-i18next から移行できますか？">

はい。Pages Router、`getStaticProps`、`appWithTranslation` をそのまま維持し、`next.config.ts` を `createNextI18nPlugin()` で包みます。Next.js 組み込みの `i18n` ブロックが引き続きルーティングするため、ロケールの URL は変わりません。App Router への移行は別のプロジェクトとして後で計画できます。

</Question>

<Question title="next-i18next から移行した後も serverSideTranslations は必要ですか？">

呼び出しはそのままで構いません。アダプター版は JSON ファイルを読み込まず、`appWithTranslation` が期待する形の props を返し、設定の上書きを渡した場合はそれを適用します。開発時には、Intlayer ではこの呼び出しが不要であることをログに出力します。新しいページは辞書の取得にこれを必要としません。

</Question>

<Question title="Intlayer に移行した後も next-i18next.config.js は機能しますか？">

一部は機能します。プラグインはそこから `defaultNS`、`fallbackNS`、`keySeparator`、`nsSeparator`、`interpolation.escapeValue` を読み取り、Pages Router は引き続き `i18n` ブロックを使います。メッセージの読み込みは `intlayer.config.ts` に移るため、そこで同じロケールを宣言し、content rule で `public/locales` を指定してください。

</Question>

</FAQ>

## さらに詳しく

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)
- [Next.js (Pages Router)とIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_page_router.md)
