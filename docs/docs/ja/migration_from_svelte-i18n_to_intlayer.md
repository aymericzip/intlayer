---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "svelte-i18n から Intlayer への移行"
description: "Svelte または SvelteKit アプリを svelte-i18n から Intlayer へ段階的に移行します。compat adapter @intlayer/svelte-i18n により、$_、$date、$number ストアはそのまま動作します。"
keywords:
  - svelte-i18n
  - intlayer
  - migration
  - internationalization
  - i18n
  - Svelte
  - SvelteKit
  - Vite
slugs:
  - doc
  - migration
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`syncJSON` / `syncPO` プラグインの代わりにコンテンツルールでメッセージファイルを読み込む"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# svelte-i18n から Intlayer への移行

## svelte-i18n から Intlayer に移行する理由

<AccordionGroup>
<Accordion header="バンドルサイズ">

Intlayer はロケールファイル全体ではなく、各ページが使う辞書だけを配信します。ネイティブの `svelte-intlayer` ライブラリは gzip で **3.8 KiB**、`svelte-i18n` は 16.6 KiB です。同じ 10 ページ・10 言語のアプリで、1 ページがダウンロードする JavaScript は、スコープ付き動的読み込みでは 55.9 KB ではなく **42.7 KB**、静的読み込みでは 106.3 KB ではなく 62.2 KB です（[ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/svelte.md)）。これらの数値は互換アダプターではなく、ネイティブの `svelte-intlayer` を計測したものです。

![Svelte で計測したライブラリサイズ（gzip）：svelte-intlayer は 3.8 KiB、svelte-i18n は 16.6 KiB、paraglide-js は 1.8 KiB です](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-svelte.svg?raw=true)

</Accordion>
<Accordion header="保守性">

辞書は**型付け**されます。`useIntlayer` では、誤ったキーやフィールドは TypeScript エラーになります。`$_` の ID は通常の文字列のままです。コンテンツは、それを使うコンポーネントと同じ場所に配置できます。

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

1. **Compat adapter（既存アプリに推奨）**: `@intlayer/svelte-i18n` をインストールします。`svelte-i18n` と同じ API（`init`、`locale`、`$_` / `$t`、`$json`、`$date`、`$time`、`$number`、`getLocaleFromNavigator`…）を公開し、メッセージを Intlayer の辞書から提供します。ICU MessageFormat はこれまでどおり動作します。
2. **完全移行**: svelte-i18n のストアを、`svelte-intlayer` の `useIntlayer` とコンポーネントの隣に置いた `.content.ts` ファイルに少しずつ置き換えます。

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

`svelte-i18n` を検出し、コンポーネントを変更せずにその背後へ Intlayer を接続します：

- Intlayer と `@intlayer/svelte-i18n` アダプターをインストールする
- `svelte-i18n` を `devDependencies` に移動する（バンドル内ではアダプタがその代わりになるため）
- 既存のメッセージファイルを指す[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)を含む `intlayer.config.ts` を作成する
- `vite.config.ts` に `svelteI18n()` を追加する
- ルート、プロバイダー、レイアウトには手を加えない

`--interactive` を付けると、オプションのツールも追加できます：AI 翻訳、GitHub Actions ワークフロー、エージェント用 skills、MCP サーバー、VS Code 拡張機能、Studio。

> AI エージェントや CI ジョブはプロンプトに回答できません。`--interactive` を付けずに `npx intlayer init` を実行してください。

設定済みの項目はスキップされるため、何度実行しても安全です。すべてのオプションとサブコマンドは [`init` コマンドのリファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/init.md) を参照してください。

- [`init` コマンドのリファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/init.md)

`init` を実行した場合、ステップ 2 から 4 は完了しています。生成されたファイルを確認してから、ステップ 5 に進んでください。コンテンツルールでは `format: "icu"` を指定してください。現状の `init` は `i18next` を書き込むため、`{name}` がそのままテキストとして表示されます。

</Step>
<Step number={2} title="Intlayer パッケージのインストール">

Intlayer パッケージと互換アダプタをインストールします：

```bash packageManager="npm"
npm install intlayer @intlayer/svelte-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/svelte-i18n
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/svelte-i18n
```

```bash packageManager="bun"
bun add intlayer @intlayer/svelte-i18n
```

> `svelte-i18n` はインストールしたままにしてください（`devDependencies` で十分です）。変更していない `svelte-i18n` のインポートは、TypeScript の型をここから取得します。

</Step>
<Step number={3} title="Intlayer の設定">

コンテンツルールを既存の翻訳ファイルに向けます。namespace ごとに 1 ファイル（`src/locales/en/home.json`）の場合、各ファイルが辞書になります：

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // svelte-i18n uses ICU MessageFormat
      format: "icu",
      // ./src/locales/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> `$_('home.title')` は辞書 `home` の `title` フィールドに解決されます。ロケールごとに 1 ファイル（`src/locales/en.json`）でネストした namespace を使っている場合は、代わりに `content: ({ locale }) => \`./src/locales/${locale}.json\`` を使ってください。トップレベルの各キーが辞書になります。

</Step>
<Step number={4} title="Vite プラグインを追加する">

`svelteI18n()` は Intlayer のビルドを実行し、`svelte-i18n` を `@intlayer/svelte-i18n` にエイリアスするため、ソースファイルの変更は不要です。

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import { svelte } from "@sveltejs/vite-plugin-svelte";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [svelte()],
+   plugins: [svelte(), svelteI18n()],
  });
```

> SvelteKit の場合は、同じ `plugins` 配列内の `sveltekit()` の後に `svelteI18n()` を追加してください。

</Step>
<Step number={5} title="i18n のセットアップを簡素化する">

`init()` は残し、`register()` と `addMessages()` を削除します。メッセージは Intlayer の辞書から提供されます。

```diff fileName="src/lib/i18n.ts"
- import { getLocaleFromNavigator, init, register } from "svelte-i18n";
+ import { getLocaleFromNavigator, init } from "svelte-i18n";
-
- register("en", () => import("../locales/en.json"));
- register("fr", () => import("../locales/fr.json"));

  init({
    fallbackLocale: "en",
    initialLocale: getLocaleFromNavigator(),
  });
```

</Step>
</Steps>

コンポーネントはそのまま動作し続けます。

```svelte fileName="src/App.svelte"
<script lang="ts">
  import { _, date, number } from "svelte-i18n";
</script>

<h1>{$_("home.title")}</h1>
<p>{$_("home.greeting", { values: { name: "Ada" } })}</p>
<p>{$date(new Date(), { format: "long" })}</p>
<p>{$number(1234.5, { style: "currency", currency: "EUR" })}</p>
```

`$locale = 'fr'` を設定すると、svelte-i18n のストアと `useIntlayer` の両方の言語が切り替わります。

## 完全移行

<Steps>
<Step number={6} title="import の明示的なリネーム（任意）" isOptional={true}>

エイリアスはすでに Vite プラグインが処理しています。依存関係を明示したい場合:

| 変更前                                       | 変更後                                                 |
| -------------------------------------------- | ------------------------------------------------------ |
| `import { _, t } from 'svelte-i18n'`         | `import { _, t } from '@intlayer/svelte-i18n'`         |
| `import { locale } from 'svelte-i18n'`       | `import { locale } from '@intlayer/svelte-i18n'`       |
| `import { init } from 'svelte-i18n'`         | `import { init } from '@intlayer/svelte-i18n'`         |
| `import { date, number } from 'svelte-i18n'` | `import { date, number } from '@intlayer/svelte-i18n'` |

</Step>
<Step number={7} title="コンテンツを .content.ts ファイルに移す" isOptional={true}>

新しいコンポーネントでは、既存の svelte-i18n の呼び出しと並行してネイティブの Intlayer コンテンツを使えます。

```typescript fileName="src/lib/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```svelte fileName="src/lib/Home.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("home");
</script>

<h1>{$content.title}</h1>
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

| ファイル / パターン                       | 不要になる理由                                         |
| ----------------------------------------- | ------------------------------------------------------ |
| `register()` / `addMessages()` の呼び出し | 辞書は Intlayer がコンパイルして読み込みます。         |
| レンダリング前の `waitLocale()`           | ロケールが設定されるとすぐにメッセージを利用できます。 |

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

<Question title="svelte-i18n の register() で一部のメッセージを実行時に読み込み続けられますか？">

はい。アダプターは、自前の API から取得するメッセージなど、Intlayer の外にあるカタログのために `register()`、`addMessages()`、`waitLocale()` を維持します。content rule のファイルから来るメッセージにはこれらは一切不要なので、それらのファイルを import していた loader は削除してください。

</Question>

<Question title="Svelte で 1 つの en.json ファイルからコンポーネントごとのコンテンツに移行するにはどうすればよいですか？">

まず ``content: ({ locale }) => `./src/locales/${locale}.json` `` から始めると、第 1 階層の各キーが辞書になり、`$_` の呼び出しは変わりません。次に、キーを 1 つずつコンポーネントの隣の `.content.ts` ファイルに移し、`svelte-intlayer` の `useIntlayer` で読み取り、すべての JSON ファイルからそのキーを削除します。

</Question>

</FAQ>

## Go Further

- [svelte-i18n compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/svelte-i18n.md)
- [コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)
- [Vite と Svelte で Intlayer を使う](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+svelte.md)
- [SvelteKit で Intlayer を使う](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_svelte_kit.md)
- [Intlayer ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
