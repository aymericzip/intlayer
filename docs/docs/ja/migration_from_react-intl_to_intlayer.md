---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "react-intl（FormatJS）から Intlayer への移行"
description: "React アプリを react-intl から Intlayer へ段階的に移行します。compat adapter @intlayer/react-intl により、useIntl、FormattedMessage、すべての Formatted* コンポーネントはそのまま動作します。"
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - internationalization
  - i18n
  - ICU
  - React
  - Vite
slugs:
  - doc
  - migration
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`syncJSON` / `syncPO` プラグインの代わりにコンテンツルールでメッセージファイルを読み込む"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# react-intl（FormatJS）から Intlayer への移行

## react-intl から Intlayer に移行する理由

<AccordionGroup>
<Accordion header="バンドルサイズ">

react-intl では、ロケールの全メッセージが `IntlProvider` に渡されるため、各ページがカタログ全体を抱えることになります。Intlayerは各ページに必要なコンテンツだけを読み込みます。10ページ・10言語のTanStack Start（React）アプリでは、静的モードで1ページがダウンロードするJavaScript（gzip）は`react-intlayer`で**135.0 KB**、`react-intl`では196.7 KB、i18nライブラリなしでは117.3 KBです。コンテンツをページと言語ごとに分割すると、差は127.8 KB対132.9 KBに縮まります（[ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/tanstack.md)）。これらはネイティブの`react-intlayer` API（ステップ7）の数値です。`@intlayer/react-intl`アダプターは未計測で、他のライブラリ向けに計測されたアダプター（`@intlayer/use-intl`、`@intlayer/lingui`、`@intlayer/react-i18next`）はこの数値に届いていません。

![TanStack Startの13種類のi18n構成（staticとscoped dynamic）で1ページあたりにダウンロードされるJavaScript。lingo.devの120.8 KBから@intlayer/use-intlの199.3 KBまで。i18nなしは117.3 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_tanstack.svg?raw=true)

</Accordion>
<Accordion header="保守性">

`@intlayer/react-intl`からimportすると（ステップ6）、メッセージidは辞書に基づいて**型付け**され、無効なidは型チェックで失敗します。コンテンツは使用するコンポーネントの隣に配置できます。

</Accordion>
<Accordion header="AI エージェント">

コンポーネントの隣に置かれたコンテンツは、LLM に **必要なコンテキストを減らします**。Intlayer には、翻訳漏れをテストする **CLI**、**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)**、**[MCP サーバー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)**、**[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)** が用意されています。

</Accordion>
<Accordion header="自動化">

CI/CD パイプラインで好きな LLM を使って不足しているメッセージを翻訳したり、[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md) でバックグラウンドで翻訳したりできます。

</Accordion>
<Accordion header="非開発者とのスケール">

Intlayer はセルフホスト可能な **[ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)** と **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)** を提供し、翻訳者やコピーライターがリアルタイムでコンテンツを編集できます。

</Accordion>
</AccordionGroup>

> これらのライブラリの成り立ちを知るには、[JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md) をお読みください。

## 移行戦略

1. **Compat adapter（既存アプリに推奨）**: `@intlayer/react-intl` をインストールします。`react-intl` と同じ API（`IntlProvider`、`useIntl`、`FormattedMessage`、`FormattedNumber`、`FormattedDate`、`defineMessages`、`createIntl`…）を公開し、メッセージを Intlayer の辞書から提供します。ICU MessageFormat、複数形、select、リッチテキストタグはこれまでどおり動作します。
2. **完全移行**: react-intl の呼び出しを、`useIntlayer` とコンポーネントの隣に置いた `.content.ts` ファイルに少しずつ置き換えます。

## 目次

<TOC/>

## クイック移行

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

`react-intl` を検出し、コンポーネントを変更せずにその背後へ Intlayer を接続します：

- Intlayer と `@intlayer/react-intl` アダプターをインストールする
- `react-intl` を `devDependencies` に移動する（バンドル内ではアダプタがその代わりになるため）
- 既存のメッセージファイルを指す[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)を含む `intlayer.config.ts` を作成する
- `vite.config.ts` に `reactIntl()` を追加する
- ルート、プロバイダー、レイアウトには手を加えない

`--interactive` を付けると、オプションのツールも追加できます：AI 翻訳、GitHub Actions ワークフロー、エージェント用 skills、MCP サーバー、VS Code 拡張機能、Studio。

> AI エージェントや CI ジョブはプロンプトに回答できません。`--interactive` を付けずに `npx intlayer init` を実行してください。

設定済みの項目はスキップされるため、何度実行しても安全です。すべてのオプションとサブコマンドは [`init` コマンドのリファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/init.md) を参照してください。

- [`init` コマンドのリファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/init.md)

`init` を実行した場合、ステップ 2 から 4 は完了しています。生成されたファイルを確認してから、ステップ 5 に進んでください。

</Step>
<Step number={2} title="Intlayer パッケージのインストール">

Intlayer パッケージと互換アダプタをインストールします：

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-intl
```

> `react-intl`はインストールしたままにしてください。アダプターはこれをpeer dependencyとして宣言し、その型を使用します（`devDependencies`で十分です）。

</Step>
<Step number={3} title="Intlayer の設定">

コンテンツルールを既存のメッセージファイルに向けます。react-intl のカタログはドット区切り id のフラットなマップです：

```json fileName="src/lang/en.json"
{
  "home.title": "Welcome",
  "home.greeting": "Hello {name}",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // ICU MessageFormat。'home.title' → 辞書 `home`、キー `title`
      format: "react-intl",
      content: ({ locale }) => `./src/lang/${locale}.json`,
    },
  ],
};

export default config;
```

> 各 id の最初のセグメント（`home`）が Intlayer の辞書になるため、各ページは使用する辞書だけを読み込みます。Intlayer が翻訳を書き戻すときも、ファイルはフラットな形のまま保たれます。

</Step>
<Step number={4} title="Vite プラグインを追加する">

`reactIntl()` は Intlayer のビルドを実行し、`react-intl` を `@intlayer/react-intl` にエイリアスするため、ソースファイルの変更は不要です。

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

> 別のバンドラーを使っていますか？ import を `@intlayer/react-intl` にリネームし（ステップ 6 を参照）、バンドラー用の Intlayer プラグインを使ってください。たとえば Next.js なら `next-intlayer/server` の `withIntlayer` です。

</Step>
<Step number={5} title="IntlProvider にメッセージを渡さない">

`IntlProvider` は引き続き動作しますが、メッセージは Intlayer が読み込むようになりました。`messages` prop とカタログの import を削除してください。

```diff fileName="src/main.tsx"
  import { IntlProvider } from "react-intl";
- import { messages } from "./lang";

  export const App = ({ locale }: { locale: string }) => (
-   <IntlProvider locale={locale} messages={messages[locale]} defaultLocale="en">
+   <IntlProvider locale={locale} defaultLocale="en">
      <Home />
    </IntlProvider>
  );
```

> `messages` を渡したままにすると無視され、開発時に警告が表示されます。

</Step>
</Steps>

コンポーネントは変更なしでそのまま動作します（型付きidについてはステップ6を参照）。

```tsx fileName="src/Home.tsx"
import { FormattedMessage, FormattedNumber, useIntl } from "react-intl";

export const Home = () => {
  const intl = useIntl();

  return (
    <main>
      <h1>{intl.formatMessage({ id: "home.title" })}</h1>
      <FormattedMessage id="home.greeting" values={{ name: "Ada" }} />
      <FormattedNumber value={42} style="currency" currency="EUR" />
    </main>
  );
};
```

## 完全移行

<Steps>
<Step number={6} title="import の明示的なリネーム（任意）" isOptional={true}>

aliasはすでにViteプラグインが処理します。依存関係を明示し、メッセージidを辞書に基づいて型付けするには、importを書き換えます。

| 変更前                                          | 変更後                                                    |
| ----------------------------------------------- | --------------------------------------------------------- |
| `import { IntlProvider } from 'react-intl'`     | `import { IntlProvider } from '@intlayer/react-intl'`     |
| `import { useIntl } from 'react-intl'`          | `import { useIntl } from '@intlayer/react-intl'`          |
| `import { FormattedMessage } from 'react-intl'` | `import { FormattedMessage } from '@intlayer/react-intl'` |
| `import { defineMessages } from 'react-intl'`   | `import { defineMessages } from '@intlayer/react-intl'`   |
| `import { createIntl } from 'react-intl'`       | `import { createIntl } from '@intlayer/react-intl'`       |

</Step>
<Step number={7} title="コンテンツを .content.ts ファイルに移す" isOptional={true}>

新しいコンポーネントでは、既存の react-intl の呼び出しと並行してネイティブの Intlayer コンテンツを使えます。

```typescript fileName="src/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```tsx fileName="src/Home.tsx"
import { useIntlayer } from "react-intlayer";

export const Home = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

</Step>
<Step number={8} title="AI による翻訳を有効にする" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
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

補完された翻訳は JSON ファイルに書き戻されます。AI の設定については [CLI のドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md) を参照してください。

</Step>
</Steps>

## 移行後に削除できるもの

| ファイル / パターン                    | 不要になる理由                                                             |
| -------------------------------------- | -------------------------------------------------------------------------- |
| `messages` prop とカタログの読み込み   | 辞書は Intlayer がコンパイルして読み込みます。                             |
| `formatjs compile` の手順              | Intlayer が JSON ファイルから直接 ICU メッセージを解析します。             |
| `babel-plugin-formatjs` による id 生成 | 各 id が辞書に対応するよう、明示的なドット区切りの id を使用してください。 |

## TypeScript の設定

生成された型を `tsconfig.json` に含めます。

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Git の設定

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## よくある質問

<FAQ>

<Question title="Intlayer に移行した後、react-intl のメッセージが表示されないのはなぜですか？">

メッセージの id を確認してください。id の最初のドット区切りセグメントが辞書名になるので、`home.title` は `home` の `title` を読み取ります。`babel-plugin-formatjs` が生成する id はハッシュで、カタログ内のどのエントリにも一致しません。各メッセージにドット区切りの明示的な id を指定してください。存在しないメッセージは `defaultMessage`、次に id にフォールバックします。

</Question>

<Question title="Next.js や Webpack のプロジェクトでも react-intl から移行できますか？">

はい、追加の手順が 1 つあります。`reactIntl()` は Vite のみに対応するため、それ以外では `react-intl` からの import を `@intlayer/react-intl` に書き換え、辞書をビルドするために使用する bundler の Intlayer プラグイン（Next.js では `next-intlayer/server` の `withIntlayer` など）を追加してください。

</Question>

<Question title="react-intl から移行した後も IntlProvider は残すべきですか？">

はい。`IntlProvider` は引き続きコンポーネントにロケールとフォーマット設定を提供するので、`locale` と `defaultLocale` を渡し続けてください。不要になるのは `messages` prop だけです。Intlayer は辞書からメッセージを読み込み、この prop を無視して開発時に警告します。その後、ロケールごとにカタログを import していたコードは削除できます。

</Question>

</FAQ>

## Go Further

- [react-intl compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/react-intl.md)
- [コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)
- [Vite と React で Intlayer を使う](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+react.md)
- [react-i18next からの移行](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_react-i18next_to_intlayer.md)
- [Intlayer ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
