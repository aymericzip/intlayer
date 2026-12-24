---
createdAt: 2025-09-09
updatedAt: 2026-12-23
priority: 10
title: "TanStack Start i18n - あなたのアプリを翻訳する完全ガイド"
description: "TanStack Start に Intlayer を導入：ルートのロケールパラメーター、SSR 対応の翻訳コンテンツ、ローカライズされた head メタデータ、hreflang とサイトマップ。"
keywords:
  - 国際化
  - ドキュメント
  - Intlayer
  - TanStack Start
  - React
  - i18n
  - TypeScript
  - ロケールルーティング
  - Sitemap
slugs:
  - doc
  - environment
  - tanstack-start
applicationTemplate: https://github.com/aymericzip/intlayer-tanstack-start-template
applicationShowcase: https://tanstack-start.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=_XTdKVWaeqg
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "未知のプレフィックスとパスに本物の 404 ステータスを返す。`contentDir` と `compiler.output` の代わりにコンテンツルールを使用"
  - version: 9.12.0
    date: 2026-12-12
    changes: "メタデータの読み込みに `await getIntlayer` を使用（非推奨の `getIntlayerAsync` を置き換え）。ローカライズされたリンクとナビゲーションに `localize` を使用"
  - version: 9.8.2
    date: 2026-11-17
    changes: "LocalizedLink で相対パスと params のリデューサーを保持し、言語切り替えで修飾キー付きクリックを無視"
  - version: 9.4.0
    date: 2026-08-25
    changes: "ルートの head 関数におけるメタデータ辞書の静的解決・動的解決・キャッシュ付き動的解決を比較"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Solid の useIntlayer API の使用法を直接プロパティアクセスに更新"
  - version: 8.6.0
    date: 2026-03-29
    changes: "プリレンダリングとサイトマップの追加"
  - version: 7.5.9
    date: 2025-12-30
    changes: "initコマンドを追加"
  - version: 7.4.0
    date: 2025-12-11
    changes: "validatePrefixを導入し、ステップ14「ローカライズされたルートでの404ページの処理」を追加。"
  - version: 7.3.9
    date: 2025-12-05
    changes: "ステップ13「サーバーアクションでのロケールの取得（任意）」を追加。"
  - version: 7.2.3
    date: 2025-11-18
    changes: "ステップ13「Nitroの適応」を追加。"
  - version: 7.1.0
    date: 2025-11-17
    changes: "getPrefix関数の追加、useLocalizedNavigate、LocaleSwitcher、LocalizedLinkの使用により、デフォルトのプレフィックスを修正。"
  - version: 6.5.2
    date: 2025-10-03
    changes: "ドキュメントの更新"
  - version: 5.8.1
    date: 2025-09-09
    changes: "TanStack Start向けに追加"
author: aymericzip
---

# Intlayerを使用してTanStack Startウェブサイトを翻訳する

## 目次

<TOC/>

TanStack Start アプリに Intlayer を追加します。言語ごとの URL（`/about`、`/fr/about`）、翻訳されたページとメタデータ、言語スイッチャー、ローカライズされた sitemap が揃います。コンテンツは TypeScript で型付けされます。

## なぜ他の選択肢ではなく Intlayer なのか？

Intlayer が `react-i18next`、`use-intl`、`paraglide` と異なる点：

<AccordionGroup>
<Accordion header="TanStack Start を完全にカバー">

Intlayer は TanStack Start 用に完全に最適化されており、**多言語ルーティング**、**Cookie 管理**、**サイトマップ生成**、**動的コンテンツ読み込み**、および国際化 (i18n) の取り組みを拡張するために必要なすべての機能を提供します。

</Accordion>
<Accordion header="バンドルサイズ">

ページが読み込むのは、コンポーネントが使うコンテンツだけです。JSON ファイル全体は読み込みません。これによりバンドルとページのサイズが小さくなります。

</Accordion>
<Accordion header="保守性">

アプリケーションのコンテンツのスコープを設定すると、大規模なアプリケーションの **メンテナンスが容易になります**。コンテンツコードベース全体を確認するという認知的負荷を負うことなく、単一の機能フォルダーを複製または削除できます。さらに、Intlayer は**完全な型安全性（TypeScript 型定義）**を提供し、コンテンツの正確性を保証します。

</Accordion>
<Accordion header="AI エージェント">

コンテンツをコンポーネントと同一ディレクトリに配置（Co-location）すると、大規模言語モデル (LLM) によって **必要なコンテキストが削減**されます。 Intlayer には、翻訳の欠落をテストする **CLI**、**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)**、**[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)** などのツールスイートも付属しています。および **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)** により、AI エージェントの開発者エクスペリエンス (DX) がさらにスムーズになります。

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)

</Accordion>
<Accordion header="自動化">

`intlayer fill` は、選んだ LLM で不足しているコンテンツを翻訳します。CI/CD でも使え、支払いは AI プロバイダーに対してのみです。コンパイラはコンポーネントのテキストを抽出し、Intlayer Studio はバックグラウンドで翻訳します：

- [Web プラットフォーム](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

</Accordion>
<Accordion header="パフォーマンス">

大量の JSON ファイルをコンポーネントに接続すると、レンダリングパフォーマンスの低下や反応性の遅延を引き起こす可能性があります。 Intlayer は、ビルド時のコンテンツの読み込みを最適化します。

</Accordion>
<Accordion header="非開発者とのスケーリング">

Intlayer は単なる i18n ソリューションではなく、**セルフホスト可能な[ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)** と **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)** を提供します。 **リアルタイム**で多言語コンテンツを管理できるようになり、翻訳者、コピーライター、その他のチームメンバーとのコラボレーションがシームレスになります。コンテンツはローカルおよび/またはリモートに保存できます。

- [ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

</Accordion>
</AccordionGroup>

![TanStack Start（React）でのライブラリサイズ（gzip）：react-intlayer は 4.8 KiB、lingui は 3.7、use-intl は 13.0、react-i18next は 20.0](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

TanStack Start で計測しました（[ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/tanstack.md)）。機能ごとの比較は [Intlayer を選ぶ理由](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/interest_of_intlayer.md)をご覧ください。

## TanStack StartアプリケーションでIntlayerをセットアップするためのステップバイステップガイド

<Tabs defaultTab="video">
  <Tab label="ビデオ" value="video">

<iframe title="TanStack Startに最適なi18nソリューション？Intlayerを発見する" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/_XTdKVWaeqg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="コード" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-tanstack-start-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="デモ CodeSandbox - Intlayerを使用してアプリケーションを国際化する方法"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="デモ" value="demo">

<iframe
  src="https://tanstack-start.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="デモ - intlayer-tanstack-start-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

GitHubの[アプリケーションテンプレート](https://github.com/aymericzip/intlayer-tanstack-start-template)を参照してください。

既存の TanStack Start アプリから始めるか、[TanStack Start のクイックスタート](https://tanstack.com/start/latest/docs/framework/react/quick-start) でアプリを作成してください。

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
- `vite.config.ts` に `intlayer()` プラグインを追加し、TanStack Router が `.content` ファイルをルートとして扱わないようにする
- ルートドキュメントを `IntlayerProvider` でラップする。ロケールを URL に含める場合はルートを `{-$locale}` 配下に移動する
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
npm install intlayer react-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add vite-intlayer --dev
```

- **intlayer**

  構成管理、翻訳、[コンテンツ宣言](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)、トランスパイル、および[CLIコマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)のための国際化ツールを提供するコアパッケージです。

- **react-intlayer**
  IntlayerをReactアプリケーションと統合するパッケージです。Reactの国際化のためのコンテキストプロバイダーとフックを提供します。

- **vite-intlayer**
  Intlayerを[Viteバンミラー](https://vite.dev/guide/why.html#why-bundle-for-production)と統合するためのViteプラグイン、およびユーザーの優先ロケールの検出、クッキーの管理、URLリダイレクトの処理のためのミドルウェアが含まれています。

</Step>
<Step number={3} title="プロジェクトの構成">

### アーキテクチャ

このアーキテクチャでは、ローカライズされたすべてのルートが `{-$locale}` ルートセグメントの下に配置されます。このアプローチにより、各言語が専用のURLを持つことが保証され、自動ロケールプレフィックス、バリデーション、およびSEOの最適化が可能になります。

```bash
.
├── src
│   ├── components
│   │   ├── Header.tsx
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   └── localized-link.tsx
│   ├── hooks
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── {-$locale}
│   │   │   ├── 404.content.ts
│   │   │   ├── 404.tsx
│   │   │   ├── about.content.ts
│   │   │   ├── about.tsx
│   │   │   ├── index.content.tsx
│   │   │   ├── index.tsx
│   │   │   └── route.tsx             # Locale layout & prefix validation
│   │   ├── __root.tsx                # Root route with IntlayerProvider
│   │   └── sitemap[.]xml.ts
│   ├── router.tsx
│   └── styles.css
├── intlayer.config.ts
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### 設定

アプリで使う言語を宣言します：

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

import { Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

> この構成ファイルを通じて、ローカライズされたURL、ミドルウェアのリダイレクト、クッキー名、コンテンツ宣言の場所と拡張子、コンソールでのIntlayerログの無効化などを設定できます。利用可能なパラメータの完全なリストについては、[構成ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)を参照してください。

- [構成ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)

</Step>
<Step number={4} title="Vite構成へのIntlayerの統合">

`intlayer()` プラグインを追加します：

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config = defineConfig({
  plugins: [
    nitro(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});

export default config;
```

> `intlayer()` Viteプラグインは、IntlayerをViteと統合するために使用されます。コンテンツ宣言ファイルの構築を確実にし、開発モードでそれらを監視します。Viteアプリケーション内でIntlayer環境変数を定義します。さらに、パフォーマンスを最適化するためのエイリアスを提供します。

</Step>
<Step number={5} title="ルートレイアウトの作成">

`useParams` で URL のロケールを読み取り、`<html>` の `lang` と `dir` を設定し、`IntlayerProvider` に渡します：

```tsx fileName="src/routes/__root.tsx"
import {
  createRootRouteWithContext,
  getRouteApi,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { defaultLocale, getHTMLTextDir, validatePrefix } from "intlayer";
import { type ReactNode } from "react";
import { IntlayerProvider } from "react-intlayer";

const localeRoute = getRouteApi("/{-$locale}");

export const Route = createRootRouteWithContext<{}>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        content: "width=device-width, initial-scale=1",
        name: "viewport",
      },
      {
        title: "TanStack Start Starter",
      },
    ],
  }),

  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: ReactNode }) {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      <head>
        <HeadContent />
      </head>
      <body>
        <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
        <Scripts />
      </body>
    </html>
  );
}
```

</Step>
<Step number={6} title="ロケールレイアウトの作成">

ロケール接頭辞を処理し、検証を実行するレイアウトを作成します。

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { validatePrefix } from "intlayer";

export const Route = createFileRoute("/{-$locale}")({
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // 宣言されたロケールではない場合（`/xx`、`/concept`）：リダイレクトせず、その場で 404 を返す
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
});
```

> ここで、`{-$locale}`は現在のロケールに置き換えられる動的なルートパラメータです。この記法によりスロットがオプションになり、`'prefix-no-default'`などのルーティングモードで動作できるようになります。

> 同じルートで複数の動的セグメントを使用する場合（例：`/{-$locale}/other-path/$anotherDynamicPath/...`）、このスロットが問題を引き起こす可能性があることに注意してください。
> `'prefix-all'`モードの場合、スロットを`$locale`に切り替えることをお勧めします。
> `'no-prefix'`または`'search-params'`モードの場合、スロットを完全に削除できます。

</Step>
<Step number={7} title="コンテンツの宣言">

翻訳を保存するためのコンテンツ宣言を作成および管理します：

```tsx fileName="src/contents/page.content.ts"
import type { Dictionary } from "intlayer";

import { t } from "intlayer";

const appContent = {
  content: {
    links: {
      about: t({
        en: "About",
        es: "Acerca de",
        fr: "À propos",
        ja: "アバウト",
      }),
      home: t({
        en: "Home",
        es: "Inicio",
        fr: "Accueil",
        ja: "ホーム",
      }),
    },
    meta: {
      title: t({
        en: "Welcome to Intlayer + TanStack Router",
        es: "Bienvenido a Intlayer + TanStack Router",
        fr: "Bienvenue à Intlayer + TanStack Router",
        ja: "Intlayer + TanStack Router へようこそ",
      }),
      description: t({
        en: "This is an example of using Intlayer with TanStack Router",
        es: "Este es un ejemplo de uso de Intlayer con TanStack Router",
        fr: "Ceci est un exemple d'utilisation d'Intlayer avec TanStack Router",
        ja: "これは Intlayer と TanStack Router を使用した例です",
      }),
    },
  },
  key: "app",
} satisfies Dictionary;

export default appContent;
```

> コンテンツ宣言はアプリケーションのどこにでも定義できます：プロジェクト内のすべての `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` ファイルが読み込まれます。検索する場所を制限するには、[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)を使ってください。

> 詳細については、[コンテンツ宣言ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)を参照してください。

- [コンテンツ宣言ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)

</Step>
<Step number={8} title="ロケール対応コンポーネントとフックの作成">

3 つの方法から 1 つを選びます。小さなコンポーネント（最も軽量）、`localize()`（ルーターの型を保持）、プラグインの `navigation` オプション（import の変更不要、既存アプリ向け）です。

<Tabs group="localized-link">
  <Tab label="コンポーネント" value="component">

`{-$locale}` セグメントを追加し、`locale` パラメータを設定するコンポーネントです：

```tsx fileName="src/components/localized-link.tsx"
import { Link, type LinkComponentProps } from "@tanstack/react-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "react-intlayer";

type LocalizedLinkProps = Omit<LinkComponentProps, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const LocalizedLink = ({ to, locale, ...props }: LocalizedLinkProps) => {
  const { locale: currentLocale } = useLocale();
  const { localePrefix } = getPrefix(locale ?? currentLocale);

  return (
    <Link
      {...props}
      to={`/{-$locale}${to}` as LinkComponentProps["to"]}
      params={{ locale: localePrefix } as LinkComponentProps["params"]}
    />
  );
};
```

コードから遷移する場合も同じようにローカライズします。以下のフックを使うと、`navigate({ to: "/about" })` で `/fr/about` に移動します：

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { type NavigateOptions, useNavigate } from "@tanstack/react-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "react-intlayer";

type LocalizedNavigateOptions = Omit<NavigateOptions, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale: currentLocale } = useLocale();

  return ({ to, locale, ...options }: LocalizedNavigateOptions) =>
    navigate({
      ...options,
      to: `/{-$locale}${to}` as NavigateOptions["to"],
      params: {
        locale: getPrefix(locale ?? currentLocale).localePrefix,
      } as NavigateOptions["params"],
    });
};
```

  </Tab>
  <Tab label="localize()" value="localize">

TanStack Router の `Link` と `navigate` を `localize` でラップし、現在のロケールで遷移するようにします：

```tsx fileName="src/components/localized-link.tsx"
import { Link } from "@tanstack/react-router";
import { localize } from "react-intlayer/navigation";

export const LocalizedLink = localize(Link, { prefix: "{-$locale}" });
```

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { useLocale } from "react-intlayer";
import { localize } from "react-intlayer/navigation";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return useMemo(
    () => localize(navigate, { locale, prefix: "{-$locale}" }),
    [navigate, locale]
  );
};
```

`localize` は TanStack の型を保ち、`prefix` によって `to` は `{-$locale}` セグメントの有無にかかわらずルートを受け付けます。`to="/about"` と `to="/{-$locale}/about"` の両方が補完され、存在しないルートは型エラーになります。Intlayer がプレフィックスを追加して `locale` パラメータを設定するため、フランス語では `/fr/about`、デフォルトロケールでは `/about` になります。

- 別のロケールにリンクするには `locale` を渡します。`<LocalizedLink to="/about" locale="es" />` は `/es/about` にリンクし、`navigate({ to: "/about", locale: "es" })` はそこへ遷移します。
- 言語スイッチャーの `to={pathWithoutLocale}` のように実行時に計算されたパスも受け付けられ、ローカライズされます。
- `prefix` はルート内でロケールを保持するセグメントです。必須セグメント（`prefix-all` モード）では `"$locale"` を指定します。`no-prefix` と `search-params` モードでは無視されます。パスはそのままで、`search-params` では `?locale=` が追加されます。
- `prefix` を使う場合、`params` と `search` は遷移先に対してチェックされません。TanStack のチェックを維持するには、`prefix` なしの `localize(Link)` を使い、ルートパターン `to="/{-$locale}/about"` を書きます。
- 相対的な遷移先（`.`、`..`）、他のサイト、ファイルはそのまま残ります。

> `localize` はあらゆるルーターのコンポーネントやフック（React Router の `Link` と `NavLink`、Next.js の `Link` と `useRouter` など）で動作し、Intlayer の各フレームワークパッケージに含まれています。別の方法でローカライズするには、mapper を渡します：`localize(Link, (props, { localizeHref }) => ({ ...props, to: localizeHref(props.to) }))`。

  </Tab>
  <Tab label="プラグイン" value="plugin">

`navigation` オプションは、ビルド時にあなたのコードの中だけで `Link`, `Navigate`, `useNavigate` (`@tanstack/react-router`) をローカライズします。import はそのままで、`<Link to="/{-$locale}/about">` で `/fr/about` に移動します。

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { tanstackRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [
    intlayer({
      navigation: tanstackRouterNavigation({ prefix: "{-$locale}" }),
    }),
    tanstackStart(),
    viteReact(),
  ],
});
```

`prefix` はルート内でロケールを保持するセグメントです。このガイドでは `{-$locale}`、必須セグメント（`prefix-all` モード）では `$locale` です。起動時に、ルートがこのセグメントや `routing.mode` と一致しない場合は Intlayer が警告します。

プラグインでは、リンクは現在の言語に従います。言語切り替えのように別の言語へのリンクには、`localize()` とその `locale` prop を使ってください（前のタブ）。

  </Tab>
</Tabs>

#### どのアプローチを選ぶべき？

|                 | コンポーネント                   | `localize()`                                                          | プラグイン                           |
| --------------- | -------------------------------- | --------------------------------------------------------------------- | ------------------------------------ |
| 重さ            | 最も軽量                         | わずかな runtime オーバーヘッド、バンドルがやや増加                   | 軽量な runtime、build 時に組み込み   |
| 型安全性        | 書いた型と同じだけ厳密           | ルートはチェック、`prefix` 使用時は `params` と `search` は未チェック | すべての `to` に `{-$locale}` が必須 |
| カスタマイズ性  | 完全、コードは自分のもの         | mapper で対応                                                         | preset のオプションのみ              |
| 変更する import | すべての `Link` と `useNavigate` | すべての `Link` と `useNavigate`                                      | なし                                 |
| 向いている用途  | 完全なコントロール               | TanStack の型を保ったクリーンなコード                                 | 既存の codebase の移行               |

</Step>
<Step number={9} title="ページでのIntlayerの利用">

> コンポーネント内では既定で **`useIntlayer`** を使用してください。コンパイラがレンダリング対象のロケールへ解決してくれるため、これが推奨される方法です。`getIntlayer` は React ツリーの外側（ルートの `head`、ローダー、サーバー関数）でのみ使用します。

アプリケーション全体でコンテンツ辞書にアクセスします：

#### ローカライズされたホームページ

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import { useIntlayer } from "react-intlayer";

import { LocaleSwitcher } from "@/components/locale-switcher";
import { LocalizedLink } from "@/components/localized-link";
import { useLocalizedNavigate } from "@/hooks/useLocalizedNavigate";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
});

function RouteComponent() {
  const content = useIntlayer("app");
  const navigate = useLocalizedNavigate();

  return (
    <div>
      <div>
        {content.meta.title}
        <LocaleSwitcher />
        <div>
          <LocalizedLink to="/">{content.links.home}</LocalizedLink>
          <LocalizedLink to="/about">{content.links.about}</LocalizedLink>
        </div>
        <div>
          <button onClick={() => navigate({ to: "/" })}>
            {content.links.home}
          </button>
          <button onClick={() => navigate({ to: "/about" })}>
            {content.links.about}
          </button>
        </div>
      </div>
    </div>
  );
}
```

> `alt`、`title`、`href`、`aria-label` などの `string` 属性でコンテンツを使用する場合、関数の値を次のように使用できます:
>
> ```tsx
> <img src={content.image.src.value} alt={content.image.value} />
> <img src={content.image.src.toString()} alt={content.image.toString()} />
> <img src={String(content.image.src)} alt={String(content.image)} />
> ```

> `useIntlayer` hook の詳細については、[ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/react-intlayer/useIntlayer.md)を参照してください。

- [useIntlayer フック ドキュメント | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/react-intlayer/useIntlayer.md)

</Step>
<Step number={10} title="ロケール切り替えコンポーネントを作成する">

ユーザーが言語を変更できるようにするコンポーネントを作成します:

```tsx fileName="src/components/locale-switcher.tsx"
import { useLocation } from "@tanstack/react-router";
import {
  getHTMLTextDir,
  getLocaleName,
  getPathWithoutLocale,
  Locales,
} from "intlayer";
import type { FC } from "react";
import { useLocale } from "react-intlayer";

import { LocalizedLink } from "./localized-link";

export const LocaleSwitcher: FC = () => {
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeEl) => (
        <li key={localeEl}>
          <LocalizedLink
            aria-current={localeEl === locale ? "page" : undefined}
            onClick={() => setLocale(localeEl)}
            locale={localeEl}
            to={pathWithoutLocale}
          >
            <span>
              {/* ロケール - 例: FR */}
              {localeEl}
            </span>
            <span>
              {/* 現在のロケールでの言語 - 例: Locales.SPANISH に設定された現在のロケールでの Francés */}
              {getLocaleName(localeEl, locale)}
            </span>
            <span dir={getHTMLTextDir(localeEl)} lang={localeEl}>
              {/* その言語自体でのロケール - 例: Français */}
              {getLocaleName(localeEl)}
            </span>
            <span dir="ltr" lang={Locales.ENGLISH}>
              {/* 英語での言語 - 例: French */}
              {getLocaleName(localeEl, Locales.ENGLISH)}
            </span>
          </LocalizedLink>
        </li>
      ))}
    </ol>
  );
};
```

> `useLocale` hook の詳細については、[ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/react-intlayer/useLocale.md)を参照してください。

- [useLocale フック ドキュメント | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/react-intlayer/useLocale.md)

</Step>
<Step number={11} title="HTML 属性管理">

ステップ 5 と同じく、ルートコンポーネントが URL からロケールを読み取り、サーバーとクライアントの両方で `<html>` の `lang` と `dir` を設定します：

```tsx fileName="src/routes/__root.tsx"
const localeRoute = getRouteApi("/{-$locale}");

function RootDocument({ children }: { children: ReactNode }) {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      {/* ... */}
    </html>
  );
}
```

</Step>
<Step number={12} title="ミドルウェアを追加する">

v9 以降、`intlayer()` プラグインにはプロキシが含まれています。ロケールのない URL では、ロケールの Cookie、次にブラウザの言語を読み取り、適切な言語へリダイレクトします。API ルートを対象外にするには `ignore` を使います。プロキシは URL からロケールを読み取り、ロケール cookie を設定します。ロケールが検出されない場合は、デフォルトロケールにリダイレクトします。

> 本番環境で `intlayerProxy` を使用するには、`vite-intlayer` パッケージを `devDependencies` から `dependencies` に切り替える必要があります。

> 無効にするには、`intlayer.config.ts` で `routing.enableProxy` を `false` に設定します。`intlayerProxy()` を個別に登録するのは任意です。後方互換性のため、またプラグインの順序を制御する必要がある構成のために残されています。

- [v9 リリースノート](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/releases/v9.md)

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    nitro(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});
```

</Step>
<Step number={13} title="メタデータを国際化する">

<Tabs>

<Tab label="静的解決" value="static">

`getIntlayer` は**マージされた**ディクショナリに対して同期的に解決します。これはすべての宣言されたロケールを保持しているものです。`head` は同期のままで何も待機しませんが、多言語ディクショナリ全体がブラウザに送信されるルートチャンクに含まれます。

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  head: ({ params }) => {
    const { locale = defaultLocale } = params;
    const path = "/"; // このルートのパス

    const metaContent = getIntlayer("app", locale);

    return {
      links: [
        // 正規リンク: 現在のローカライズされたページを指す
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: すべてのローカライズされたバージョンについて Google に通知
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: マッチしない言語のユーザー向け
        // デフォルトのフォールバックロケールを定義（通常、プライマリ言語）
        {
          rel: "alternate",
          hrefLang: "x-default",
          href: getLocalizedUrl(path, defaultLocale),
        },
      ],
      meta: [
        { title: metaContent.meta.title },
        { name: "description", content: metaContent.meta.description },
      ],
    };
  },
});
```

小さなメタデータディクショナリ、少数のロケール、またはプロトタイピング中に最適です。

</Tab>

<Tab label="動的解決" value="dynamic">

`await` を付けると、`getIntlayer`（**v9.11** 以降で利用可能）は `importMode` が `dynamic` または `fetch` の辞書について、統合辞書ではなくロケール別チャンクを読み込みます。そのためページはレンダリングするロケールのみを配信します。

ルート `loader` でディクショナリを解決し、`head` で `loaderData` から読み直してください。マッチされたルートのローダーは並行実行され、`staleTime: Infinity` は TanStack Router に結果が決してstaleにならないことを伝えるため、ロケール別チャンクは一度解決され、その後ルーターキャッシュから提供されるため、`head` は同期のままです。

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  // 他のマッチされたルートと並行実行され、head の重大パスから外れる
  loader: async ({ params }) => {
    const { locale = defaultLocale } = params;

    return { metaContent: await getIntlayer("app", locale) };
  },
  // 与えられたロケールに対してディクショナリは決して変わらない: チャンクを一度解決
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    const { locale } = params;
    const path = "/"; // このルートのパス

    return {
      links: [
        // 正規リンク: 現在のローカライズされたページを指す
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: すべてのローカライズされたバージョンについて Google に通知
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: マッチしない言語のユーザー向け
        // デフォルトのフォールバックロケールを定義（通常、プライマリ言語）
        {
          rel: "alternate",
          hrefLang: "x-default",
          href: getLocalizedUrl(path, defaultLocale),
        },
      ],
      meta: [
        { title: loaderData?.metaContent.meta.title },
        {
          name: "description",
          content: loaderData?.metaContent.meta.description,
        },
      ],
    };
  },
});
```

> `head` はローダーが確定する前に呼び出される可能性があるため、`loaderData` は `undefined` の可能性があるとして型付けされています。オプショナルチェーニングを保持するか、フォールバックタイトルを返してください。

head の重大パスでその コストを支払うことなく、ロケール別チャンクを保持します。代金は開発者体験です: コンテンツは `loaderData` を通じてローダーから `head` に明示的にスレッド処理される必要があります。

> `head` の中で直接 `await getIntlayer` しないのはなぜですか？`head` はルートがマッチするたびに再実行されるため追加のリクエストが発生し、さらにドキュメントレンダリングのクリティカルパス上でチャンクを読み込むため **LCP** が低下します。

</Tab>

</Tabs>

#### どの解決方法を選ぶべき？

|                     | 静的解決                   | 動的解決                                    |
| ------------------- | -------------------------- | ------------------------------------------- |
| API                 | `getIntlayer`              | `loader` 内の `await getIntlayer`（v9.11+） |
| `head` のシグネチャ | 同期                       | 同期、`loaderData` を読む                   |
| 配信されるロケール  | 宣言されたすべてのロケール | 要求されたロケールのみ                      |
| クライアント遷移    | 解決するものなし           | ルーターのキャッシュから提供                |
| DX                  | 最もシンプル               | コンテンツを `loaderData` 経由で受け渡し    |

</Step>
<Step number={14} title="サーバーアクションでロケールを取得する">

サーバー関数や API エンドポイントでは、`intlayer` の `getLocale` でリクエストのロケールを取得します。

TanStack Start のサーバー関数を使用した例を示します：

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createServerFn } from "@tanstack/react-start";
import {
  getRequestHeader,
  getRequestHeaders,
} from "@tanstack/react-start/server";
import { getCookie, getIntlayer, getLocale } from "intlayer";

export const getLocaleServer = createServerFn().handler(async () => {
  const locale = await getLocale({
    // リクエストからクッキーを取得（デフォルト：'INTLAYER_LOCALE'）
    getCookie: (name) => {
      const cookieString = getRequestHeader("cookie");

      return getCookie(name, cookieString);
    },
    // リクエストからヘッダーを取得（デフォルト：'x-intlayer-locale'）
    // Accept-Language ネゴシエーションを使用したフォールバック
    getHeader: (name) => getRequestHeader(name),
  });

  // getIntlayer() を使用してコンテンツを取得
  const content = getIntlayer("app", locale);

  return { locale, content };
});
```

</Step>
<Step number={15} title="見つからないページを管理する">

ユーザーが存在しないページにアクセスした場合、カスタムの 404 ページを表示できます。ロケールプレフィックスは、見つからないページがトリガーされる方法に影響を与える可能性があります。

#### ロケール接頭辞を使用した TanStack Router の 404 処理の理解

ローカライズされたルートには次の 3 つが必要です：

1. **専用の 404 ルート**: 404 UI を表示するための特定のルート
2. **ルートレベルの検証**: ロケールプレフィックスを検証し、未知のものには 404 を返します
3. **キャッチオールルート**: ロケールセグメント内の一致しないパスをすべてキャプチャします

```tsx fileName="src/routes/{-$locale}/404.tsx"
import { createFileRoute } from "@tanstack/react-router";

// これにより、専用の /[locale]/404 ルートが作成されます
// 直接ルートとして使用されるだけでなく、他のファイルでコンポーネントとしてもインポートされます
export const Route = createFileRoute("/{-$locale}/404")({
  component: NotFoundComponent,
});

// `route.tsx` が `notFoundComponent` として使用できるように個別にエクスポートします
export function NotFoundComponent() {
  return (
    <div>
      <h1>404</h1>
    </div>
  );
}
```

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { validatePrefix } from "intlayer";
import { NotFoundComponent } from "./404";

export const Route = createFileRoute("/{-$locale}")({
  // beforeLoad は、ルートがレンダリングされる前（サーバーとクライアントの両方）に実行されます
  // ロケール接頭辞を検証するのに最適な場所です
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // 宣言されたロケールではない場合（`/xx`、`/concept`）：リダイレクトせず、その場で 404 を返す
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
  // notFoundComponent は、子ルートが存在しないときに呼び出されます
  // 例：/ja/non-existent-page は /ja レイアウト内でこれをトリガーします
  notFoundComponent: NotFoundComponent,
});
```

```tsx fileName="src/routes/{-$locale}/$.tsx"
import { createFileRoute, notFound } from "@tanstack/react-router";

// $（スプラット/キャッチオール）ルートは、他のルートと一致しないパスに一致します
// 例：/ja/some/deeply/nested/invalid/path
// これにより、ロケール内の一致しないパスがすべて 404 ページを表示するようになります
// これがないと、一致しない深いパスが空白ページまたはエラーを表示する可能性があります
export const Route = createFileRoute("/{-$locale}/$")({
  // `notFound()` はレイアウトの `notFoundComponent` をレンダリングし、ステータス 404 を送信します
  loader: () => {
    throw notFound();
  },
});
```

</Step>
<Step number={16} title="コンポーネントのコンテンツを抽出する" isOptional={true}>

既存のコードベースがある場合、数千のファイルを変換するのは時間がかかることがあります。

`intlayer extract` がコンポーネントからテキストを取り出し、それぞれの隣に `.content` ファイルを書き出します。コンパイラはビルドのたびに同じことを行います。

- [コンパイラ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)
- [エクストラクタ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)

オプションは `intlayer.config.ts` の `compiler` セクションにあります：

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
     * 変換後にコンポーネントを保存するかどうかを指定します。
     *
     * - `true` の場合、コンパイラはディスク上のコンポーネントファイルを書き換えます。変換は永続的になり、次回のプロセスではスキップされます。これにより、アプリの変換後にコンパイラを削除できます。
     *
     * - `false` の場合、コンパイラはビルド出力のコードにのみ `useIntlayer()` 関数呼び出しを注入し、元のコードベースはそのまま維持します。変換はメモリ内でのみ行われます。
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value="抽出コマンド">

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
 <Tab value="Babelコンパイラ">

 <Tabs>
 <Tab value='intlayer >= 9'>

> v9 以降、`intlayerCompiler` は `intlayer` プラグインに含まれています。そのため、手動で追加する必要はありません。

 </Tab>
 <Tab value='intlayer < 9'>

`vite.config.ts` を更新して `intlayerCompiler` プラグインを含めます：

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer, intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(),
    intlayerCompiler(), // コンパイラプラグインを追加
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
<Step number={17} title="プリレンダリングとサイトマップ生成">

Intlayer には、アプリケーションのサイトマップを簡単に作成できるサイトマップ ジェネレーターが組み込まれています。ローカライズされたルートを処理し、検索エンジンに必要なメタデータを追加します。

> Intlayer によって生成されたサイトマップは、`xhtml:link` 名前空間 (Hreflang XML Extensions) をサポートしています。生の URL のみを表示するデフォルトのサイトマップ ジェネレーターとは異なり、Intlayer はページのすべての言語バージョン (例: `/about`、`/fr/about`、`/es/about`) 間に必要な双方向リンクを自動的に作成します。これにより、検索エンジンが正しい言語バージョンを正しい対象者に正しくインデックス付けして提供できるようになります。

これを使用するには、まず `vite.config.ts` を構成して、ローカライズされたルートのプリレンダリングを有効にし、デフォルトの TanStack Start サイトマップ生成を無効にする必要があります。

```typescript fileName="vite.config.ts"
import { localeFlatMap } from "intlayer";
// ... その他のインポート

export const pathList = ["", "/about", "/404"];

const localizedPages = localeFlatMap(({ urlPrefix }) =>
  pathList.map((path) => ({
    path: `${urlPrefix}${path}`,
    prerender: {
      enabled: true,
    },
  }))
);

export default defineConfig({
  plugins: [
    // ... その他のプラグイン
    tanstackStart({
      // ... その他の設定
      sitemap: {
        enabled: false,
      },
      prerender: {
        enabled: true,
        crawlLinks: false,
        concurrency: 10,
      },
      pages: localizedPages,
    }),
  ],
});
```

次に、`generateSitemap` 関数を使用する `src/routes/sitemap[.]xml.ts` ルートを作成します。

```typescript fileName="src/routes/sitemap[.]xml.ts"
import { createFileRoute } from "@tanstack/react-router";
import { generateSitemap } from "intlayer";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const sitemap = generateSitemap(
          [
            { path: "/", changefreq: "daily", priority: 1.0 },
            { path: "/about", changefreq: "monthly", priority: 0.8 },
          ],
          { siteUrl: "https://example.com" }
        );

        return new Response(sitemap, {
          headers: { "Content-Type": "application/xml" },
        });
      },
    },
  },
});
```

</Step>
<Step number={18} title="TypeScriptの構成">

Intlayer はモジュール拡張機能を利用して、TypeScript の利点を活用し、コードベースを強化します。生成された型を含めると、コンテンツの自動補完と型エラーが使えます。

`intlayer init` が自動で設定します：

```json5 fileName="tsconfig.json"
{
  // ... 既存の構成
  include: [
    // ... 既存の包含
    ".intlayer/**/*.ts", // 自動生成された型を含める
  ],
}
```

</Step>

</Steps>

### Git の設定

`.intlayer` フォルダーはコンテンツファイルから生成されるため、Git には含めないでください。

`intlayer init` が自動で設定します：

```plaintext fileName=".gitignore"
# Intlayerによって生成されたファイルを無視
.intlayer
```

## VS Code 拡張機能

Intlayer での開発体験を向上させるために、公式の **Intlayer VS Code Extension** をインストールできます。

- [VS Code Marketplace からインストール](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![Home.tsx の useIntlayer で F12 を押すと、コンテンツファイル home.content.ts が開く](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

この拡張機能は以下を提供します:

- **翻訳キーの自動補完**。
- **欠落している翻訳のリアルタイムエラー検出**。
- **翻訳されたコンテンツのインラインプレビュー**。
- **翻訳を簡単に作成・更新するクイックアクション**。

拡張機能の使用方法の詳細については、[Intlayer VS Code Extension ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)を参照してください。

- [Intlayer VS Code Extension ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)

## さらに進む

翻訳者は、動作中のアプリ上で、またはコードの外にある Intlayer Studio でテキストを編集できます：

![ビジュアルエディタ：アプリ上で選択したテキストと、サイドパネルに表示された英語、フランス語、スペイン語の値](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

## ドキュメント参考資料

- [Intlayer ドキュメント](https://intlayer.org)
- [Tanstack Start ドキュメント](https://tanstack.com/start/latest)
- [useIntlayer hook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/react-intlayer/useIntlayer.md)
- [useLocale hook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/packages/react-intlayer/useLocale.md)
- [Content Declaration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)
- [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)

## よくある質問

<FAQ>

<Question title="TanStack Start アプリを国際化するために利用できるさまざまなソリューションは何ですか？">

TanStack Start には独自の i18n レイヤーが付属していないため、ライブラリを選択する必要があります：

- **`i18next` / `react-i18next`** および **`react-intl`**：フレームワークに依存しないメッセージカタログで、ルーターに手動で接続します。
- **`Lingui`**：ICU メッセージとコンパイルステップ。
- **`Paraglide`**：コンパイル済みメッセージで、メッセージレイヤーのみに焦点を当てています。
- **`Intlayer`**：コンポーネントごと、または[集中管理](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/per-component_vs_centralized_i18n.md)のコンテンツをビルド時にコンパイルします。型付きキー、ローカライズされたルーティング、sitemap、AI 翻訳、ビジュアルエディタ、Intlayer Studio も備えています。

TanStack Start での違いはルーティングとサーバーレンダリングです。Intlayer はファイルベースのルーター、`head`、プリレンダリングに組み込まれます。[Intlayer を選ぶ理由](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/interest_of_intlayer.md)と [TanStack Start の i18n ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/tanstack.md)をご覧ください。プロバイダー、ロケール検出器、サイトマップを手作業で組み立てる必要はありません。

- [Intlayer を選ぶ理由](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/interest_of_intlayer.md)
- [TanStack Start i18n ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/tanstack.md)

</Question>
<Question title="i18n は TanStack Start のバンドルサイズにどの程度追加されますか？">

ページは表示しないテキストをダウンロードしません。コンパイラが `useIntlayer` の呼び出しをコンポーネントが使うエントリに置き換え、[動的辞書](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/index.md)が言語ごとに分割します。TanStack Startでは、ライブラリのサイズはgzipで4.8 KBです。`use-intl`は13.0 KB、`react-i18next`は20.0 KBです（[TanStack Startベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/tanstack.md)）。これは namespace ベースの構成よりずっと小さい値です。サーバーレンダリングされたマークアップはサーバー上でコンテンツを解決し、使われないキーと言語は除外されます。[バンドル最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)と[ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/tanstack.md)をご覧ください。

- [動的辞書](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/index.md)
- [バンドル最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)
- [ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/tanstack.md)

</Question>
<Question title="`react-i18next` または `react-intl` からコンポーネントを書き直さずに移行できますか？">

はい。[互換アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)は`i18next`、`react-i18next`、`next-i18next`、`next-intl`、`use-intl`、`react-intl`、`vue-i18n`、`Lingui`と同じAPIを提供し、Intlayerの辞書を読み込みます。コンポーネントはそのままです。`useIntlayer`へ段階的に移行する場合は、[移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration.md)に従ってください。変わるのは import だけです。

- [react-i18next 移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_react-i18next_to_intlayer.md)
- [i18next 移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_i18next_to_intlayer.md)
- [互換性アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)

</Question>
<Question title="既存の JSON 翻訳ファイルを保持できますか？">

はい。[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)でJSONやgettext POファイルを指定すると、Intlayerがそのファイルを直接読み書きします。v9では[sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md)と[sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-po.md)プラグインを使用してください。`.content`ファイルも[言語ごと](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/per_locale_file.md)に分割できます。sync JSON プラグインを使うと、`/messages/{locale}/{namespace}.json` ファイルが双方向で信頼できる唯一の情報源のまま残ります。

- [sync JSON プラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md)
- [sync PO プラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-po.md)
- [ロケールごとのファイル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/per_locale_file.md)

</Question>
<Question title="コンテンツをキーごとに移動する必要がありますか？">

いいえ。[`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)がコンポーネントからテキストを抽出し、それぞれの隣に`.content`ファイルを書き出します。文字列を1つずつカタログにコピーする代わりに、diff を確認します。このガイドのステップ 16 で説明しています。

[コンパイラー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)は同じことをビルドのたびに行います。変更のたびに JSX、TSX、Vue、Svelte のソースをスキャンして辞書を生成し、hot module replacement で同期するため、手作業で管理するキーはありません。

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)

どちらも静的解析に基づくため、API のエラーコードや CMS のフィールドなど実行時にしか存在しないテキストは、別途宣言が必要です。大きなコードベースでは、表示テキストと `className="active"` のようなロジックを区別するために、コンパイラにいくつかの注釈も必要です。[extract コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)なら結果を自分で確認できます。

- [extract コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)

</Question>
<Question title="利用可能なエディターと AI エージェントツーリングは何ですか？">

5 つのツール、すべてオプションです：

- **[VS Code 拡張機能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)**：`useIntlayer` キーからそれを宣言するコンテンツファイルにジャンプし、コンポーネントからコンテンツを抽出し、コマンドパレットまたは専用の Intlayer タブからビルド、フィル、テスト、プッシュ、プルを実行します。
- **[LSP サーバー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)**：LSP を話す任意のエディターで同じ認識を持ち、定義へのジャンプ、すべての参照を検索、翻訳値のホバープレビュー、キーとフィールドのオートコンプリート、キーがどこにも宣言されていない場合の警告があります。また、`i18next`、`react-i18next`、`next-intl`、`use-intl` 呼び出しを解決し、移行中に役立ちます。
- **[MCP サーバー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)**：Intlayer ドキュメントと CLI を Cursor、VS Code、Claude Desktop、Claude Code、ChatGPT に公開し、アシスタントが推測する代わりに現在のドキュメントから回答でき、`intlayer fill` などのコマンドを自分で実行できます。
- **[エージェントスキル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)**：`intlayer-config`、`intlayer-cli`、`intlayer-content` などの焦点を絞ったスキル、およびフレームワークごとに 1 つ、ルーティング設定とコンテンツノードタイプをエージェントに教えます。
- **[ESLint プラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/eslint.md)**：`no-raw-text` はハードコードされた文字列にフラグを立て、静的辞書キーと未使用コンテンツのさらなるルールがあります。

</Question>
<Question title="Intlayer は TanStack Start でサーバーサイドレンダリングとプリレンダリングをサポートしていますか？">

はい。コンテンツは SSR 中に解決されます。ステップ 17 では、ローカライズされたルートごとに静的ドキュメントをプリレンダリングし、ローカライズされた sitemap も生成します。`prerender` オプションは `vite.config.ts` で設定し、サイトマップは同じルートテーブルから生成されます。

</Question>
<Question title="hreflang タグとローカライズされたサイトマップを追加するにはどうすればよいですか？">

`src/routes/sitemap[.]xml.ts` ルートで `generateSitemap` を使うと、各ページの言語版を結ぶ `xhtml:link` エントリが追加されます（ステップ 17）。`head` のメタデータはステップ 13 を参照してください。単なる URL の一覧ではこれができません。このリンクがあるからこそ、検索エンジンは利用者ごとに正しいバージョンをインデックスします。

</Question>
<Question title="URL にロケールを入れる必要がありますか？">

いいえ。`routing.mode`には`"prefix-no-default"`（デフォルト：`/about`と`/fr/about`）、`"prefix-all"`、`"no-prefix"`、`"search-params"`を指定できます。言語ごとに[専用のドメイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/custom_domains.md)を割り当てることもできます。どの場合も、`getMultilingualUrls`が`hreflang`リンクを生成します。[設定](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)をご覧ください。`prefix-all` は `/en/about`、`search-params` は `/about?locale=fr` となり、`no-prefix` は cookie、ヘッダー、ドメインから言語を判定します。`routing.domains` で言語とドメインを対応付けます。どのモードでもロケールは cookie に保存されます。

- [構成リファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)

</Question>
<Question title="現在のルートを保持するロケール切り替え機能を構築するにはどうすればよいですか？">

`useLocale` は現在のロケール、利用可能なロケール、選択を保存する `setLocale` を返します。`locale` プロップを指定した `LocalizedLink` は、現在のページのその言語版にリンクします（ステップ 10）。ユーザーはホームページに飛ばされず、同じページにとどまります。

</Question>
<Question title="ローカライズされたルートで 404 ページを処理するにはどうすればよいですか？">

ステップ 15 で説明しています。`validatePrefix` はロケールのセグメントが宣言済みロケールかを判定するので、`/xx/about` は正しく 404 を返します。これがないと未知の接頭辞がそのまま解決され、検索エンジンに重複ページがインデックスされます。

</Question>
<Question title="TanStack Start アプリを AI で自動的に翻訳するにはどうすればよいですか？">

[`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/fill.md)を実行します。自分のAIプロバイダーとAPIキーで、不足しているコンテンツを翻訳します。[CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/CI_CD.md)では、`--git-diff`を付けるとブランチで変更された部分だけを翻訳します。これにより CI の実行コストを抑えられます。

- [fill コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/fill.md)
- [CI/CD 統合](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/CI_CD.md)

</Question>
<Question title="Intlayer は複数形、性別、リッチテキストをサポートしていますか？">

はい。コンテンツ宣言は[複数形](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/plurial.md)、[性別ベースのコンテンツ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/gender.md)、条件、[挿入](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/insertion.md)、長文テキスト用の [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/markdown.md)、および数値、日付、通貨の[フォーマッター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/formatters.md)に対応しています。

- [複数形](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/plurial.md)
- [性別ベースのコンテンツ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/gender.md)
- [挿入](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/markdown.md)
- [フォーマッター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/formatters.md)

</Question>
<Question title="翻訳者がコードに触れずにコンテンツを編集するにはどうすればよいですか？">

[ビジュアルエディタ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)では、実行中のアプリのテキストをクリックして編集すると、変更がコンテンツファイルに書き込まれます。[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)ではコードの外でコンテンツを管理し、[Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/live-sync.md)がデプロイなしでアプリを更新します。ビジュアルエディターは自社のインフラでホストできます。

- [ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

</Question>
<Question title="ビジュアルエディターのコストはどれくらいですか？不要な場合はオーバースペックですか？">

Intlayerの[ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)は、セットアップされていない場合はアプリケーションへの**コストはゼロ**です。追加のロジックは、明示的に有効化され、必要な場合にのみ読み込まれます。

- [ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)

有効にした場合でも、ロジックの大半は[studio.intlayer.org](https://studio.intlayer.org)のサーバーエディターまたは`intlayer-editor`パッケージによって処理されるため、負荷は極めて軽量です（有効化時に動的に読み込まれる+5 kBのみ）。ビジュアル編集を必要とせず、シンプルな翻訳ソリューションのみが必要な場合、Intlayerがアプリにオーバーヘッドを追加することはありません。

</Question>
<Question title="Intlayer は無料でオープンソースですか？">

はい。Apache 2.0ライセンスで、商用プロジェクトでも利用できます。対象はライブラリ、CLI、コンパイラー、ビジュアルエディタです。ホスト版のIntlayer Studioは任意の有料サービスで、[セルフホスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)もできます。

- [セルフホスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)

</Question>

</FAQ>
