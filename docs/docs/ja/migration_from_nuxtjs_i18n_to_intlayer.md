---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "@nuxtjs/i18n から Intlayer への移行"
description: "Nuxt アプリを @nuxtjs/i18n から Intlayer へ段階的に移行。まず @intlayer/nuxtjs-i18n アダプターで何も壊さずに始めます。"
keywords:
  - "@nuxtjs/i18n"
  - vue-i18n
  - intlayer
  - 移行
  - 国際化
  - i18n
  - Nuxt
  - Vue
  - JavaScript
slugs:
  - doc
  - migration
  - nuxtjs-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`syncJSON` / `syncPO` プラグインの代わりにコンテンツルールでメッセージファイルを読み込む"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# @nuxtjs/i18nからIntlayerへの移行

## なぜ@nuxtjs/i18nからIntlayerに移行するのか？

<AccordionGroup>
<Accordion header="バンドルサイズ">

JSONファイル全体ではなく、各ページに必要なコンテンツだけを読み込みます。Intlayerは、**バンドルとページのサイズを最大50%削減**するのに役立ちます。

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

`@nuxtjs/i18n`は内部的に`vue-i18n`によって駆動されているため、Intlayerに移行するための互いに補完する2つの戦略があります：

1. **互換性アダプター（既存のアプリに推奨）**：`@intlayer/nuxtjs-i18n`をインストールします。これには`@intlayer/vue-i18n`と`nuxt-intlayer`が含まれます。`@nuxtjs/i18n`と**同じAPI**を公開しつつ、翻訳はIntlayerが行います。`$t`、`useI18n()`、Nuxtのルーティングはそのままで、変わるのはモジュールだけです。

2. **完全移行**：徐々に`@nuxtjs/i18n`のAPIをネイティブのIntlayerフック（`useIntlayer`）に置き換え、コンポーネントと一緒に`.content.ts`ファイル内にコンテンツを同一ディレクトリに配置（Co-location）します。

このガイドでは、まず**戦略1**（ドロップイン互換性アダプター）について解説し、その後オプションである完全移行について説明します。

## 目次

<TOC/>

## クイック移行

以下の手順は、コンポーネントのコードを変更せずに、既存のNuxtアプリをIntlayer上で実行するために必要な最小限のステップです。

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

`@nuxtjs/i18n` を検出し、コンポーネントを変更せずにその背後へ Intlayer を接続します：

- Intlayer と `@intlayer/nuxtjs-i18n` アダプターをインストールする
- `@nuxtjs/i18n` を `devDependencies` に移動する（バンドル内ではアダプタがその代わりになるため）
- 既存のメッセージファイルを指す[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)を含む `intlayer.config.ts` を作成する
- `nuxt.config.ts` に `@intlayer/nuxtjs-i18n` モジュールを追加する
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
npm install intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

> `@intlayer/nuxtjs-i18n`には`nuxt-intlayer`と`@intlayer/vue-i18n`が含まれます。`@nuxtjs/i18n`はNuxtの設定から削除すれば、インストールしたまま（`devDependencies`）でも構いません。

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
      // vue-i18nのプレースホルダー構文 {name} に一致させます
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** は、プロジェクトのルートからのパスで、ロケールをその JSON ファイルに対応付けます。Intlayer は開発中にこれらのファイルを監視します。`format: 'vue-i18n'` オプションにより、`vue-i18n` のプレースホルダーが正しくパースされます。

</Step>
<Step number={4} title="Nuxt設定の更新">

`nuxt.config.ts`の`@nuxtjs/i18n`モジュールを`@intlayer/nuxtjs-i18n`に置き換えます。このモジュールは`nuxt-intlayer`を導入し、`$t`と`<NuxtLinkLocale>`を提供し、`useI18n()`、`useLocalePath()`などのcomposableを自動インポートし、`#i18n`エイリアスを設定します。

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  // "@nuxtjs/i18n"の代わりになります
  modules: ["@intlayer/nuxtjs-i18n"],
});
```

> **保守するi18n設定はありません。** 辞書は**ビルド時**にコンパイルされます。ロケール、デフォルトロケール、ルーティングは`intlayer.config.ts`で決まります（`strategy`の代わりに`routing.mode`）。残っている`i18n`キーは無視されます。

</Step>

</Steps>

これでクイック移行は完了です。Nuxtアプリは、`$t`および`useI18n()`へのすべての呼び出しを保持したまま、Intlayer上で動作するようになります。

## 完全移行

以下のステップはオプションであり、段階的に行うことができます。これにより、ビジュアルエディタ、Intlayer Studio、型付けされたコンテンツファイル、AIを利用した翻訳自動化など、Intlayerの全機能が解放されます。

<Steps>
<Step number={5} title="インポートの明示的な変更（オプション）" isOptional={true}>

モジュールは`#i18n`エイリアスを設定し`useI18n()`を自動インポートしますが、`vue-i18n`のエイリアスは**設定しません**。ソースが`vue-i18n`からインポートしている場合は、そのインポートを書き換えてください：

| 変更前                               | 変更後                                         |
| ------------------------------------ | ---------------------------------------------- |
| `import { useI18n } from 'vue-i18n'` | `import { useI18n } from '@intlayer/vue-i18n'` |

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
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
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

互換性アダプターが導入されると、以下のボイラープレートコードは削除できます：

| ファイル / パターン                 | 不要になる理由                                                                                                                                   |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `nuxt.config.ts`内の`i18n`設定      | モジュールはこれを無視します。ロケール、デフォルトロケール、ルーティングは`intlayer.config.ts`で決まります。                                     |
| `package.json`内の`@nuxtjs/i18n`    | `@intlayer/nuxtjs-i18n`に置き換わります。型のための任意のpeer dependencyにすぎません。                                                           |
| JSON言語バンドル (`locales/*.json`) | JSON バンドルが必要なのは、コンテンツルールがそれを読み込んでいる間だけです。`.content.ts` ファイルに移行したら、JSON フォルダーは削除できます。 |

さらに、Intlayerはcodebase内の**すべての`.content.ts`と`.content.json`ファイルを検出**します（デフォルトではプロジェクト内のどこでも対象。`node_modules`とビルド出力は除く）。`my-component.content.ts`を`MyComponent.vue`の隣に置けば、ビルド時に認識されます。設定、インポート、登録、中央のインデックスは不要です。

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

NuxtモジュールはこれらをNuxtが生成するtsconfigに自動で追加します。

## Git設定

Intlayerによって生成されたディレクトリを`.gitignore`に追加します：

```plaintext fileName=".gitignore"
# Intlayer生成ファイルを無視
.intlayer
```

## よくある質問

<FAQ>

<Question title="@nuxtjs/i18n の strategy オプションを Intlayer に変換するにはどうすればよいですか？">

`intlayer.config.ts` で `routing.mode` を設定します。`prefix_except_default` は `'prefix-no-default'`（デフォルト）、`prefix` は `'prefix-all'`、`no_prefix` は `'no-prefix'` になります。`prefix_and_default` に相当するものはないため、これに依存している場合はリダイレクトを計画してください。

</Question>

<Question title="@nuxtjs/i18n をやめた後、訪問者の言語設定は維持されますか？">

デフォルトでは維持されません。`@nuxtjs/i18n` は通常 `i18n_redirected` cookie に保存し、Intlayer は `INTLAYER_LOCALE` を読み取ります。既存の cookie を尊重するには、設定でその名前を指定してください：`routing: { storage: [{ type: 'cookie', name: 'i18n_redirected' }, 'header'] }`。`cookieKey` を変更していた場合は、独自の名前を使ってください。

</Question>

<Question title="Nuxt で #i18n と vue-i18n の import を変更する必要がありますか？">

`#i18n` の import は引き続き動作します。モジュールがこれを alias し、`useI18n()`、`useLocalePath()`、`useSwitchLocalePath()` を自動 import します。`vue-i18n` は alias しないため、`vue-i18n` から直接 import している箇所は `@intlayer/vue-i18n` に書き換えてください。

</Question>

</FAQ>

## さらに詳しく

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)
- [NuxtとIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nuxt.md)
- [VueとIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+vue.md)
