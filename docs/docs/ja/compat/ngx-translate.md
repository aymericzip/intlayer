---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "NGX-Translateからのへの移行"
description: "compat adapterを使用してあなたのAngularアプリケーションをngx-translateからIntlayerに移行する方法を学びます。"
keywords:
  - ngx-translate
  - angular
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - ngx-translate
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "プラグイン名を `ngxTranslate()` に変更"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# NGX-Translate から Intlayer への移行

互換アダプターを使うと、テンプレートを書き直さずにAngularアプリを `ngx-translate` からIntlayerへ移行できます。

## やることリスト

以下のコマンドを実行します:

```bash
npx intlayer init --interactive
```

これにより `intlayer.config.ts` が作成されます。次に、`@intlayer/ngx-translate/plugin` の `ngxTranslate()`（Vite、Analog）または `@intlayer/ngx-translate/esbuild`（Angular CLI）で、`@ngx-translate/core` を `@intlayer/ngx-translate` にエイリアスします。`TranslateModule.forRoot()` は `provideTranslateService()` に置き換えてください。アダプターに `TranslateModule` はありません。

### Angular CLI

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "angular-intlayer:application",
        "options": {
+         "plugins": ["@intlayer/ngx-translate/esbuild"],
          // ...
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

### Vite (Analog)

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import analog from "@analogjs/platform";
+ import { ngxTranslate } from "@intlayer/ngx-translate/plugin";

  export default defineConfig(() => ({
-   plugins: [analog()],
+   plugins: [analog(), ngxTranslate()],
  }));
```

### `provideTranslateService()`

```diff fileName="src/app/app.config.ts"
- import { type ApplicationConfig, importProvidersFrom } from "@angular/core";
- import { TranslateModule } from "@ngx-translate/core";
- import { provideTranslateHttpLoader } from "@ngx-translate/http-loader";
+ import type { ApplicationConfig } from "@angular/core";
+ import { provideTranslateService } from "@ngx-translate/core";

  export const appConfig: ApplicationConfig = {
    providers: [
-     importProvidersFrom(
-       TranslateModule.forRoot({
-         lang: "en",
-         fallbackLang: "en",
-         loader: provideTranslateHttpLoader({ prefix: "/i18n/" }),
-       })
-     ),
+     provideTranslateService({ lang: "en", fallbackLang: "en" }),
    ],
  };
```

## 内部的な動作

`ngx-translate` は `TranslateService` (`instant`、`get`、`stream`) を `{{ 'KEY' | translate:params }}` パイプと `[translate]` ディレクティブと共に使用します。

内部的には:

- **Services:** `TranslateService` は `getIntlayer` とロケールの observable をラップし、同じメソッドを提供します。
- **Pipes & Directives:** Intlayerディクショナリを読み込むように書き直されています。
- **Loaders:** Intlayerはビルド時にディクショナリをコンパイルする（または dynamic imports で読み込む）ため、HTTP loader は不要です。`loader` オプションと `TranslateHttpLoader` を削除してください。残した loader は引き続き実行され、その翻訳はディクショナリより優先されます。

> これらのライブラリがどのように生まれたのかを知るには、JavaScript i18n の歴史をご覧ください。

- [JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)

ステップごとのセットアップは [ngx-translate 移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_ngx-translate_to_intlayer.md) を参照してください。

## よくある質問

<FAQ>

<Question title="ngx-translate の `i18n/*.json` ファイルを Intlayer でそのまま使えますか？">

はい。`format: "i18next"` を指定した [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md) を宣言してください。ngx-translate の `{{name}}` プレースホルダーに対応します。ロケールごとに 1 つのネストしたファイルがある場合は、`splitKeys: true` を追加すると、各トップレベルキーが辞書になります。

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "i18next",
    content: ({ locale }) => `./src/assets/i18n/${locale}.json`,
    splitKeys: true,
  },
],
```

</Question>

<Question title="`TranslateService.use()` で引き続き言語を切り替えられますか？">

はい。`use('fr')` は Intlayer のロケールを設定して `onLangChange` を発行するため、pipe、directive、`useIntlayer` のコンテンツは 1 つのアクティブな言語を共有します。`provideChildTranslateService()` で作成した service は `use()` を親に委譲するので、lazy load されるルートに適しています。

</Question>

<Question title="translate pipe がテキストではなくキーを表示するのはなぜですか？">

現在の言語にもフォールバック言語にも翻訳が見つからなかったためです。Intlayer ではキーの最初のセグメントが辞書名になるので、`'home.title' | translate` には `title` フィールドを持つ `home` 辞書が必要です。独自の `missingTranslationHandler` はこれらのキーを受け取るため、移行中の抜けを一覧化するのに役立ちます。

</Question>

</FAQ>
