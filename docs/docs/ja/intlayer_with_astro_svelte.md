---
createdAt: 2026-04-24
updatedAt: 2026-12-30
priority: 9
title: "Astro + Svelte i18n - あなたのアプリを翻訳する完全ガイド"
description: "Svelte アイランドを使う Astro に Intlayer を導入：翻訳済みコンポーネント、ローカライズされたルートと hreflang、コンポーネント単位の型付きコンテンツ。"
keywords:
  - 国際化
  - ドキュメント
  - Intlayer
  - Astro
  - Svelte
  - i18n
  - JavaScript
slugs:
  - doc
  - environment
  - astro
  - svelte
applicationTemplate: https://github.com/aymericzip/intlayer-astro-template
applicationShowcase: https://astro.intlayer.org
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`contentDir` と `compiler.output` の代わりにコンテンツルールを使用"
  - version: 9.12.0
    date: 2026-12-12
    changes: "ローカライズされたリンクを追加：`localizeHref`、`localize`、`navigation` オプション"
  - version: 9.11.0
    date: 2026-12-08
    changes: "サンプルをSvelte 5の構文に更新し、壊れたスニペットを修正"
  - version: 9.5.5
    date: 2026-09-19
    changes: "Astro ページでの astro-intlayer の useIntlayer / useLocale フックの使用"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Solid の useIntlayer API の使用法を直接プロパティアクセスに更新"
  - version: 8.7.7
    date: 2026-04-24
    changes: "Astro + Svelteの初期ドキュメント"
author: aymericzip
---

# Intlayerを使用したAstro + Svelteサイトの翻訳

<Tabs defaultTab="code">
  <Tab label="コード" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-astro-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Intlayerを使用してアプリケーションを国際化する方法"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="デモ" value="demo">

<iframe
  src="https://astro.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="デモ - intlayer-astro-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## 目次

<TOC/>

## なぜ他の選択肢ではなく Intlayer なのか？

astro-i18n や i18next などの主流ソリューションと比較して、Intlayer は次のような最適化機能を標準で備えています：

<AccordionGroup>
<Accordion header="Astro の完全サポート">

Intlayer は、**多言語ルーティング**、**サイトマップ**、および国際化 (i18n) の拡張に必要なすべての機能を提供することで、Astro と完全に連携するように最適化されています。

</Accordion>
<Accordion header="バンドルサイズ (Bundle Size)">

ページは JSON ファイル全体ではなく、使用するコンテンツだけを読み込みます。Intlayer は**bundle とページのサイズを最大 50% 削減**するのに役立ちます。

</Accordion>
<Accordion header="保守性">

コンポーネント単位でまとめたコンテンツは**保守しやすく**、コンテンツの codebase 全体を見直さずに機能フォルダを複製・削除できます。さらに**完全に型付け**されています。特に大規模なアプリケーションで効果があります。

</Accordion>
<Accordion header="AI Agent">

コンテンツをコンポーネントと同一ディレクトリに配置（Co-location）すると、大規模言語モデル (LLM) によって **必要なコンテキストが削減**されます。 Intlayer には、翻訳の欠落をテストする **CLI**、**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)**、**[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)** などのツールスイートも付属しています。および **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)** により、AI エージェントの開発者エクスペリエンス (DX) がさらにスムーズになります。

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)

</Accordion>
<Accordion header="自動化">

自前の AI プロバイダーの API 利用料のみで、好みの LLM を使って CI/CD パイプライン内で翻訳を自動化します。 Intlayer は、コンテンツ抽出を自動化する **コンパイラー** と、**バックグラウンド翻訳**を支援する [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md) も提供します。

- [Web プラットフォーム](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

</Accordion>
<Accordion header="パフォーマンス">

大量の JSON ファイルをコンポーネントに接続すると、レンダリングパフォーマンスの低下や反応性の遅延を引き起こす可能性があります。 Intlayer は、ビルド時のコンテンツの読み込みを最適化します。

</Accordion>
<Accordion header="非エンジニアとの連携・スケール">

Intlayer は単なる i18n ソリューションではなく、**セルフホスト可能な[ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)** と **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)** を提供します。 **リアルタイム**で多言語コンテンツを管理できるようになり、翻訳者、コピーライター、その他のチームメンバーとのコラボレーションがシームレスになります。コンテンツはローカルおよび/またはリモートに保存できます。

- [ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Astro + SvelteへのIntlayer設定ステップバイステップガイド

GitHub で [アプリケーションテンプレート](https://github.com/aymericzip/intlayer-astro-template)を表示。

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

フレームワークとパッケージマネージャーを検出したうえで、次の処理を行います：

- スタックに合った Intlayer パッケージをインストールする
- 設定ファイル `intlayer.config.ts` を作成する
- Intlayer の型を `tsconfig.json` に、`.intlayer` を `.gitignore` に追加する
- `astro.config.mjs` に `intlayer()` インテグレーションを追加する
- プロジェクトで ESLint、oxlint、Prettier を使っている場合、Intlayer の lint プラグインと Prettier プラグインを登録する

`--interactive` を付けると、ロケールを URL にどう含めるか、コンテンツをどう宣言するかも質問され、その後でオプションのツールを追加できます：AI 翻訳、GitHub Actions ワークフロー、エージェント用 skills、MCP サーバー、VS Code 拡張機能、Studio。

> AI エージェントや CI ジョブはプロンプトに回答できません。`--interactive` を付けずに `npx intlayer init` を実行してください。

設定済みの項目はスキップされるため、何度実行しても安全です。すべてのオプションとサブコマンドは [`init` コマンドのリファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/init.md) を参照してください。

- [`init` コマンドのリファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/init.md)

`init` を実行した場合、ステップ 2 から 4 は完了しています。生成されたファイルを確認し、`intlayer.config.ts` にロケールを追加してから、ステップ 5 に進んでください。

</Step>
<Step number={2} title="Intlayer パッケージのインストール">

パッケージマネージャーでパッケージをインストールします：

```bash packageManager="npm"
npm install intlayer astro-intlayer svelte svelte-intlayer @astrojs/svelte
```

```bash packageManager="pnpm"
pnpm add intlayer astro-intlayer svelte svelte-intlayer @astrojs/svelte
```

```bash packageManager="yarn"
yarn add intlayer astro-intlayer svelte svelte-intlayer @astrojs/svelte
```

```bash packageManager="bun"
bun add intlayer astro-intlayer svelte svelte-intlayer @astrojs/svelte
```

- **intlayer**
  設定管理、翻訳、[コンテンツ宣言](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)、トランスパイル、および[CLIコマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)のための国際化ツールを提供するコアパッケージ。

- **astro-intlayer**
  Intlayer を [Vite バンドラー](https://vite.dev/guide/why.html#why-bundle-for-production) と統合する Astro 統合プラグイン、各リクエストのロケールを `Astro.locals.intlayer` に解決するミドルウェア、および `useIntlayer` / `useDictionary` / `useLocale` フックが含まれています。同じインポートパスが `.astro` フロントマターのサーバー実装と `<script>` ブロック内のクライアント実装（`vanilla-intlayer` ベース）に解決されます。

- **svelte**
  コアSvelteパッケージ。

- **svelte-intlayer**
  IntlayerをSvelteアプリケーションと統合するパッケージ。Svelteにおける国際化のための `setupIntlayer`、`useIntlayer`、および `useLocale` ストアを提供します。

- **@astrojs/svelte**
  Svelteコンポーネントアイランドの使用を可能にする公式のAstro統合。

</Step>
<Step number={3} title="プロジェクトの設定">

### アーキテクチャ

`astro.config.ts` に登録した `intlayer()` インテグレーションは、辞書をビルドし、各リクエストの locale を `Astro.locals.intlayer` に設定するミドルウェアを追加します。ページは rest セグメント `src/pages/[...locale]/` の下に置きます。デフォルト locale はプレフィックスなし、その他の locale はそれぞれ独自の URL を持ちます。`.astro` ファイルは `useIntlayer` / `useLocale` でコンテンツを読み、コンテンツ宣言は `src/` 内のコンポーネントの隣に置きます。Svelte アイランド（`src/components/svelte/SvelteIsland.svelte`）は、サーバーで検出されたロケールを prop として受け取り、インタラクティブな部分のために `svelte-intlayer` へ渡します。

```bash
.
├── src
│   ├── app.content.ts                # App content declaration
│   ├── components
│   │   └── svelte
│   │       ├── SvelteIsland.svelte   # Svelte island (content + locale switcher)
│   │       └── LocalizedLink.svelte
│   ├── lib
│   │   └── localizedNavigate.ts
│   └── pages
│       ├── [...locale]
│       │   └── index.astro           # Localized page mounting the island
│       ├── robots.txt.ts             # robots.txt endpoint
│       └── sitemap.xml.ts            # Localized sitemap endpoint
├── astro.config.ts                   # Astro config with the intlayer() and svelte() integrations
├── intlayer.config.ts
├── package.json
└── tsconfig.json
```

### 設定

アプリケーションの言語を設定するための設定ファイルを作成します：

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // その他のロケール
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

> この設定ファイルを使用して、ローカライズされたURL、ミドルウェアのリダイレクト、クッキー名、コンテンツ宣言の場所と拡張子、コンソールでのIntlayerログの無効化などを設定できます。利用可能なパラメータの全リストについては、[設定ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)を参照してください。

- [設定ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)

</Step>
<Step number={4} title="Astro設定へのIntlayerの統合">

Astroの設定にintlayerプラグインとSvelte統合を追加します。

```typescript fileName="astro.config.ts"
// @ts-check

import { intlayer } from "astro-intlayer";
import svelte from "@astrojs/svelte";
import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
  site: "https://example.com",
  integrations: [intlayer(), svelte()],
});
```

> Astro統合プラグイン `intlayer()` は、IntlayerをAstroと統合するために使用されます。コンテンツ宣言ファイルの構築を確実にし、開発モードで監視します。Astroアプリケーション内でIntlayerの環境変数を定義し、パフォーマンス最適化のためのエイリアスを提供します。`site` は `Astro.site` を設定します。以下の canonical と hreflang のリンクに必要です。

> `svelte()` 統合により、`client:only="svelte"` を通じてSvelteコンポーネントアイランドを使用できるようになります。

</Step>
<Step number={5} title="コンテンツの宣言">

翻訳を保存するためのコンテンツ宣言を作成・管理します：

```typescript fileName="src/app.content.ts"
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: t({
      en: "Hello World",
      fr: "Bonjour le monde",
      es: "Hola mundo",
      ja: "こんにちは世界",
    }),
  },
} satisfies Dictionary;

export default appContent;
```

> コンテンツ宣言はアプリケーションのどこにでも定義できます：プロジェクト内のすべての `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` ファイルが読み込まれます。検索する場所を制限するには、[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)を使ってください。

> 詳細については、[コンテンツ宣言のドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)を参照してください。

- [コンテンツ宣言のドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)

</Step>
<Step number={6} title="Astroでのコンテンツの使用">

`astro-intlayer` がエクスポートするフックを使用して、`.astro` ファイルで辞書を利用します。これらは `react-intlayer` と同じシグネチャを共有しており、`useIntlayer("key")` は辞書の内容を返し、`useLocale()` は現在のロケールを引数なしで返します。

ロケールは `astro-intlayer` ミドルウェアから取得されます。このミドルウェアは独自の `src/middleware.ts` の前に登録され、各リクエストについて URL プレフィックス、クライアントが保持するロケール（Cookie またはヘッダー）、`Accept-Language` の順に解決し、`Astro.locals.intlayer` に保存します。事前レンダリングされたページは訪問者ごとに一度だけレンダリングされるため、URL のみを使用します。

また、各ページにhreflangや正規リンクなどのSEOメタデータを追加し、クライアントサイドのインタラクティブなコンテンツのためにSvelteアイランドを組み込む必要があります。

```astro fileName="src/pages/[...locale]/index.astro"
---
import { useIntlayer, useLocale } from "astro-intlayer";
import {
  getLocalizedUrl,
  getPrefix,
  localeMap,
  defaultLocale,
  getHTMLTextDir,
} from "intlayer";
import SvelteIsland from "../../components/svelte/SvelteIsland.svelte";

export const getStaticPaths = () => {
  return localeMap(({ locale }) => ({
    params: { locale: getPrefix(locale).localePrefix },
  }));
};

// ミドルウェアによって解決されたロケール（例: /ja/about -> 'ja'）
const { locale } = useLocale();

// そのロケールの 'app' 辞書の内容
const { title } = useIntlayer("app");
---

<!doctype html>
<html lang={locale} dir={getHTMLTextDir(locale)}>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <title>{title}</title>

    <!-- 正規リンク: このページのプライマリバージョンであることを検索エンジンに伝えます -->
    <link
      rel="canonical"
      href={new URL(getLocalizedUrl(Astro.url.pathname, locale), Astro.site)}
    />

    <!-- Hreflang: すべてのローカライズされたバージョンについてGoogleに伝えます -->
    {
      localeMap(({ locale: mapLocale }) => (
        <link
          rel="alternate"
          hreflang={mapLocale}
          href={new URL(
            getLocalizedUrl(Astro.url.pathname, mapLocale),
            Astro.site
          )}
        />
      ))
    }

    <!-- x-default: 言語が一致しないユーザー向けのフォールバックオプション -->
    <link
      rel="alternate"
      hreflang="x-default"
      href={new URL(
        getLocalizedUrl(Astro.url.pathname, defaultLocale),
        Astro.site
      )}
    />
  </head>
  <body>
    <!-- Svelteアイランドは言語切り替えを含むすべてのインタラクティブなコンテンツをレンダリングします -->
    <SvelteIsland locale={locale} client:only="svelte" />
  </body>
</html>
```

> コンテンツを `string` 型の属性（`alt`、`title`、`href`、`aria-label` など）で使うには、ノードの value を使います。

> ```tsx
> <img src={content.image.src.value} alt={content.image.value} />
> <img src={content.image.src.toString()} alt={content.image.toString()} />
> <img src={String(content.image.src)} alt={String(content.image)} />
> ```

> `Astro.locals.intlayer` は、独自のミドルウェアやエンドポイントにも `locale`、`defaultLocale`、`availableLocales` を公開します。第2引数としてロケールまたはセレクターを渡すことで（`useIntlayer("app", "fr")`、`useIntlayer("faq", { item: 2 })`）、1回の呼び出しに対してリクエストロケールを上書きできます。

> **ルーティング設定に関する注意:**
> フォルダ構成は `intlayer.config.ts` の `routing.mode` 設定によって決まります。
>
> - **`prefix-no-default`（デフォルト）:** デフォルト locale にはプレフィックスがなく、他の locale には付きます。`[...locale]` を使います。
> - **`prefix-all`:** すべての URL に locale プレフィックスが付きます。ルートを別途扱わないなら、通常の `[locale]` フォルダで十分です。
> - **`search-params` または `no-prefix`:** locale フォルダは不要です。locale は検索パラメータや cookie から取得します。

</Step>
<Step number={7} title="Svelteアイランドコンポーネントの作成">

Svelteアプリケーションをラップするアイランドコンポーネントを作成します。ストアにアクセスする前に、サーバーによって検出されたロケールを使用して `setupIntlayer` を呼び出す必要があります。

```svelte fileName="src/components/svelte/SvelteIsland.svelte"
<script lang="ts">
  import { untrack } from "svelte";
  import { useIntlayer, useLocale, setupIntlayer } from "svelte-intlayer";
  import { getLocalizedUrl, getLocaleName, type LocalesValues } from "intlayer";

  let { locale }: { locale: LocalesValues } = $props();

  setupIntlayer(untrack(() => locale));

  const content = useIntlayer("app");
  const { locale: currentLocale, availableLocales, setLocale } = useLocale({
    onLocaleChange: (newLocale: LocalesValues) => {
      window.location.href = getLocalizedUrl(window.location.pathname, newLocale);
    },
  });
</script>

<div>
  <h1>{$content.title}</h1>
  <!-- 言語切り替え器はアイランドにインラインでレンダリングされます -->
  <div class="locale-switcher">
    <span class="switcher-label">言語を切り替える:</span>
    <div class="locale-buttons">
      {#each availableLocales as localeItem}
        <button
          class="locale-btn {localeItem === $currentLocale ? 'active' : ''}"
          disabled={localeItem === $currentLocale}
          onclick={() => setLocale(localeItem)}
        >
          <span class="ls-own-name">{getLocaleName(localeItem)}</span>
          <span class="ls-current-name">{getLocaleName(localeItem, $currentLocale)}</span>
          <span class="ls-code">{localeItem.toUpperCase()}</span>
        </button>
      {/each}
    </div>
  </div>
</div>
```

> `locale` プロップはAstroページ（サーバー検出）から渡され、`setupIntlayer` を初期化するために使用されます。これにより、コンポーネント内のすべてのストアの初期ロケールとなります。

### 国際化されたリンク

アイランド内の `<a href="/about">` は、フランス語の読者を英語のページへ案内してしまいます。`localizeHref` でリンクをアイランドのロケールにローカライズします。

```svelte fileName="src/components/svelte/LocalizedLink.svelte"
<script lang="ts">
  import { localizeHref } from "intlayer";
  import type { HTMLAnchorAttributes } from "svelte/elements";
  import { useLocale } from "svelte-intlayer";

  let {
    href,
    children,
    ...attributes
  }: HTMLAnchorAttributes & { href: string } = $props();
  const { locale } = useLocale();
</script>

<a {...attributes} href={localizeHref(href, $locale)}>{@render children?.()}</a>
```

外部リンク、相対パス（`#faq`、`../`）、ファイル（`/logo.png`）はそのまま残ります。

<Tabs group="localized-link">
  <Tab label="コンポーネント" value="component">

アイランド内でも同じ方法で `navigate`（`astro:transitions/client`）の遷移先をローカライズします。以下の関数では、`localizedNavigate("/about")` で `/fr/about` に移動します。

```ts fileName="src/lib/localizedNavigate.ts"
import { navigate } from "astro:transitions/client";
import { getLocaleFromPath, localizeHref } from "intlayer";

export const localizedNavigate = (
  href: string,
  options?: Parameters<typeof navigate>[1]
) =>
  navigate(
    localizeHref(href, getLocaleFromPath(window.location.href)),
    options
  );
```

  </Tab>
  <Tab label="localize()" value="localize">

アイランドまたは `<script>` 内で、`navigate`（`astro:transitions/client`）を `localize` でラップします。`localizedNavigate("/about")` で `/fr/about` に移動します。

```ts fileName="src/lib/localizedNavigate.ts"
import { navigate } from "astro:transitions/client";
import { localize } from "astro-intlayer/navigation";

export const localizedNavigate = localize(navigate);
```

- 別のロケールへ移動するには `locale` を渡します。`localize(navigate, { locale: "es" })("/about")` は `/es/about` に移動します。

  </Tab>
  <Tab label="プラグイン" value="plugin">

`navigation` オプションは、ビルド時にあなたのコードの中だけで、アイランド内の `navigate`（`astro:transitions/client`）と `.astro` ファイルの `<a>` 要素をローカライズします。インポートはそのままで、`navigate("/about")` は `/fr/about` に移動します。

```ts fileName="astro.config.ts"
import svelte from "@astrojs/svelte";
import { intlayer } from "astro-intlayer";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://example.com",
  integrations: [intlayer({ navigation: true }), svelte()],
});
```

アイランドの `<a>` 要素は引き続き `LocalizedLink` を使います。`.astro` ファイルでは、別の言語へのリンクは `hreflang` でその言語を指定します。`<a href="/about" hreflang="es">` は `/es/about` に移動します。

  </Tab>
</Tabs>

</Step>
<Step number={8} title="言語切り替え機能の追加">

言語切り替え機能はSvelteアイランド（ステップ7参照）に直接組み込まれています。`svelte-intlayer` の `useLocale` を使用し、ユーザーが新しい言語を選択したときにローカライズされたURLに移動します：

```svelte fileName="src/components/svelte/SvelteIsland.svelte"
<script lang="ts">
  import { useLocale } from "svelte-intlayer";
  import { getLocalizedUrl, getLocaleName, type LocalesValues } from "intlayer";

  // ステップ7と同様のlocale/setupIntlayer設定を再利用...

  const {
    locale: currentLocale,
    availableLocales,
    setLocale,
  } = useLocale({
    onLocaleChange: (newLocale: LocalesValues) => {
      // 言語変更時にローカライズされたURLに移動
      window.location.href = getLocalizedUrl(window.location.pathname, newLocale);
    },
  });
</script>

<div class="locale-switcher">
  <span class="switcher-label">言語を切り替える:</span>
  <div class="locale-buttons">
    {#each availableLocales as localeItem}
      <button
        class="locale-btn {localeItem === $currentLocale ? 'active' : ''}"
        disabled={localeItem === $currentLocale}
        onclick={() => setLocale(localeItem)}
      >
        <span class="ls-own-name">{getLocaleName(localeItem)}</span>
        <span class="ls-current-name">{getLocaleName(localeItem, $currentLocale)}</span>
        <span class="ls-code">{localeItem.toUpperCase()}</span>
      </button>
    {/each}
  </div>
</div>
```

> **固定の維持に関する注意:**
> `setLocale` は設定を cookie に保存し、続いて `onLocaleChange` が `window.location.href` でローカライズされた URL を読み込むため、次回以降の訪問でも選択が記憶されます。

</Step>
<Step number={9} title="サイトマップとRobots.txt">

Intlayerは、動的にローカライズされたサイトマップとrobots.txtファイルを生成するためのユーティリティを提供します。

#### サイトマップ

Intlayer には、アプリケーションのサイトマップを簡単に作成できるサイトマップ ジェネレーターが組み込まれています。ローカライズされたルートを処理し、検索エンジンに必要なメタデータを追加します。

> Intlayer によって生成されたサイトマップは、`xhtml:link` 名前空間 (Hreflang XML Extensions) をサポートしています。生の URL のみを表示するデフォルトのサイトマップ ジェネレーターとは異なり、Intlayer はページのすべての言語バージョン (例: `/about`、`/fr/about`、`/es/about`) 間に必要な双方向リンクを自動的に作成します。これにより、検索エンジンが正しい言語バージョンを正しい対象者に正しくインデックス付けして提供できるようになります。

すべてのローカライズされたルートを含むサイトマップを生成するために、`src/pages/sitemap.xml.ts` を作成します。

```typescript fileName="src/pages/sitemap.xml.ts"
import type { APIRoute } from "astro";
import { generateSitemap, type SitemapUrlEntry } from "intlayer";

const pathList: SitemapUrlEntry[] = [
  { path: "/", changefreq: "daily", priority: 1.0 },
  { path: "/about", changefreq: "monthly", priority: 0.7 },
];

export const GET: APIRoute = () => {
  const xmlOutput = generateSitemap(pathList, {
    siteUrl: "https://example.com",
  });

  return new Response(xmlOutput, {
    headers: { "Content-Type": "application/xml" },
  });
};
```

#### Robots.txt

検索エンジンのクロールを制御するために `src/pages/robots.txt.ts` を作成します。

```typescript fileName="src/pages/robots.txt.ts"
import type { APIRoute } from "astro";
import { getMultilingualUrls } from "intlayer";

const getAllMultilingualUrls = (urls: string[]) =>
  urls.flatMap((url) => Object.values(getMultilingualUrls(url)) as string[]);

const disallowedPaths = getAllMultilingualUrls(["/admin", "/private"]);

export const GET: APIRoute = ({ site }) => {
  const robotsTxt = [
    "User-agent: *",
    "Allow: /",
    ...disallowedPaths.map((path) => `Disallow: ${path}`),
    "",
    `Sitemap: ${new URL("/sitemap.xml", site).href}`,
  ].join("\n");

  return new Response(robotsTxt, {
    headers: { "Content-Type": "text/plain" },
  });
};
```

</Step>
<Step number={10} title="Extract the content of your components" isOptional={true}>

既存のコードベースがある場合、何千ものファイルを手動で変換するのは時間がかかる作業になります。

このプロセスを簡素化するため、Intlayer はコンポーネントを変換してコンテンツを自動抽出する [コンパイラー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md) / [エクストラクター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md) を提供しています。

- [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)
- [extractor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)

設定するには、`intlayer.config.ts` ファイルに `compiler` セクションを追加します：

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Rest of your config
  compiler: {
    /**
     * Indicates if the compiler should be enabled.
     */
    enabled: true,

    /**
     * Indicates if the components should be saved after being transformed.
     *
     * - If `true`, the compiler will rewrite the component file in the disk. So the transformation will be permanent, and the compiler will skip the transformation for the next process. That way, the compiler can transform the app, and then it can be removed.
     *
     * - If `false`, the compiler will inject the `useIntlayer()` function call into the code in the build output only, and keep the base codebase intact. The transformation will be done only in memory.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value='Extract command'>

Run the extractor to transform your components and extract the content

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

 </Tab>
 <Tab value='Babel compiler'>

アプリケーションをビルドしてコンポーネントを変換し、コンテンツを抽出します。

```bash packageManager="npm"
npm run build # Or npm run dev
```

```bash packageManager="pnpm"
pnpm run build # Or pnpm run dev
```

```bash packageManager="yarn"
yarn build # Or yarn dev
```

```bash packageManager="bun"
bun run build # Or bun run dev
```

 </Tab>
</Tabs>

</Step>

</Steps>

### TypeScriptの設定

Intlayerはモジュール拡張（module augmentation）を使用してTypeScriptの利点を活かし、コードベースをより堅牢にします。

<Columns>
  <Column>

![オートコンプリート](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)

  </Column>
  <Column>

![翻訳エラー](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

  </Column>
</Columns>

TypeScriptの設定に自動生成された型が含まれていることを確認してください。

```json5 fileName="tsconfig.json"
{
  // ... 既存のTypeScript設定
  include: [
    // ... 既存のTypeScript設定
    ".intlayer/**/*.ts", // 自動生成された型を含める
  ],
}
```

### Gitの設定

Intlayerによって生成されたファイルを無視することをお勧めします。これにより、それらをGitリポジトリにコミットすることを避けることができます。

そのためには、`.gitignore`ファイルに以下の指示を追加してください：

```bash
# Intlayerによって生成されたファイルを無視
.intlayer
```

### VS Code拡張機能

Intlayerを使用した開発体験を向上させるために、**公式のIntlayer VS Code拡張機能**をインストールできます。

- [VS Code Marketplaceからインストール](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

この拡張機能は以下を提供します：

- 翻訳キーの**オートコンプリート**。
- 欠落している翻訳の**リアルタイムエラー検出**。
- 翻訳されたコンテンツの**インラインプレビュー**。
- 翻訳を簡単に作成・更新するための**クイックアクション**。

拡張機能の使用方法の詳細については、[Intlayer VS Code拡張機能のドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)を参照してください。

- [Intlayer VS Code拡張機能のドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)

### さらに詳しく

さらに詳しく知りたい場合は、[ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)を実装したり、[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)を使用してコンテンツを外部化したりすることもできます。

![ビジュアルエディタ：アプリ上で選択したテキストと、サイドパネルに表示された英語、フランス語、スペイン語の値](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

## よくある質問

<FAQ>

<Question title="Svelte island を持つ Astro サイトを国際化するには、どのようなソリューションがありますか？">

Astro の組み込み `i18n` オプションはロケールプレフィックスとリダイレクトを処理しますが、コンテンツ自体は処理しないため、メッセージレイヤーが依然として必要です。さらに、island は Astro ではなく Svelte で動作するという別の問題があります。

- **Astro の `i18n` と手書きの辞書**、そして island 内の **`svelte-i18n`**: 同期を保つべき2つのコンテンツソースがあり、それらの間に共有された型定義はありません。
- **`Intlayer`**: 両方に対応する単一のコンテンツレイヤー。`astro-intlayer` は `.astro` ページをカバーし、`svelte-intlayer` は Svelte island をカバーし、同じ宣言を読み込みます。

ラベルを一度宣言し、それを静的ページとインタラクティブな island の両方で使用できることが、ここで単一のコンテンツレイヤーを選択する理由です。[Intlayer を選ぶ理由](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/interest_of_intlayer.md) を参照してください。

- [Intlayer を選ぶ理由](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/interest_of_intlayer.md)

</Question>
<Question title="i18n は Astro の bundle サイズにどれくらい影響しますか？">

名前空間ベースの構成よりずっと小さくなります。ページはレンダリングしないカタログをダウンロードしないためです。ビルド時にレンダリングされる Astro ページは翻訳済みの HTML だけを配信し、辞書は含みません。辞書を受け取るのはアイランドだけです。コンパイラは各コンテンツ呼び出しをコンポーネントが使うエントリに解決し、残りは[動的辞書](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/index.md)が locale ごとに分割します。一般的な代替手段と比べ、Intlayer は bundle とページのサイズを最大 50% 削減します。[bundle の最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)と[ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md)を参照してください。

- [動的辞書](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/index.md)
- [bundle の最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)
- [ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md)

</Question>
<Question title="コンポーネントを書き直さずに `svelte-i18n` から移行できますか？">

ほぼ可能です。[svelte-i18n からの移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/svelte-i18n.md)でコンテンツを移します。段階的に進める場合は、[JSON 同期プラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md)が JSON カタログを信頼できる唯一の情報源として保ち、そこから辞書を生成するので、コンポーネントを一つずつ移行できます。移行中も2つの層は同期されたままです。

- [Svelte I18n 移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/svelte-i18n.md)
- [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md)

</Question>
<Question title="既存の JSON 翻訳ファイルを保持できますか？">

はい。[sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md) は、`/messages/{locale}/{namespace}.json` ファイルを信頼できる情報源として保持し、それらから双方向に Intlayer 辞書を生成します。[sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-po.md) は gettext カタログに対しても同様の処理を行い、[ロケールごとのファイル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/per_locale_file.md) を使用すると、ロケールを1つのファイルにまとめるのではなく、言語ごとにコンテンツを分割できます。

- [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md)
- [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-po.md)
- [ロケールごとのファイル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/per_locale_file.md)

</Question>
<Question title="コンテンツをキーごとに移動する必要がありますか？">

いいえ。`npx intlayer extract` がコンポーネントからユーザー向けの文字列を抜き出し、各コンポーネントの隣の `.content` ファイルに書き出すので、diff を確認するだけです。このガイドのステップ 10 を参照してください。文字列を1つずつカタログにコピーすることはありません。

完全自動化されたパイプラインの場合、[Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md) がビルド時に同じ処理を行います。変更があるたびに JSX、TSX、Vue、Svelte のソースをスキャンし、辞書を生成し、ホットモジュールリプレイスメントを通じてそれらを同期させます。これにより、手動で管理するキーは一切なくなります。

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)

コンパイラには二つの制限があります。静的解析を使うため、実行時にしか存在しない文字列（API のエラーコードや CMS のフィールド）は扱えません。また、ユーザー向けテキストと `className="active"` やステータスコードのようなロジックを区別する必要があり、大きな codebase ではいくつかのアノテーションが必要です。[extract コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)はあなたが確認する形なので、どちらも避けられます。

- [extract コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)

</Question>
<Question title="利用可能なエディタおよび AI エージェントツールは何ですか？">

5つのツールがあり、すべてオプションです。

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)**: `useIntlayer` キーからそれを宣言するコンテンツファイルにジャンプしたり、コンポーネントからコンテンツを抽出したり、コマンドパレットまたは専用の Intlayer タブから build、fill、test、push、pull を実行したりできます。
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)**: LSP をサポートする任意のエディタで同様の認識機能を提供します。定義へのジャンプ、すべての参照の検索、翻訳された値のホバープレビュー、キーとフィールドのオートコンプリート、どこにも宣言されていないキーに対する警告などがあります。また、`i18next`、`react-i18next`、`next-intl`、`use-intl` の呼び出しも解決するため、移行中に役立ちます。
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)**: Intlayer のドキュメントと CLI を Cursor、VS Code、Claude Desktop、Claude Code、ChatGPT に公開します。これにより、アシスタントは推測ではなく現在のドキュメントから回答し、`intlayer fill` などのコマンドを自身で実行できます。
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)**: `intlayer-config`、`intlayer-cli`、`intlayer-content` などの特化したスキルに加え、フレームワークごとのスキルがあり、エージェントにルーティング設定とコンテンツノードの型を教えます。
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/eslint.md)**: `no-raw-text` はハードコードされた文字列にフラグを立て、静的辞書キーと未使用コンテンツに対する追加のルールを提供します。

</Question>
<Question title="Svelte island 内に別の i18n ライブラリが必要ですか？">

いいえ。`svelte-intlayer` は Astro 側と同じ辞書を読み込むため、`svelte-i18n` を一緒にインストールする必要はありません。ステップ7では、island コンポーネントがアクティブなロケールをページから受け取り、再度解決しない様子を示しています。

</Question>
<Question title="`useIntlayer` が返すコンテンツを分割代入できますか？">

`.astro` ファイルでは、そのまま分割代入できます。`astro-intlayer` の `useIntlayer` はコンテンツ自体を返すためです。Svelte island では `$derived` を使います。`svelte-intlayer` の `useIntlayer` は Svelte のストアを返すため、`const { title } = useIntlayer("app")` は `undefined` になります。まず `$` でストアを読み取り、それから分割代入します：

```svelte
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("app");
  const { title } = $derived($content);
</script>

<h1>{title}</h1>
```

`$derived` は各フィールドをロケールと同期させます。これを使わない場合、`const { title } = $content` はコンテンツを一度だけ読み取り、ロケールが変わっても更新されません。

</Question>
<Question title="island はページがどのロケールをレンダリングしているかをどのように知りますか？">

Astro ページがロケールを prop として渡し、アイランド内の `setupIntlayer` がそれを受け取るため、アイランドはページと同じ言語で表示されます。ブラウザでロケールを独自に検出するアイランドは、最初にデフォルト言語が一瞬表示されることがあります。

</Question>
<Question title="翻訳されたコンテンツは静的 HTML として提供されますか？">

Astro の部分については、はい。ビルド時にレンダリングされるため、クローラーは JavaScript を実行せずに、ローカライズされたページを純粋な静的 HTML として読み取れます。辞書を受け取るのはアイランドだけで、表示するロケールの分のみです。

</Question>
<Question title="ローカライズされたルーティングとロケールスイッチャーはどのように設定しますか？">

ステップ8でスイッチャーについて説明しています。`routing.mode` は URL スキームを決定します: `"prefix-no-default"` (デフォルト、`/about` と `/fr/about`)、`"prefix-all"`、`"no-prefix"`、または `"search-params"`。また、`routing.domains` はロケールを独自のドメインにマッピングします。`getLocalizedUrl` は現在のパスを書き換え、言語を切り替えても読者が同じページに留まるようにします。[設定リファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md) を参照してください。

- [設定リファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)

</Question>
<Question title="ローカライズされた sitemap と hreflang タグはどのように生成しますか？">

ステップ 9 で `sitemap.xml` と `robots.txt` を扱います。`getMultilingualUrls` は宣言された各 locale の代替 URL を生成します。ステップ 6 と同じように、`getLocalizedUrl` と `defaultLocale` で `x-default` を追加してください。検索エンジンは `x-default` を含むこれらのリンクを使って、ページの正しい言語版を表示します。

</Question>
<Question title="AI を使ってサイトを自動的に翻訳するにはどうすればよいですか？">

`npx intlayer fill` を実行します。選択した LLM を使用し、独自のプロバイダーと API キーを使って不足している翻訳を埋めます。`--git-diff` は、ブランチで変更されたコンテンツに実行を限定します。[fill コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/fill.md) および [CI/CD 連携](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/CI_CD.md) を参照してください。

- [fill コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/fill.md)
- [CI/CD 連携](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/CI_CD.md)

</Question>
<Question title="Intlayer は複数形、性別、リッチテキストをサポートしていますか？">

はい、[複数形](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/plurial.md)、[性別に基づくコンテンツ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/gender.md)、条件、[挿入](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/insertion.md)、長文テキスト用の [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/markdown.md)、そして数値、日付、通貨用の [フォーマッター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/formatters.md) をサポートしています。

- [複数形](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/plurial.md)
- [性別に基づくコンテンツ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/gender.md)
- [挿入](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/markdown.md)
- [フォーマッター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/formatters.md)

</Question>
<Question title="翻訳者はコードに触れずにコンテンツを編集できますか？">

独自のインフラストラクチャで動作し、実行中のアプリ上で誰でもテキストを直接編集できる [ビジュアルエディタ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md) を通じて、またはコンテンツを外部化してデプロイなしで変更できるようにする [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md) を通じて可能です。

- [ビジュアルエディタ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

</Question>
<Question title="ビジュアルエディターのコストはどれくらいですか？不要な場合はオーバースペックですか？">

Intlayerの[ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)は、セットアップされていない場合はアプリケーションへの**コストはゼロ**です。追加のロジックは、明示的に有効化され、必要な場合にのみ読み込まれます。

- [ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)

有効にした場合でも、ロジックの大半は[studio.intlayer.org](https://studio.intlayer.org)のサーバーエディターまたは`intlayer-editor`パッケージによって処理されるため、負荷は極めて軽量です（有効化時に動的に読み込まれる+5 kBのみ）。ビジュアル編集を必要とせず、シンプルな翻訳ソリューションのみが必要な場合、Intlayerがアプリにオーバーヘッドを追加することはありません。

</Question>
<Question title="Intlayer は無料でオープンソースですか？">

はい、MIT ライセンスの下で、商用利用も含まれます。ホスト型 Studio はオプションの有料サービスですが、[セルフホスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md) することも可能です。

- [セルフホスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)

</Question>

</FAQ>
