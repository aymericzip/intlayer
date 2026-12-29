---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 9
title: "アプリを翻訳する方法：5 つの解決策を比較（2027 年版）"
description: "アプリを多言語に翻訳する方法を解説。i18n ライブラリ、コンパイラ、コーディングエージェント、サイト用ウィジェット、翻訳プラットフォームの長所、制約、手順を比較します。"
keywords:
  - アプリ 翻訳 方法
  - アプリを翻訳する
  - アプリを多言語に翻訳
  - アプリ 多言語化
  - ウェブサイト 翻訳
  - アプリ翻訳
  - AI 翻訳
  - React
  - Next.js
  - Vue
  - Intlayer
  - 国際化
slugs:
  - blog
  - how-to-translate-an-app
author: aymericzip
---

# アプリを複数の言語に翻訳する方法

アプリを翻訳するには、テキストをコードの外に出し、各言語に翻訳し、ユーザーごとに適切な言語を表示します。自分で保守している Web アプリなら、i18n ライブラリを使い、最初の翻訳は AI に任せましょう。コードを変更できない場合は、翻訳ウィジェットを使います。

私が開発しているオープンソースライブラリ Intlayer なら、既存の JavaScript アプリに必要なコマンドは 4 つです。

```bash
npx intlayer init     # フレームワークを検出してパッケージをインストール
npx intlayer extract  # ハードコードされたテキストをコンテンツファイルに移動
npx intlayer fill     # 不足分を AI で翻訳
npx intlayer test     # まだ足りない翻訳を一覧表示
```

すでに `next-intl`、`i18next`、または他の i18n ライブラリを使っている場合は、[そのまま残して Intlayer を上に重ねられます](#今の-i18n-ライブラリに-intlayer-を重ねる)。

<TOC/>

## どの解決策があなたのアプリに合うか

| 解決策                             | 例                                                                 | 向いているケース                           | 主な制約                                                   |
| :--------------------------------- | :----------------------------------------------------------------- | :----------------------------------------- | :--------------------------------------------------------- |
| i18n ライブラリ                    | `i18next`, `next-intl`, `react-intl`, `vue-i18n`, Lingui, Intlayer | 自分で保守しているアプリ                   | テキストをコンポーネントの外に出す必要がある               |
| コンパイラまたは抽出ツール         | Intlayer, Lingo.dev, `i18next-cli`                                 | ハードコードされたテキストが多い既存アプリ | 検出はヒューリスティックなので結果の確認が必要             |
| コーディングエージェント           | Claude Code, Cursor, Codex                                         | セットアップを任せたい場合                 | 実行できるチェックがないと文字列を見落とすことがある       |
| サイト用ウィジェットまたはプロキシ | Weglot, Localize                                                   | コードを変更できないサイト                 | サブスクリプションが必要で、翻訳はリポジトリの外に置かれる |
| 翻訳プラットフォーム               | Crowdin, Lokalise, Phrase, Tolgee, Intlayer Studio                 | 翻訳者がいるチーム                         | アプリ側に i18n ライブラリが別途必要                       |

これらは組み合わせられます。よくある構成は、i18n ライブラリ、下訳用の AI、重要なページを確認する人です。

ネイティブモバイルアプリには独自の形式があります。Xcode の String Catalogs、Android の `strings.xml`、Flutter の ARB ファイルです。React Native の場合は [React Native と Expo のガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_react_native+expo.md)をご覧ください。

## i18n を自作すべきか

既存のものを使うことをおすすめします。言語ごとの JSON ファイルと `t()` 関数なら半日で書けますし、i18n の仕組みを学ぶ楽しい方法でもあります。ただし本番環境では、その後に出てくるものをすべて保守することになります。

- 言語の検出、Cookie、リダイレクト
- ローカライズされた URL、`hreflang`、サイトマップ
- 複数形、日付、数値、右から左に書く言語
- ハイドレーションエラーのないサーバーレンダリング
- 現在の言語だけを読み込み、ページを軽く保つこと
- ユーザーより先に翻訳漏れを見つけること

i18n ライブラリのメンテナーは、こうしたケースに何年も取り組んでいます。他のユーザーがバグや遅いページを報告すれば、次のアップデートで修正が手に入ります。Intlayer だけでもコミットは約 9,000 件（2026 年 12 月時点で 8,980 件）あり、[テストとリリースの数値](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/is_intlayer_stable.md)は公開されています。`i18next` は 2011 年から保守されています。どのライブラリを選んでも、その蓄積をやり直さずに出発点にできます。

## 1. i18n ライブラリを使う

i18n ライブラリは、各テキストを言語ごとに 1 つずつ保存し、ユーザーに合うものを表示します。複数形や日付、ライブラリによっては `/fr/about` のようなローカライズされた URL も扱います。

ほとんどのライブラリでは、各テキストをキーに置き換え、言語ごとに 1 つの JSON ファイルを管理します。Intlayer では、翻訳はコンポーネントの隣のファイルに置かれます。

```tsx fileName="src/Hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({
      ja: "おかえりなさい",
      en: "Welcome back",
      fr: "Bon retour",
      es: "Te damos la bienvenida de nuevo",
    }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
```

フレームワークに合うライブラリを選ぶには：

- [React の i18n ライブラリの選び方](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/how_to_pick_react_i18n_library.md)
- [Vue の i18n ライブラリの選び方](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/how_to_pick_vue_i18n_library.md)
- [Svelte の i18n ライブラリの選び方](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/how_to_pick_svelte_i18n_library.md)
- [Solid の i18n ライブラリの選び方](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/how_to_pick_solid_i18n_library.md)
- [Angular の i18n ライブラリ比較](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)

## 2. テキストを自動で抽出する

既存のアプリでは、翻訳よりも、ハードコードされたテキストをすべて見つけるほうに時間がかかります。この作業には 2 種類のツールがあります。

- 抽出ツールはコードを一度だけ書き換えます。`i18next-cli instrument` はテキストを `t()` の呼び出しで囲み、`intlayer extract` はコンテンツファイルに移します。
- コンパイラはビルド時に動くため、コンポーネントには普通のテキストを書き続けられます。[Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md) と Lingo.dev はこの方式です。

どちらも、ユーザーに見える文字列を推測します。diff を確認し、API エラーのように実行時にしか存在しないテキストは自分で対応するつもりでいてください。

- [既存の Next.js アプリを多言語化する](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/transform_existing_nextjs_app_using_compiler.md)
- [既存の Vite と React のアプリを多言語化する](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/transform_existing_vite_react_app_using_compiler.md)
- [コンパイラ方式と宣言方式の i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/compiler_vs_declarative_i18n.md)

## 3. コーディングエージェントに頼む

「アプリを翻訳して」では曖昧です。対象の言語、訳さない単語、作業の完了を確かめるチェックを指定しましょう。

```md
Translate this app into French, Spanish and German.

1. Run `npx intlayer init`, then add the three locales to `intlayer.config.ts`.
2. Run `npx intlayer extract -f <files>` on the components that contain
   hardcoded text, and review the diff.
3. Translate the content files. Do not translate the product name.
4. Run `npx intlayer test` and continue until no translation is missing.
5. Build the app and open one page per language.
```

エージェント自身がファイルを翻訳するなら、`intlayer fill` 用の API キーは不要です。[エージェントスキル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)と [MCP サーバー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)が最新のドキュメントを渡します。

- [AI エージェントはどの i18n ライブラリを勧めるべきか](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/best_i18n_library_for_ai_agents.md)

## 4. 翻訳ウィジェットを追加する

ウィジェットやプロキシはレンダリング後のページを翻訳するため、コードはほとんど変わりません。サイトビルダーで作ったマーケティングサイトや、誰も再デプロイできないサイトに向いています。

契約する前に 3 点を確認しましょう。単語数と言語数に応じて料金がどう増えるか、検索エンジンがインデックスできる URL が言語ごとにあるか、解約すると翻訳がどうなるかです。ログインが必要なページでは、サービスがどのデータを読み取るかも確認してください。

## 5. プラットフォームで翻訳者と作業する

翻訳管理システム（TMS）は、翻訳者に編集画面、レビュー工程、履歴を提供します。アプリの翻訳ファイルと同期しますが、表示は行わないため、解決策 1 は引き続き必要です。

複数人がテキストを編集するようになれば導入する価値があります。個人プロジェクトなら、Git 上の翻訳ファイルで十分です。

- [翻訳管理システムとは](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/translation_management_system.md)
- [JavaScript アプリ向けローカライズツール](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/software_localization_tools.md)

## 今の i18n ライブラリに Intlayer を重ねる

今の i18n ライブラリと Intlayer のどちらかを選ぶ必要はありません。両方を使う方法は 2 つあります。

![既存の i18n ライブラリと連携する Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/interop.svg?raw=true)

**ライブラリを残し、翻訳に Intlayer を使う。** [コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)で Intlayer にメッセージファイルの場所を伝えます。`intlayer fill` が JSON や PO ファイルを補完し、`intlayer test` が漏れを見つけます。アプリは元のライブラリで動き続けます。

**コードを残し、エンジンを置き換える。** [互換アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)はお使いのライブラリの API を提供し、コンテンツを Intlayer から配信します。`useTranslations()` や `t()` の呼び出しとメッセージファイルはそのままで、`useIntlayer` へはコンポーネント単位で移行できます。

`npx intlayer init` はライブラリを検出し、対応するアダプターをインストールして設定を書き込みます。1 つ目の方法を選ぶ場合は、代わりにお使いのライブラリの「アダプターなし」のガイドに従ってください。

| お使いのライブラリ | アダプターなし                                                                                         | 互換アダプター                                                                                      |
| :----------------- | :----------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------- |
| `next-intl`        | [ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/intlayer_with_next-intl.md)     | [アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/next-intl.md)     |
| `next-i18next`     | [ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/intlayer_with_next-i18next.md)  | [アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/next-i18next.md)  |
| `react-i18next`    | [ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/intlayer_with_react-i18next.md) | [アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/react-i18next.md) |
| `i18next`          | [ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/intlayer_with_i18next.md)       | [アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/i18next.md)       |
| `react-intl`       | [ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/intlayer_with_react-intl.md)    | [アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/react-intl.md)    |
| `vue-i18n`         | [ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/intlayer_with_vue-i18n.md)      | [アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/vue-i18n.md)      |
| `@nuxtjs/i18n`     |                                                                                                        | [アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/nuxtjs-i18n.md)   |
| Lingui             |                                                                                                        | [アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/lingui.md)        |
| `svelte-i18n`      |                                                                                                        | [アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/svelte-i18n.md)   |
| `ngx-translate`    |                                                                                                        | [アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/ngx-translate.md) |

Paraglide 用のアダプターはありませんが、[移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/migrate_from_paraglide_to_intlayer.md)があります。Weglot のようなウィジェットは翻訳を自社サービスに保存するため、アダプターからは読み取れません。

## 既存のアプリを翻訳する手順

<Steps>
<Step number={1} title="プロジェクトをセットアップする">

プロジェクトのルートで実行します。

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

次に、対象の言語と AI プロバイダーを指定します。

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    provider: "anthropic",
    apiKey: process.env.ANTHROPIC_API_KEY,
    applicationContext: "Invoicing app for freelancers. Friendly tone.",
  },
};

export default config;
```

`applicationContext` はアプリの内容をモデルに伝えます。"Save" や "Home" のような短いラベルの翻訳に役立ちます。

</Step>
<Step number={2} title="テキストを抽出する">

```bash
npx intlayer extract
```

変換するコンポーネントを選びます。まず 1 ページで試し、正しくレンダリングされることを確認してから残りに進みましょう。

</Step>
<Step number={3} title="翻訳する">

```bash
npx intlayer fill
```

![npx intlayer fill コマンドがタイトルを英語、フランス語、スペイン語に翻訳する様子](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

このコマンドは不足しているコンテンツを翻訳し、既存の翻訳は残します。トークン代は AI プロバイダーに支払います。Ollama でローカルモデルを動かすこともできます。

</Step>
<Step number={4} title="結果を確認する">

```bash
npx intlayer test
```

ホーム、料金、決済、法的文書など、特に重要なページはネイティブスピーカーに読んでもらいましょう。ドイツ語やフランス語は英語より長くなりがちなので、ボタンからのはみ出しも確認してください。

</Step>
<Step number={5} title="ユーザーと検索エンジンが各言語を見つけられるようにする">

言語切り替えを追加し、言語ごとに URL を用意し、`hreflang` リンクを宣言します。コードは各フレームワークのガイドで説明しています。

- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_16.md)
- [Vite と React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_tanstack.md)
- [Vite と Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nuxt.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_svelte_kit.md)
- [Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_angular_21.md)
- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_astro.md)
- [hreflang ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/hreflang_guide_multilingual_seo.md)

</Step>
</Steps>

## よくある質問

<FAQ>

<Question title="アプリを無料で翻訳するには？">

オープンソースの i18n ライブラリを使い、翻訳は自分で書くか、すでに契約しているコーディングエージェントやローカルモデルに任せます。Intlayer のライブラリと CLI は Apache 2.0 ライセンスで無料です。`intlayer fill` は Ollama でも動くので、API 料金なしで翻訳できます。

</Question>
<Question title="コードを書き直さずにアプリを翻訳できますか？">

はい。コンパイラを使えば、コンポーネントに普通のテキストを残したまま、ビルド時に抽出できます。ウィジェットならコードにほとんど触れずに済みますが、翻訳は外部サービスに依存します。

</Question>
<Question title="ChatGPT や Claude でアプリを翻訳できますか？">

はい、どちらも翻訳ファイルを翻訳できます。アプリの目的と訳さない単語のリストを伝え、その後 `intlayer test` のようなチェックを実行してください。大きなファイルではモデルが文字列を飛ばすことがあります。

</Question>
<Question title="翻訳の仕組みは自作すべきですか、ライブラリを使うべきですか？">

リリースするものにはライブラリを使いましょう。検索関数はすぐに書けますが、問題は言語別 URL、Cookie、複数形、サーバーレンダリング、SEO で起こります。既存のライブラリはすでに対応しています。

</Question>
<Question title="Intlayer は next-intl や i18next と一緒に使えますか？">

はい。今のライブラリで表示を続けながら Intlayer でメッセージファイルを補完することも、互換アダプターで同じ API の裏側のエンジンを置き換えることもできます。どちらの場合も翻訳の呼び出しは変わりません。

</Question>
<Question title="最初にどの言語へ翻訳すべきですか？">

アナリティクスで国とブラウザの言語を確認し、すでにユーザーがいる 1 つか 2 つの言語から始めましょう。後から言語を追加するには、設定に 1 行加えて `intlayer fill` を再実行するだけです。

</Question>

</FAQ>
