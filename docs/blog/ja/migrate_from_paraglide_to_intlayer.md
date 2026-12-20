---
createdAt: 2026-12-04
updatedAt: 2026-12-19
priority: 8
title: "GT が Paraglide を引き継いだ今、2027 年に移行すべきか？"
description: "Paraglide JS は General Translation に加わりました。バンドルサイズを重視して選んだ方に向けて、メッセージをコンポーネントに戻し、Intlayer のコンパイラで抽出して現在のロケールだけを配信する方法を紹介します。"
keywords:
  - Paraglide
  - Paraglide JS
  - 移行
  - General Translation
  - Intlayer
  - コンパイラ
  - TanStack Start
  - 国際化
  - i18n
  - バンドルサイズ
  - ブログ
slugs:
  - blog
  - migrate-from-paraglide-to-intlayer
author: aymericzip
---

# 2027 年に Paraglide JS からの移行を検討する理由

Paraglide JS は TanStack が紹介してきた国際化ライブラリの一つです。TanStack Router の公式 i18n ガイドと `start-i18n-paraglide` のサンプルは、どちらも Paraglide を使っています。

2026 年 11 月 16 日、Paraglide JS は General Translation（GT）に加わりました。MIT ライセンスは維持され、既存のアプリも引き続き動作します。一方、[Paraglide の README](https://github.com/opral/paraglide-js) はメッセージファイルの翻訳に GT を推奨するようになりました。文言をコンポーネント内に書きたい場合、GT は自社 SDK の [`gt-react` または `gt-next`](https://github.com/generaltranslation/gt) を勧めています。

今後数か月で Paraglide の保守が手薄になる懸念があります。発表によると保守は GT チームが担いますが、開発者本人や開発元の Inlang が GT に加わるとは書かれていません。かつての主要開発者の大半はすでに他社へ移っています。
GT には普及を図りたい自社 SDK もあり、2026 年 12 月時点ではまだ発展途上です（後述）。バグとセキュリティ問題の修正は約束されていますが、ロードマップの中心は GT の翻訳 CLI、ダッシュボード、推論機能です。[`@inlang/paraglide-js`](https://www.npmjs.com/package/@inlang/paraglide-js) の npm 週間ダウンロード数は 11 月 7～13 日の 151 万から 11 月 27 日～12 月 3 日の 132 万へ、約 13% 減りました。後者は米国の感謝祭の週と重なるため、季節要因もあります。

翻訳サービスを販売する会社に依存したくない場合、Intlayer なら自分のマシンで無料で翻訳を生成できます。OpenAI、Anthropic、Mistral などの自分の API キーや、Ollama、LM Studio で動くローカルモデルが使えます。

<TOC/>

## Paraglide の優れている点

Paraglide は各メッセージを `m.hero_title()` のような個別の JavaScript 関数にコンパイルします。ページは呼び出す関数だけをインポートするため、バンドラーは他のページのメッセージを除去できます。[TanStack Start のベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/tanstack.md)では他ページのコンテンツの混入は 0% でした。多くのライブラリでは、ロケールごとに大きな JSON を一つ配信します。

- [TanStack Start i18nライブラリ - 2026年ベンチマークレポート](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/tanstack.md)

## その代償

各メッセージ関数はすべてのロケールのテキストをインポートします。

```js fileName="paraglide/messages/_index.js"
export const hero_title = (inputs = {}, options = {}) => {
  const locale = options.locale ?? getLocale();

  if (locale === "en") return en.hero_title(inputs);
  if (locale === "fr") return fr.hero_title(inputs);
  // ...one branch per locale
};
```

フランス語のユーザーにも、ページ内のすべての文字列が英語、スペイン語、ドイツ語などで配信されます。2 ロケールなら訳文の半分、10 ロケールなら 90% が表示されません。Paraglide に動的読み込みモードはなく、メッセージ関数を個別に遅延読み込みすれば数千回のリクエストが発生します。

もう一つのコストは `getLocale()` です。プロバイダーがないため、`m.key()` を呼ぶたびに Cookie、ストレージ、URL からロケールを解決します。文字列が 200 個あれば、レンダーごとに 200 回です。

詳細は「[Intlayer は Paraglide より軽量か？](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/is_intlayer_lighter_than_paraglide.md)」を参照してください。

- [Intlayer は Paraglide より軽い？](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/is_intlayer_lighter_than_paraglide.md)

## Svelte には自然でも React には不向きな点

Paraglide がコードベースに生成するのは通常の JavaScript なので、同じ出力を Svelte、Vue、素の JS、React で使えます。Svelte のテンプレートでは `{m.hero_title()}` は自然な書き方で、ツリーシェイキングも Svelte + Vite のベンチマークで最も効果を発揮します。

- React で文字列ごとに関数を呼ぶ書き方（`<>{m.hero_title()}</>`）はアンチパターンと捉えられることがあります。
- React は結果がロケールに依存することを認識できず、ロケールが変わっても再レンダーしません。Paraglide の `setLocale()` はデフォルトでページ全体を再読み込みします。
- 各コンポーネントのレンダーごとに、ロケール解決を含む関数呼び出しが繰り返されます。
- 文中のリンクや `<strong>` などのリッチコンテンツは、文字列を返す関数では表現しづらくなります。

Intlayer はフレームワークごとのレンダリング方式に合わせて統合されています。React のコンテキストと Server Components、Vue の ref、Svelte のストア、Solid と Angular のシグナルに対応し、Next.js、Nuxt、SvelteKit、TanStack Start、React Router、Astro、さらに Express や Hono などのサーバーフレームワークにも対応します。

## General Translation はどうか？

GT は比較的新しいフレームワークで、CDN を通じた AI 翻訳を事業としています。`gt-react` を採用した本番アプリ [T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/t3code_i18n_reverse_engineered.md) を分析したところ、次のことが分かりました。

- ランタイムは gzip 圧縮後で **38 KB** と、`react-i18next` の約 2 倍です。
- アプリ全体でロケールごとに一つのカタログを使うため、フランス語ユーザーが読み込む内容の **63%** はまだ開いていない画面用でした。
- 英語の原文はコード、訳文はカタログにあり、各文字列が **2 回** 配信されます。
- 英語原文のハッシュがキーになるため、誤字を直すだけでキーが変わります。

- [T3 Code の i18n をリバースエンジニアリングした:品質はもはや約束ではない](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/t3code_i18n_reverse_engineered.md)

バンドルの小ささで Paraglide を選んだ場合、GT の設計は逆の方向を向いています。

## Intlayer を選ぶ理由

Intlayer も辞書を使用箇所でインポートするので、他ページの内容は混入しません。さらに `importMode: "dynamic"` を使えば、現在のロケールだけを読み込めます。プロバイダーがロケールをレンダーごとに一度だけ読み取り、JSX に直接書いたテキストはコンパイラがビルド時に抽出します。

TanStack Start の 10 ページを対象とした gzip 圧縮後の測定値です。

| 構成                               | ページ当たりの平均 JS | 基準との差  | 他ロケールの混入 | 他ページの混入 |
| ---------------------------------- | --------------------- | ----------- | ---------------- | -------------- |
| 基準（i18n なし）                  | 111.0 KB              | -           | 0.0%             | 0.0%           |
| `paraglide`（全ストラテジー）      | 125.1 KB              | +14.1 KB    | 49.7%            | 0.0%           |
| `intlayer` (`importMode: dynamic`) | **118.6 KB**          | **+7.6 KB** | **0.0%**         | **0.0%**       |

<I18nBenchmark framework="tanstack" packages="paraglide,intlayer" vertical/>

> 全データは [TanStack Start ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/tanstack.md)と [Next.js ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/nextjs.md)で確認できます。

- [TanStack Start i18nライブラリ - 2026年ベンチマークレポート](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/tanstack.md)
- [Next.js i18nライブラリ - 2026年ベンチマークレポート](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/nextjs.md)

## 機能比較

| 機能                                  | Intlayer                                                                    | Paraglide JS                                  | General Translation（`gt-react`、`gt-next`）      |
| ------------------------------------- | --------------------------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------- |
| **保守元**                            | Intlayer チーム（Apache-2.0）                                               | 2026 年 11 月から GT チーム（MIT）            | AI 翻訳を販売する GT 社（SDK は MIT）             |
| **コンポーネント近くの翻訳**          | ✅ 同じディレクトリのコンテンツファイル、またはコンパイラで抽出するテキスト | ❌ ロケールごとに一つの JSON                  | ⚠️ 原文はインライン、訳文は集中管理               |
| **TypeScript 統合**                   | ✅ 型の自動生成                                                             | ✅ 型付きメッセージ関数                       | ⚠️ 型付けするキーなし（原文のハッシュ）           |
| **翻訳漏れの検出**                    | ✅ 型エラー、ビルド警告、CI の `npx intlayer test`                          | ⚠️ 基準ロケールにフォールバック               | ⚠️ 原文にフォールバック                           |
| **リッチコンテンツ（JSX、Markdown）** | ✅ 直接対応                                                                 | ⚠️ 文字列のみ                                 | ✅ `<T>` 内で JSX                                 |
| **複数形**                            | ✅ `plural()`、`enu()`                                                      | ✅ バリアント                                 | ✅ `<Plural>`、`<Branch>`                         |
| **ローカライズされたルーティング**    | ✅ 組み込み、ローカライズされたパス（Next.js、Vite）                        | ✅ `urlPatterns` とルーターの書き換え         | ✅ `gt-next` ミドルウェア                         |
| **ページ単位の分割**                  | ✅ 辞書単位                                                                 | ✅ メッセージ単位（バンドラーによる）         | ❌ アプリ全体でロケールごとに一つのカタログ       |
| **現在のロケールだけ読み込み**        | ✅ `importMode: "dynamic"` または `"fetch"`                                 | ❌ 各メッセージに全ロケールを含む             | ⚠️ カタログ一つとコード内の英語原文               |
| **ロケール解決**                      | ✅ プロバイダーで一度                                                       | ⚠️ メッセージ呼び出しごと                     | ✅ プロバイダーで一度                             |
| **ランタイムサイズ（gzip）**          | 約 5 KB                                                                     | 1.8 KB とアプリ内に生成されるランタイム       | 約 38 KB                                          |
| **AI 翻訳**                           | ✅ 無料、自分の API キーまたはローカルモデル（Ollama、LM Studio）           | ⚠️ 非搭載、ドキュメントは GT のサービスを案内 | ⚠️ GT の有料ホステッドサービス                    |
| **ビジュアルエディタ / CMS**          | ✅ ローカルエディタと任意の CMS                                             | ⚠️ inlang アプリ                              | ✅ GT ダッシュボード（ホステッド）                |
| **VS Code 拡張**                      | ✅ 定義へ移動、抽出、インレイヒント、キーの名前変更                         | ⚠️ Sherlock（inlang）のプラグイン             | ❌ 確認できず                                     |
| **LSP（Zed、Neovim など）**           | ✅ `@intlayer/lsp`                                                          | ❌ なし                                       | ❌ なし                                           |
| **フレームワーク**                    | React、Next.js、Vue、Svelte、Angular、Solid、Astro、Lit、バックエンドなど   | 任意の JS フレームワーク                      | React、Next.js、React Native、TanStack Start、Vue |

> ランタイムサイズの出典は [TanStack Start ベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/tanstack.md)と [T3 Code の分析](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/t3code_i18n_reverse_engineered.md)です。[VS Code 拡張](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)、[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)、[AI プロバイダー設定](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)も参照してください。

- [TanStack Start i18nライブラリ - 2026年ベンチマークレポート](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/tanstack.md)
- [T3 Code の i18n をリバースエンジニアリングした:品質はもはや約束ではない](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/t3code_i18n_reverse_engineered.md)
- [公式 VS Code 拡張機能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)
- [Intlayer LSP サーバー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)
- [Intlayer 設定ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)

## API 対応表

| Paraglide JS                              | Intlayer                                                     |
| ----------------------------------------- | ------------------------------------------------------------ |
| `project.inlang/settings.json`            | `intlayer.config.ts`                                         |
| `messages/{locale}.json`                  | コンポーネント内のテキスト（コンパイラ）または `.content.ts` |
| `m.hero_title()`                          | JSX 内の `Ship faster` または `content.title`                |
| `m.greeting({ name })`                    | JSX 内の `Hello {name}` または `content.greeting({ name })`  |
| `getLocale()` / `setLocale()`             | `react-intlayer` の `useLocale()`                            |
| `localizeHref()`                          | `intlayer` の `getLocalizedUrl()`                            |
| `server.ts` の `paraglideMiddleware`      | Vite プラグイン `intlayer()` に内蔵                          |
| ルーターの `rewrite`（`deLocalizeUrl`）   | ルートセグメント `{-$locale}`                                |
| `urlPatterns`（ローカライズされたパス名） | `intlayer.config.ts` の `routing.rewrite`                    |
| `paraglideVitePlugin`                     | `vite-intlayer` の `intlayer()`                              |

## 移行手順

以下では React と TanStack Start を使用します。Next.js、Svelte、Vue、Astro でも、対応する Intlayer パッケージで同じ手順を適用できます。

<Steps>
<Step number={1} title="Intlayer をインストールする">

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

コマンドはフレームワークを検出し、`intlayer`、`react-intlayer`、`vite-intlayer` をインストールして `intlayer.config.ts` を作成します。選択を求められたら **Compiler** を選びます。

</Step>
<Step number={2} title="ロケールを移し、コンパイラを有効にする">

`project.inlang/settings.json` からロケールをコピーします。

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // /about, /fr/about
  },
  dictionary: {
    importMode: "dynamic", // load only the current locale
  },
  compiler: {
    enabled: true,
  },
  content: [
    // Write the extracted content next to each component
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

</Step>
<Step number={3} title="Vite プラグインを入れ替え、Paraglide ミドルウェアを削除する">

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    // paraglideVitePlugin({ project: "./project.inlang", outdir: "./src/paraglide" }),
    intlayer(),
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

`intlayer()` は `paraglideMiddleware` が担っていたロケール検出とリダイレクトを含みます。`src/server.ts`（またはその中のミドルウェア呼び出し）と `src/router.tsx` の `rewrite` ブロックは削除できます。

</Step>
<Step number={4} title="ルートを {-$locale} の下に移す">

Paraglide はルーターの書き換えでロケールの接頭辞を取り除きます。Intlayer は任意のルートセグメントを使うので、TanStack Router はロケールを認識でき、型付きリンクも機能します。

```bash
src/routes/
├── __root.tsx
└── {-$locale}/
    ├── route.tsx      # Validates the prefix, renders <IntlayerProvider>
    ├── index.tsx      # / and /fr
    └── about.tsx      # /about and /fr/about
```

完全な `route.tsx`、ルートレイアウト、ローカライズされたリンク、ロケール切り替えの例は [TanStack Start ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_tanstack.md)にあります。

- [Intlayerを使用してTanStack Startウェブサイトを翻訳する](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_tanstack.md)

</Step>
<Step number={5} title="文字列をコンポーネントに戻す">

各 `m.key()` 呼び出しを、それが返す英語のテキストに置き換えます。

```tsx fileName="src/components/Hero.tsx"
// Before
import { m } from "../paraglide/messages.js";

export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>{m.hero_title()}</h1>
    <p>{m.hero_greeting({ name })}</p>
    <input placeholder={m.hero_search_placeholder()} />
  </section>
);
```

```tsx fileName="src/components/Hero.tsx"
// After
export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>Ship your app in every language</h1>
    <p>Hello {name}, welcome back</p>
    <input placeholder="Search the docs" />
  </section>
);
```

これでコンポーネントからメッセージのインポートとキーへの参照がなくなります。大規模なコードベースでは、次の指示をコーディングエージェントに渡せます。

```text
このプロジェクトから Paraglide JS を削除してください。"paraglide/messages" からインポートした m.key() または m.key({ ... }) の呼び出しを messages/en.json 内の対応する英語に置き換えてください。テキストは JSX 内に直接書き、属性では文字列リテラルにしてください。{param} は JSX 式（{param}）またはテンプレートリテラルに変換し、不要なインポートを削除してください。messages/*.json はまだ変更しないでください。
```

</Step>
<Step number={6} title="コンパイラでコンテンツを抽出する">

開発サーバーを起動するかビルドします。コンパイラは JSX テキスト、`title`、`placeholder`、`alt`、`aria-label` などユーザー向けの文言を検出し、コンポーネントの隣にコンテンツファイルを生成します。ビルド出力ではテキストが `useIntlayer()` 呼び出しに置き換わり、ソースファイルはそのままです。

```json fileName="src/components/Hero.content.json"
{
  "key": "hero",
  "content": {
    "shipYourAppInEveryLanguage": {
      "nodeType": "translation",
      "translation": { "en": "Ship your app in every language" }
    }
  }
}
```

ブランド名や ID などは `intlayer-ignore-next-line` コメントで抽出対象から除外できます。[コンパイラのドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)を参照してください。

- [Intlayer コンパイラー：i18n のための自動コンテンツ抽出](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)

</Step>
<Step number={7} title="既存の翻訳を取り込む">

この時点で抽出ファイルにあるのは英語だけです。フランス語、スペイン語などの訳文はまだ `messages/*.json` にあります。削除する前にコピーしてください。

```text
Intlayer が生成した各 *.content.json の英語の値を messages/en.json から探してください。同じキーの訳文を messages/{locale}.json から取得し、各ロケールの "translation" に追加してください。{param} は {{param}} に変換してください。
```

次に翻訳漏れを確認し、自分の API キーまたはローカルモデルで不足分を翻訳します。

```bash packageManager="npm"
npx intlayer test   # list missing translations
npx intlayer fill   # translate what's missing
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

</Step>
<Step number={8} title="Paraglide を削除する">

`project.inlang/`、`messages/`、`src/paraglide/` と依存パッケージ `@inlang/paraglide-js` を削除します。バンドルの可視化ツールで、各ページにそのページの現在のロケールの内容だけが含まれることを確認してください。

</Step>
</Steps>

## コンテンツファイルを明示的に書くには？

コンパイラの利用は任意です。手書きのファイルでコンテンツを管理したい場合は、コンポーネントの隣で宣言します。

```ts fileName="src/components/Hero.content.ts"
import { insert, t, type Dictionary } from "intlayer";

export default {
  key: "hero",
  content: {
    title: t({
      ja: "あらゆる言語でアプリを届けよう",
      en: "Ship your app in every language",
      fr: "Publiez votre app dans toutes les langues",
    }),
    greeting: insert(
      t({
        ja: "{{name}}さん、おかえりなさい",
        en: "Hello {{name}}, welcome back",
        fr: "Bonjour {{name}}, bon retour",
      })
    ),
  },
} satisfies Dictionary;
```

```tsx fileName="src/components/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = ({ name }: { name: string }) => {
  const { title, greeting } = useIntlayer("hero");

  return (
    <section>
      <h1>{title}</h1>
      <p>{greeting({ name })}</p>
    </section>
  );
};
```

既存コンポーネントからまとめてコンテンツファイルを生成するには `npx intlayer extract` を実行します。選び方は[コンパイラと宣言的 i18n の比較](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/compiler_vs_declarative_i18n.md)を参照してください。

- [コンパイラー ベースの i18n に賛成と反対の理由](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/compiler_vs_declarative_i18n.md)

## よくある質問

<FAQ>

<Question title="Paraglide JS の保守は続いていますか？">

はい。General Translation は、Paraglide の無償提供と MIT ライセンスを維持し、バグやセキュリティ問題を修正するとしています。新規開発は GT の翻訳 CLI、ダッシュボード、推論機能が中心です。

</Question>

<Question title="messages/*.json を移行せずに使い続けられますか？">

一部は可能です。`format: "icu"` の[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)は `messages/{locale}.json` を Intlayer の辞書として読み込み、単純な `{param}` メッセージはそのまま動きます。Paraglide の複数形バリアントは形が異なるため、[`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/plurial.md) で書き直す必要があります。また大きな辞書が 1 つ残るため、ページごとの分割は失われます。

- [コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)
- [複数形コンテンツ / Intlayerにおける複数形](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/plurial.md)

</Question>

<Question title="ローカライズ済みの URL は変わりますか？">

ルーティングモードを維持すれば変わりません。`prefix-no-default` は Paraglide の既定の `url` ストラテジーと同様に `/about` と `/fr/about` を生成します。`/fr/a-propos` などのパス名は `routing.rewrite` に指定します。[カスタム URL 書き換え](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/custom_url_rewrites.md)を参照してください。

- [カスタムURLリライトの実装](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/custom_url_rewrites.md)

</Question>

<Question title="ページ単位で移行できますか？">

はい。Paraglide と Intlayer はランタイムを共有しないため、コンポーネントの移行中は併用できます。最後の `m.` インポートを取り除いたら Paraglide を削除します。

</Question>

</FAQ>

## 関連記事

- [Intlayer は Paraglide より軽い？](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/is_intlayer_lighter_than_paraglide.md)
- [2026年に Paraglide JS を使用して TanStack Start アプリケーションを国際化する方法](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/i18n_using_tanstack-start_paraglide.md)
- [T3 Code の i18n をリバースエンジニアリングした:品質はもはや約束ではない](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/t3code_i18n_reverse_engineered.md)
- [Intlayer コンパイラー：i18n のための自動コンテンツ抽出](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)
- [i18nバンドルサイズとパフォーマンスの最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)
