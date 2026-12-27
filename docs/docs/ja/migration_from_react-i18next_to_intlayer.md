---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "react-i18next から Intlayer への移行"
description: "React や Next.js のアプリを react-i18next から Intlayer へ段階的に移行。まず互換アダプターで何も壊さずに始めます。"
keywords:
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
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`syncJSON` / `syncPO` プラグインの代わりにコンテンツルールでメッセージファイルを読み込む"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# react-i18next / i18nextからIntlayerへの移行

## なぜreact-i18next / i18nextからIntlayerに移行するのか？

<AccordionGroup>
<Accordion header="バンドルサイズ">

JSONファイル全体ではなく、各ページに必要なコンテンツだけを読み込みます。静的なTanStack Start（React）ビルドでは、`react-intlayer`ライブラリはgzipで**4.8 KiB**、`react-i18next`は20.0 KiBです（[ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/tanstack.md)）。

![TanStack Start（React）でのライブラリサイズ（gzip）：react-intlayer は 4.8 KiB、lingui は 3.7、use-intl は 13.0、react-i18next は 20.0](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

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

`react-i18next` / `i18next`からIntlayerに移行するための、互いに補完する2つの戦略があります：

1. **互換性アダプター（既存のアプリに推奨）**：`@intlayer/react-i18next`（Reactコンポーネント用）および/または`@intlayer/i18next`（コア`i18n`インスタンス用）をインストールします。これらのパッケージは`react-i18next` / `i18next`と**全く同じAPI**を公開しますが、すべての翻訳作業をIntlayerに委譲します。`useTranslation`、`Trans`、`withTranslation`、`i18next.t()`への既存の呼び出しはそのまま保持されます。変更するのはインポートパスのみです。

2. **完全移行**：徐々に`react-i18next`のAPIをネイティブのIntlayerフック（`useIntlayer`、`IntlayerProvider`）に置き換え、コンポーネントと一緒に`.content.ts`ファイル内にコンテンツを同一ディレクトリに配置（Co-location）します。

このガイドでは、まず**戦略1**（ドロップイン互換性アダプター）について解説し、その後オプションである完全移行について説明します。

## 目次

<TOC/>

## クイック移行

以下の手順は、コードを変更せずに既存の`react-i18next`アプリをIntlayer上で実行するために必要な最小限のステップです。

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

`react-i18next` を検出し、コンポーネントを変更せずにその背後へ Intlayer を接続します：

- Intlayer と `@intlayer/react-i18next`、`@intlayer/i18next` アダプターをインストールする
- `react-i18next` を `devDependencies` に移動する（バンドル内ではアダプタがその代わりになるため）
- 既存のメッセージファイルを指す[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)を含む `intlayer.config.ts` を作成する
- `vite.config.ts` または `next.config.ts` にアダプタのプラグインを追加する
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
npm install intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

> `react-i18next`と`i18next`はインストールしたままにしてください。アダプターはこれらをpeer dependencyとして宣言し、その型を使用します（`devDependencies`で十分です）。

</Step>
<Step number={3} title="Intlayerの設定">

`intlayer init` コマンドは初期の `intlayer.config.ts` を作成します。既存のロケールに合わせて更新し、コンテンツルールをメッセージファイルに向けてください：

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
      // react-i18nextのプレースホルダー構文 {{name}} に一致させます
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> **`content`** は、プロジェクトのルートからのパスで、ロケールをその JSON ファイルに対応付けます。Intlayer は開発中にこれらのファイルを監視します。`format: 'i18next'` オプションにより、`{{name}}` のようなプレースホルダーが正しくパースされます。

</Step>
<Step number={4} title="バンドラへのIntlayerプラグインの追加">

既存のバンドラ設定を互換性プラグインでラップします。これはコアのIntlayerプラグインを合成し、コンテンツの監視をフックアップし、最も重要なこととして**モジュールエイリアスを注入**するため、既存の`import … from 'react-i18next'`（および`'i18next'`）の呼び出しがビルド時に透過的に`@intlayer/react-i18next` / `@intlayer/i18next`にリダイレクトされます。ソースファイルの変更は不要です。

**Viteの場合：**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactI18nextVitePlugin } from "@intlayer/react-i18next/plugin";

export default defineConfig({
  plugins: [react(), reactI18nextVitePlugin()],
});
```

> `reactI18nextVitePlugin()`は`vite-intlayer`の`intlayer()`プラグインをラップし、`react-i18next` / `i18next`のエイリアスを追加します。通常の`vite-intlayer`の`intlayer()`プラグインを使用すると、辞書はコンパイルされますがエイリアスは追加され**ません**、その場合、インポートを手動で`@intlayer/*`に変更する必要があります（ステップ5を参照）。

**Next.jsの場合：**

`next-i18next`（Pages Router統合）を使用している場合は、`@intlayer/next-i18next`および`next-intlayer`をインストールします：

```bash packageManager="npm"
npm install @intlayer/next-i18next next-intlayer
```

次に、互換性プラグインを`next.config.ts`に追加します（`next-i18next` / `react-i18next` / `i18next`のエイリアスを注入します）：

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {/* オプション */};

export default withIntlayer(nextConfig);
```

> **`i18next.init()`や手動のプロバイダーのブートストラップは不要になります。** Intlayerはすべての辞書を**ビルド時**にコンパイルするため、実行時のロードステップはありません。エイリアスされたプロバイダーが初期化を処理します。

</Step>

</Steps>

これでクイック移行は完了です。アプリはすべてのインポートと`react-i18next`のAPIを保持したまま、Intlayer上で動作するようになります。

> **翻訳キーの型付け。** 辞書がコンパイルされたら、`@intlayer/react-i18next`から`useTranslation`、`@intlayer/i18next`からi18nextインスタンス（`getFixedT`用）をインポートしてください（ステップ5を参照）。コンテンツに基づいて型付けされ、IDEがキーを補完し、無効なパスはビルド時のTypeScriptエラーになります。変更していない`react-i18next` / `i18next`のインポートは、元のライブラリの型のままです。ほかの設定は不要です。
>
> ```tsx
> // 'about' は登録済みの辞書のキーです → t() は有効なパスのみを受け入れます
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ オートコンプリート
> t("does.not.exist"); // ✗ TypeScript エラー
>
> // サーバー側 (i18next インスタンス)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ 型付け済み
> ```

## 完全移行

以下のステップはオプションであり、段階的に行うことができます。これにより、ビジュアルエディタ、Intlayer Studio、型付けされたコンテンツファイル、AIを利用した翻訳自動化など、Intlayerの全機能が解放されます。

<Steps>
<Step number={5} title="インポートの明示的な変更（オプション）" isOptional={true}>

Intlayerプラグインは既にバンドラレベルでのエイリアス化を処理しています。ソースファイル内で依存関係を明示的にしたい場合は、手動でインポート名を変更できます：

| 変更前                                             | 変更後                                                       |
| -------------------------------------------------- | ------------------------------------------------------------ |
| `import { useTranslation } from 'react-i18next'`   | `import { useTranslation } from '@intlayer/react-i18next'`   |
| `import { Trans } from 'react-i18next'`            | `import { Trans } from '@intlayer/react-i18next'`            |
| `import { withTranslation } from 'react-i18next'`  | `import { withTranslation } from '@intlayer/react-i18next'`  |
| `import { I18nextProvider } from 'react-i18next'`  | `import { I18nextProvider } from '@intlayer/react-i18next'`  |
| `import { initReactI18next } from 'react-i18next'` | `import { initReactI18next } from '@intlayer/react-i18next'` |
| `import i18next from 'i18next'`                    | `import i18next from '@intlayer/i18next'`                    |
| `import { createInstance } from 'i18next'`         | `import { createInstance } from '@intlayer/i18next'`         |
| `import { t } from 'i18next'`                      | `import { t } from '@intlayer/i18next'`                      |

Next.js (`next-i18next`) の場合：

| 変更前                                                                         | 変更後                                                            |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |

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
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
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

互換性アダプターが導入されると、以下の`react-i18next` / `i18next`のボイラープレートコードは削除できます：

| ファイル / パターン                    | 不要になる理由                                                                                                                                   |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `i18next.init()` 呼び出し              | Intlayerプロバイダーは自動的にすべてを初期化します。実行時のロードステップはありません。                                                         |
| `I18nextProvider` / `initReactI18next` | Intlayerプラグインが注入とブートストラッピングを内部で処理します。                                                                               |
| JSON言語バンドル (`locales/*.json`)    | JSON バンドルが必要なのは、コンテンツルールがそれを読み込んでいる間だけです。`.content.ts` ファイルに移行したら、JSON フォルダーは削除できます。 |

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

<Question title="react-i18next から移行した後、翻訳を lazy load するにはどうすればよいですか？">

`i18next-http-backend` はもう不要で、アダプターでは `loadNamespaces()` は何もしません。Intlayer はビルド時にコンテンツを辞書ごとに分割します。各ロケールを必要なときに読み込むには、`intlayer.config.ts` で `dictionary.importMode` を `'dynamic'` に設定してください。dynamic モードは Suspense に依存するため、翻訳を使うコンポーネントを `<Suspense>` 境界で囲んでください。

</Question>

<Question title="同じアプリで useIntlayer と react-i18next の useTranslation を併用できますか？">

はい。アダプターを導入すると両方の hook が Intlayer の辞書を読み取るため、コンポーネントを 1 つずつ移行できます。既存のコンポーネントは `useTranslation` を使い続け、新しいコンポーネントは `.content.ts` ファイルを宣言して `react-intlayer` の `useIntlayer` を呼び出します。namespace を移す場合は、各キーが 1 つのソースだけで宣言されるように、JSON のエントリを削除してください。

</Question>

<Question title="AI 翻訳は既存の react-i18next の JSON ファイルを上書きしますか？">

`intlayer fill` はデフォルトで `complete` モードで実行され、不足分を追加して既存の翻訳はそのまま残します。JSON ファイルに書き込み、キーの順序、ネスト、インデントを維持します。`--mode review` は既存のキーも見直します。[`fill` コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/fill.md)を参照してください。

</Question>

</FAQ>

## さらに詳しく

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)
- [ReactとIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+react.md)
- [Next.jsとIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_16.md)
