---
createdAt: 2025-11-20
updatedAt: 2026-12-22
priority: 9
title: "SvelteKit i18n - あなたのアプリを翻訳する完全ガイド"
description: "SvelteKit に Intlayer を導入：hooks によるロケールルーティング、load 関数とコンポーネントでの翻訳コンテンツ、hreflang とサイトマップ。"
keywords:
  - 国際化
  - ドキュメント
  - Intlayer
  - SvelteKit
  - JavaScript
  - SSR
slugs:
  - doc
  - environment
  - sveltekit
applicationTemplate: https://github.com/aymericzip/intlayer-sveltekit-template
applicationShowcase: https://intlayer-sveltekit-template.vercel.app
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "`hooks.server.ts` で `createIntlayerWebProxyHandler` によりロケールプロキシを実行し、ガイドを SvelteKit 3 に更新"
  - version: 10.0.0
    date: 2026-12-19
    changes: "`contentDir` と `compiler.output` の代わりにコンテンツルールを使用"
  - version: 9.12.0
    date: 2026-12-11
    changes: "ローカライズされたリンクとナビゲーションに `localize` を使用"
  - version: 9.11.0
    date: 2026-12-08
    changes: "SvelteKit 3 / SvelteKit 2 のタブを追加し、サンプルをSvelte 5の構文に更新"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Solid の useIntlayer API の使用法を直接プロパティアクセスに更新"
  - version: 7.5.9
    date: 2025-12-30
    changes: "initコマンドを追加"
  - version: 7.1.10
    date: 2025-11-20
    changes: "初期履歴"
author: aymericzip
---

# Intlayerを使ってSvelteKitのウェブサイトを翻訳する

<Tabs defaultTab="code">
  <Tab label="コード" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-sveltekit-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Cách quốc tế hóa ứng dụng của bạn bằng Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="デモ" value="demo">

<iframe
  src="https://intlayer-sveltekit-template.vercel.app"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="デモ - intlayer-sveltekit-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## 目次

<TOC/>

## なぜ他の選択肢ではなく Intlayer なのか？

「svelte-i18n」や「i18next」などの主要なソリューションと比較して、Intlayer は次のような統合された最適化を備えたソリューションです。

<AccordionGroup>
<Accordion header="Full SvelteKit coverage">

Intlayer は、**多言語ルーティング**、**SSR サポート**、およびスケーリング国際化 (i18n) に必要なすべての機能を提供することにより、SvelteKit と完全に連携するように最適化されています。

</Accordion>
<Accordion header="バンドルサイズ (Bundle Size)">

巨大な JSON ファイルをページ全体に読み込む代わりに、必要なコンテンツのみをロードします。Intlayer は**バンドルサイズとページ容量を最大 50% 削減**します。

</Accordion>
<Accordion header="保守性">

アプリケーションのコンテンツのスコープを設定すると、大規模なアプリケーションの **メンテナンスが容易になります**。コンテンツコードベース全体を確認するという認知的負荷を負うことなく、単一の機能フォルダーを複製または削除できます。さらに、Intlayer は**完全な型安全性（TypeScript 型定義）**を提供し、コンテンツの正確性を保証します。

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

## SvelteKitアプリケーションでIntlayerをセットアップするステップバイステップガイド

[Application Template](https://github.com/aymericzip/intlayer-sveltekit-template) を GitHub で参照してください。

まずは新しいSvelteKitプロジェクトを作成しましょう。以下は最終的に作成する構成です：

```bash
.
├── intlayer.config.ts
├── package.json
├── src
│   ├── app.d.ts
│   ├── app.html
│   ├── hooks.server.ts
│   ├── lib
│   │   ├── LocaleSwitcher.svelte
│   │   └── LocalizedLink.svelte
│   ├── params.ts                 # SvelteKit 2: params/locale.ts
│   └── routes
│       ├── [[locale=locale]]
│       │   ├── +layout.svelte
│       │   ├── +layout.ts
│       │   ├── +page.svelte
│       │   ├── +page.ts
│       │   ├── about
│       │   │   ├── +page.svelte
│       │   │   ├── +page.ts
│       │   │   └── page.content.ts
│       │   ├── Counter.content.ts
│       │   ├── Counter.svelte
│       │   ├── Header.content.ts
│       │   ├── Header.svelte
│       │   ├── home.content.ts
│       │   └── layout.content.ts
│       ├── +layout.svelte
│       └── layout.css
├── static
│   ├── favicon.svg
│   └── robots.txt
├── tsconfig.json
└── vite.config.ts
```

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
- `vite.config.ts` に `intlayer()` プラグインを追加する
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
npm install intlayer svelte-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer svelte-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer svelte-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer svelte-intlayer
bun add vite-intlayer --save-dev
```

- **intlayer**: コアとなるi18nパッケージ。
- **svelte-intlayer**: Svelte/SvelteKit向けのコンテキストプロバイダーとストアを提供します。
- **vite-intlayer**: コンテンツ宣言をビルドプロセスに統合するViteプラグイン。

</Step>
<Step number={3} title="プロジェクトの設定">

プロジェクトのルートに設定ファイルを作成します:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

</Step>
<Step number={4} title="Intlayer を Vite 設定に統合する">

`vite.config.ts` を更新して、Intlayer プラグインを含めます。このプラグインは、コンテンツファイルのトランスパイルを処理します。

```typescript fileName="vite.config.ts"
import adapter from "@sveltejs/adapter-node";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(), // 順序が重要です。Intlayerはsvelteより前に配置する必要があります
    sveltekit({ adapter: adapter() }), // SvelteKit 3: svelte.config.js のオプション
  ],
});
```

> SvelteKit 3 はオプション（`adapter`、`prerender`…）を `sveltekit({...})` から読み込み、`svelte.config.js` ファイルは受け付けません。`tsconfig.json` は `$app/tsconfig` を extend します。SvelteKit 2 では、オプションを `svelte.config.js` に置いたまま `sveltekit()` を引数なしで呼び出し、`./.svelte-kit/tsconfig.json` を extend します。

</Step>
<Step number={5} title="コンテンツを宣言する">

`src` フォルダ内の任意の場所（例：`src/lib/content` またはコンポーネントの隣）にコンテンツ宣言ファイルを作成します。これらのファイルは、各ロケールに対して `t()` 関数を使用してアプリケーション用の翻訳可能なコンテンツを定義します。

```ts fileName="src/features/hero/hero.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero-section",
  content: {
    title: t({
      ja: "SvelteKitへようこそ",
      en: "Welcome to SvelteKit",
      fr: "Bienvenue sur SvelteKit",
      es: "Bienvenido a SvelteKit",
    }),
  },
} satisfies Dictionary;

export default heroContent;
```

</Step>
<Step number={6} title="Intlayerをコンポーネントで利用する">

これで、任意の Svelte コンポーネントで `useIntlayer` 関数を使用できます。これはロケールが変更されると自動的に更新されるリアクティブストアを返します。この関数は現在のロケール (SSR とクライアント側のナビゲーション の両方) を自動的に尊重します。

> **注記:** `useIntlayer` は Svelte store を返すため、リアクティブ値にアクセスするには `$` プレフィックスを使用する必要があります (例: `$content.title`)。

```svelte fileName="src/lib/components/Component.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  // "hero-section" は Step 4 で定義されたキーに対応しています
  const content = useIntlayer("hero-section");
  const Title = $derived($content.title);
</script>

<!-- シンプルなコンテンツとしてレンダリング  -->
<h1>{$content.title}</h1>
<!-- エディタを使用して編集可能なコンテンツをレンダリング -->
<h1><Title /></h1>
<!-- コンテンツを文字列としてレンダリング -->
<div aria-label={$content.title.value}></div>
<div aria-label={$content.title.toString()}></div>
<div aria-label={String($content.title)}></div>
```

</Step>
<Step number={7} title="ルーティングの設定" isOptional={true}>

以下の手順は、SvelteKit でロケールベースのルーティングをセットアップする方法を示しています。これにより、URL にロケールプレフィックス (例: `/en/about`, `/fr/about`) を含めることができ、SEO とユーザー体験が向上します。

```bash
.
└─── src
    ├── app.d.ts                  # ロケール型を定義
    ├── hooks.server.ts           # ロケールルーティングを管理
    ├── params.ts                 # ロケールパラメータを定義 (SvelteKit 2: params/locale.ts)
    └── routes
        ├── [[locale=locale]]     # ロケールを設定するためにルートグループでラップ
        │   ├── +layout.svelte    # ルートのローカルレイアウト
        │   ├── +layout.ts
        │   ├── +page.svelte
        │   ├── +page.ts
        │   └── about
        │       ├── +page.svelte
        │       └── +page.ts
        └── +layout.svelte         # フォントとグローバルスタイルのルートレイアウト
```

</Step>
<Step number={8} title="サーバーサイドのロケール検出を処理する">

SSR で正しいコンテンツをレンダリングするには、サーバーがロケールを知る必要があります。ロケールは URL のプレフィックスで決まります。`/fr/about` は訪問者にもクローラーにもフランス語で表示されます。プレフィックスのない URL では、Intlayer のプロキシが保存されたロケール（cookie）または `Accept-Language` ヘッダーを読み取り、リダイレクトします。たとえばフランス語の訪問者は `/about` から `/fr/about` に移動します。

Vite プラグイン `intlayer()` は開発サーバーでこのプロキシを実行します。本番サーバーでは、`src/hooks.server.ts` で `createIntlayerWebProxyHandler` を使って実行します:

```typescript fileName="src/hooks.server.ts"
import { building, dev } from "$app/env";
import * as builtConfiguration from "@intlayer/config/built";
import type { Handle } from "@sveltejs/kit/hooks";
import {
  defaultLocale,
  getHTMLTextDir,
  getLocaleFromPath,
  getLocaleLang,
} from "intlayer";
import { createIntlayerWebProxyHandler } from "vite-intlayer/web-proxy-handler";

type ProxyConfiguration = Parameters<
  typeof createIntlayerWebProxyHandler
>[0]["configuration"];

const runIntlayerProxy = createIntlayerWebProxyHandler({
  // プロジェクトのビルド済み設定（シークレットなし）
  configuration: builtConfiguration as unknown as ProxyConfiguration,
  isDevServer: dev,
  // サーバーエンドポイントにはロケールのプレフィックスを付けない
  ignore: (request) => request.url?.startsWith("/api/"),
});

export const handle: Handle = async ({ event, resolve }) => {
  let proxyHeaders = new Headers();

  // プリレンダリングされたページは全訪問者向けに一度だけレンダリングされるため、ロケールは URL だけで決まる
  if (!building) {
    const outcome = runIntlayerProxy({
      url: event.url,
      headers: event.request.headers,
    });

    // ロケールのリダイレクト（例: "/about" → "/fr/about"）
    if (outcome.kind === "response") return outcome.response;
    proxyHeaders = outcome.headers;
  }

  // URL のプレフィックスが優先: cookie のないクローラーでも "/fr" はフランス語で表示される
  const locale = getLocaleFromPath(event.url.pathname) ?? defaultLocale;
  event.locals.locale = locale;

  // src/app.html の <html lang dir>
  const response = await resolve(event, {
    transformPageChunk: ({ html }) =>
      html
        .replace("%lang%", getLocaleLang(locale))
        .replace("%dir%", getHTMLTextDir(locale)),
  });

  // プロキシが決定したロケールの Set-Cookie
  for (const [name, value] of proxyHeaders) {
    response.headers.append(name, value);
  }

  return response;
};
```

次に、`src/app.html` に `%lang%` と `%dir%` のプレースホルダーを追加します:

```html fileName="src/app.html"
<!doctype html>
<html lang="%lang%" dir="%dir%">
  <head>
    %sveltekit.head%
  </head>
  <body>
    <div style="display: contents">%sveltekit.body%</div>
  </body>
</html>
```

> プロキシは設定の `routing` セクション（プレフィックスモード、cookie またはヘッダーへの保存）に従います。[設定](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md) を参照してください。

- [設定](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)

> SvelteKit 2: `Handle` は `@sveltejs/kit` から、`building` と `dev` は `$app/environment` からインポートします。

> `adapter-node` では、プリレンダリングされたページは `handle` の実行前に静的ファイルとして配信されます。プロキシはそれ以外の URL にのみ適用されます。

ロケールが設定されていない場合、404エラーを返したいです。これを簡単にするために、ロケールが有効かどうかをチェックする `match` 関数を作成できます：

<Tabs group="sveltekit-version">
<Tab label="SvelteKit 3" value="sveltekit-3">

```ts fileName="src/params.ts"
import { defineParams } from "@sveltejs/kit/params";
import { locales } from "intlayer";

export const params = defineParams({
  locale: (param) => locales.find((locale) => locale === param),
});
```

</Tab>
<Tab label="SvelteKit 2" value="sveltekit-2">

```ts fileName="src/params/locale.ts"
import { locales, type Locale } from "intlayer";

export const match = (param: string): param is Locale =>
  locales.includes(param as Locale);
```

</Tab>
</Tabs>

> **Note:** `src/app.d.ts` にロケール定義が含まれていることを確認してください:
>
> ```typescript
> declare global {
>   namespace App {
>     interface Locals {
>       locale: import("intlayer").Locale;
>     }
>   }
> }
> ```

`+layout.svelte` ファイルの場合、i18n に関連しない静的コンテンツのみを保持するために、すべてを削除できます:

```svelte fileName="src/routes/+layout.svelte"
<script lang="ts">
	 import './layout.css';

    let { children } = $props();
</script>

<div class="app">
	{@render children()}
</div>

<style>
	.app {
    /*  */
	}
</style>
```

次に、`[[locale=locale]]` グループの下に新しいページとレイアウトを作成します:

```ts fileName="src/routes/[[locale=locale]]/+layout.ts"
import { defaultLocale } from "intlayer";
import type { LayoutLoad } from "./$types";

export const prerender = true;

export const load: LayoutLoad = ({ params }) => ({
  // "params.locale" は src/params.ts で検証された宣言済みロケール
  locale: params.locale ?? defaultLocale,
});
```

```svelte fileName="src/routes/[[locale=locale]]/+layout.svelte"
<script lang="ts">
	import { untrack } from 'svelte';
	import { useIntlayer, setupIntlayer } from "svelte-intlayer";
	import Header from './Header.svelte';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	// ルートからのロケールでIntlayerを初期化
	const intlayer = setupIntlayer(untrack(() => data.locale));
	// ロケール間を移動したときにロケールを同期する
	$effect.pre(() => {
		intlayer.setLocale(data.locale);
	});
	// レイアウトコンテンツ辞書を使用
	const layoutContent = useIntlayer('layout');
</script>

<Header />

<main>
	{@render children()}
</main>

<footer>
	<p>
		{$layoutContent.footer.prefix.value}{' '}
		<a href="https://svelte.dev/docs/kit">{$layoutContent.footer.linkLabel.value}</a>{' '}
		{$layoutContent.footer.suffix.value}
	</p>
</footer>

<style>
  /*  */
</style>
```

```ts fileName="src/routes/[[locale=locale]]/+page.ts"
export const prerender = true;
```

```svelte fileName="src/routes/[[locale=locale]]/+page.svelte"
<script lang="ts">
	import { useIntlayer } from "svelte-intlayer";

	// ホームコンテンツ辞書を使用
	const homeContent = useIntlayer('home');
</script>

<svelte:head>
	<title>{$homeContent.title.value}</title>
</svelte:head>

<section>
	<h1>
		{$homeContent.title}
	</h1>
</section>

<style>
  /*  */
</style>
```

</Step>
<Step number={9} title="国際化されたリンク" isOptional={true}>

SEO のため、ルートをロケール接頭辞を付けることが推奨されます (例: `/en/about`, `/fr/about`)。このコンポーネントは現在のロケールで自動的にリンクに接頭辞を付けます。

```svelte fileName="src/lib/components/LocalizedLink.svelte"
<script lang="ts">
  import type { Snippet } from "svelte";
  import { localizeHref } from "intlayer";
  import { useLocale } from "svelte-intlayer";

  let { href = "", children }: { href?: string; children?: Snippet } = $props();
  const { locale } = useLocale();

  // 現在のロケールでURLにプレフィックスを付けるヘルパー
  const localizedHref = $derived(localizeHref(href, $locale));
</script>

<a href={localizedHref}>
  {@render children?.()}
</a>
```

SvelteKit 3 では `$lib` エイリアスが削除されました。コンポーネントをインポートするには、`package.json` に `#lib` の subpath import を宣言します（SvelteKit 2: `$lib/components/LocalizedLink.svelte`）:

```json fileName="package.json"
{
  "imports": {
    "#lib/*": "./src/lib/*"
  }
}
```

```svelte fileName="src/routes/[[locale=locale]]/Header.svelte"
<script lang="ts">
  import LocalizedLink from "#lib/components/LocalizedLink.svelte";
</script>

<LocalizedLink href="/about">概要</LocalizedLink>
```

外部リンク、相対パス（`#faq`、`../`）、ファイル（`/logo.png`）はそのまま残ります。

<Tabs group="localized-link">
  <Tab label="コンポーネント" value="component">

コードから遷移する場合も同じようにローカライズします。以下のフックを使うと、`localizedGoto("/about")` で `/fr/about` に移動します：

```typescript fileName="src/lib/useLocalizedGoto.ts"
import { goto } from "$app/navigation";
import { localizeHref } from "intlayer";
import { get } from "svelte/store";
import { useLocale } from "svelte-intlayer";

export const useLocalizedGoto = () => {
  const { locale } = useLocale();

  return (url: string, options?: Parameters<typeof goto>[1]) =>
    goto(localizeHref(url, get(locale)), options);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

コードから遷移するには、SvelteKit の `goto` を `localize` でラップします。`localizedGoto("/about")` は `/fr/about` に移動します。

```typescript fileName="src/lib/navigation.ts"
import { goto } from "$app/navigation";
import { localize } from "svelte-intlayer/navigation";

export const localizedGoto = localize(goto);
```

  </Tab>
  <Tab label="プラグイン" value="plugin">

`navigation` オプションは、ビルド時にあなたのコードの中だけで `goto` (`$app/navigation`) をローカライズします。import はそのままで、`goto("/about")` で `/fr/about` に移動します。

```ts fileName="vite.config.ts"
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { svelteKitNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [intlayer({ navigation: svelteKitNavigation() }), sveltekit()],
});
```

  </Tab>
</Tabs>

</Step>
<Step number={10} title="コンポーネントのコンテンツを抽出する" isOptional={true}>

既存のコードベースがある場合、数千のファイルを変換するのは時間がかかることがあります。

```svelte fileName="src/lib/components/LanguageSwitcher.svelte"
<script lang="ts">
  import { getLocalizedUrl, getLocaleName } from 'intlayer';
  import { useLocale } from "svelte-intlayer";
  import { page } from '$app/state';
  import { goto } from '$app/navigation';

  const { locale, setLocale, availableLocales } = useLocale({
    onLocaleChange: (newLocale) => {
      const localizedPath = getLocalizedUrl(page.url.pathname, newLocale);
      // スクロール位置とフォーカスを維持（SvelteKit 2: noScroll: true, keepFocus: true）
      goto(localizedPath, { reset: false });
    },
  });
</script>

<ul class="locale-list">
  {#each availableLocales as localeEl}
    <li>
      <a
        href={getLocalizedUrl(page.url.pathname, localeEl)}
        onclick={(e) => {
          e.preventDefault();
          setLocale(localeEl); // ストアにロケールを設定し、onLocaleChangeをトリガーします
        }}
        class:active={$locale === localeEl}
      >
        {getLocaleName(localeEl)}
      </a>
    </li>
  {/each}
</ul>

<style>
  /* */
</style>
```

</Step>
<Step number={11} title="バックエンドプロキシを追加する" isOptional={true}>

`intlayer()` プラグインは Vite の開発サーバーとプレビューサーバーでロケールプロキシを実行し、本番では `hooks.server.ts` が実行します（ステップ 8）。API ルートなど一部のリクエストをそのままにするには、両方に `ignore` 関数を渡します:

> Intlayer v9以降、`intlayerProxy()`は`intlayer()`プラグインに直接バンドルされ、`routing.enableProxy`オプション（デフォルトで`true`）を通じてデフォルトで有効になります。以下に示すように個別に登録することはオプションになりました。これは後方互換性のためと、プラグインの順序を制御する必要があるセットアップのために保持されています。`routing.enableProxy: false`を設定してオプトアウトできます。[v9リリースノート](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/releases/v9.md)を参照してください。

- [v9リリースノート](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/releases/v9.md)

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { sveltekit } from "@sveltejs/kit/vite";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
    sveltekit(),
  ],
});
```

</Step>
<Step number={12} title="ビジュアルエディターと Intlayer Studio を設定する" isOptional={true}>

intlayer エディターをセットアップするには、[intlayer エディターのドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)に従う必要があります。

- [intlayer エディターのドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)

Intlayer Studioをセットアップするには、[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)に従う必要があります。

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

intlayer editor selector を視覚化するには、intlayer のコンテンツ内でコンポーネント構文を使用する必要があります。

```svelte fileName="Component.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("component");

  const Component = $derived($content.component);
</script>

<div>

  <!-- シンプルなコンテンツとしてレンダリング  -->
  <h1>{$content.title}</h1>

  <!-- コンポーネントとしてレンダリング（エディタで必要） -->
  <Component />
</div>
```

</Step>
<Step number={13} title="コンポーネントのコンテンツを抽出する" isOptional={true}>

既存の codebase がある場合、数千のファイルを変換するのに時間がかかる可能性があります。

このプロセスを容易にするために、Intlayerは、コンポーネントを変換しコンテンツを抽出するための [コンパイラ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md) / [エクストラクタ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md) を提案しています。

- [コンパイラ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)
- [エクストラクタ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)

セットアップするには、`intlayer.config.ts` ファイルに `compiler` セクションを追加します。

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... 他の構成
  compiler: {
    /**
     * コンパイラを有効にするかどうかを指定します。
     */
    enabled: true,

    /**
     * 変換後にコンポーネントを保存するかどうかを指定します。これにより、コンパイラを一度だけ実行してアプリを変換し、その後削除することができます。
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value='抽出コマンド'>

コンポーネントを変換してコンテンツを抽出するためにエクストラクタを実行します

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
 <Tab value='Babelコンパイラ'>

 <Tabs>
 <Tab value='intlayer >= 9'>

> Since v9, the `intlayerCompiler` is included in the `intlayer` plugin. So you don't need to add it manually.

 </Tab>
 <Tab value='intlayer < 9'>

`intlayerCompiler` プラグインを含めるように `vite.config.ts` を更新します：

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer, intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(),
    intlayerCompiler(), // Adds the compiler plugin
  ],
});
```

 </Tab>
 </Tabs>

アプリケーションをビルドしてコンポーネントを変換し、コンテンツを抽出します。

```bash packageManager="npm"
npm run build # または npm run dev
```

```bash packageManager="pnpm"
pnpm run build # または pnpm run dev
```

```bash packageManager="yarn"
yarn build # または yarn dev
```

```bash packageManager="bun"
bun run build # または bun run dev
```

 </Tab>
</Tabs>
</Step>

</Steps>

### Git の設定

Intlayerによって生成されたファイルを無視することをお勧めします。

```plaintext fileName=".gitignore"
# Intlayerによって生成されたファイルを無視する
.intlayer
```

### さらに進む

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

## よくある質問

<FAQ>

<Question title="SvelteKit アプリを国際化するために利用できるさまざまなソリューションは何ですか？">

- **`svelte-i18n`** と **`typesafe-i18n`**: ストアベースのメッセージカタログで、load 関数に手動で配線します。
- **`Paraglide`**: コンパイルされたメッセージと強力な型付けの仕組みを備え、メッセージレイヤーのみに焦点を当てています。
- **`Intlayer`**: 最も高度なソリューションです。コードベースのどこにでもコンテンツを宣言でき（[各コンポーネントの隣またはセントラライズ](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/per-component_vs_centralized_i18n.md)）、ビルド時にコンパイルされます。ロケール対応ルーティング、サーバーサイドロケール検出、AI 翻訳、ビジュアルエディタ、Intlayer Studio を備えています。

SvelteKit ではサーバーサイドの部分に違いが現れます。hooks でのロケール検出、ローカライズされたリンク、エディタ統合がライブラリに付属しており、プロジェクトごとに組み立てる必要がありません。[Intlayer を選ぶ理由](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/interest_of_intlayer.md)と [Svelte i18n ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/svelte.md)を参照してください。

- [Intlayer を選ぶ理由](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/interest_of_intlayer.md)
- [Svelte i18n ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/svelte.md)

</Question>
<Question title="i18n は SvelteKit のバンドルサイズにどの程度の影響を与えますか？">

ネームスペースベースのセットアップよりもはるかに少なくなります。ページはレンダリングしないカタログをダウンロードしないためです。サーバーレンダリングされたマークアップはサーバー上でコンテンツを解決し、ビルド時コンパイラは `useIntlayer` 呼び出しをコンポーネントが使用する正確な辞書エントリに置き換えるため、未使用のキーと未使用の言語は削除され、[動的辞書](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/index.md)は残りをロケールごとに分割します。通常の代替案と比較すると、Intlayer はバンドルとページサイズを最大 50% 削減します。[バンドル最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)と[ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/svelte.md)を参照してください。

- [動的辞書](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/index.md)
- [バンドル最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)
- [ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/svelte.md)

</Question>
<Question title="`svelte-i18n` または `typesafe-i18n` からコンポーネントを書き直さずに移行できますか？">

ほぼ可能です。[Svelte I18n 移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/svelte-i18n.md)に従ってコンテンツを移動してください。段階的に移行することもできます。[sync JSON プラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md)は既存の JSON カタログを信頼できるソースとして保ち、それらから Intlayer 辞書を生成するため、両方のレイヤーが同期を保ちながらコンポーネントを 1 つずつ移動できます。

- [Svelte I18n 移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/svelte-i18n.md)
- [sync JSON プラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md)

</Question>
<Question title="既存の JSON 翻訳ファイルを保持できますか？">

はい。[sync JSON プラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md)は `/messages/{locale}/{namespace}.json` ファイルを信頼できるソースとして保ち、双方向で Intlayer 辞書を生成します。[sync PO プラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-po.md)は gettext カタログに対して同じことを行い、[ロケールごとのファイル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/per_locale_file.md)では 1 つのファイルにロケールをグループ化する代わりに言語ごとにコンテンツを分割できます。

- [sync JSON プラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md)
- [sync PO プラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-po.md)
- [ロケールごとのファイル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/per_locale_file.md)

</Question>
<Question title="コンテンツをキーごとに移動する必要がありますか？">

いいえ。`npx intlayer extract` を実行すると、Intlayer はコンポーネントを読み込み、ユーザーに見える文字列を抽出し、各コンポーネントの隣に `.content` ファイルを書き込むため、文字列をカタログに 1 つずつコピーする代わりに diff をレビューできます。このガイドのステップ 13 でそれについて説明しています。

完全に自動化されたパイプラインの場合、[Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)はビルド時に同じことを行います。変更のたびに JSX、TSX、Vue、Svelte ソースをスキャンし、辞書を生成し、hot module replacement を通じて同期を保つため、手動で保守するキーはまったくありません。

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)

コンパイラをオンにする前に知っておく価値のある 2 つの制限があります。静的分析によって機能するため、API エラーコードや CMS フィールドなど、実行時にのみ存在する文字列は到達不可能です。また、`className="active"` やステータスコードなどのアプリケーションロジックからユーザーに見える文字列を区別する必要があり、大規模なコードベースではいくつかのアノテーションが必要です。[extract コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)はあなたをループに保つことでその両方を回避します。

- [extract コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)

</Question>
<Question title="利用可能なエディタと AI エージェントツールは何ですか？">

5 つのピース、すべてオプションです：

- **[VS Code 拡張機能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)**: `useIntlayer` キーからそれを宣言するコンテンツファイルにジャンプし、コンポーネントからコンテンツを抽出し、コマンドパレットまたは専用の Intlayer タブからビルド、fill、test、push、pull を実行します。
- **[LSP サーバー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)**: LSP を話す任意のエディタで同じ認識を提供し、定義へのジャンプ、すべての参照を検索、翻訳値のホバープレビュー、キーとフィールドのオートコンプリート、キーがどこにも宣言されていない場合の警告があります。また、`i18next`、`react-i18next`、`next-intl`、`use-intl` 呼び出しを解決し、移行中に役立ちます。
- **[MCP サーバー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)**: Intlayer ドキュメントと CLI を Cursor、VS Code、Claude Desktop、Claude Code、ChatGPT に公開し、アシスタントが推測する代わりに現在のドキュメントから回答でき、`intlayer fill` などのコマンドを自分で実行できます。
- **[エージェントスキル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)**: `intlayer-config`、`intlayer-cli`、`intlayer-content` などの焦点を絞ったスキル、およびフレームワークごとに 1 つ、エージェントにルーティング設定とコンテンツノードタイプを教えます。
- **[ESLint プラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/eslint.md)**: `no-raw-text` はハードコードされた文字列にフラグを立て、静的辞書キーと未使用コンテンツのさらなるルールがあります。

</Question>
<Question title="Intlayer は SvelteKit のサーバーサイドレンダリングとプリレンダリングで機能しますか？">

はい。ステップ 8 は `hooks.server.ts` でのサーバーサイドロケール検出をカバーしているため、最初の HTML レスポンスはすでに正しい言語を含んでおり、これは検索エンジンとソーシャルクローラーが読むものです。プリレンダリングされたルートはビルド時にコンテンツを解決します。

</Question>
<Question title="ローカライズされたルートと国際化されたリンクをセットアップするにはどうすればよいですか？">

ステップ 7 と 9 でカバーしています。ルートツリー上のロケールセグメントと、リンク用の `localizeHref` はナビゲーションをアクティブな言語内に保ち、`routing.mode` はデフォルトロケールがまったくプレフィックスされるかどうかを決定します。[設定リファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)を参照してください。

- [設定リファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)

</Question>
<Question title="Svelte で言語スイッチャーを構築するにはどうすればよいですか？">

ステップ 10 がコンポーネントを示しています。`useLocale` はアクティブなロケール、宣言されたロケール、cookie に選択を永続化するセッターを公開し、`getLocalizedUrl` は現在のパスを書き直すため、読者は言語を切り替えた後も同じページに留まります。

</Question>
<Question title="SvelteKit アプリを AI で自動的に翻訳するにはどうすればよいですか？">

`npx intlayer fill` を実行します。これは選択した LLM を使用して独自のプロバイダーと API キーで不足している翻訳を入力し、`--git-diff` は実行をブランチで変更されたコンテンツに制限します。[fill コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/fill.md)と [CI/CD 統合](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/CI_CD.md)を参照してください。

- [fill コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/fill.md)
- [CI/CD 統合](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/CI_CD.md)

</Question>
<Question title="Intlayer は複数形、性別、リッチテキストをサポートしていますか？">

はい：[複数形](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/plurial.md)、[性別ベースのコンテンツ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/gender.md)、条件、[挿入](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/insertion.md)、[Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/markdown.md)、および数値、日付、通貨の[フォーマッター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/formatters.md)。

- [複数形](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/plurial.md)
- [性別ベースのコンテンツ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/gender.md)
- [挿入](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/markdown.md)
- [フォーマッター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/formatters.md)

</Question>
<Question title="翻訳者がコードに触れずにコンテンツを編集するにはどうすればよいですか？">

[ビジュアルエディタ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)を通じて、独自のインフラストラクチャで実行され、誰でも実行中のアプリ上でテキストをその場で編集できます。または、[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)を通じて、コンテンツを外部化してデプロイなしで変更できます。

- [ビジュアルエディタ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

</Question>
<Question title="Intlayer は無料でオープンソースですか？">

はい、Apache 2.0 ライセンスの下で、商用利用を含みます。ホストされた Studio はオプションの有料サービスで、[自己ホスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)することもできます。

- [自己ホスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)

</Question>

</FAQ>
