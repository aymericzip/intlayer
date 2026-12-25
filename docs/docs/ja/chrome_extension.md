---
createdAt: 2026-09-22
updatedAt: 2026-12-24
priority: 6
title: Chrome & Firefox拡張機能、i18n & SEOスキャナー
description: Intlayer Chrome拡張機能を使用して、あらゆるWebサイトのi18n設定を検査します。フレームワーク、i18nライブラリ、ロケール、hreflangおよびSEOタグを検出し、完全なi18n SEO監査を実行します。
keywords:
  - Chrome拡張機能
  - i18nスキャナー
  - hreflangチェッカー
  - 多言語SEO
  - Intlayer
  - ローカリゼーション
  - 開発ツール
slugs:
  - doc
  - chrome-extension
history:
  - version: 10.0.0
    date: 2026-12-24
    changes: "サイトのアナリティクスの確認、セルフホストの Studio への接続、ライブサーバーのテスト"
  - version: 9.5.13
    date: 2026-09-30
    changes: "ブラウザ AI エージェント向けに WebMCP サポートを追加"
  - version: 9.5.6
    date: 2026-09-22
    changes: "履歴を初期化"
author: aymericzip
---

# Chrome & Firefox拡張機能: i18n & SEOスキャナー

## 概要

[**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) は、**Intlayer** の公式Chrome拡張機能です。任意のWebサイトで開くことで、そのサイトが国際化をどのように処理しているかを確認できます。使用されているフレームワークやi18nライブラリ、公開されているロケール、多言語SEOタグが正しく設定されているかどうかを素早く把握できます。

Intlayerを使用しているかどうかにかかわらず、すべてのWebサイトで動作します。

![Intlayer Chrome拡張機能](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension.png?raw=true)

[Chrome 拡張機能リンク](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)

[Firefox アドオンリンク](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/)

## 機能

- **技術検出**: フレームワーク（Next.js、Nuxt、Astro、SvelteKit、Angular、Vue.js、Qwik、React、Gatsby、WordPress）およびi18nライブラリ（Intlayer、i18next、Vue I18n、@nuxtjs/i18n、Angular @angular/localize、next-intl / next-i18next、Weglot、Localize、WPML、Polylang）を特定します。検出ごとに、グローバル変数、cookie、DOMマーカーなど、トリガーとなった証拠が表示されます。
- **ロケール**: `lang` 属性、hreflang、`og:locale` タグ、URLのロケールプレフィックス、ロケールcookieやストレージエントリから検出されたロケールを一覧表示します。
- **SEO i18nタグ**: `html lang`、`html dir`、カノニカルリンク、hreflangタグ、`x-default`、`og:locale`、ローカライズされた内部リンクの比率をチェックします。
- **ロケール間の移動**: hreflang タグをもとに、現在のページをワンクリックで各ローカライズ版に切り替えます。
- **サイトマップ内検索**: サイトのサイトマップに記載されたすべてのページを検索し、現在のタブで開きます。
- **完全監査**: [i18n SEO Scanner](https://intlayer.org/i18n-seo-scanner) と同じ監査を実行し、ライブスコアを表示します。
- **アナリティクスの確認**: Intlayer で構築されたサイトで、アナリティクスが Studio のプロジェクトに届いているかを確認します。
- **ライブサーバーのテスト**: Intlayer で構築されたサイトで、ライブサーバーが送信する feature flag と、Studio での変更を届いた時点で表示します。
- **AI エージェント向けツール（WebMCP）**: ブラウザで動作する AI エージェントが、現在のウェブサイトの調査・移動・監査を代わりに行えます。

## インストール

<Tabs group="browser">
  <Tab label="Chrome" value="chrome">

Chrome ウェブストアから [**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) をインストールし、ツールバーに固定します。

この拡張機能は、ChromeおよびChrome ウェブストアの拡張機能をサポートするすべてのChromiumベースのブラウザ（Edge、Brave、Arc、Opera）で動作します。

  </Tab>
  <Tab label="Firefox" value="firefox">

Firefox Add-ons から [**Intlayer i18n Scanner**](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/) をインストールし、ツールバーに固定します。

  </Tab>
</Tabs>

## 使い方

### ページを検査する

1. 検査したいWebサイトを開きます。
2. ツールバーの **Intlayer i18n Scanner** アイコンをクリックします。
3. ポップアップに、現在のページの **検出された技術**、**ロケール**、**SEO i18nタグ** セクションが表示されます。

検出はブラウザ内でローカルに実行され、現在のタブでのみ動作します。

### ロケール間を移動する

![Intlayer Chrome拡張機能 ナビゲーション](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_navigation.png?raw=true)

**ナビゲート** セクションには、現在のページの hreflang タグから読み取った **ローカライズ版** が一覧表示されます。ロケールをクリックすると、そのバージョンが現在のタブで開きます。

**サイトマップのページ** では、サイトのサイトマップに含まれる URL を検索し、結果をクリックして開けます。

### 完全な監査を実行する

![Intlayer Chrome拡張機能 監査スコア](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_audit_score.png?raw=true)

**完全監査** セクションまでスクロールし、**完全なi18n監査を実行** をクリックします。各チェックの完了に合わせて結果がリアルタイムで表示され、以下のようにグループ化されます。

- **ページ**: `html lang` および `dir` 属性、現在のロケール、hreflangタグ、`x-default`、カノニカルリンク、ローカライズされた内部リンク、言語セレクター、国旗アイコン、JavaScriptバンドルに含まれる未使用のロケールコンテンツ。
- **Robots.txt**: 存在の有無、およびロケールパスがクロール可能に保たれているかどうか。
- **サイトマップ**: 存在の有無、リストされた各ロケール、代替リンク、`x-default`。
- **ドメイン**: サイト全体で検出されたロケールの総数。

各チェックは合格、警告、または不合格としてマークされ、スコアによってページの総合的なi18n SEO健全性が要約されます。

### サイトのアナリティクスを確認する

1. 自分のサイトを開きます。Intlayer が検出されると、検出された技術に **アナリティクス** の行が表示されます。
2. 未ログインの場合は **Studio にログイン** をクリックし、パネルに戻ります。
3. **アナリティクスを確認** をクリックします。最大 1 分かかることがあります。

Intlayer は `auth.applicationURL` がそのサイトに一致するプロジェクトを探し、サーバーからその URL にアクセスして、使用されているアクセスキーを調べます。パネルには、Studio が最後にページビューを受信した時刻、または修正すべき点が表示されます。このアクセスは統計に含まれません。

### ライブサーバーをテストする

Intlayer が検出されると表示される **ライブコンテンツ** の行で **ライブサーバーをテスト** をクリックします。ログインは不要です。パネルには、サイトが [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/live-sync.md) から受け取る feature flag が一覧表示されます。Studio でフラグやコンテンツを変更すると、変更がサイトに届いた時点でその名前がパネルに表示されます。テストに失敗した場合、ライブサーバーが存在しないのか、レスポンスをバッファリングするプロキシなどでイベントストリームがブロックされているのかがパネルに表示されます。

### セルフホストの Studio に接続する

アカウントメニューを開いて **Studio インスタンス** を展開し、[セルフホストのインスタンス](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)の `STUDIO_URL` と `BACKEND_URL` を入力して **接続** をクリックします。ブラウザが API ホストへのアクセス許可を求めます。以降、アカウントとアナリティクスの確認はそのインスタンスを使用します。完全な監査は引き続き `back.intlayer.org` で実行されます。

### AI エージェントと使う（WebMCP）

この拡張機能は、ウェブサイトや拡張機能がブラウザ内で動作する AI エージェントにツールを公開するためのブラウザ標準 [WebMCP](https://webmachinelearning.github.io/webmcp/) に対応しています。ポップアップを開いている間、エージェントはあなたと同じように拡張機能を使えます。例えば次のような用途です。

- 現在のウェブサイトが国際化をどのように扱っているか、またその i18n ライブラリに合う Intlayer 移行ガイドを説明する。
- サイト内を移動する：ページのローカライズ版に切り替える、またはサイトマップに載っているページを探して開く。
- 完全監査を実行し、失敗したチェックを要約して修正方法を提案する。
- ドキュメントをもとに Intlayer に関する質問に答える。

## プライバシーと権限

この拡張機能は最小限の権限のみを要求します。

- **activeTab** および **scripting**: 検出機能は現在表示しているタブでのみ実行され、ポップアップを開いたときにのみ動作します。
- **back.intlayer.org**: 検査したページの URL と検出された技術、完全な監査でスキャンする URL、アナリティクス確認時のサイトのオリジンを受信します。Studio のセッションも読み取ります。セルフホストのインスタンスに接続すると、セッションとアナリティクスの確認はそちらに切り替わります。
- **mcp.intlayer.org**: WebMCP 対応のブラウザエージェントが利用可能な場合にのみ、Intlayer のドキュメントツールを読み込むために接続します。

閲覧履歴は収集されず、バックグラウンドで何も実行されません。

## よくある質問

<FAQ>

<Question title="WebサイトでIntlayerを使用している必要がありますか？">

いいえ。使用しているフレームワークやi18nライブラリに関係なく、あらゆるWebサイトを検査できます。

</Question>
<Question title="技術が検出されないのはなぜですか？">

検出は、グローバル変数、cookie、メタタグ、DOMマーカーなど、ページがブラウザで公開している情報に依存します。一部の本番ビルドではこれらのマーカーが削除されるため、痕跡を残さずにライブラリが使用されている場合があります。

</Question>
<Question title="監査で見つかった問題を修正するにはどうすればよいですか？">

ほとんどのチェックは、ルーティングまたはメタデータの設定に対応しています。Intlayerを使用すると、hreflang、カノニカル、`x-default`、ローカライズされたリンク、サイトマップ、robots.txtが[設定](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)から自動生成されます。フレームワークごとの統合ガイド（例: [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_16.md)、[Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nuxt.md)、[TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_tanstack.md)）を参照してください。

- [設定](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/configuration.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nextjs_16.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_nuxt.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_with_tanstack.md)

</Question>

</FAQ>

## 関連ツール

- [VS Code拡張機能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)
- [MCPサーバー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)
- [LSPサーバー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)
