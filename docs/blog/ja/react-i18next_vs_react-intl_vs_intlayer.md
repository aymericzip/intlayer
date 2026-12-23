---
createdAt: 2025-01-02
updatedAt: 2026-09-27
priority: 9
title: react-i18next vs react-intl vs Intlayer
description: Reactアプリの国際化（i18n）のためにreact-i18nextをnext-intlおよびIntlayerと統合する方法
keywords:
  - next-intl
  - react-i18next
  - Intlayer
  - 国際化
  - ブログ
  - Next.js
  - JavaScript
  - React
slugs:
  - blog
  - react-i18next-vs-react-intl-vs-intlayer
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1465s
---

# react-Intl VS react-i18next VS intlayer

<iframe title="i18nのすべて：Web国際化の完全ガイド" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1465&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

![react-i18next VS react-intl VS Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/compare/react-i18next_vs_react-intl_vs_intlayer.svg?raw=true)

本ガイドでは、**React**向けの3つの確立されたi18nオプション、**react-intl**（FormatJS）、**react-i18next**（i18next）、および**Intlayer**を比較します。  
対象は**プレーンなReact**アプリケーション（例：Vite、CRA、SPA）です。Next.jsを使用している場合は、専用のNext.js比較をご覧ください。

評価項目：

- アーキテクチャとコンテンツの構成
- TypeScriptと安全性
- 翻訳漏れの処理
- リッチコンテンツとフォーマット機能
- パフォーマンスと読み込み動作
- 開発者体験（DX）、ツールおよびメンテナンス
- SEO／ルーティング（フレームワーク依存）

<TOC/>

> **要約**：3つともReactアプリのローカライズが可能です。もし**コンポーネント単位のコンテンツ管理**、**厳格なTypeScript型**、**ビルド時の未翻訳キー検出**、**ツリーシェイク可能な辞書**、そして組み込みの編集ツール（ビジュアルエディター／CMS＋オプションのAI翻訳）を求めるなら、**Intlayer**がモジュール化されたReactコードベースに最も適した選択肢です。

## ハイレベルな位置づけ

- **react-intl** - ICU優先で、標準に準拠したフォーマット（日付／数値／複数形）を持つ成熟したAPI。カタログは通常集中管理され、キーの安全性やビルド時の検証は主にユーザーの責任です。
- **react-i18next** - 非常に人気があり柔軟性が高い。ネームスペース、検出器、多数のプラグイン（ICU、バックエンドなど）を備えています。強力ですが、プロジェクトの規模が大きくなると設定が複雑化することがあります。
- **Intlayer** - React向けのコンポーネント中心のコンテンツモデル、**厳格なTS型付け**、**ビルド時チェック**、**ツリーシェイク**、さらに**ビジュアルエディター／CMS**と**AI支援翻訳**を備えています。React Router、Vite、CRAなどと連携可能です。

> これらのライブラリがどのように生まれたのかを知るには、JavaScript i18n の歴史をご覧ください。

- [JavaScript i18n の歴史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/history_of_i18n.md)

## 機能マトリックス（Reactにフォーカス）

| 機能                                                       | `react-intlayer` (Intlayer)                                                                                                      | `react-i18next` (i18next)                                                                                                    | `react-intl` (FormatJS)                                                                                        |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| **コンポーネント近くの翻訳**                               | ✅ はい、各コンポーネントにコンテンツが配置されています                                                                          | ❌ いいえ                                                                                                                    | ❌ いいえ                                                                                                      |
| **TypeScript 統合**                                        | ✅ 高度、厳密な型が自動生成されます                                                                                              | ⚠️ 基本的なもの；安全性のために追加設定が必要                                                                                | ✅ 良好ですが、厳密さはやや劣ります                                                                            |
| **翻訳漏れ検出**                                           | ✅ TypeScriptのエラー強調表示およびビルド時のエラー/警告                                                                         | ⚠️ 実行時に主にフォールバック文字列を使用                                                                                    | ⚠️ フォールバック文字列                                                                                        |
| **リッチコンテンツ（JSX/Markdown/コンポーネント）**        | ✅ 直接サポート                                                                                                                  | ⚠️ 制限あり / 補間のみ                                                                                                       | ⚠️ ICU構文、実際のJSXではない                                                                                  |
| **AI搭載翻訳**                                             | ✅ はい、複数のAIプロバイダーをサポート。自身のAPIキーを使用可能。アプリケーションのコンテキストとコンテンツの範囲を考慮します。 | ❌ いいえ                                                                                                                    | ❌ いいえ                                                                                                      |
| **ビジュアルエディター**                                   | ✅ はい、ローカルのビジュアルエディター＋オプションのCMS；コードベースのコンテンツを外部化可能；埋め込み可能                     | ❌ いいえ / 外部のローカリゼーションプラットフォームで利用可能                                                               | ❌ いいえ / 外部のローカリゼーションプラットフォームで利用可能                                                 |
| **ローカライズされたルーティング**                         | ✅ はい、ローカライズされたパスを標準でサポート（Next.js & Viteで動作）                                                          | ⚠️ 組み込みなし、プラグイン（例：`next-i18next`）やカスタムルーター設定が必要                                                | ❌ いいえ、メッセージフォーマットのみで、ルーティングは手動                                                    |
| **動的ルート生成**                                         | ✅ はい                                                                                                                          | ⚠️ プラグイン/エコシステムまたは手動設定                                                                                     | ❌ 提供されていません                                                                                          |
| **複数形対応**                                             | ✅ 列挙ベースのパターン                                                                                                          | ✅ 設定可能（i18next-icuのようなプラグイン）                                                                                 | ✅ （ICU）                                                                                                     |
| **フォーマット（日時、数値、通貨）**                       | ✅ 最適化されたフォーマッター（内部でIntlを使用）                                                                                | ⚠️ プラグインまたはカスタムIntlの使用による                                                                                  | ✅ ICUフォーマッター                                                                                           |
| **コンテンツフォーマット**                                 | ✅ .tsx, .ts, .js, .json, .md, .txt, (.yaml 作業中)                                                                              | ⚠️ .json                                                                                                                     | ✅ .json, .js                                                                                                  |
| **ICUサポート**                                            | ⚠️ 作業中                                                                                                                        | ⚠️ プラグイン経由 (i18next-icu)                                                                                              | ✅ はい                                                                                                        |
| **SEOヘルパー（hreflang、サイトマップ）**                  | ✅ 組み込みツール：サイトマップ、robots.txt、メタデータのヘルパー                                                                | ⚠️ コミュニティプラグイン／マニュアル                                                                                        | ❌ コア機能ではない                                                                                            |
| **エコシステム／コミュニティ**                             | ⚠️ 小規模だが急速に成長し反応が良い                                                                                              | ✅ 最大かつ成熟                                                                                                              | ✅ 大規模                                                                                                      |
| **サーバーサイドレンダリング & サーバーコンポーネント**    | ✅ はい、SSR / React サーバーコンポーネント向けに最適化されています                                                              | ⚠️ ページレベルでサポートされていますが、子のサーバーコンポーネントに対して t 関数をコンポーネントツリーで渡す必要があります | ❌ サポートされていません。子のサーバーコンポーネントに対して t 関数をコンポーネントツリーで渡す必要があります |
| **ツリーシェイキング（使用されるコンテンツのみ読み込み）** | ✅ はい、Babel/SWC プラグインを使ったビルド時のコンポーネント単位で実施                                                          | ⚠️ 通常はすべて読み込みます（名前空間やコード分割で改善可能）                                                                | ⚠️ 通常はすべて読み込みます                                                                                    |
| **遅延読み込み**                                           | ✅ はい、ロケールごと / 辞書ごとに対応                                                                                           | ✅ はい（例：バックエンドや名前空間をオンデマンドで）                                                                        | ✅ はい（ロケールバンドルを分割）                                                                              |
| **未使用コンテンツの削除**                                 | ✅ はい、ビルド時に辞書ごとに対応                                                                                                | ❌ いいえ、手動で名前空間を分割する方法のみ対応                                                                              | ❌ いいえ、宣言されたすべてのメッセージがバンドルされる                                                        |
| **大規模プロジェクトの管理**                               | ✅ モジュール化を促進し、デザインシステムに適している                                                                            | ⚠️ ファイル管理の規律が必要                                                                                                  | ⚠️ 中央カタログが大きくなる可能性がある                                                                        |

## 詳細比較

### 1) アーキテクチャとスケーラビリティ

- **react-intl / react-i18next**: 多くのセットアップでは、言語ごとに**集中管理されたロケールフォルダ**を維持し、場合によっては**ネームスペース**（i18next）で分割しています。初期段階ではうまく機能しますが、アプリが成長するにつれて共有の作業領域となります。
- **Intlayer**: UIと共に配置された**コンポーネント単位（または機能単位）の辞書**を推奨します。これにより所有権が明確になり、コンポーネントの複製や移行が容易になり、チーム間でのキーの混乱が減少します。未使用のコンテンツも特定しやすく、削除が簡単です。

**重要な理由:** モジュール化されたコンテンツはモジュール化されたUIを反映します。大規模なReactコードベースでは、翻訳が所属するコンポーネントと共に存在することでコードがよりクリーンに保たれます。

### 2) TypeScriptと安全性

- **react-intl**: 安定した型定義がありますが、**自動的なキーの型付けはありません**。安全性のパターンは自分で強制する必要があります。
- **react-i18next**: フックに対する強力な型定義がありますが、**厳密なキーの型付け**には通常、追加の設定やジェネレーターが必要です。
- **Intlayer**: コンテンツから**厳密な型を自動生成**します。IDEのオートコンプリートや**コンパイル時エラー**により、実行前にタイプミスやキーの欠落を検出します。

**なぜ重要か:** 失敗を**左側（ビルド/CI段階）に移す**ことで、本番環境の問題を減らし、開発者のフィードバックループを高速化します。

### 3) 翻訳欠落の取り扱い

- **react-intl / react-i18next**: デフォルトは**実行時のフォールバック**（キーのエコーやデフォルトロケール）。リンティングやプラグインを追加可能ですが、ビルド時の保証はありません。
- **Intlayer**: 必須のロケールやキーが欠落している場合、**ビルド時に検出**し、警告またはエラーを出します。

**なぜ重要か:** CIで欠落文字列を検出し失敗させることで、非英語UIに「謎の英語」が混入するのを防ぎます。

### 4) リッチコンテンツとフォーマット

- **react-intl**: 複数形、選択、日付/数値、メッセージ構成に対する優れた **ICU** サポート。JSX を使用可能ですが、メンタルモデルはメッセージ中心のままです。
- **react-i18next**: 柔軟な補間と要素/コンポーネントを埋め込むための **`<Trans>`** コンポーネント；ICU はプラグイン経由で利用可能です。
- **Intlayer**: コンテンツファイルは **リッチノード**（JSX/Markdown/コンポーネント）や **メタデータ** を含めることができます。フォーマットは内部的に Intl を使用し、複数形パターンは使いやすく設計されています。

**重要な理由:** 複雑なUIテキスト（リンク、太字部分、インラインコンポーネント）が、ライブラリがReactノードをきれいに扱うことでより簡単になります。

### 5) パフォーマンスと読み込み動作

- **react-intl / react-i18next**: 通常、**カタログの分割**や**遅延読み込み**は手動で管理します（名前空間や動的インポート）。効果的ですが、規律が必要です。
- **Intlayer**: 未使用の辞書を**ツリーシェイク**し、**辞書単位・ロケール単位の遅延読み込み**を標準でサポートします。

**なぜ重要か:** バンドルサイズが小さくなり、未使用の文字列が減ることで、起動時間やナビゲーションのパフォーマンスが向上します。

以下のグラフは、1〜10ページを1〜10言語に翻訳した理論上のアプリ（1ページあたり約30KBのテキスト）のコンテンツ量を推定したものです。ロケールごとの動的読み込みは言語の軸を取り除き、コンポーネントやルート単位でコンテンツをスコープすることはページの軸を取り除きます。両方を組み合わせた場合のみ、コンテンツ量は一定に保たれます。

![アーキテクチャ別の理論上のコンテンツリーク](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

#### React でのベンチマーク結果（TanStack Start / Vite）

TanStack Start 上の標準的な React 実装を計測した [Benchmark Bloom](https://github.com/intlayer-org/benchmark-bloom) の数値：

<I18nBenchmark framework="tanstack" vertical/>

| Library            | Strategy | Lib size (gz) | Page JS avg (gz) | Locale leak | Page leak | Component avg (gz) | E2E reactivity | Hydration |
| ------------------ | -------- | ------------: | ---------------: | ----------: | --------: | -----------------: | -------------: | --------: |
| **base** (no i18n) | -        |        0.0 KB |         111.0 KB |        0.0% |      0.0% |             0.7 KB |         8.1 ms |   21.6 ms |
| `react-i18next`    | dynamic  |       18.4 KB |         136.4 KB |       23.1% |     89.8% |            24.8 KB |       123.1 ms |   32.9 ms |
| **`intlayer`**     | dynamic  |    **5.0 KB** |     **118.6 KB** |    **0.0%** |  **0.0%** |         **6.3 KB** |     **3.6 ms** |   14.1 ms |

<ClickToOpenIframe
  src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-tanstack.md"
  width="100%"
  height="600px"
  style="border:none;"
/>

> 完全な表は [TanStack Start ベンチマークレポート](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/tanstack.md) と [i18n ベンチマーク概要](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md) を参照してください。

- [TanStack Start ベンチマークレポート](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/tanstack.md)
- [i18n ベンチマーク概要](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md)

### 6) DX、ツール＆メンテナンス

- **react-intl / react-i18next**: 幅広いコミュニティエコシステムがあり、編集ワークフローには通常、外部のローカリゼーションプラットフォームを採用します。
- **Intlayer**: 無料の**ビジュアルエディター**と**オプションのCMS**（コンテンツをGitに保持するか外部化するか選択可能）を提供します。また、コンテンツ作成用の**VSCode拡張機能**や、独自のプロバイダーキーを使った**AI支援翻訳**も利用可能です。

**重要な理由:** 組み込みのツールにより、開発者とコンテンツ作成者間のやり取りが短縮され、接着コードが減り、ベンダー依存も少なくなります。

## どれを選ぶべきか？

- **react-intlを選ぶ**場合は、シンプルで標準に準拠したAPIを持つ**ICU優先**のメッセージフォーマットを求め、チームがカタログや安全チェックを手動で管理することに慣れている場合です。
- **react-i18nextを選ぶ**場合は、**i18nextのエコシステムの幅広さ**（検出器、バックエンド、ICUプラグイン、統合など）が必要で、柔軟性を得るためにより多くの設定を受け入れられる場合です。
- **Intlayerを選ぶべき場合**：**コンポーネント単位のコンテンツ管理**、**厳格なTypeScript**、**ビルド時の保証**、**ツリーシェイキング**、そして**充実した編集ツール**を重視する場合、特に**大規模でモジュール化された**Reactアプリに最適です。

## `react-intl` および `react-i18next` との相互運用性

`intlayer` は `react-intl` や `react-i18next` の namespace の管理にも役立ちます。

`intlayer` を使えば、お気に入りの i18n ライブラリの形式でコンテンツを宣言でき、intlayer が任意の場所に namespace を生成します（例：`/messages/{{locale}}/{{namespace}}.json`）。

## 関連資料とベンチマーク

- [i18next vs @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/i18next_vs_intlayer-i18next.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ja/next-intl_vs_intlayer.md)
- [バンドル最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)
- [Intlayer コンパイラー](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)

ベンチマークレポート：

- [i18n ベンチマーク概要](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/tanstack.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/nextjs.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/vue.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/solid.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/svelte.md)

## GitHub STARs

GitHub スターはプロジェクトの人気度、コミュニティからの信頼、長期的な関連性の強い指標です。技術的な品質の直接的な測定ではありませんが、多くの開発者がプロジェクトを有用であると判断し、その進捗をフォローし、採用する可能性があることを反映しています。プロジェクトの価値を見積もるために、スターは代替案間での牽引力を比較し、エコシステムの成長に関する洞察を提供するのに役立ちます。

[![Star History Chart](https://api.star-history.com/chart?repos=formatjs/formatjs%2Ci18next/react-i18next%2Caymericzip/intlayer&type=date&legend=top-left)](https://star-history.com/#formatjs/formatjs&i18next/react-i18next&aymericzip/intlayer)

## コミット数

スター数は人気を示し、コミット数はプロジェクトに注がれた作業量を示します。執筆時点で Intlayer のコミット数は約 7,500 件で、ここで比較している多くのライブラリを上回り、`next-intl` や `next-i18next` の約 5 倍です。

<GithubCommits repositories="formatjs/formatjs,i18next/react-i18next,aymericzip/intlayer" />

> Intlayer はモノレポのため、この数には各フレームワーク向けパッケージ、CLI、ドキュメントがすべて含まれます。コミット数は品質ではなく活動量の指標として捉えてください。

## npm ダウンロード数

<NpmDownloads packages="react-i18next,react-intl,react-intlayer" period="last-6-months" />

ダウンロード数が評価するのは最良のソリューションではなく、最も古いソリューションです。何年も前に公開されたライブラリは、当時それを選んだすべてのプロジェクト、すべての CI 実行、それに依存するすべてのパッケージによって今もインストールされ続けます。この数値は新たな選択よりも惰性を表しています。

AI アシスタントはこの効果をさらに強めます。`next-intl`、`i18next`、`vue-i18n` は学習元のコードに大量に含まれているため、AI は代替手段を比較することなく、それらをデフォルトで提案します。提案のたびにダウンロード数が増え、それが次の提案を後押しします。ダウンロード数ではなく、ベンチマークで比較してください。

## 結論

3つのライブラリはすべてReactのローカライズを効果的に行います。差別化のポイントは、安全でスケーラブルなセットアップを実現するためにどれだけの**インフラストラクチャ**を構築する必要があるかです。

- **Intlayer**では、**モジュラーコンテンツ**、**厳格なTS型付け**、**ビルド時の安全性**、**ツリーシェイクされたバンドル**、そして**編集ツール**がデフォルトであり、手間ではありません。
- チームが多言語対応でコンポーネント駆動のReactアプリにおいて、**保守性と速度**を重視するなら、Intlayerは今日最も**完全な**開発者およびコンテンツワークフローを提供します。

詳細は[「なぜ Intlayer なのか？」ドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/interest_of_intlayer.md)を参照してください。

- [なぜ Intlayer？他の i18n ライブラリとの違い](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/interest_of_intlayer.md)
