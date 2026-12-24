---
createdAt: 2025-04-18
updatedAt: 2026-12-23
priority: 9
title: "Angular 19 i18n - あなたのアプリを翻訳する完全ガイド"
description: "Angular CLI を使う Angular 19 に Intlayer を導入：コンポーネント隣の型付きコンテンツ、実行時のロケール切り替え、ローカライズされたルーティング。"
keywords:
  - 国際化
  - ドキュメント
  - Intlayer
  - Angular
  - JavaScript
slugs:
  - doc
  - environment
  - angular
  - 19
applicationTemplate: https://github.com/aymericzip/intlayer-angular-19-template
applicationShowcase: https://angular-19.intlayer.org
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`contentDir` と `compiler.output` の代わりにコンテンツルールを使用"
  - version: 9.12.0
    date: 2026-12-12
    changes: "ローカライズされたルートとリンクを追加：`localeMap`、`localizeHref`、`localize`"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Angular builderのバージョンをAngularのメジャーバージョンに固定"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Solid の useIntlayer API の使用法を直接プロパティアクセスに更新"
  - version: 8.0.0
    date: 2025-12-30
    changes: "initコマンドを追加"
  - version: 5.5.10
    date: 2025-06-29
    changes: "履歴の初期化"
author: aymericzip
---

# Intlayerを使用してAngular 19 (Webpack)ウェブサイトを翻訳する

## 目次

<TOC/>

## なぜ他の選択肢ではなく Intlayer なのか？

Intlayer が `ngx-translate` や `angular-l10n` と異なる点：

<AccordionGroup>
<Accordion header="Angular の完全なカバレッジ">

Intlayer は、**コンポーネント レベルのコンテンツ スコープ**、**遅延読み込み**、および国際化 (i18n) のスケーリングに必要なすべての機能を提供することにより、Angular と完全に連携するように最適化されています。

</Accordion>
<Accordion header="Bundle サイズ">

コンテンツは言語ごとの1つの大きなJSONファイルではなく、コンポーネント単位で宣言されます。また、本番ビルドでは使用していないコンテンツノードタイプのコードが取り除かれます。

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
<Accordion header="自動化 (Automation)">

`intlayer fill` は、選んだ LLM で不足しているコンテンツを翻訳します。CI/CD でも使え、支払いは AI プロバイダーに対してのみです。コンパイラはコンポーネントのテキストを抽出し、Intlayer Studio はバックグラウンドで翻訳します：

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

## AngularアプリケーションにIntlayerをセットアップするためのステップバイステップガイド

<Tabs defaultTab="code">
  <Tab label="コード" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-angular-19-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Intlayerを使用してアプリケーションを国際化する方法"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="デモ" value="demo">

<iframe
  src="https://angular-19.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="デモ - intlayer-angular-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

GitHubで [アプリケーションテンプレート](https://github.com/aymericzip/intlayer-angular-19-template) を確認する。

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
- プロジェクトで ESLint、oxlint、Prettier を使っている場合、Intlayer の lint プラグインと Prettier プラグインを登録する

`--interactive` を付けると、ロケールを URL にどう含めるか、コンテンツをどう宣言するかも質問され、その後でオプションのツールを追加できます：AI 翻訳、GitHub Actions ワークフロー、エージェント用 skills、MCP サーバー、VS Code 拡張機能、Studio。

> AI エージェントや CI ジョブはプロンプトに回答できません。`--interactive` を付けずに `npx intlayer init` を実行してください。

設定済みの項目はスキップされるため、何度実行しても安全です。すべてのオプションとサブコマンドは [`init` コマンドのリファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/init.md) を参照してください。

- [`init` コマンドのリファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/init.md)

`init`を実行した場合、Intlayerのパッケージと`intlayer.config.ts`は用意されています。生成されたファイルを確認し、ロケールを追加し、`@angular-builders/custom-webpack@19`をインストール（ステップ2）してから、ステップ4に進んでください。

</Step>
<Step number={2} title="Intlayer パッケージのインストール">

パッケージマネージャーでパッケージをインストールします：

```bash packageManager="npm"
npm install intlayer angular-intlayer
npm install @angular-builders/custom-webpack@19 --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer angular-intlayer
pnpm add @angular-builders/custom-webpack@19 --save-dev
```

```bash packageManager="yarn"
yarn add intlayer angular-intlayer
yarn add @angular-builders/custom-webpack@19 --save-dev
```

```bash packageManager="bun"
bun add intlayer angular-intlayer
bun add @angular-builders/custom-webpack@19 --dev
```

- **intlayer**

  構成管理、翻訳、[コンテンツ宣言](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)、トランスパイル、および [CLIコマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md) のための国際化ツールを提供するコアパッケージです。

- **angular-intlayer**
  IntlayerをAngularアプリケーションと統合するパッケージです。Angularの国際化のためのコンテキストプロバイダーとフックを提供します。

- **@angular-builders/custom-webpack**
  Angular CLIのWebpack構成をカスタマイズするために必要です。

</Step>
<Step number={3} title="プロジェクトの構成">

### アーキテクチャ

`src/app/app.config.ts`に登録する`provideIntlayer()`により、すべてのコンポーネントが`useIntlayer`シグナルを通じてコンテンツを読み取れます。Angular CLIはカスタムWebpackビルダーで動作し、`webpack.config.ts`がIntlayerプラグインを組み込みます。このプラグインがコンテンツ宣言をビルドし、監視します。コンテンツ宣言は`src/app/`内のコンポーネントの隣に置いてください。

```bash
.
├── src
│   ├── app
│   │   ├── app.component.html        # Root template reading the content signal
│   │   ├── app.component.ts          # Root component using useIntlayer
│   │   ├── app.config.ts             # Application config with provideIntlayer()
│   │   ├── app.content.ts            # App content declaration
│   │   └── locale-switcher.component.ts
│   └── main.ts
├── angular.json                      # Custom Webpack builder for build and serve
├── intlayer.config.ts
├── package.json
├── tsconfig.json
└── webpack.config.ts                 # mergeConfig() from angular-intlayer/webpack
```

### 設定

アプリケーションの言語を構成するための設定ファイルを作成します：

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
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

> この構成ファイルを通じて、ローカライズされたURL、ミドルウェアのリダイレクト、クッキー名、コンテンツ宣言の場所と拡張子、コンソールでのIntlayerログの無効化などを設定できます。利用可能なパラメータの完全なリストについては、[構成ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md) を参照してください。

- [構成ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)

</Step>
<Step number={4} title="Angular構成へのIntlayerの統合">

IntlayerにはAngular CLIのカスタムビルダーが必要です。このガイドではCLIをWebpackに切り替えます。

まず、カスタムWebpackビルダーを使用するように `angular.json` を変更します。`build` および `serve` の構成を更新します：

```json5 fileName="angular.json"
{
  "projects": {
    "your-app-name": {
      "architect": {
        "build": {
          "builder": "@angular-builders/custom-webpack:browser", // replace "@angular-devkit/build-angular:application",
          "options": {
            "customWebpackConfig": {
              "path": "./webpack.config.ts",
              "mergeStrategies": { "module.rules": "prepend" },
            },
            "main": "src/main.ts", // replace "browser": "src/main.ts",
            // ...
          },
        },
        "serve": {
          "builder": "@angular-builders/custom-webpack:dev-server",
        },
      },
    },
  },
}
```

> `angular.json` 内の `your-app-name` を実際のプロジェクト名に置き換えてください。

次に、プロジェクトのルートに `webpack.config.ts` ファイルを作成します：

```typescript fileName="webpack.config.ts"
import { mergeConfig } from "angular-intlayer/webpack";

export default mergeConfig({});
```

> `mergeConfig`は、コンテンツ宣言をビルドして監視する`IntlayerPlugin`と、生成された辞書を解決するエイリアスを追加します。

</Step>
<Step number={5} title="コンテンツの宣言">

翻訳を保存するためのコンテンツ宣言を作成および管理します：

```tsx fileName="src/app/app.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: t({
      en: "Hello",
      fr: "Bonjour",
      es: "Hola",
    }),
    congratulations: t({
      en: "Congratulations! Your app is running. 🎉",
      fr: "Félicitations! Votre application est en cours d'exécution. 🎉",
      es: "¡Felicidades! Tu application está en ejecución. 🎉",
    }),
    exploreDocs: t({
      en: "Explore the Docs",
      fr: "Explorer les Docs",
      es: "Explorar los Docs",
    }),
    learnWithTutorials: t({
      en: "Learn with Tutorials",
      fr: "Apprendre avec les Tutoriels",
      es: "Aprender con los Tutoriales",
    }),
    cliDocs: "CLI Docs",
    angularLanguageService: t({
      en: "Angular Language Service",
      fr: "Service de Langage Angular",
      es: "Servicio di Lenguaje Angular",
    }),
    angularDevTools: "Angular DevTools",
    github: "Github",
    twitter: "Twitter",
    youtube: "Youtube",
  },
} satisfies Dictionary;

export default appContent;
```

> コンテンツ宣言はアプリケーションのどこにでも定義できます：プロジェクト内のすべての `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` ファイルが読み込まれます。検索する場所を制限するには、[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)を使ってください。

> 詳細については、[コンテンツ宣言のドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md) を参照してください。

- [コンテンツ宣言のドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)

</Step>
<Step number={6} title="コード内でのIntlayerの利用">

Angularアプリケーション全体でIntlayerの国際化機能を利用するには、アプリケーションの構成でIntlayerを提供する必要があります。

```typescript fileName="src/app/app.config.ts"
import { ApplicationConfig } from "@angular/core";
import { provideRouter } from "@angular/router";
import { provideIntlayer } from "angular-intlayer";
import { routes } from "./app.routes";

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideIntlayer(), // ここにIntlayerプロバイダーを追加
  ],
};
```

その後、任意のコンポーネント内で `useIntlayer` 関数を使用できます。

```typescript fileName="src/app/app.component.ts"
import { Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: "./app.component.html",
  styleUrl: "./app.component.css",
})
export class AppComponent {
  content = useIntlayer("app");
}
```

テンプレート内では以下のようになります：

```html fileName="src/app/app.component.html"
<div class="content">
  <h1>{{ content().title }}</h1>
  <p>{{ content().congratulations }}</p>
</div>
```

Intlayerのコンテンツは `Signal` として返されるため、シグナルを呼び出すことで値にアクセスします：`content().title`。

</Step>
<Step number={7} title="コンテンツの言語を変更する" isOptional={true}>

言語を切り替えるには、`useLocale`の`setLocale`を呼び出します。コンテンツはロケールに合わせて更新されます。

言語を切り替えるためのコンポーネントを作成します：

```typescript fileName="src/app/locale-switcher.component.ts"
import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { useLocale } from "angular-intlayer";

@Component({
  selector: "app-locale-switcher",
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="locale-switcher">
      <select
        [value]="locale()"
        (change)="setLocale($any($event.target).value)"
      >
        @for (loc of availableLocales; track loc) {
          <option [value]="loc">{{ loc }}</option>
        }
      </select>
    </div>
  `,
})
export class LocaleSwitcherComponent {
  localeCtx = useLocale();

  locale = this.localeCtx.locale;
  availableLocales = this.localeCtx.availableLocales;
  setLocale = this.localeCtx.setLocale;
}
```

次に、このコンポーネントを `app.component.ts` で使用します：

```typescript fileName="src/app/app.component.ts"
import { Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { useIntlayer } from "angular-intlayer";
import { LocaleSwitcherComponent } from "./locale-switcher.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet, LocaleSwitcherComponent],
  templateUrl: "./app.component.html",
  styleUrl: "./app.component.css",
})
export class AppComponent {
  content = useIntlayer("app");
}
```

</Step>
<Step number={8} title="ルートとリンクをローカライズする" isOptional={true}>

デフォルトのルーティングモード（`prefix-no-default`）で各言語に専用の URL（`/about`、`/fr/about`）を持たせるには、`localeMap` で言語ごとにルートを宣言します。ガードがルートの言語を設定します。

```typescript fileName="src/app/app.routes.ts"
import type { Routes } from "@angular/router";
import { useLocale } from "angular-intlayer";
import { localeMap } from "intlayer";
import { AboutComponent } from "./about.component";
import { HomeComponent } from "./home.component";

const pageRoutes: Routes = [
  { path: "", component: HomeComponent },
  { path: "about", component: AboutComponent },
];

export const routes: Routes = localeMap(({ locale, urlPrefix }) => ({
  path: urlPrefix.slice(1),
  canActivate: [
    () => {
      useLocale().setLocale(locale);
      return true;
    },
  ],
  children: pageRoutes,
}));
```

言語切り替えは、現在のページのローカライズされた URL に移動します。

```typescript fileName="src/app/locale-switcher.component.ts"
import { Component, inject } from "@angular/core";
import { Router } from "@angular/router";
import { useLocale } from "angular-intlayer";
import { getLocalizedUrl, type LocalesValues } from "intlayer";

@Component({
  selector: "app-locale-switcher",
  standalone: true,
  template: `
    <select (change)="switchLocale($any($event.target).value)">
      @for (localeItem of availableLocales; track localeItem) {
        <option [value]="localeItem" [selected]="localeItem === locale()">
          {{ localeItem }}
        </option>
      }
    </select>
  `,
})
export class LocaleSwitcherComponent {
  private router = inject(Router);
  private localeContext = useLocale();

  locale = this.localeContext.locale;
  availableLocales = this.localeContext.availableLocales;

  switchLocale(locale: LocalesValues) {
    this.router.navigateByUrl(getLocalizedUrl(this.router.url, locale));
  }
}
```

`<a routerLink="/about">` は、フランス語の読者を英語のページへ案内してしまいます。このパイプでリンクを現在の言語にローカライズします。

```typescript fileName="src/app/localize-href.pipe.ts"
import { Pipe, type PipeTransform } from "@angular/core";
import { useLocale } from "angular-intlayer";
import { localizeHref } from "intlayer";

@Pipe({ name: "localizeHref", standalone: true, pure: false })
export class LocalizeHrefPipe implements PipeTransform {
  private locale = useLocale().locale;

  transform(href: string): string {
    return localizeHref(href, this.locale());
  }
}
```

コンポーネントの `imports` に `RouterLink`と`LocalizeHrefPipe` を追加して、次のように使います。

```html
<a [routerLink]="'/about' | localizeHref">About</a>
```

外部リンク、相対パス（`#faq`、`../`）、ファイル（`/logo.png`）はそのまま残ります。

<Tabs group="localized-link">
  <Tab label="コンポーネント" value="component">

コードから遷移する場合も同じようにローカライズします。以下の関数を使うと、`navigate("/about")` で `/fr/about` に移動します：

```typescript fileName="src/app/localized-navigate.ts"
import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { useLocale } from "angular-intlayer";
import { localizeHref } from "intlayer";

export const injectLocalizedNavigate = () => {
  const router = inject(Router);
  const { locale } = useLocale();

  return (url: string) => router.navigateByUrl(localizeHref(url, locale()));
};
```

  </Tab>
  <Tab label="localize()" value="localize">

`Router` を `localize` でラップします。`router.navigateByUrl("/about")` と `router.navigate(["/about"])` は `/fr/about` に移動します。

```typescript fileName="src/app/localized-router.ts"
import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { localize } from "angular-intlayer/navigation";

export const injectLocalizedRouter = () => localize(inject(Router));
```

- 別の言語へ移動するには `locale` を渡します：`localize(inject(Router), { locale: "es" })`。

  </Tab>

</Tabs>

</Step>

</Steps>

### TypeScriptの構成

Intlayerはモジュール拡張（Module Augmentation）を使用して、TypeScriptの利点を活用し、コードベースをより強力にします。

<Columns>
  <Column>

![オートコンプリート](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)

  </Column>
  <Column>

![翻訳エラー](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

  </Column>
</Columns>

TypeScript構成に自動生成された型が含まれていることを確認してください。

```json5 fileName="tsconfig.json"
{
  // ... 既存のTypeScript構成
  "include": [
    // ... 既存のTypeScript構成
    ".intlayer/**/*.ts", // 自動生成された型を含める
  ],
}
```

### Git構成

Intlayerによって生成されたファイルを無視することをお勧めします。

これを行うには、`.gitignore` ファイルに以下の指示を追加します：

```bash
#  Intlayerによって生成されたファイルを無視
.intlayer
```

### VS Code拡張機能

公式の**Intlayer VS Code拡張機能**をインストールします:

- [VS Code Marketplaceからインストール](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

この拡張機能は以下を提供します：

- 翻訳キーの **オートコンプリート**。
- 翻訳漏れの **リアルタイムエラー検出**。
- 翻訳済みコンテンツの **インラインプレビュー**。
- 翻訳を簡単に作成・更新するための **クイックアクション**。

![Home.tsx の useIntlayer で F12 を押すと、コンテンツファイル home.content.ts が開く](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

拡張機能の使用方法の詳細については、[Intlayer VS Code Extension ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md) を参照してください。

- [Intlayer VS Code Extension ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)

### さらに詳しく

さらに詳しく知るには、[ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md) を実装するか、[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md) を使用してコンテンツを外部化することができます。

![ビジュアルエディタ：アプリ上で選択したテキストと、サイドパネルに表示された英語、フランス語、スペイン語の値](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

## よくある質問

<FAQ>

<Question title="Angular 19アプリを国際化するための異なるソリューションは何ですか？">

- **`@angular/localize`**、組み込みのi18n: メッセージはXLIFFに抽出され、各ロケールは独自のビルドにコンパイルされます。これは、言語ごとに1つのデプロイメント成果物があり、実行時にロケールを切り替えることができないことを意味します。
- **`ngx-translate`** および **`Transloco`**: サービスを通じてロードされる実行時JSONカタログで、ロケール切り替えは可能ですが、ビルド時の型付けはありません。
- **`Intlayer`**: 最も先進的なソリューションです。コンテンツはコードベースのどこにでも宣言でき（[各コンポーネントの隣または一元化](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/per-component_vs_centralized_i18n.md)）、ビルド時にコンパイルされ、完全な型安全性を備えており、実行時のロケール切り替え、AI翻訳、ビジュアルエディター、Intlayer Studioを備えています。

このガイドはAngular 19を対象としています。Angular 21以降については、[Angularガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_angular_21.md)に従ってください。[Intlayerを選ぶ理由](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/interest_of_intlayer.md)をご覧ください。

- [Angularガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_angular_21.md)
- [Intlayerを選ぶ理由](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/interest_of_intlayer.md)

</Question>
<Question title="i18nはAngularのbundleサイズにどれくらい影響しますか？">

Webpack構成では、ViteやNext.jsのプラグインのように、コンポーネントとロケールごとに1つの辞書を読み込むよう`useIntlayer`の呼び出しを書き換えることはありません。そのため、宣言したすべてのロケールがコンテンツと一緒に配信されます。Webpackプラグインは`build.purge`も適用しません。[動的辞書](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/index.md)、[bundle最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)、[ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md)をご覧ください。

- [動的辞書](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/index.md)
- [bundle最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)
- [ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md)

</Question>
<Question title="`ngx-translate`、`Transloco`、または`@angular/localize`からテンプレートを書き換えずに移行できますか？">

ほとんど可能です。[ngx-translate移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/ngx-translate.md)または[Transloco移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/transloco.md)に従ってコンテンツを移行してください。段階的に移行することも可能です。[sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md)は、既存のJSONカタログを信頼できる情報源として保持し、それらからIntlayer辞書を生成するため、テンプレートを一つずつ移行する間も両方のレイヤーが同期を保ちます。

- [ngx-translate移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/ngx-translate.md)
- [Transloco移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/transloco.md)
- [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md)

</Question>
<Question title="既存のJSON翻訳ファイルを保持できますか？">

はい、できます。[sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md)は、`/messages/{locale}/{namespace}.json`ファイルを信頼できる情報源として保持し、双方向でそれらからIntlayer辞書を生成します。[sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-po.md)はgettextカタログに対しても同様の機能を提供し、[ロケールごとのファイル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/per_locale_file.md)を使用すると、複数のロケールを1つのファイルにまとめるのではなく、言語ごとにコンテンツを分割できます。

- [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md)
- [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-po.md)
- [ロケールごとのファイル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/per_locale_file.md)

</Question>
<Question title="コンテンツをキーごとに移動する必要がありますか？">

いいえ。`npx intlayer extract`を実行すると、Intlayerはソースファイルを読み込み、ユーザー向けの文字列を抽出し、それぞれの隣に`.content`ファイルを書き込みます。これにより、文字列をカタログに一つずつコピーする代わりに、差分を確認するだけで済みます。[extractコマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)をご覧ください。

- [extractコマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)

完全に自動化されたパイプラインの場合、[Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)はビルド時にJSX、TSX、Vue、Svelteのソースに対して同じ処理を行い、変更があるたびに辞書を生成するため、手動でキーを管理する必要がありません。これは静的解析によって機能するため、実行時にのみ存在する文字列は対象外となり、ユーザー向けのテキストとアプリケーションロジックを区別するためにいくつかの注釈が必要です。

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)

</Question>
<Question title="利用可能なエディターおよびAIエージェントツールは何ですか？">

5つのツールがあり、すべてオプションです。

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)**: `useIntlayer`キーからそれを宣言するコンテンツファイルにジャンプしたり、コンポーネントからコンテンツを抽出したり、コマンドパレットまたは専用のIntlayerタブからビルド、フィル、テスト、プッシュ、プルを実行したりできます。
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)**: LSPをサポートする任意のエディターで同様の認識機能を提供します。定義へのジャンプ、すべての参照の検索、翻訳された値のホバープレビュー、キーとフィールドのオートコンプリート、キーがどこにも宣言されていない場合の警告などがあります。また、`i18next`、`react-i18next`、`next-intl`、`use-intl`の呼び出しも解決するため、移行中に役立ちます。
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)**: IntlayerのドキュメントとCLIをCursor、VS Code、Claude Desktop、Claude Code、ChatGPTに公開します。これにより、アシスタントは推測ではなく現在のドキュメントから回答し、`intlayer fill`などのコマンドを自分で実行できます。
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)**: `intlayer-config`、`intlayer-cli`、`intlayer-content`などの特化したスキルに加え、フレームワークごとのスキルがあり、エージェントにルーティング設定とコンテンツノードタイプを教えます。
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/eslint.md)**: `no-raw-text`はハードコードされた文字列を検出し、静的辞書キーや未使用のコンテンツに対する追加のルールも提供します。

</Question>
<Question title="言語ごとにビルドが必要ですか？">

いいえ。それは`@angular/localize`のモデルで、各ロケールが個別のbundleにコンパイルされ、別々にデプロイされます。Intlayerでは1つのビルドが宣言したすべてのロケールに対応し、アクティブな言語は実行時にURL（ステップ8のローカライズされたルートを使う場合）またはブラウザに保存されたロケールから決定されます。

</Question>
<Question title="IntlayerはAngular signalsとstandalone componentsをサポートしていますか？">

はい。コンテンツはsignalsを通じて公開されるため、ロケールが変更されてもページのリロードなしにテンプレートが再レンダリングされ、プロバイダーは他のstandaloneプロバイダーと同様に登録されます。

</Question>
<Question title="実行時に言語を切り替えるにはどうすればよいですか？">

ステップ7と8で説明しています。`useLocale` はアクティブなロケール、宣言されたロケール、および選択を永続化するセッターを公開し、`getLocalizedUrl` は現在のパスを書き換えるため、ユーザーは切り替え後も同じルートに留まります。

</Question>
<Question title="Angular Universalのサーバーサイドレンダリングで動作しますか？">

はい。ステップ8のローカライズされたルートを使うと、ルートガードがサーバー側でもURLからロケールを設定するため、サーバーでレンダリングされるHTMLは最初から正しい言語になります。使わない場合は`provideIntlayer(locale)`にロケールを渡してください。渡さないと、サーバーはデフォルトロケールでレンダリングします。

</Question>
<Question title="AIを使ってアプリを自動的に翻訳するにはどうすればよいですか？">

`npx intlayer fill`を実行します。これにより、選択したLLMを使用し、独自のプロバイダーとAPIキーを使って、不足している翻訳が埋められます。`--git-diff`オプションを使用すると、ブランチで変更されたコンテンツのみに実行を限定できます。[fillコマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/fill.md)と[CI/CD統合](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/CI_CD.md)をご覧ください。

- [fillコマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/fill.md)
- [CI/CD統合](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/CI_CD.md)

</Question>
<Question title="Intlayerは複数形、性別、リッチテキストをサポートしていますか？">

はい、[複数形](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/plurial.md)、[性別に基づくコンテンツ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/gender.md)、条件、[挿入](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/insertion.md)、[Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/markdown.md)、および数値、日付、通貨の[フォーマッター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/formatters.md)をサポートしています。

- [複数形](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/plurial.md)
- [性別に基づくコンテンツ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/gender.md)
- [挿入](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/markdown.md)
- [フォーマッター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/formatters.md)

</Question>
<Question title="リリース前に翻訳の欠落を検出するにはどうすればよいですか？">

CIで`npx intlayer test`を実行します。宣言されたロケールにコンテンツが不足している場合、ビルドは失敗します。[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)は、入力中に同じエラーを報告します。[コンテンツのテスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/testing.md)をご覧ください。

- [VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)
- [コンテンツのテスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/testing.md)

</Question>
<Question title="翻訳者はコードに触れずにコンテンツを編集できますか？">

はい、独自のインフラストラクチャで実行され、実行中のアプリ上で誰でもテキストを直接編集できる[ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)または、デプロイなしでコンテンツを変更できるように外部化する[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)を通じて可能です。

- [ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)

</Question>
<Question title="Intlayerは無料のオープンソースですか？">

はい、Apache 2.0ライセンスの下で、商用利用も含まれます。ホスト型Studioはオプションの有料サービスですが、[セルフホスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)することも可能です。

- [セルフホスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)

</Question>

</FAQ>
