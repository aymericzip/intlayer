---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "ngx-translate から Intlayer への移行"
description: "Angular アプリを ngx-translate から Intlayer へ段階的に移行します。compat adapter @intlayer/ngx-translate により、translate パイプ、translate ディレクティブ、TranslateService はそのまま動作します。"
keywords:
  - ngx-translate
  - "@ngx-translate/core"
  - intlayer
  - migration
  - internationalization
  - i18n
  - Angular
slugs:
  - doc
  - migration
  - ngx-translate
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`syncJSON` / `syncPO` プラグインの代わりにコンテンツルールでメッセージファイルを読み込む"
  - version: 9.12.0
    date: 2026-12-11
    changes: "カスタム esbuild ビルダーを angular-intlayer ビルダーに置き換え"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# ngx-translate から Intlayer への移行

## ngx-translate から Intlayer に移行する理由

<AccordionGroup>
<Accordion header="HTTP ローダー不要">

ngx-translate は `TranslateHttpLoader` を通じてランタイムにロケールファイルを取得するため、初回レンダリングが遅れます。Intlayer はビルド時に辞書をコンパイルするので、翻訳はすぐに利用できます。

</Accordion>
<Accordion header="保守性">

`useIntlayer` では、キーは辞書に対して **型付け** されており、無効なキーはビルド時にエラーになります。compat の pipe とサービスは通常の文字列キーを受け取ります。コンテンツは、それを使うコンポーネントの隣に配置できます。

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

1. **Compat adapter（既存アプリに推奨）**: `@intlayer/ngx-translate` をインストールします。`@ngx-translate/core` と同じ API（`provideTranslateService`、`TranslateService`、`TranslatePipe`、`TranslateDirective`）を公開し、メッセージを Intlayer の辞書から提供します。テンプレートは変更不要です。
2. **完全移行**: ngx-translate の呼び出しを、`angular-intlayer` の `useIntlayer` とコンポーネントの隣に置いた `.content.ts` ファイルに少しずつ置き換えます。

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

`@ngx-translate/core` を検出し、コンポーネントを変更せずにその背後へ Intlayer を接続します：

- Intlayer と `@intlayer/ngx-translate` アダプターをインストールする
- `@ngx-translate/core` を `devDependencies` に移動する（バンドル内ではアダプタがその代わりになるため）
- 既存のメッセージファイルを指す[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)を含む `intlayer.config.ts` を作成する
- `angular.json` の `build`、`serve`、`test` ターゲットを ngx-translate プラグイン付きの Intlayer ビルダーに切り替える
- ルート、プロバイダー、レイアウトには手を加えない

`--interactive` を付けると、オプションのツールも追加できます：AI 翻訳、GitHub Actions ワークフロー、エージェント用 skills、MCP サーバー、VS Code 拡張機能、Studio。

> AI エージェントや CI ジョブはプロンプトに回答できません。`--interactive` を付けずに `npx intlayer init` を実行してください。

設定済みの項目はスキップされるため、何度実行しても安全です。

- [`init` コマンドのリファレンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/init.md)

`init` を実行した場合、ステップ 2 から 4 は完了しています。生成されたファイルを確認してから、ステップ 5 に進んでください。

</Step>
<Step number={2} title="Intlayer パッケージのインストール">

Intlayer パッケージと互換アダプタをインストールします：

```bash packageManager="npm"
npm install intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="pnpm"
pnpm add intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="yarn"
yarn add intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="bun"
bun add intlayer angular-intlayer @intlayer/ngx-translate
```

> `@ngx-translate/core` はインストールしたままにしてください。TypeScript の型を提供します。`@ngx-translate/http-loader` は削除できます。

</Step>
<Step number={3} title="Intlayer の設定">

コンテンツルールを既存の翻訳ファイルに向けます。namespace ごとに 1 ファイル（`src/i18n/en/home.json`）の場合、各ファイルが辞書になります：

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // matches ngx-translate placeholder syntax: {{name}}
      format: "i18next",
      // ./src/i18n/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/i18n/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> `'home.title' | translate` は辞書 `home` の `title` フィールドに解決されます。ロケールごとに 1 ファイル（`src/assets/i18n/en.json`）でネストしたキーを使っている場合は、代わりに ``content: ({ locale }) => `./src/assets/i18n/${locale}.json` `` と `splitKeys: true` を使ってください。トップレベルの各キーが辞書になります。

</Step>
<Step number={4} title="ngx-translate プラグインを設定する">

このプラグインは Intlayer のビルドを実行し、`@ngx-translate/core` を `@intlayer/ngx-translate` に解決するため、ソースファイルの変更は不要です。

<Tabs>

<Tab label="Intlayer ビルダー" value="intlayer-builders">

`angular.json` で、`build`、`serve`、`test` ターゲットを Intlayer ビルダーに切り替え、`plugins` オプションで ngx-translate プラグインを読み込みます。

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "angular-intlayer:application",
        "options": {
+         "plugins": ["@intlayer/ngx-translate/esbuild"],
          // ... your existing options
        },
      },
      "serve": {
-       "builder": "@angular/build:dev-server",
+       "builder": "angular-intlayer:dev-server",
      },
      "test": {
-       "builder": "@angular/build:unit-test",
+       "builder": "angular-intlayer:unit-test",
      },
    },
  }
```

</Tab>

<Tab label="カスタム esbuild ビルダー" value="custom-esbuild">

すでにカスタム esbuild ビルダー（`@angular-builders/custom-esbuild`、Nx）を使っていますか？そのビルダーはそのままにして、esbuild プラグインにこのプラグインを追加します。

```typescript fileName="esbuild.plugins.ts"
import { ngxTranslateEsbuildPlugin } from "@intlayer/ngx-translate/esbuild";

export default [ngxTranslateEsbuildPlugin()];
```

次に、`angular.json` の `build` ターゲットにこのファイルを指定します：

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "@angular-builders/custom-esbuild:application",
        "options": {
+         "plugins": ["./esbuild.plugins.ts"],
          // ... your existing options
        },
      },
      "serve": {
-       "builder": "@angular/build:dev-server",
+       "builder": "@angular-builders/custom-esbuild:dev-server",
      },
      "test": {
-       "builder": "@angular/build:unit-test",
+       "builder": "angular-intlayer:unit-test",
      },
    },
  }
```

`angular-intlayer:unit-test` ビルダーは `build` ターゲットのプラグインを読み込み、`ng test --watch=false` はテストが終わると終了します。

</Tab>

<Tab label="Vite (Analog)" value="vite">

`vite.config.ts` で `analog()` の隣に Vite プラグインを追加します：

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import analog from "@analogjs/platform";
+ import { ngxTranslate } from "@intlayer/ngx-translate/plugin";

  export default defineConfig(() => ({
-   plugins: [analog()],
+   plugins: [analog(), ngxTranslate()],
  }));
```

`vite-intlayer` の `intlayer()` プラグインと同じオプションを受け付けます。

</Tab>

</Tabs>

</Step>
<Step number={5} title="HTTP ローダーを削除する">

`provideTranslateService()` は残し、`loader` オプションを外します。メッセージは Intlayer の辞書から提供されます。

```diff fileName="src/app/app.config.ts"
  import type { ApplicationConfig } from "@angular/core";
  import { provideTranslateService } from "@ngx-translate/core";
- import { provideTranslateHttpLoader } from "@ngx-translate/http-loader";

  export const appConfig: ApplicationConfig = {
    providers: [
      provideTranslateService({
        lang: "en",
        fallbackLang: "en",
-       loader: provideTranslateHttpLoader({ prefix: "/i18n/" }),
      }),
    ],
  };
```

> `TranslateHttpLoader` と `@ngx-translate/http-loader` は削除できます。

</Step>
</Steps>

テンプレートとサービスはそのまま動作し続けます。

```html fileName="src/app/app.html"
<h1>{{ 'home.title' | translate }}</h1>
<p [translate]="'home.greeting'" [translateParams]="{ name: 'Ada' }"></p>
<h2 translate>home.serviceSection</h2>
```

```typescript fileName="src/app/app.ts"
import { Component, inject } from "@angular/core";
import {
  TranslateDirective,
  TranslatePipe,
  TranslateService,
} from "@ngx-translate/core";

@Component({
  selector: "app-root",
  imports: [TranslateDirective, TranslatePipe],
  templateUrl: "./app.html",
})
export class App {
  private readonly translate = inject(TranslateService);

  readonly message = this.translate.instant("home.title");

  switchTo = (lang: string) => this.translate.use(lang);
}
```

## 完全移行

<Steps>
<Step number={6} title="import の明示的なリネーム（任意）" isOptional={true}>

エイリアスはすでに esbuild プラグインが処理しています。依存関係を明示したい場合:

| 変更前                                                          | 変更後                                                              |
| --------------------------------------------------------------- | ------------------------------------------------------------------- |
| `import { TranslateService } from '@ngx-translate/core'`        | `import { TranslateService } from '@intlayer/ngx-translate'`        |
| `import { TranslatePipe } from '@ngx-translate/core'`           | `import { TranslatePipe } from '@intlayer/ngx-translate'`           |
| `import { provideTranslateService } from '@ngx-translate/core'` | `import { provideTranslateService } from '@intlayer/ngx-translate'` |

</Step>
<Step number={7} title="コンテンツを .content.ts ファイルに移す" isOptional={true}>

新しいコンポーネントでは、既存の ngx-translate の呼び出しと並行してネイティブの Intlayer コンテンツを使えます。`app.config.ts` で `provideTranslateService()` の隣に `angular-intlayer` の `provideIntlayer()` を登録してから、次のようにします。

```typescript fileName="src/app/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```typescript fileName="src/app/home.component.ts"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-home",
  template: `<h1>{{ content().title }}</h1>`,
})
export class HomeComponent {
  content = useIntlayer("home");
}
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

| ファイル / パターン                               | 不要になる理由                                 |
| ------------------------------------------------- | ---------------------------------------------- |
| `TranslateHttpLoader` / カスタムローダー          | 辞書は Intlayer がコンパイルして読み込みます。 |
| `@ngx-translate/http-loader`                      | ランタイムに翻訳ファイルを取得しなくなります。 |
| `provideHttpClient()`（翻訳だけに使っている場合） | 同じ理由です。                                 |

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

<Question title="ngx-translate から移行した後も Angular アプリに古い翻訳が表示されるのはなぜですか？">

`provideTranslateService()` に残った `loader` がないか確認してください。残した loader は引き続き実行され、その翻訳は Intlayer の辞書より優先されます。`loader` オプションと `TranslateHttpLoader` を削除して、content rule が読み込むファイルを唯一のソースにしてください。

</Question>

<Question title="ngx-translate から移行するには Angular の builder を変更する必要がありますか？">

標準の `@angular/build` builder を使っている場合は必要です。`angular-intlayer` の builder に切り替え、`plugins` に `@intlayer/ngx-translate/esbuild` を渡してください。独自の esbuild builder はそのまま使え、プラグインを追加するだけです。Analog などの Vite 構成では、代わりに `ngxTranslate()` を使います。

</Question>

</FAQ>

## Go Further

- [ngx-translate compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/ngx-translate.md)
- [コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)
- [Angular で Intlayer を使う](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_angular_21.md)
- [Intlayer ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)
