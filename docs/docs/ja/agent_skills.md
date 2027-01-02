---
createdAt: 2026-02-09
updatedAt: 2026-12-26
priority: 6
title: "AI コーディングエージェント向け Intlayer Agent Skills"
description: "AI コーディングエージェントに Intlayer のスキルを：コンテンツ、メタデータ、サイトマップ、Server Actions のセットアップガイド。"
keywords:
  - Intlayer
  - Agent Skills
  - AI エージェント
  - 国際化
  - ドキュメント
slugs:
  - doc
  - agent_skills
history:
  - version: 8.1.0
    date: 2026-02-09
    changes: "Init history"
author: aymericzip
---

# Agent Skills

## セットアップ

### CLI を使用する

`intlayer init skills` は Agent Skills をセットアップする最も簡単な方法です。環境を検出し、利用するプラットフォームに必要な設定ファイルをインストールします。

```bash packageManager="npm"
npx intlayer init skills
```

```bash packageManager="yarn"
yarn intlayer init skills
```

```bash packageManager="pnpm"
pnpm intlayer init skills
```

```bash packageManager="bun"
bun x intlayer init skills
```

### Vercel Skill SDK を使用する

```bash
npx skills add aymericzip/intlayer-skills
```

### VS Code 拡張機能を使用する

1. コマンドパレットを開きます (Ctrl+Shift+P または Cmd+Shift+P)。
2. `Intlayer: Setup AI Agent Skills` と入力します。
3. 使用しているプラットフォームを選択します (例: `VS Code`、`Cursor`、`Windsurf`、`OpenCode`、`Claude Code`、`GitHub Copilot Workspace` など)。
4. インストールしたい Agent Skills を選択します (例: `Next.js`、`React`、`Content`、`Compiler`、`Configuration`)。
5. Enter キーを押します。

## Agent Skills 一覧

**intlayer-config**

- プロジェクトの i18n 設定をエージェントに教え、ロケール、ルーティングパターン、フォールバック戦略を正確に設定できるようにします。

**intlayer-cli**

- エージェントがコマンドラインから翻訳を自律的に管理できるようにします。不足している翻訳の監査、辞書のビルド、コンテンツの同期が可能です。

**intlayer-angular**

- Angular のベストプラクティスに沿ったリアクティブな i18n パターンとシグナルの実装を教えます。

**intlayer-astro**

- サーバーサイド翻訳と、Astro 特有のローカライズされたルーティングパターンを扱います。

**intlayer-content**

- 複数形、条件分岐、markdown などのコンテンツノードで、リッチで動的なローカライズ辞書を構築する方法を教えます。

**intlayer-next-js**

- Next.js の Server / Client コンポーネントにおける i18n を、SEO 最適化とローカライズルーティングを含めて扱います。

**intlayer-react**

- React ベースのあらゆる環境での宣言的な i18n コンポーネントとフックを扱います。

**intlayer-preact**

- `useIntlayer` フックを使って、軽量でローカライズされた Preact コンポーネントを書く方法を教えます。

**intlayer-solid**

- SolidJS の細粒度リアクティビティを活用し、高性能なローカライズコンテンツを実現します。

**intlayer-svelte**

- Svelte と SvelteKit のアプリで、Svelte ストアと慣用的な構文を使ったリアクティブで型安全なローカライズコンテンツの書き方を教えます。

**intlayer-remote-content**

- Intlayer Studio を通じたライブ同期やリモート翻訳を含め、リモートコンテンツの統合と管理を可能にします。

**intlayer-usage**

- i18n に最も効率的なプロジェクト構造とコンテンツ宣言のワークフローを教えます。

**intlayer-vue**

- Composables や Nuxt 対応を含む Vue のパターンで、ローカライズされた Web アプリを扱います。

**intlayer-compiler**

- エージェントは翻訳対象の文字列をコードに直接書きます。コンテンツは自動抽出されるため、手動の辞書ファイルは不要です。

**intlayer-bundle-optimization**

- `build.purge` で未使用の辞書フィールドを削除し、`build.minify` でキーを短縮し、`importMode` で辞書の読み込み方法を選んでバンドルサイズを削減する方法をエージェントに教えます。

**intlayer-dynamic-dictionaries**

- 複数のコンテンツファイルを同じ辞書キーにまとめ、`useIntlayer` の `item` でコレクションの項目を、`variant` でコンテンツのバリアントを選ぶ方法をエージェントに教えます。

**intlayer-lit**

- `useIntlayer` および `useLocale` の ReactiveController を使って Lit の Web コンポーネントを翻訳する方法をエージェントに教えます。

**intlayer-vanilla**

- `vanilla-intlayer` を使い、バンドラーの有無にかかわらず、素の JavaScript / TypeScript ページをローカライズできるようにします。

**intlayer-remix**

- Remix 3 のルーターミドルウェアと、リクエストスコープの `useIntlayer` / `useLocale` フックをエージェントに提供します。

**intlayer-backend**

- 共通のミドルウェア + `t` / `getIntlayer` パターンにより、Express、Fastify、Hono、NestJS、AdonisJS、Elysia でサーバーレスポンスを翻訳できるようにします。

**intlayer-dev-tools**

- コードの周辺に Intlayer のツールをセットアップできるようにします：ハードコードされた文字列を検出する ESLint ルール、Language Server、VS Code および Chrome 拡張機能、MCP サーバー、CI/CD での翻訳チェック。

**intlayer-markdown**

- Markdown コンテンツ（`md()`、`.content.md` ファイル、外部ファイル）を宣言し、MDX コンポーネント、グローバルな `MarkdownProvider`、Suspense、サーバーサイドパースでレンダリングする方法をエージェントに教えます。

**intlayer-compat**

- 元の API を維持する互換アダプターを使い、i18next、react-i18next、next-intl、next-i18next、react-intl、vue-i18n、Lingui からの移行をエージェントに案内します。翻訳呼び出しを書き換える必要はありません。

**intlayer-database**

- Zod で多言語テーブルを宣言し、`@intlayer/db` でデータを読み書きして、Auto Fill で翻訳する方法をエージェントに教えます。ユーザーがブラウザーから自分のレコードを編集できるようにする方法も説明します。

**intlayer-analytics**

- `@intlayer/analytics` でページビューと表示されたコンテンツを計測し、`useTracker` でゴールを追跡して、A/B テストの結果をバリアントごとに確認する方法をエージェントに教えます。

**intlayer-feature-flags**

- `intlayer.config.ts` で型付きの機能フラグを宣言し、どのフレームワークでも `useFlag` または `getFlag` で値を読み取り、再ビルドせずに Live Content 経由で Studio から値を変更する方法をエージェントに教えます。

**intlayer-ab-testing**

- コンテンツやコードの A/B テストを実施する方法をエージェントに教えます。実験の宣言、グループごとのバリアントの作成、訪問者のターゲティング、目標の計測、テストの終了までを扱います。

**intlayer-live-content**

- `intlayer live` の設定、デプロイ、デバッグの方法をエージェントに教えます。Studio での変更が、再ビルドなしで実行中のアプリに反映されます。

## よくある質問

<FAQ>

<Question title="Intlayer Agent Skills はどの AI コーディングエージェントで使えますか？">

`intlayer init skills` は Claude Code、Cursor、Windsurf、VS Code、GitHub Copilot、OpenCode、Cline、Continue、Roo Code、Kiro などに対応しています。可能な場合はプラットフォームを自動検出します。検出できない場合は自分で指定してください：

```bash
npx intlayer init skills --platform Claude
```

</Question>

<Question title="Intlayer のスキルはプロジェクトのどこにインストールされますか？">

各スキルは `SKILL.md` ファイルを含むフォルダで、エージェントの skills ディレクトリに配置されます。Claude Code は `.claude/skills`、Cursor は `.cursor/skills`、Windsurf は `.windsurf/skills`、GitHub Copilot は `.github/skills` です。チームのエージェントに同じ指示に従わせたい場合は、これらをコミットしてください。

</Question>

<Question title="Intlayer をアップグレードした後、Agent Skills を更新するにはどうすればよいですか？">

`npx intlayer upgrade` を実行してください。パッケージと設定の移行に加えて、プロジェクトとそのワークスペースにインストール済みの Intlayer スキルも更新されます。最初に選ばなかったスキルは、`npx intlayer init skills` を再実行して追加できます。[upgrade コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/upgrade.md)を参照してください。

</Question>

</FAQ>
