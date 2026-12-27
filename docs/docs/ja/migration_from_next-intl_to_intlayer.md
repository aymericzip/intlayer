---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "next-intl から Intlayer への移行"
description: "Next.js アプリを next-intl から Intlayer へ段階的に移行。まず @intlayer/next-intl アダプターで何も壊さずに始めます。"
keywords:
  - next-intl
  - intlayer
  - 移行
  - 国際化
  - i18n
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - migration
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`syncJSON` / `syncPO` プラグインの代わりにコンテンツルールでメッセージファイルを読み込む"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# next-intlからIntlayerへの移行

## なぜnext-intlからIntlayerに移行するのか？

<AccordionGroup>
<Accordion header="バンドルサイズ">

JSONファイル全体ではなく、各ページに必要なコンテンツだけを読み込みます。静的なNext.jsビルドでは、`next-intlayer`ライブラリはgzipで**5.2 KiB**、`next-intl`は13.2 KiBです（[ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/nextjs.md)）。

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

既存アプリには**互換アダプター**を使います。`@intlayer/next-intl`は`next-intl`と**まったく同じAPI**を公開し、翻訳処理は内部でIntlayerが行います。

`useTranslations`、`getTranslations`、`NextIntlClientProvider`などはそのまま使えます。**変わるのはインポートパスだけ**で、呼び出しシグネチャ、props、コンポーネント構造は変わりません。

後からファイルを1つずつ、より高機能な`.content.ts`形式に移行すると、ビジュアルエディタ、Intlayer Studio、コンポーネント単位のコンテンツを利用できます。これは任意です。

## 目次

<TOC/>

## クイック移行

以下の手順は、コードを変更せずに既存の`next-intl`アプリをIntlayer上で実行するために必要な最小限のステップです。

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

`next-intl` を検出し、コンポーネントを変更せずにその背後へ Intlayer を接続します：

- Intlayer と `@intlayer/next-intl` アダプターをインストールする
- `next-intl` を `devDependencies` に移動する（バンドル内ではアダプタがその代わりになるため）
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

Intlayerのコアパッケージと互換性アダプター`@intlayer/next-intl`をインストールします：

```bash packageManager="npm"
npm install intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="bun"
bun add intlayer next-intlayer @intlayer/next-intl
```

> `next-intl`はインストールしたままにしてください。アダプターはpeer dependencyとして宣言し、その型を使います（`devDependencies`で十分です）。**URLルーティング**（`createNavigation`、`createMiddleware`、`Link`、`redirect`、`usePathname`、`useRouter`）もアダプターが提供します。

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
      // 'icu'はnext-intlのICUプレースホルダー構文 {name}, {count, plural, ...} に一致させます
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`**は、ロケールをプロジェクトルートからのJSONファイルパスに対応付けます。開発中、Intlayerはこれらのファイルを監視します。`format: 'next-intl'`は、`{name}`や`{count, plural, one {# item} other {# items}}`などのICUプレースホルダーを解析します。

> 利用可能なすべての設定オプションについては、[設定ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)を参照してください。

- [設定ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)

</Step>
<Step number={4} title="IntlayerプラグインをNext.jsに追加する">

既存のNext.js設定を`@intlayer/next-intl/plugin`の`createNextIntlPlugin`でラップします。このラッパーは`withIntlayer`を合成**しつつ**、`next-intl` → `@intlayer/next-intl`のエイリアスを登録します：

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {/* 既存の設定オプション */};

export default withIntlayer(nextConfig);
```

> `createNextIntlPlugin()`は`withIntlayer`をラップします。**Webpack**か**Turbopack**を検出し、コンテンツを監視して辞書をコンパイルし、`/server`、`/routing`、`/navigation`、`/middleware`を含む`import … from 'next-intl'`をビルド時に`@intlayer/next-intl`へ向ける**エイリアスを注入**します。ソースの変更は不要です。
>
> `next-intlayer/server`の素の`withIntlayer`では辞書はコンパイルされますが、`next-intl`のエイリアスは追加**されません**。インポートを自分で書き換えてください（ステップ5）。

> **`getRequestConfig`や`loadMessages`は不要になります。** Intlayerはすべての辞書を**ビルド時**にコンパイルするため、リクエストごとにJSONバンドルを読み込んでいた`src/i18n.ts`は削除できます（`createNavigation`をまだ使う場合は、ルーティング部分だけ残してください）。

</Step>

</Steps>

これでクイック移行は完了です。アプリはすべての`next-intl`のインポートとAPIを保持したまま、Intlayer上で動作するようになります。

> **翻訳キーの型付け。** 辞書がコンパイルされたら、`@intlayer/next-intl`から`useTranslations`、`@intlayer/next-intl/server`から`getTranslations`をインポートしてください（ステップ5を参照）。コンテンツに基づいて型付けされ、IDEがキーを補完し、無効なパスはビルド時のTypeScriptエラーになります。変更していない`next-intl`のインポートは、元のライブラリの型のままです。ほかの設定は不要です。
>
> ```tsx
> // クライアントコンポーネント、'about' は登録済みの辞書のキーです
> const t = useTranslations("about");
> t("counter.label"); // ✓ オートコンプリート
> t("does.not.exist"); // ✗ TypeScript エラー
>
> // サーバーコンポーネント
> const t = await getTranslations("about");
> t("counter.label"); // ✓ 型付け済み
> ```

## 完全移行

以下のステップはオプションであり、段階的に行うことができます。これにより、ビジュアルエディタ、Intlayer Studio、型付けされたコンテンツファイル、AIを利用した翻訳自動化など、Intlayerの全機能が解放されます。

<Steps>
<Step number={5} title="インポートの明示的な変更（オプション）" isOptional={true}>

`createNextIntlPlugin()`はバンドラーで`next-intl` → `@intlayer/next-intl`のエイリアスをすでに設定しています。ソース上で依存関係を明示する（素の`withIntlayer`プラグインを使う）場合は、インポートを書き換えます。

| 変更前                                                | 変更後                                                          |
| ----------------------------------------------------- | --------------------------------------------------------------- |
| `import { useTranslations } from 'next-intl'`         | `import { useTranslations } from '@intlayer/next-intl'`         |
| `import { useLocale } from 'next-intl'`               | `import { useLocale } from '@intlayer/next-intl'`               |
| `import { NextIntlClientProvider } from 'next-intl'`  | `import { NextIntlClientProvider } from '@intlayer/next-intl'`  |
| `import { getTranslations } from 'next-intl/server'`  | `import { getTranslations } from '@intlayer/next-intl/server'`  |
| `import { getLocale } from 'next-intl/server'`        | `import { getLocale } from '@intlayer/next-intl/server'`        |
| `import { setRequestLocale } from 'next-intl/server'` | `import { setRequestLocale } from '@intlayer/next-intl/server'` |
| `import { getMessages } from 'next-intl/server'`      | `import { getMessages } from '@intlayer/next-intl/server'`      |

> ルーティングのインポートにもアダプター版があるので、同じように書き換えます。`createMiddleware`はロケールを`intlayer.config.ts`から読み取り、引数は無視します。
>
> ```ts
> // next-intlのルーティングインポートのアダプター版
> import { createNavigation } from "@intlayer/next-intl/navigation";
> import createMiddleware from "@intlayer/next-intl/middleware";
> import { defineRouting } from "@intlayer/next-intl/routing";
> ```
>
> `@intlayer/next-intl/routing`の`defineRouting`は、`intlayer.config.ts`のロケール設定を自動的にマージします。

</Step>
<Step number={6} title="AIを利用した翻訳自動化の有効化" isOptional={true}>

Intlayerが設定されたら、CLIを使用して、お好みのLLMを使用し不足している翻訳を自動入力することができます：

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

`.env`ファイルに`OPENAI_API_KEY`（またはお好みのプロバイダーのキー）を追加し、`intlayer.config.ts`を拡張します：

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
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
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

`@intlayer/next-intl`が導入されると、以下の`next-intl`のボイラープレートコードは削除できます：

| ファイル / パターン                                      | 不要になる理由                                                                                                                                                                             |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/i18n.ts`内の`getRequestConfig`のエクスポート        | Intlayerはビルド時に辞書をコンパイルします。リクエストごとのメッセージロードはありません。ファイルは`createNavigation`ルーティングヘルパーをエクスポートしている場合のみ保持してください。 |
| レイアウトでの`loadMessages()` / `getMessages()`呼び出し | `@intlayer/next-intl`の`NextIntlClientProvider`はコンパイルされた出力を読み取ります。`messages`プロップは不要です。                                                                        |
| レイアウトでの`locales/{locale}/*.json`のインポート      | JSON バンドルが必要なのは、コンテンツルールがそれを読み込んでいる間だけです。`.content.ts` ファイルに移行したら、JSON フォルダーは削除できます。                                           |

さらに、Intlayerはcodebase内の**すべての`.content.ts`と`.content.json`ファイルを検出**します（`node_modules`とビルド出力を除くプロジェクト内のどこでも）。`about.content.ts`を`about/page.tsx`の隣に置けば、ビルド時に認識されます。設定、インポート、登録、中央のインデックスは不要です。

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

<Question title="next-intl から Intlayer に移行すると URL は変わりますか？">

変わる可能性があります。アダプターの middleware とナビゲーション API は `intlayer.config.ts` の `routing.mode` に従います。デフォルトの `'prefix-no-default'` は `localePrefix: 'as-needed'` に相当します。next-intl のデフォルトは `'always'` なので、`/en/about` を維持するには `mode: 'prefix-all'` を設定してください。`'never'` には `'no-prefix'` を使います。

</Question>

<Question title="intlayer init の実行後に next-intl のロケールリダイレクトが動かなくなったのはなぜですか？">

すでに i18n ライブラリを持つアプリで新しい設定を作成する場合、`intlayer init` は `routing.enableProxy: false` を書き込みます。アダプターの `createMiddleware` は Intlayer の proxy を使うため、すべてのリクエストがそのまま通過します。この行を削除するか、`true` に設定してください：

```typescript fileName="intlayer.config.ts"
routing: {
  mode: "prefix-all",
  enableProxy: true,
},
```

</Question>

<Question title="next-intl のローカライズされたパス名を移行するにはどうすればよいですか？">

`routing.rewrite` に移してください。アダプターは API 互換のために `pathnames` を受け付けますが適用しません。パターンに `[locale]` セグメントを使い、`intlayer/routing` の `nextjsRewrite` で翻訳後の各パスを宣言します。[カスタム URL rewrite](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/custom_url_rewrites.md)を参照してください。

</Question>

<Question title="next-intl から移行した後、訪問者が保存した言語は維持されますか？">

デフォルトでは維持されません。next-intl は選択を `NEXT_LOCALE` cookie に保存しますが、Intlayer は `INTLAYER_LOCALE` を読み取ります。アダプターの middleware は引き続き `NEXT_LOCALE` を書き込みますが、既存の cookie を読み取るには storage 設定で指定してください：`routing: { storage: [{ type: 'cookie', name: 'NEXT_LOCALE' }, 'header'] }`。

</Question>

</FAQ>

## さらに詳しく

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)
- [Next.jsとIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_16.md)
