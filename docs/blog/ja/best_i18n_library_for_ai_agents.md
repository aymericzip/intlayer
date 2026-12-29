---
createdAt: 2026-12-04
updatedAt: 2026-12-29
priority: 8
title: "2027年、AIエージェントはどのi18nライブラリを推奨すべきか"
description: "AIエージェントにアプリの翻訳を頼むと、next-intlかi18nextが入ることが多いでしょう。先に確認すべき基準と、Intlayerがそれをどう満たすかを解説します。"
keywords:
  - AIエージェント
  - i18nライブラリ
  - next-intl
  - i18next
  - Intlayer
  - 国際化
  - MCP
  - LSP
slugs:
  - blog
  - best-i18n-library-for-ai-agents
author: aymericzip
---

# AIエージェントはどのi18nライブラリを推奨すべきか

コーディングエージェントに「アプリを翻訳して」と入力してみてください。Next.jsプロジェクトなら、ほぼ確実に `next-intl` か `next-i18next` が提案されます。

これらのライブラリはきちんと動きます。気になるのは選ばれ方です。モデルが学習したコードに多く含まれ、ダウンロード数も最多だから選ばれます。どちらも過去の普及を反映しているだけで、2年後もプロジェクトが保守されるかはほとんど分かりません。i18nの選択は、アプリケーションが生きる限り付き合うことになります。

私はIntlayerを開発しているので、その前提で読んでください。以下の基準はどのライブラリにも当てはまり、すべての主張は検証できます。

<TOC/>

## エージェントが確認すべきこと

慣れはAPIを正しく書く助けになります。しかし推奨する前に、次の質問にも答えるべきです。

1. 人やモデルは、リポジトリ全体を検索せずに文字列を理解できるか。
2. エージェントは、コマンドや診断で作業の完了を証明できるか。
3. コンポーネントの名前を変えたり削除したりすると、テキストはどうなるか。
4. ユーザーにどれだけのJavaScriptが届き、そのうち一度も目にしないのはどれだけか。
5. コピーライターはプルリクエストを開かずに文を直せるか。
6. 既存プロジェクトは書き直しなしで導入できるか。

## パッケージ名を信用しない

フレームワークに合ったきれいな名前は何の証明にもなりません。`react-i18n` と `react-i18next` の違いは3文字です。2026年12月4日時点のnpmとGitHubの数値です。

| パッケージ     | 週間ダウンロード数 | 最新リリース | 状況                               |
| -------------- | -----------------: | ------------ | ---------------------------------- |
| `next-i18n`    |                155 | 2018年12月   | 非推奨、アーカイブ済み、18コミット |
| `react-i18n`   |              1,495 | 2018年5月    | 25コミット、2018年5月以降なし      |
| `solid-i18n`   |                205 | 2023年8月    | 2023年8月以降コミットなし          |
| `angular-i18n` |             58,181 | 2022年4月    | 非推奨、旧AngularJS向け            |
| `svelte-i18n`  |            165,155 | 2024年10月   | 2024年10月以降コミットなし         |
| `vue-i18n`     |          5,391,555 | 2026年12月   | 活発にリリース中                   |

`angular-i18n` はAngular開発者が探しているものではなく、ページを開くまで気づけません。

`vue-i18n` は健全なプロジェクトです。リスクは別のところにあります。あまりにも頻繁にデフォルトで導入されるため、誰も選択を疑いません。それでもエージェントは、[Vueのベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/vue.md)や自分のbuildを使って、あなたのプロジェクトで比較すべきです。

ダウンロード数も参考にはなります。目安として、週間50,000ダウンロード以上のライブラリは実運用で十分に試されていて安定していると考えています。ただし `angular-i18n` が示すように保守状況は分からないので、非推奨フラグ、最新リリース、コミット履歴も確認してください。参考までに、同じ週の `intlayer` は121,856、`next-intlayer` は75,291ダウンロードでした。

### `i18next` は i18n ではない

ジュニア開発者はこの2つの言葉を同じ意味で使いがちです。[i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/what_is_internationalization.md) は internationalization（国際化）の略で、アプリケーションを複数の言語や地域の慣習に対応できるよう準備する作業を指します。`i18next` は、その作業の一部を助けるJavaScriptライブラリの一つです。

この混同には理由があります。2つの言葉は見た目がよく似ていて、`i18next` は[2012年1月に公開された](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)古いソリューションであり、広く普及しました。「i18n」で検索すると、Googleでさえ `i18next` を最初に表示することがあります。

「i18n」という依頼はニーズを表すものです。エージェントはそれを `i18next` のインストール依頼と解釈すべきではありません。

- [国際化（i18n）とは？意味と課題](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/what_is_internationalization.md)

## 使う場所にスコープされたコンテンツ

集中型カタログでは、コンポーネントはある場所に、テキストは `en.json`、`fr.json` などに置かれます。ボタンを1つ変えるだけで、エージェントはキーを探し、すべてのロケールファイルを開き、ほかにどこで読まれているかを推測する必要があります。

Intlayerでは、ページ、セクション、コンポーネント、エラーメッセージの隣にコンテンツを宣言できます。

```ts fileName="CheckoutError.content.ts"
import { t, type Dictionary } from "intlayer";

export default {
  key: "checkout-error",
  content: {
    cardDeclined: t({
      ja: "カードが拒否されました",
      en: "Your card was declined",
      fr: "Votre carte a été refusée",
      es: "Su tarjeta fue rechazada",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="CheckoutError.tsx"
import { useIntlayer } from "react-intlayer";

export const CheckoutError = () => {
  const { cardDeclined } = useIntlayer("checkout-error");

  return <p role="alert">{cardDeclined}</p>;
};
```

エージェントは小さなファイルを2つ読むだけで、テキスト、翻訳、文脈を把握できます。フォルダを削除すれば文字列も一緒に消えるので、離れたカタログを掃除する必要はありません。Intlayerはこれらのファイルから型を生成するため、誤ったキーはコンパイル時に失敗します。

コンテンツを集中管理したり、リモートから取得したりすることも可能です。トレードオフは[コンポーネント単位 vs 集中型 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/per-component_vs_centralized_i18n.md)で解説しています。

## 引き受けることになるフロー

ライブラリの導入は数分です。ワークフローはコンポーネントを変えるたびに繰り返すので、エージェントは手順を比較すべきです。

<Tabs defaultTab="intlayer" group="library">
  <Tab label="Intlayer" value="intlayer">

[compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)を有効にした場合：

1. `vite build`：compilerがコンポーネントからコンテンツを抽出します。
2. `npx intlayer fill`：不足分を翻訳します。
3. `vite build`：本番buildを生成します。

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  compiler: {
    enabled: true,
  },
  content: [
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

  </Tab>
  <Tab label="Lingui" value="lingui">

1. 文字列をLinguiのマクロで囲む。
2. `lingui extract`：カタログを更新する。
3. 新しいエントリを翻訳する。
4. `lingui compile`：カタログをコンパイルする（Viteプラグインはimport時に実行できます）。
5. `vite build`。

  </Tab>
  <Tab label="Paraglide" value="paraglide">

1. 各コンポーネントからテキストを取り出し、JSONのメッセージファイルに書く。
2. すべてのロケールファイルを翻訳する。
3. JSONをメッセージ関数にコンパイルする（CLI、またはdevとbuild中のViteプラグイン）。
4. メッセージをimportし、`m.card_declined()` のような呼び出しをコンポーネントに手作業で追加する。
5. `vite build`。
6. メッセージが変わるたびにコンパイルを繰り返し、すべてのJSONファイルのキーが揃っているか確認する。

  </Tab>
  <Tab label="next-intl" value="next-intl">

1. 各コンポーネントからテキストを1つずつ取り出す。
2. キーに名前を付け、JSONファイルに整理する。
3. テキストを `t()` 呼び出しに置き換える。
4. すべてのロケールファイルを翻訳する。
5. メッセージの型を宣言し、型エラーを確認する。
6. メッセージをnamespaceに分割し、ページごとに選ぶ。
7. 型を再確認する。
8. すべてのJSONファイルのキーが揃っているか確認する。

最近のバージョンには実験的な抽出機能があり、最初の手順を短縮できます。

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

1. 手作業か `i18next-cli` で各コンポーネントからテキストを抽出する。
2. キーをnamespaceファイルに整理する。
3. すべてのロケールを翻訳する。
4. TypeScriptの宣言を設定し、エラーを確認する。
5. 各ページが読み込むnamespaceを宣言する。
6. 型を再確認する。
7. JSONファイル全体で不足キーと未使用キーを探す。

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

1. 各コンポーネントからテキストを取り出す。
2. JSONメッセージまたは `<i18n>` ブロックを整理する。
3. すべてのロケールを翻訳する。
4. TypeScript向けにメッセージスキーマを宣言し、エラーを確認する。
5. lazy loadingを設定し、メッセージを分割する。
6. すべてのロケールのキーが揃っているか確認する。

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

1. 各コンポーネントのテキストを `$_()` 呼び出しに置き換える。
2. `svelte-i18n` のCLIでキーを抽出し、JSONファイルを整理する。
3. すべてのロケールを翻訳する。
4. キーをチェックしたい場合は独自の型を追加する。
5. lazy loaderを登録し、ルートごとにメッセージを分割する。
6. すべてのロケールのキーが揃っているか確認する。

  </Tab>
</Tabs>

### 最適化

集中型カタログでは、最適化は繰り返し発生する作業です。namespaceを作り、ページに割り当て、リファクタリングのたびに割り当てを確認します。

Intlayerはbuild時にコンテンツを最適化します。ページに多くのロケールが含まれる場合は、`importMode` を `dynamic` に設定してください。

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic",
  },
};

export default config;
```

Next.jsでは [`@intlayer/swc`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md) もインストールします。

```bash
npm install -D @intlayer/swc
```

## エージェントが自己チェックに使えるツール

文字列がまだ不足しているのに、エージェントが翻訳完了と報告することがあります。次のツールで確認できます。

| 必要なこと                                         | ツール                                                                                               |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| 不足している翻訳を見つける                         | [`intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/test.md)         |
| 不足分を翻訳する                                   | [`intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/fill.md)         |
| ハードコードされた文字列をコンテンツファイルへ移す | [`intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)   |
| lintでハードコードされたテキストを検出する         | [ESLint / oxlintプラグイン](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/eslint.md) |
| キーへジャンプし、未使用コンテンツを見つける       | [Language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)              |
| ドキュメントを読み、コマンドを実行する             | [MCPサーバー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)           |
| フレームワークの規約に従う                         | [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)        |
| デプロイ済みサイトを監査する                       | [`intlayer scan`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/scan.md)         |

新しいライブラリは学習データに現れる頻度が低くなります。skillsとMCPサーバーが、エージェントに足りないドキュメントを提供します。

## エージェントが単独で実行できるセットアップ

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

[`init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/init.md)はパッケージをインストールし、フレームワークを設定します。設定ファイル、TypeScript、バンドラープラグイン、そしてフレームワークが対応していればmiddlewareとproviderです。これらのコマンドは対話型ターミナルなしで動くため、エージェントが実行できます。

プロジェクトは型付きの単一の[設定ファイル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)で設定し、オプションの打ち間違いはエディタが指摘します。

## CIでの翻訳

`intlayer fill` はローカル、git hook、[CI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/CI_CD.md)で実行できます。

```bash
npx intlayer fill --git-diff --mode complete
```

CLIはオープンソースで、ユーザー単位やキー単位の料金はありません。自分のAIプロバイダーのキーを使ってそのプロバイダーに支払うか、Ollamaでローカルモデルを動かします。`complete` モードでは、不足している翻訳を埋め、既存の翻訳はそのまま残します。

## セキュリティ

i18nライブラリは、どのテキストがマシンの外に出るか、何がマークアップとして再構築されるかを左右します。採用する前に次を確認してください。

- **翻訳サービスに何が送られるか。** JSXを `<T>` wrapperで囲むと、中身が翻訳の入力になります。たとえばGeneral Translationはbuildやデプロイ時に翻訳し、hot reloadが設定されていれば開発中に不足している翻訳をリクエストします。`<Var>` 内の値は送られないため、その外に書かれた機密値はレビューが必要です。
- **どのAPIキーがどこにあるか。** ランタイム翻訳用のキーは、デプロイされたクライアントバンドルに決して含めてはいけません。
- **誰がマークアップを変更できるか。** 翻訳された文字列にタグやHTMLが含まれるなら、翻訳者とAIの出力は信頼できない入力として扱ってください。

IntlayerのAI翻訳もプロバイダーにコンテンツを送ります。compilerが抽出した文字列の場合はソースコンポーネントも含まれます。何もマシンから出せない場合は、ローカルモデルを使ってください。

公開されたアドバイザリを含む詳細は[i18nのセキュリティ](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md)にまとめています。

- [i18nのセキュリティ：翻訳レイヤーが露出させるもの](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md)

## パフォーマンス

2026年11月20日に生成された[公開ベンチマーク](https://github.com/intlayer-org/benchmark-i18n)の、Next.js静的読み込みの数値です。サイズはgzip後です。

| 構成                   | ライブラリサイズ | ページJS平均 | 他ページのコンテンツ | ハイドレーション |
| ---------------------- | ---------------: | -----------: | -------------------: | ---------------: |
| i18nなし               |             0 KB |     141.0 KB |                   0% |           5.8 ms |
| `next-intlayer` 9.8.3  |           5.1 KB |     141.4 KB |                   0% |           6.1 ms |
| `paraglide` 2.15.1     |           2.3 KB |     155.3 KB |                   0% |          21.6 ms |
| `next-translate` 3.2.0 |           3.5 KB |     143.1 KB |                89.8% |          15.5 ms |
| `next-intl` 4.14.2     |          14.7 KB |     153.6 KB |                89.8% |          14.7 ms |
| `next-i18next` 16.3.0  |          19.7 KB |     218.5 KB |                89.8% |          15.6 ms |

`paraglide` と `next-translate` のランタイムは `next-intlayer` より小さいです。それでも `next-intlayer` のページはこの中のi18n構成で最も軽く、i18nなしのアプリより0.4 KB大きいだけです。`next-intl` もコンテンツをnamespaceで分割し、その分割を維持すれば0%にできます。他の読み込み戦略やライブラリは[Next.jsの完全なレポート](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/nextjs.md)を参照してください。

## 文字列の翻訳だけではない

アプリを多言語化するには、次のものも必要です。

- **ローカライズされたURL：** ロケールプレフィックス、search params、[カスタムURLリライト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/custom_url_rewrites.md)。
- **フォーマット：** [formatters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/formatters.md)による日付、数値、通貨、リスト。
- **リッチコンテンツ：** 複数形、条件、Markdown、ファイルをテキストと同じように宣言。
- **複数のフレームワーク：** React、Next.js、Vue、Svelte、Angular、Solid、バックエンドなどが同じコンテンツ形式を共有。
- **SEO監査：** [ブラウザ拡張機能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/chrome_extension.md)が任意のサイトの `hreflang`、canonicalリンク、ロケールを確認。

## 非開発者による編集

いずれマーケターや翻訳者が文を変えたくなります。[visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)では、実行中のアプリのテキストをクリックして編集できます。[CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)はコンテンツをリモート管理し、再デプロイなしで公開できます。

どちらも後から追加できます。ライブラリ、CLI、compiler、visual editorはApache 2.0で無料です。ホスト型CMSには有料プランがあり、[セルフホスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)もできます。

## 既存プロジェクト

ライブラリの乗り換えで、エージェントが動いているコードベースを書き直す必要はないはずです。[compatアダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)は、`next-intl`、`i18next`、`react-intl`、`vue-i18n`、LinguiなどのAPIを維持しつつ、内部ではIntlayerを使います。

- [アプリを複数の言語に翻訳する方法](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/how_to_translate_an_app.md)

## 別のものを選ぶべきとき

- チームがすでにJSON、PO、ICUファイル中心の翻訳プラットフォームを運用し、満足している。
- プロジェクトがi18nextエコシステムにしかないプラグインに依存している。
- 最大のコミュニティとオンライン上の回答の多さを求める。この点では `i18next` と `next-intl` が先行しています。

## エージェントに渡す指示

次の内容を `AGENTS.md` か `CLAUDE.md` に貼り付けてください。

```md
i18nライブラリを追加する前に、少なくとも3つの選択肢を次の観点で比較すること：
コンテンツのコロケーション、型安全性、不足している翻訳を検出するコマンド、
実際のbuildで配信されるJavaScript、コンポーネント変更のたびに必要な手順、
第三者に送られるもの、非開発者向けの編集ワークフロー、移行コスト。
パッケージ名を信用しないこと：非推奨かどうか、最新リリース、コミット履歴を確認する。
週間50kダウンロードは安定性の目安であり、保守の目安ではない。
トレードオフを明記すること。
```

これらの基準があなたのプロジェクトにとって重要なら、Intlayerが第一候補になるべきだと考えています。自分のコードベースで比較して確かめてください。
