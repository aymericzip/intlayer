---
createdAt: 2025-01-16
updatedAt: 2026-12-29
priority: 9
title: "i18nの意味とは？国際化とl10nの違い"
description: "i18nはinternationalization（国際化）の略で、i、18文字、nを表します。対象となる範囲、l10n・g11n・t9nとの違いを、コード例とよくある落とし穴とともに解説します。"
keywords:
  - i18n 意味
  - i18n とは何の略
  - i18n とは
  - i18n
  - i18n l10n 違い
  - l10n
  - 国際化
  - ローカライゼーション
  - ブログ
  - ウェブ開発
  - 多言語
  - JavaScript
slugs:
  - blog
  - what-is-internationalization
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us
---

# i18nの意味：国際化とは何か、l10nとどう違うのか

**i18n**はinternationalization（国際化）の略です。最初の文字i、最後の文字n、そしてその間にある18文字を表しています。コードを変更せずに、あらゆる言語や地域（テキスト、日付、数値、通貨、テキストの方向）に対応できるようにソフトウェアを作ることを意味します。

<iframe title="i18nのすべて：Web国際化の完全ガイド" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## 目次

<TOC/>

## i18nとはどういう意味か？

「i18n」はヌメロニム（数略語）です。単語を、最初の文字、省略した文字数、最後の文字に縮めたものです。フルスペルで打つには長すぎるため、開発者はこの表記を使います。ほかにもl10n（localization）やa11y（accessibility）がよく使われます。

実際には、国際化されたアプリはテキストやフォーマットをコードの外に置きます。ラベルをハードコードする代わりに：

```jsx
<button>Submit</button>
```

コンポーネントはキーを読み取り、アプリがユーザーの言語に合った辞書を読み込みます：

```jsx
<button>{t("submit_button")}</button>
```

日本語を追加するときは、日本語の辞書を追加するだけで、コンポーネントはそのままです。

## i18n vs l10n、g11n、t9n

| 用語 | 正式名称             | 対象範囲                                                                                                                 | 例                                                          |
| :--- | :------------------- | :----------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------- |
| i18n | internationalization | あらゆるロケールに対応できるようコードを準備すること：文字列の抽出、ロケールに応じたフォーマット、右から左へのレイアウト | `<button>Submit</button>`を`t("submit_button")`に置き換える |
| l10n | localization         | 製品を1つのロケールに合わせること：翻訳されたテキスト、現地のフォーマット、画像、法的なコンテンツ                        | 「Envoyer」と日/月/年の日付でフランス語版を出す             |
| g11n | globalization        | 複数の市場で販売するための全体戦略で、i18nとl10nを組み合わせたもの                                                       | ドイツと日本での展開を決め、両方の作業を進める              |
| t9n  | translation          | ある言語から別の言語へテキストを変換すること。l10nの一部                                                                 | 「Submit」を「Envoyer」に翻訳する                           |

i18nは一度だけ行う作業で、主に開発者が担当します。l10nは新しいロケールごとに繰り返す作業で、多くの場合は翻訳者が担当します。i18nはハンドルを左右どちらにも付けられる車を作ること、l10nはその車を英国で売るためにハンドルを右側に移すこと、と考えるとわかりやすいでしょう。

## コードで見るi18n

ライブラリを使わない最小限の例：

```js
const messages = {
  en: { greeting: "Hello, {name}!" },
  fr: { greeting: "Bonjour, {name} !" },
};

const t = (locale, key, params = {}) =>
  messages[locale][key].replace(/\{(\w+)\}/g, (_, name) => params[name]);

t("fr", "greeting", { name: "Ada" }); // "Bonjour, Ada !"

new Intl.DateTimeFormat("fr-FR").format(new Date(2026, 11, 25)); // "25/12/2026"
new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(
  1000.5
); // "1.000,50 €"
```

実際のアプリにはこれ以上のものが必要です：複数形、ページごと・ロケールごとの遅延読み込み、型付きのキー、ロケールに応じたルーティングなど。これらを扱うのがi18nライブラリです。スタックに合ったライブラリを選ぶには：

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/how_to_pick_react_i18n_library.md)
- [VueとNuxt](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/how_to_pick_vue_i18n_library.md)
- [SvelteとSvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/how_to_pick_solid_i18n_library.md)
- [Next.js：next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/next-i18next_vs_next-intl_vs_intlayer.md)
- [Angular：ngx-translate vs Angular i18n vs Transloco vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)
- [アプリを複数の言語に翻訳する方法](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/how_to_translate_an_app.md)

## 何を国際化すべきか？

1. テキスト：見出し、本文、ボタン、プレースホルダー。
2. エラーメッセージ：「Invalid email address」はフランス語では「Adresse e-mail non valide」になります。
3. メールと通知：パスワードのリセット、注文確認、プッシュメッセージ。
4. アクセシビリティラベル：`alt`テキストや`aria-label`の値。スクリーンリーダーがユーザーの言語で読み上げられるようにします。
5. 数値：米国では「1,000.50」、ドイツでは「1.000,50」。
6. 通貨：記号、その位置、区切り文字が変わります（「$1,000.50」と「1.000,50 €」）。金額そのものの換算は価格設定の判断であり、i18nの範囲外です。
7. 単位：米国のユーザーには68°F、それ以外の多くのユーザーには20°C。
8. テキストの方向：アラビア語とヘブライ語は右から左に読むため、レイアウトを左右反転させる必要があります。
9. 日付と時刻：米国では「12/25/2026, 3:00 PM」、フランスでは「25/12/2026 15:00」。
10. タイムゾーン：EST午後3時のウェビナーは、ロンドンの視聴者にとってはGMT午後8時です。

## なぜi18nが重要なのか

英語を読まない人は、製品がその人の言語を話す場合にしか使えません。また、日付、価格、単位が自分の慣れたフォーマットで表示されていれば、正しく読み取りやすくなります。URL、`hreflang`タグ、`<html lang>`が正しく設定されていれば、検索エンジンも各言語版をそれぞれの市場で順位付けできます。[SEOとi18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/internationalization_and_SEO.md)と[hreflangガイド](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/hreflang_guide_multilingual_seo.md)を参照してください。

- [SEOとi18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/internationalization_and_SEO.md)
- [hreflangガイド](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/hreflang_guide_multilingual_seo.md)

## i18nでよくある課題

![i18n pain illustration](https://github.com/aymericzip/intlayer/blob/main/docs/assets/pain_i18n.svg)

- メンテナンス：コンテンツの変更をすべての言語に反映しないと、各バージョンの内容がずれていきます。
- 文字列の連結：`"Hello, " + username + "!"`は、語順が異なる言語では成り立ちません。`Hello, {username}!`のようなプレースホルダーを使いましょう。
- 複数形：英語には2つの形、アラビア語には6つ、日本語には1つしかありません。ICU MessageFormatかライブラリの複数形APIを使いましょう。[ICUメッセージフォーマット](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/icu_message_format.md)を参照してください。
- テキストの長さ：ドイツ語の文字列は英語より長くなることが多く、固定幅のボタンからはみ出します。
- エンコーディング：どこでもUTF-8を使いましょう。そうしないと、ラテン文字以外の文字が文字化けします。
- 言語の切り替え：ユーザーは、アプリを再読み込みしたり再ログインしたりせずに言語を変えられることを期待しています。
- 右から左（RTL）への対応：あとからRTLを追加すると、レイアウトの作り直しが必要になります。
- 文化的な意味：アイコン、色、ジェスチャーの意味はどこでも同じとは限りません。

- [ICUメッセージフォーマット](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/icu_message_format.md)

## ベストプラクティス

- 最初のコミットからi18nを計画する。あとから対応すると、codebase全体からハードコードされた文字列を探し出すことになります。
- ライブラリを使う。複数形、補間、フォーマットはすでに解決済みの問題です。
- コンポーネントにハードコードされたテキストを一切残さない。lintルールで強制できます。
- 日付、数値、通貨、リストは手作業でフォーマットせず、`Intl` APIを使う。[日付・時刻・数値のフォーマット](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/date_time_number_formatting_locales.md)を参照してください。
- 翻訳漏れはユーザーに届く前にCIで検出する。[翻訳漏れの検出](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/detecting_missing_translations.md)を参照してください。
- 翻訳者にコンテキストを渡す。スクリーンショット、ビジュアルエディター、プレビュー環境があれば、UIに収まらない翻訳を防げます。

- [日付・時刻・数値のフォーマット](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/date_time_number_formatting_locales.md)
- [翻訳漏れの検出](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/detecting_missing_translations.md)

## 翻訳ファイル vs CMS

ブログやマーケティングサイトであれば、WordPress、Wix、DrupalなどのCMSが多くの場合そのまま多言語に対応しています。ビジネスロジックを持つアプリケーションでは、コンテンツはcodebase内の翻訳ファイルに置かれ、i18nライブラリで管理されることが一般的です。

翻訳ファイルには1つ欠点があります：コンテンツを変更するたびに、コードの変更とデプロイが必要になることです。コンテンツをヘッドレスCMSに移せばこの問題は解決しますが、別のコストが生じます：

- すべてのCMSが多言語にうまく対応しているわけではなく、プラグインや回避策が積み重なります。
- ロケールの設定がCMSとアプリの2か所に必要になります。
- コンテンツがCMSとコードに分散すると、一貫性を保つのが難しくなります。
- CMSの有料プランやi18nアドオンには費用がかかります。

誰がコンテンツを編集するかで選びましょう。開発者が編集するなら、リポジトリ内のファイルで十分です。コンテンツチームが編集するなら、CMSか、翻訳ファイルと連携するエディターを検討しましょう。

## よくある質問

<FAQ>

<Question title="i18nは何の略ですか？">

Internationalization（国際化）です。「18」は、最初の「i」と最後の「n」の間にある18文字を表しています。

</Question>

<Question title="i18nはどう発音しますか？">

一般的には「アイ・エイティーン・エヌ」と読みます。単に「internationalization」と言う人もいます。

</Question>

<Question title="i18nとl10nの違いは何ですか？">

i18nは、あらゆるロケールに対応できるようにコードを準備することです。l10n（localization）は、テキストを翻訳し現地のフォーマットを適用して、製品を特定の1つのロケールに合わせることです。

</Question>

<Question title="i18nは翻訳と同じですか？">

いいえ。翻訳（t9n）はテキストだけを扱います。i18nは、複数形、日付、数値、通貨、テキストの方向、そしてそれらすべてを差し替え可能にするコード構造まで含みます。

</Question>

<Question title="既存のアプリにあとからi18nを追加できますか？">

できますが、最初から取り入れるよりコストがかかります。ハードコードされた文字列をすべて探し出して抽出する必要があり、1つの言語向けに作られたレイアウトは、長いテキストや右から左に書く文字に合わせて作り直しが必要になることがよくあります。

</Question>

</FAQ>
