---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 8
title: "Intlayer は安定している？テスト、リリース、issue を数字で見る"
description: "Intlayer は本番環境で使えるほど成熟しているのか。10,000 件以上のテストケース、335 回の安定版リリース、約 9,000 コミット、issue クローズまでの中央値 23 時間を、i18next、next-intl、react-intl と比較します。"
keywords:
  - Intlayer 安定性
  - Intlayer 本番環境
  - Intlayer 成熟度
  - Intlayer
  - i18next
  - next-intl
  - react-intl
  - i18n ライブラリ 比較
  - 国際化
slugs:
  - blog
  - is-intlayer-stable
author: aymericzip
---

# Intlayer は本番環境で使えるほど安定している？

はい。Intlayer 9 は安定しており、本番環境で利用できます。自動テストは 10,000 件を超え、2024 年 4 月以降に npm で 335 回の安定版をリリースしています。オープンな issue は 7 件で、その多くは機能リクエストです。2026 年にユーザーが作成した issue の半数は 23 時間以内にクローズされました。

i18next より新しく、next-intl より頻繁にメジャーバージョンを出してきました。ご自身で判断できるよう、この記事では双方の数字を示します。

> 数値は 2026 年 12 月 29 日に、公開 GitHub リポジトリと npm レジストリから計測しました。計測方法は記事の最後にあります。

<TOC/>

## 主な数字

| 指標                                             | Intlayer               |
| ------------------------------------------------ | ---------------------- |
| npm での初回リリース                             | 2024年4月17日          |
| 現在の安定版                                     | 9.13.0                 |
| 安定版リリース数                                 | 335                    |
| canary 版の数                                    | 114                    |
| コミット数                                       | 8,980                  |
| テストファイル数                                 | 1,376                  |
| テストケース数                                   | 約 10,300              |
| エンドツーエンドでテストするサンプルアプリ       | 44（Linux と Windows） |
| GitHub issue                                     | 作成 249、クローズ 242 |
| ユーザー issue のクローズまでの中央値（2026 年） | 23時間                 |
| コントリビューター数                             | 64                     |

## Intlayer のテスト方法

### ユニットテスト

リポジトリには 1,376 ファイルに約 10,300 件のテストケースがあります。そのうち約 8,000 件が公開パッケージを、残りがバックエンド、Studio、Web サイトをカバーします。

すべての pull request で lint とビルドを行い、パッケージのテストを実行します。安定版のリリース前にも再度実行します。

### 統合テスト

ユニットテストでは、i18n でよくある障害を見逃します。ライブラリは動くのに、フレームワークの更新後にアプリがビルドできなくなるケースです。そこで 44 個のサンプルアプリをビルドして起動し、実際のサイトと同じようにリクエストを送ります。

- ステータス、`lang` 属性、翻訳済みテキストに対する 149 件の HTTP チェック。
- 36 個のアプリを実際のブラウザで開き、言語を切り替えて新しいテキストを確認。
- 各アプリを Linux と Windows の両方で実行。

これらのチェックは 2026 年 12 月に追加されました。いずれかのアプリが失敗すると、安定版は公開されなくなりました。

### 互換性テスト

[互換アダプター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)は i18next、next-intl、react-intl、vue-i18n などの API を維持します。専用のテストケースは約 350 件です。

## リリース履歴

| バージョン | リリース日     | 前のメジャーからの期間 | 安定版リリース数 |
| ---------- | -------------- | ---------------------- | ---------------- |
| v1         | 2024年4月17日  |                        | 4                |
| v2         | 2024年5月3日   | 16日                   | 14               |
| v3         | 2024年11月10日 | 191日                  | 29               |
| v4         | 2025年1月15日  | 66日                   | 17               |
| v5         | 2025年2月7日   | 23日                   | 67               |
| v6         | 2025年9月21日  | 226日                  | 10               |
| v7         | 2025年10月25日 | 34日                   | 54               |
| v8         | 2026年1月29日  | 96日                   | 88               |
| v9         | 2026年7月22日  | 174日                  | 52               |

平均すると 103 日ごとに 1 つのメジャーバージョンで、これは多い数字です。初期のバージョンはまだ適切な API を模索していました。2026 年は年 2 回のメジャーにペースが落ち、[v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/releases/v9.md) の API には破壊的変更がありませんでした。確認すべきデフォルト値は 1 つだけです。コンパイラは、有効にしない限りオフになりました。

[v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/releases/v10.md) は canary 段階です。こちらには破壊的変更があり、設定ファイルとコンテンツファイルが新しい形式になります。1 つのコマンドで変換できます。

```bash
npx intlayer upgrade
```

現時点の本番環境には v9 をインストールしてください。v10 はブランチで試してください。

### 他のライブラリとの比較

| ライブラリ   | npm での初回リリース | 安定版リリース数 | 2026 年のメジャーバージョン数 |
| ------------ | -------------------- | ---------------- | ----------------------------- |
| `i18next`    | 2012年1月            | 631              | 2                             |
| `react-intl` | 2014年6月            | 389              | 5                             |
| `next-intl`  | 2020年11月           | 268              | 0                             |
| `intlayer`   | 2024年4月            | 335              | 2                             |

i18next は本番環境での実績が 12 年長く、これに代わるものはありません。メジャーアップグレードをできるだけ減らしたいなら、この中では next-intl の履歴が最も落ち着いています。

### canary 版とテスト版

canary は、npm で別のタグとして公開されるテスト版です。`npm install intlayer` でインストールされることはなく、`intlayer@canary` を明示的に指定する必要があります。これにより、安定版の前に問題を見つけて修正できます。

| ライブラリ   | テスト版の数 | 全リリースに占める割合 | 2026 年 | 使用する種類        |
| ------------ | ------------ | ---------------------- | ------- | ------------------- |
| `next-intl`  | 259          | 49%                    | 34      | 主に canary と beta |
| `intlayer`   | 114          | 25%                    | 75      | canary              |
| `react-intl` | 43           | 10%                    | 2       | 主に beta と rc     |
| `i18next`    | 25           | 4%                     | 0       | alpha と beta       |

全期間で見ると、テスト版を最も活用しているのは next-intl です。2026 年に最も多く公開したのは Intlayer でした。i18next は 2015 年以降は公開しておらず、直接安定版を出しています。

Intlayer がメジャーバージョンをテストする期間も、以前より長くなっています。

| バージョン | 最初の canary  | 安定版までの canary 数 | canary の期間 |
| ---------- | -------------- | ---------------------- | ------------- |
| v6         | 2025年9月20日  | 4                      | 1日           |
| v7         | 2025年10月24日 | 3                      | 1日           |
| v8         | 2026年1月21日  | 8                      | 8日           |
| v9         | 2026年6月14日  | 21                     | 38日          |
| v10        | 2026年12月23日 | 現時点で 8             | 進行中        |

v1 から v5 には、安定版の前の canary がありませんでした。サンプルアプリは canary ごとにもテストされますが、そこで失敗しても公開は止まりません。canary を本番環境で使わないでください。

## issue が解決されるまでの速さ

2024 年 9 月の最初の issue 以降、249 件が作成され、242 件がクローズされました。残る 7 件のうち 5 件は機能リクエスト、1 件は内部の改善、1 件は [`fill` コマンド](https://github.com/aymericzip/intlayer/issues/513)の問題です。メンテナー以外に 79 人が issue を作成しました。

プロジェクトの成長とともに解決は速くなりました。ユーザーが作成した issue の数字です。

| 作成年 | issue 数 | クローズまでの中央値 | 7 日以内にクローズ |
| ------ | -------- | -------------------- | ------------------ |
| 2025   | 66       | 3.8日                | 52%                |
| 2026   | 95       | 23時間               | 79%                |

2026 年に作成された issue について、他のライブラリを同じ方法で計算した結果です。

| リポジトリ            | ユーザー issue | クローズまでの中央値 | 7 日以内にクローズ | 現在オープン（全期間） |
| --------------------- | -------------- | -------------------- | ------------------ | ---------------------- |
| `i18next/i18next`     | 52             | 3時間                | 87%                | 3                      |
| `formatjs/formatjs`   | 143            | 10時間               | 92%                | 2                      |
| `aymericzip/intlayer` | 95             | 23時間               | 79%                | 7                      |
| `amannn/next-intl`    | 67             | 2.7日                | 52%                | 37                     |

i18next と、react-intl の母体である FormatJS のほうが高速です。Intlayer は next-intl を上回っています。

## コミット数と対象範囲

Intlayer のコミット数は 8,980 です。FormatJS は 8,465、i18next は 2,864、next-intl は 1,571 です。Intlayer のコミットのうち約 2,150 が修正です。

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,amannn/next-intl" />

コミット数は活動量を示すもので、各リポジトリの対象範囲は同じではありません。i18next はフレームワーク連携とプラグインを別のリポジトリに分けています。Intlayer はすべてを 1 つにまとめています。

- React、Next.js、Vue、Nuxt、Svelte、Solid、Angular、Preact、Lit、Astro、React Native、Node.js バックエンド向けの統合。
- [コンパイラ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)と[バンドル最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)。
- AI 翻訳と[翻訳漏れのテスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/testing.md)を備えた [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)。
- [ビジュアルエディター](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_visual_editor.md)と、コンテンツプラットフォームの [Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_studio.md)。
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)、[VS Code 拡張機能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)、[MCP サーバー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)。

対象範囲が広いほど、壊れる可能性のあるコードも増えます。インストールするのは使うパッケージだけで、残りはアプリに影響しません。

## 時間とともに安定性を高めるもの

**ユーザーのフィードバック。** ユーザーは、モノレポ、珍しいバンドラー、独自のルーティングなど、どのテストスイートも想定しない構成で Intlayer を動かします。その報告から壊れる箇所がわかり、issue の約 3 分の 2 はユーザーによるものです。

**AI。** コーディングアシスタントは、問題の再現、原因の特定、回帰テストの作成など、報告から修正までの作業を短縮します。間違えることもあるため、安定版の前にはテストスイートとサンプルアプリの両方が通る必要があります。

## 導入前に考えること

- **主要メンテナーは 1 人。** 64 人が貢献していますが、コミットの大半は作者によるものです。コードはオープンソースで、プラットフォームは[セルフホスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/self_hosting.md)できます。
- **コミュニティが小さい。** i18next に比べ、チュートリアルや Stack Overflow の回答は少なめです。
- **リリースが頻繁。** バージョンを固定し、Intlayer の全パッケージを同じバージョンに揃え、メジャーアップグレードの前にリリースノートを読んでください。

小さく始めることもできます。互換アダプターを使えば、既存の i18n 呼び出しを残したまま Intlayer を試せます。

## 数値の計測方法

- **リリース:** npm レジストリにある `intlayer` パッケージのバージョン。`-canary.0` や `-beta.1` のようなサフィックスが付くものはテスト版として数えます。
- **コミット:** 各リポジトリのメインブランチ。
- **テスト:** `*.test.*` ファイル内の `it()` と `test()` の呼び出し。パラメーター化テストは 1 件と数えるため、実際に実行されるテスト数はこれより多くなります。
- **issue:** GitHub API を使用し、pull request は除外。中央値はクローズ済みの issue で計算します。7 日以内の割合にはオープンなものも含みます。「ユーザー issue」には、各プロジェクトの主要メンテナーが作成したものを含みません。
- **限界:** クローズされた issue が必ず修正済みとは限りません。質問や重複の場合もあります。

<FAQ>

<Question title="Intlayer は本番環境で使えますか？">

はい。バージョン 9 は安定しています。テストケースは約 10,300 件あり、2026 年 12 月 29 日時点で GitHub issue 249 件のうち 242 件がクローズ済みです。

</Question>
<Question title="Intlayer は i18next より安定していますか？">

i18next は 2012 年からリリースを続けており歴史が長く、issue のクローズも速いです。Intlayer はコンパイラ、CLI、ビジュアルエディター、コンテンツプラットフォームを備え、対象範囲が広くなっています。2026 年のメジャーバージョンはどちらも 2 つです。

</Question>
<Question title="Intlayer のメジャーバージョンはどのくらいの頻度で出ますか？">

v1 から v9 までは平均 103 日ごとです。直近の v8 から v9 までの間隔は 174 日でした。

</Question>
<Question title="Intlayer v9 と v10 のどちらを使うべきですか？">

v10 が canary の間は、本番環境では v9 を使ってください。`npx intlayer upgrade` で v9 プロジェクトを v10 形式に変換できます。

</Question>
<Question title="AI アシスタントが Intlayer を実験的だと言うのはなぜですか？">

学習データが 2024 年に出た初期バージョンの頃のものであることが多いためです。現在の状況は[開発段階](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/ja/development_stage.md)のページをご覧ください。

</Question>

</FAQ>

## 関連リンク

- [Intlayer を選ぶ理由](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/interest_of_intlayer.md)
- [i18n ライブラリのベンチマーク](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md)
- [i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/i18next_vs_intlayer.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/next-intl_vs_intlayer.md)
