---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "vue-i18n から Intlayer への移行"
description: "Vue や Nuxt のアプリを vue-i18n から Intlayer へ段階的に移行。まず @intlayer/vue-i18n アダプターで何も壊さずに始めます。"
keywords:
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
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`syncJSON` / `syncPO` プラグインの代わりにコンテンツルールでメッセージファイルを読み込む"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# vue-i18nからIntlayerへの移行

## なぜvue-i18nからIntlayerに移行するのか？

<AccordionGroup>
<Accordion header="バンドルサイズ">

JSONファイル全体ではなく、各ページに必要なコンテンツだけを読み込みます。ネイティブの`vue-intlayer`ライブラリはgzip後**5.3 KiB**で、`vue-i18n`は27.3 KiBです（[benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/vue.md)）。

![ライブラリサイズ（gzip）：vue-intlayer は 5.3 KiB、vue-i18n は 27.3 KiB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-vue.svg?raw=true)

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

`vue-i18n`からIntlayerに移行するための、互いに補完する2つの戦略があります：

1. **互換性アダプター（既存のアプリに推奨）**：`@intlayer/vue-i18n`（Vueコンポーネント用）をインストールします。このパッケージは`vue-i18n`と**全く同じAPI**を公開しますが、すべての翻訳作業をIntlayerに委譲します。`$t`、`useI18n()`、および`<i18n-t>`への既存の呼び出しはそのまま保持されます。変更するのはインポートパスと初期化のみです。

2. **完全移行**：徐々に`vue-i18n`のAPIをネイティブのIntlayerフック（`useIntlayer`）に置き換え、コンポーネントと一緒に`.content.ts`ファイル内にコンテンツを同一ディレクトリに配置（Co-location）します。

このガイドでは、まず**戦略1**（ドロップイン互換性アダプター）について解説し、その後オプションである完全移行について説明します。

## 目次

<TOC/>

## クイック移行

以下の手順は、コンポーネントのコードを変更せずに既存の`vue-i18n`アプリをIntlayer上で実行するために必要な最小限のステップです。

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

`vue-i18n` を検出し、コンポーネントを変更せずにその背後へ Intlayer を接続します：

- Intlayer と `@intlayer/vue-i18n` アダプターをインストールする
- `vue-i18n` を `devDependencies` に移動する（バンドル内ではアダプタがその代わりになるため）
- 既存のメッセージファイルを指す[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)を含む `intlayer.config.ts` を作成する
- `vite.config.ts` に `vueI18nVitePlugin` を追加する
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
npm install intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/vue-i18n
```

> `vue-i18n`はインストールしたままにしてください。アダプターはpeer dependencyとして宣言し、その型を使います（`devDependencies`で十分です）。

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
      content: ({ locale }) => `./src/locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** は、プロジェクトのルートからのパスで、ロケールをその JSON ファイルに対応付けます。Intlayer は開発中にこれらのファイルを監視します。`format: 'vue-i18n'` オプションにより、`vue-i18n` のプレースホルダーが正しくパースされます。

</Step>
<Step number={4} title="バンドラへのIntlayerプラグインの追加">

バンドラーの設定を互換性プラグインでラップします。コアのIntlayerプラグインを組み込み、コンテンツを監視し、`import … from 'vue-i18n'`をビルド時に`@intlayer/vue-i18n`へ向ける**モジュールエイリアスを注入**します。ソースの変更は不要です。

**Viteの場合：**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { vueI18nVitePlugin } from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

> `vueI18nVitePlugin()`は`vite-intlayer`の`intlayer()`プラグインをラップし、`vue-i18n`エイリアスを追加します。素の`intlayer()`プラグインは辞書をコンパイルしますが、エイリアスは追加**しません**。その場合はインポートを自分で書き換えてください（ステップ5）。

**Nuxtの場合：**

`@nuxtjs/i18n`を使用している場合は、`nuxt-intlayer`を含む[`@intlayer/nuxtjs-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/nuxtjs-i18n.md)に置き換えます：

```bash packageManager="npm"
npm install @intlayer/nuxtjs-i18n
```

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  modules: ["@intlayer/nuxtjs-i18n"],
  // "@nuxtjs/i18n"の代わりになります
});
```

> **読み込むロケールメッセージはありません。** Intlayerはすべての辞書を**ビルド時**にコンパイルします。Vueアプリでは`createI18n()`と`app.use(i18n)`を残してください。`$t`、`<i18n-t>`、`v-t`を登録します。

</Step>

</Steps>

これでクイック移行は完了です。アプリはすべてのインポートと`vue-i18n`のAPIを保持したまま、Intlayer上で動作するようになります。

> **翻訳キーの型付け。** 辞書がコンパイルされたら、`@intlayer/vue-i18n`から`useI18n`をインポートし（ステップ5を参照）、`namespace`オプションを渡してください。コンテンツに基づいて型付けされ、IDEがキーを補完し、無効なパスはビルド時のTypeScriptエラーになります。変更していない`vue-i18n`のインポートは、元のライブラリの型のままです。ほかの設定は不要です。
>
> ```ts
> // 'about' は登録済みの辞書のキーです
> const { t } = useI18n({ namespace: "about" });
> t("counter.label"); // ✓ オートコンプリート
> t("does.not.exist"); // ✗ TypeScript エラー
> ```

## 完全移行

以下のステップはオプションであり、段階的に行うことができます。これにより、ビジュアルエディタ、Intlayer Studio、型付けされたコンテンツファイル、AIを利用した翻訳自動化など、Intlayerの全機能が解放されます。

<Steps>
<Step number={5} title="インポートの明示的な変更（オプション）" isOptional={true}>

`vueI18nVitePlugin()`はバンドラーで`vue-i18n` → `@intlayer/vue-i18n`のエイリアスをすでに設定しています。ソース上で依存関係を明示するには、インポートを書き換えます。

| 変更前                                  | 変更後                                            |
| --------------------------------------- | ------------------------------------------------- |
| `import { useI18n } from 'vue-i18n'`    | `import { useI18n } from '@intlayer/vue-i18n'`    |
| `import { createI18n } from 'vue-i18n'` | `import { createI18n } from '@intlayer/vue-i18n'` |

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
      content: ({ locale }) => `./src/locales/${locale}.json`,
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

互換性アダプターを導入した後に、削除できる`vue-i18n`のボイラープレートと残すものは次のとおりです。

| ファイル / パターン                   | 対応                                                                                                                                                    |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createI18n()`の`messages`オプション  | 削除します。辞書はビルド時にコンパイルされ、`messages`はfallbackにすぎません。`createI18n()`の呼び出しは残します。                                      |
| Vueプラグインの登録 (`app.use(i18n)`) | アダプターを使う間は残します。`$t`、`<i18n-t>`、`v-t`を登録します。`useIntlayer`へ完全に移行したら、`vue-intlayer`の`app.use(intlayer)`に置き換えます。 |
| JSON言語バンドル (`locales/*.json`)   | JSON バンドルが必要なのは、コンテンツルールがそれを読み込んでいる間だけです。`.content.ts` ファイルに移行したら、JSON フォルダーは削除できます。        |

さらに、Intlayerはcodebase内の**すべての`.content.ts`と`.content.json`ファイルを検出**します（`node_modules`とビルド出力を除くプロジェクト内のどこでも）。`my-component.content.ts`を`MyComponent.vue`の隣に置けば、ビルド時に認識されます。設定、インポート、登録、中央のインデックスは不要です。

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

<Question title="vue-i18n から移行するには Composition API に切り替える必要がありますか？">

いいえ。アダプターの `createI18n()` は `legacy: true` を受け付け、Options API のコンポーネント向けに `$t`、`$tc`、`$te`、`$d`、`$n`、`$i18n` を登録します。移行中はそのスタイルを維持し、コンポーネントを改修するタイミングで `useI18n()` や `useIntlayer` に移せます。

</Question>

<Question title="Vue アプリを vue-i18n から useIntlayer へコンポーネント 1 つずつ移行できますか？">

はい。アダプターを使うと `app.use(i18n)` が Intlayer もインストールするため、`$t` を使うコンポーネントと `vue-intlayer` の `useIntlayer` を呼び出すコンポーネントが並行して動作します。JSON の第 1 階層のキーを 1 つずつ `.content.ts` ファイルに移し、1 つのソースだけで宣言されるように JSON から削除してください。

</Question>

<Question title="移行後に createI18n の messages オプションの変更が反映されないのはなぜですか？">

アダプターを導入すると `messages` は単なるフォールバックになり、コンテンツはファイルからコンパイルされた辞書から取得されます。content rule が指すメッセージファイルを編集してから、`messages` オプションとその JSON の import を削除してください。そのままではバンドルに残ります。

</Question>

</FAQ>

## さらに詳しく

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)
- [VueとIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+vue.md)
- [NuxtとIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nuxt.md)
