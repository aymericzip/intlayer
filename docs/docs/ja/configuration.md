---
createdAt: 2024-08-13
updatedAt: 2026-12-20
priority: 8
title: "Intlayer の設定（intlayer.config.ts）"
description: アプリケーションにIntlayerを設定する方法について説明します。ニーズに合わせてIntlayerをカスタマイズするためのさまざまな設定とオプションを理解してください。
keywords:
  - 設定
  - セッティング
  - カスタマイズ
  - Intlayer
  - オプション
slugs:
  - doc
  - concept
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "`codeDir`、`excludedPath`、`outputFormat` を `system` に移動し、`liveSync` を `liveContent` に名前変更。`excludedPath` はデフォルトで `out` などのビルド出力を除外し、`.gitignore` のように名前を解釈し、抽出にも適用される。`flags`、`experiments`、`database` を文書化"
  - version: 10.0.0
    date: 2026-12-19
    changes: "`content.contentDir`、`content.fileExtensions`、`compiler.output`、`compiler.noMetadata`、`compiler.dictionaryKeyPrefix`、`dictionary.fill` と同期プラグインをコンテンツルールに置き換え。`codeDir` と `excludedPath` は `system` に、`watch` と `formatCommand` は `build` に移動"
  - version: 10.0.0
    date: 2026-12-19
    changes: "`editor` を `auth`、`editor`、`studio`、`liveContent` に分割: 認証情報と `applicationURL` は `auth` に、`cmsURL` と `backendURL` は `studio` に、`liveSync*` フィールドは `liveContent` に移動し、`editorURL` は `editor.url` になります。設定ファイルを更新するには `npx intlayer config migrate` を実行してください"
  - version: 10.0.0
    date: 2026-12-17
    changes: "`liveSyncURL` は任意で、origin のみを受け付けます。live ルートは `/_intlayer` 以下にあり、未設定の場合はページの origin 上になります。`liveSyncPort` のデフォルトは `liveSyncURL` のポートです"
  - version: 9.11.0
    date: 2026-12-08
    changes: "`excludedPath` で test ファイルと spec ファイルをデフォルトで除外"
  - version: 9.10.0
    date: 2026-12-04
    changes: "設定ファイルを継承する `preset` フィールドを追加"
  - version: 9.9.7
    date: 2026-12-02
    changes: "デフォルトで `description` を抽出。`compiler.extractAttributes`、`compiler.extractComponentProps` と `compiler.cache` オプションを追加"
  - version: 9.3.3
    date: 2026-08-22
    changes: "`@intlayer/analytics` がインストールされている場合、アナリティクスをデフォルトで有効化"
  - version: 9.1.3
    date: 2026-08-06
    changes: "`routing.enableProxy` を三状態化: 未設定 (auto)、`true`、`false`"
  - version: 9.0.0
    date: 2026-07-11
    changes: "`analytics` 設定を追加"
  - version: 9.0.0
    date: 2026-06-24
    changes: "Add `enableProxy` option to the routing configuration"
  - version: 8.10.0
    date: 2026-06-17
    changes: "辞書設定に `format` オプションを追加"
  - version: 8.9.4
    date: 2026-05-12
    changes: "LM Studio プロバイダーのサポートを追加"
  - version: 8.7.0
    date: 2026-04-08
    changes: "ビルド設定に `prune` と `minify` オプションを追加"
  - version: 8.7.0
    date: 2026-04-03
    changes: "`currentDomain` オプションを追加"
  - version: 8.4.0
    date: 2026-03-20
    changes: "'compiler.output' と 'dictionary.fill' にロケールごとのオブジェクト記法を追加"
  - version: 8.3.0
    date: 2026-03-11
    changes: "'baseDir' を 'content' 設定から 'system' 設定に移動"
  - version: 8.2.0
    date: 2026-03-09
    changes: "コンパイラオプションを更新し、'output' と 'noMetadata' のサポートを追加"
  - version: 8.1.7
    date: 2026-02-25
    changes: "コンパイラオプションを更新"
  - version: 8.1.5
    date: 2026-02-23
    changes: "'build-only' コンパイラオプションと辞書プレフィックスを追加"
  - version: 8.0.6
    date: 2026-02-12
    changes: "Open Router, Alibaba, Amazon, Google Vertex Bedrock, Fireworks, Groq, Hugging Face, Together.ai プロバイダーのサポートを追加"
  - version: 8.0.5
    date: 2026-02-06
    changes: "AI設定に `dataSerialization` を追加"
  - version: 8.0.0
    date: 2026-01-24
    changes: "基盤となるメカニズムをより正確に表すため、`live` インポートモードを `fetch` に名前変更。"
  - version: 8.0.0
    date: 2026-01-22
    changes: "`importMode` ビルド設定を `dictionary` 設定に移動。"
  - version: 8.0.0
    date: 2026-01-22
    changes: "ルーティング設定に `rewrite` オプションを追加"
  - version: 8.0.0
    date: 2026-01-18
    changes: "コンテンツ設定からシステム設定を分離。内部パスを `system` プロパティに移動。コンテンツファイルとコード変換を分離するため `codeDir` を追加。"
  - version: 8.0.0
    date: 2026-01-18
    changes: "`location` と `schema` 辞書オプションを追加"
  - version: 7.5.1
    date: 2026-01-10
    changes: "JSON5 および JSONC ファイル形式のサポートを追加"
  - version: 7.5.0
    date: 2025-12-17
    changes: "`buildMode` オプションを追加"
  - version: 7.0.0
    date: 2025-10-25
    changes: "`dictionary` 設定を追加"
  - version: 7.0.0
    date: 2025-10-21
    changes: "`middleware` を `routing` 設定に置き換え"
  - version: 7.0.0
    date: 2025-10-12
    changes: "`formatCommand` オプションを追加"
  - version: 6.2.0
    date: 2025-10-12
    changes: "`excludedPath` オプションを更新"
  - version: 6.0.2
    date: 2025-09-23
    changes: "`outputFormat` オプションを追加"
  - version: 6.0.0
    date: 2025-09-21
    changes: "`dictionaryOutput` フィールドと `i18nextResourcesDir` フィールドを削除"
  - version: 6.0.0
    date: 2025-09-16
    changes: "`live` インポートモードを追加"
  - version: 6.0.0
    date: 2025-09-04
    changes: "`hotReload` フィールドを `liveSync` に置き換え、`liveSyncPort` と `liveSyncURL` フィールドを追加"
  - version: 5.6.1
    date: 2025-07-25
    changes: "`activateDynamicImport` を `importMode` オプションに置き換え"
  - version: 5.6.0
    date: 2025-07-13
    changes: "デフォルトの `contentDir` を `['src']` から `['.']` に変更"
  - version: 5.5.11
    date: 2025-06-29
    changes: "`docs` コマンドを追加"
author: aymericzip
---

# 設定

## 概要

Intlayer 設定ファイルを使用すると、国際化、ミドルウェア、コンテンツ管理など、プラグインのさまざまな側面をカスタマイズできます。このドキュメントでは、設定内の各プロパティの詳細な説明を提供します。

## 目次

<TOC/>

## 設定ファイルのサポート

Intlayer は、JSON、JS、MJS、および TS の設定ファイル形式をサポートしています。

- `intlayer.config.ts`
- `intlayer.config.js`
- `intlayer.config.json`
- `intlayer.config.json5`
- `intlayer.config.jsonc`
- `intlayer.config.cjs`
- `intlayer.config.mjs`
- `.intlayerrc`

## 設定ファイルの例

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";
import { z } from "zod";

/**
 * 利用可能なすべてのオプションを示す Intlayer 設定ファイルの例。
 */
const config: IntlayerConfig = {
  /**
   * 別の Intlayer 設定ファイルをベースに設定を作成します。
   * パスは、それを宣言したファイルから解決されます
   */
  preset: "../../packages/i18n/intlayer.config.ts",
  /**
   * 国際化設定。
   */
  internationalization: {
    /**
     * アプリケーションでサポートされるロケールのリスト。
     * デフォルト: [Locales.ENGLISH]
     */
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],

    /**
     * 各辞書で定義する必要がある必須ロケールのリスト。
     * 空の場合、`strict` モードですべてのロケールが必須になります。
     * デフォルト: []
     */
    requiredLocales: [Locales.ENGLISH],

    /**
     * 国際化されたコンテンツの厳密レベル。
     * - "strict": 宣言されたロケールが欠落している、または宣言されていない場合にエラーをスローします。
     * - "inclusive": 宣言されたロケールが欠落している場合に警告をスローします。
     * - "loose": 既存のロケールをすべて受け入れます。
     * デフォルト: "inclusive"
     */
    strictMode: "inclusive",

    /**
     * 要求されたロケールが見つからない場合にフォールバックとして使用されるデフォルトロケール。
     * デフォルト: Locales.ENGLISH
     */
    defaultLocale: Locales.ENGLISH,
  },

  /**
   * 辞書操作とフォールバック動作を制御する設定。
   */
  dictionary: {
    /**
     * 辞書のインポート方法を制御します。
     * - "static": ビルド時に静的にインポートされます。
     * - "dynamic": Suspense を使用して動的にインポートされます。
     * - "fetch": 実行時に Live Content から取得されます。
     * デフォルト: "static"
     */
    importMode: "static",

    /**
     * 辞書のデフォルトのメッセージ形式。
     * - "intlayer": Intlayer ネイティブ形式。
     * - "icu": ICU メッセージ形式（next-intl、react-intl…）。
     * - "i18next": i18next の補間形式。
     * - "vue-i18n": vue-i18n 形式。
     * - "po": GNU gettext 形式。
     * デフォルト: "intlayer"
     */
    format: "intlayer",

    /**
     * 辞書ファイルの物理的な場所。
     * - "local": ローカルファイルシステムに保存されます。
     * - "remote": Intlayer Studio に保存されます。
     * - "hybrid": ローカルファイルシステムと Intlayer Studio の両方に保存されます。
     * - "plugin" (または任意のカスタム文字列): プラグインやカスタムソースによって提供されます。
     * デフォルト: "local"
     */
    location: "local",

    /**
     * コンテンツを自動的に変換するかどうか (例: Markdown から HTML)。
     * デフォルト: false
     */
    contentAutoTransformation: false,
  },

  /**
   * ルーティングとミドルウェアの設定。
   */
  routing: {
    /**
     * ロケールルーティング戦略。
     * - "prefix-no-default": デフォルト以外のすべてのロケールにプレフィックスを付けます (例: /dashboard, /fr/dashboard)。
     * - "prefix-all": すべてのロケールにプレフィックスを付けます (例: /en/dashboard, /fr/dashboard)。
     * - "no-prefix": URL にロケールを含めません。
     * - "search-params": ?locale=... を使用します。
     * デフォルト: "prefix-no-default"
     */
    mode: "prefix-no-default",

    /**
     * Intlayer のロケールルーティングプロキシ（ミドルウェア）を有効にします。
     * dev、preview、SSR でのロケール検出・リダイレクト・リライトを担います。
     * - 未設定 (auto): dev および preview サーバーは Cookie やヘッダーに保存された
     *   ロケールを無視し、ルーティングを URL 駆動に保ちます。プレフィックスの解決、
     *   ロケールの永続化、Accept-Language 検出は引き続き動作します。
     *   本番環境では `true` と同じ挙動になります。
     * - true: すべての環境で完全な挙動。
     * - false: ロケールルーティングを行いません。
     * デフォルト: undefined (auto)
     */
    enableProxy: undefined,

    /**
     * ユーザーが選択したロケールを保存する場所。
     * オプション: 'cookie', 'localStorage', 'sessionStorage', 'header', またはそれらの配列。
     * デフォルト: ['cookie', 'header']
     */
    storage: ["cookie", "header"],

    /**
     * アプリケーション URL のベースパス。
     * デフォルト: ""
     */
    basePath: "",

    /**
     * 特定のロケールパスに対するカスタム URL リライトルール。
     */
    rewrite: nextjsRewrite({
      "/[locale]/about": {
        en: "/[locale]/about",
        fr: "/[locale]/a-propos",
      },
    }),

    /**
     * ドメインベースのルーティングのために、ロケールをドメインのホスト名にマップします。
     * これらのロケールのURLは絶対URLになります（例：https://intlayer.cn/）。
     * ドメインがロケールを暗示するため、パスにロケールプレフィックスは追加されません。
     * デフォルト: undefined
     */
    domains: {
      en: "intlayer.org",
      zh: "intlayer.cn",
    },
  },

  /**
   * コンテンツの場所：`.content` ファイル、ライブラリのメッセージファイル、
   * 抽出先と AI 翻訳の書き込み先。
   * デフォルト：プロジェクト内のすべての `.content.*` ファイル。
   */
  content: [
    {
      // コンポーネントから抽出したコンテンツはその隣に置かれます
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // 既存ライブラリのメッセージファイル
      format: "next-intl",
      content: ({ locale }) => `/messages/${locale}.json`,
      key: "common",
    },
  ],

  /**
   * プロジェクトを Intlayer プラットフォームに接続する認証情報。
   */
  auth: {
    /**
     * プロジェクトのアクセスキー（Intlayer Studio から取得）。
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,

    /**
     * オリジン検証のためのアプリケーション URL。
     * デフォルト: ""
     */
    applicationURL: "http://localhost:3000",
  },

  /**
   * ビジュアルエディタの設定。
   */
  editor: {
    /**
     * ビジュアルエディタを有効にするかどうか。
     * デフォルト: false
     */
    enabled: true,

    /**
     * ローカルエディタサーバーのポート。
     * デフォルト: 8000
     */
    port: 8000,

    /**
     * エディタのパブリック URL。
     * デフォルト: "http://localhost:8000"
     */
    url: "http://localhost:8000",
  },

  /**
   * Intlayer Studio の設定。
   */
  studio: {
    /**
     * ビルド時に Intlayer Studio の辞書を読み込みます。
     * デフォルト: true
     */
    enabled: true,

    /**
     * Intlayer Studio の URL。
     * デフォルト: "https://studio.intlayer.org"
     */
    url: "https://studio.intlayer.org",

    /**
     * バックエンド API の URL。
     * デフォルト: "https://back.intlayer.org"
     */
    backendURL: "https://back.intlayer.org",

    /**
     * 辞書がローカルと Studio の両方にある場合に優先される側。
     * デフォルト: "local_first"
     */
    dictionaryPriorityStrategy: "local_first",
  },

  /**
   * Live Content の設定。
   *
   * 本番環境のアプリケーションのコンテンツを、
   * 再ビルドや再デプロイなしで更新します。
   */
  liveContent: {
    /**
     * 実行時のコンテンツ更新を有効にするかどうか。
     * デフォルト: false
     */
    enabled: true,
  },

  /**
   * アナリティクス（analytics）設定。
   */
  analytics: {
    /**
     * アナリティクス収集を有効にするかどうか（ページビュー、コンテンツの露出、A/Bイベント）。
     * `@intlayer/analytics` がインストールされ、帰属（attribution）のために `auth.clientId` が設定されている必要があります。
     * デフォルト: true
     */
    enabled: true,

    /**
     * バックエンドへの自動バッチ送信間のミリ秒数。
     * デフォルト: 20000
     */
    flushInterval: 20000,

    /**
     * 記録するセッションの割合。0（なし）から1（すべて）まで。
     * デフォルト: 1
     */
    sampleRate: 1,
  },

  /**
   * AI による翻訳と生成の設定。
   */
  ai: {
    /**
     * 使用する AI プロバイダー。
     * オプション: 'openai', 'anthropic', 'mistral', 'deepseek', 'gemini', 'ollama', 'openrouter', 'alibaba', 'fireworks', 'groq', 'huggingface', 'bedrock', 'googlevertex', 'togetherai', 'lmstudio', 'moonshotai'
     * デフォルト: 'openai'
     */
    provider: "openai",

    /**
     * 選択したプロバイダーで使用するモデル。
     */
    model: "gpt-5.6-terra",

    /**
     * プロバイダーの API キー。
     */
    apiKey: process.env.OPENAI_API_KEY,

    /**
     * 翻訳を生成する際に AI をガイドするグローバルコンテキスト。
     */
    applicationContext: "これは旅行予約アプリケーションです。",

    /**
     * AI API のベース URL。
     */
    baseURL: "http://localhost:3000",

    /**
     * データシリアライゼーション
     *
     * オプション:
     * - "json": デフォルト、信頼性が高いがトークン消費が多い。
     * - "toon": トークン消費が少ないが、JSON ほど一貫性がない。
     *
     * デフォルト: "json"
     */
    dataSerialization: "json",
  },

  /**
   * ビルドと最適化の設定。
   */
  build: {
    /**
     * ビルドの実行モード。
     * - "auto": アプリのビルド中に自動的にビルドされます。
     * - "manual": 明示的なビルドコマンドが必要です。
     * デフォルト: "auto"
     */
    mode: "auto",

    /**
     * 開発中に変更を監視し、辞書を再生成するかどうか。
     * デフォルト: 開発環境では true
     */
    watch: true,

    /**
     * Intlayer が書き込むコンテンツファイルをフォーマットするコマンド。
     */
    formatCommand: 'npx prettier --write "{{file}}"',

    /**
     * 未使用の辞書を削除して、最終的なバンドルを最適化するかどうか。
     * デフォルト: 本番環境では true
     */
    optimize: true,

    /**
     * バンドルサイズを削減するために辞書を圧縮（Minify）する。
     * デフォルト: true
     *
     * 注意点:
     * - `optimize` が無効な場合、このオプションは無視されます。
     * - `editor.enabled` が true の場合、このオプションは無視されます。
     */
    minify: true,

    /**
     * 辞書内の未使用のキーを削除（Purge）する。
     * デフォルト: true
     *
     * 注意点:
     * - `optimize` が無効な場合、このオプションは無視されます。
     */
    purge: true,

    /**
     * ロケールごとの辞書チャンクを、それを使用するコード分割境界ごとにグループ化し、遅延読み込みされるページが 1
     * 回のリクエストでコンテンツを取得できるようにします。
     * デフォルト: true
     *
     * 注意点:
     * - `importMode: 'dynamic'` を使用する辞書にのみ適用されます。
     */
    chunkGrouping: true,

    /**
     * チャンクがレンダリングされてから取得するのではなく、そのチャンクを使用する辞書を一緒に読み込みます。読み取りはサスペンドせず同期的にレンダリングされるため、ナビゲーション時にローディング状態がちらつかなくなります。
     * デフォルト: true
     *
     * 注意点:
     * - 解決されたロケールのみを待つため、ページは表示する言語だけをダウンロードします。
     */
    dictionariesPreload: true,

    /**
     * ビルド時に TypeScript の型チェックを行うかどうか。
     * デフォルト: false
     */
    checkTypes: false,
  },

  /**
   * ロガー設定。
   */
  log: {
    /**
     * ログレベル。
     * - "default": 標準的なログ記録。
     * - "verbose": 詳細なデバッグログ。
     * - "disabled": ログを記録しません。
     * デフォルト: "default"
     */
    mode: "default",

    /**
     * すべてのログメッセージのプレフィックス。
     * デフォルト: "[intlayer]"
     */
    prefix: "[intlayer]",
  },

  /**
   * システム設定 (高度なユースケース)
   */
  system: {
    /**
     * 最適化とコンテンツ抽出の対象となるコードのディレクトリ。
     * デザインシステムなど、プロジェクト外のコードのフォルダーを追加します。
     * デフォルト: ["."]
     */
    codeDir: ["src", "../../packages/design-system/src"],

    /**
     * コンテンツの検索と抽出から除外するパターン。
     * 設定するとデフォルトのリストを置き換えます。
     * デフォルト: ["**/node_modules/**", "**/dist/**", "**/.next/**", …]
     */
    excludedPath: ["**/node_modules/**", "**/dist/**", "**/*.stories.*"],

    /**
     * 生成される辞書のエントリポイントの形式。
     * デフォルト: ["esm", "cjs"]
     */
    outputFormat: ["esm", "cjs"],

    /**
     * ローカライズされた辞書を保存するディレクトリ。
     */
    dictionariesDir: ".intlayer/dictionary",

    /**
     * モジュール拡張 (module augmentation) 用のディレクトリ。
     */
    moduleAugmentationDir: ".intlayer/types",

    /**
     * マージされていない辞書を保存するディレクトリ。
     */
    unmergedDictionariesDir: ".intlayer/unmerged_dictionary",

    /**
     * 辞書の型を保存するディレクトリ。
     */
    typesDir: ".intlayer/types",

    /**
     * メインアプリケーションファイルが保存されるディレクトリ。
     */
    mainDir: ".intlayer/main",

    /**
     * コンパイルされた設定ファイルが保存されるディレクトリ。
     */
    configDir: ".intlayer/config",

    /**
     * キャッシュファイルが保存されるディレクトリ。
     */
    cacheDir: ".intlayer/cache",
  },

  /**
   * コンパイラ設定 (高度なユースケース)
   */
  compiler: {
    /**
     * コンパイラを有効にするかどうか。
     *
     * - false: コンパイラを無効にする。
     * - true: コンパイラを有効にする。
     * - "build-only": 起動時間を短縮するため、開発中はコンパイラをスキップする。
     *
     * デフォルト: false
     */
    enabled: true,

    /**
     * 変換後のコンポーネントを保存するかどうか。
     * これにより、コンパイラを一度だけ実行してアプリケーションを変換し、その後削除することが可能になります。
     */
    saveComponents: false,
  },

  /**
   * 名前付きの Zod スキーマ。
   * - 辞書のコンテンツを検証します（`schema` フィールド）。
   * - Intlayer Database のテーブルを定義します（`database` を参照）。
   */
  schemas: {
    "my-schema": z.object({
      title: z.string(),
    }),
    product: z.object({
      name: z.string(),
      price: z.number(),
    }),
  },

  /**
   * Intlayer Database: テーブルになるスキーマと、そのオプション。
   */
  database: {
    tables: {
      product: { indexes: [["price"]], autoFill: true, publicRead: true },
    },
  },

  /**
   * キーごとの feature flag。`useFlag` または `getFlag` で読み取ります。
   */
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "cta-copy": { type: "string", values: ["default", "urgent"] },
  },

  /**
   * フラグに対する実験: 誰がどの値を受け取るか、
   * およびフラグに追従する辞書とテーブル。
   */
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"],
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

## 設定リファレンス

以下のセクションでは、Intlayer で利用可能なさまざまな設定項目について詳しく説明します。

### 国際化設定 (Internationalization)

使用可能なロケールやアプリケーションのデフォルトロケールなど、国際化に関連する設定を定義します。

| フィールド        | 説明                                                                                     | 型         | デフォルト          | 例                   | 備考                                                                                                                                                                                                                                                                                                                                                    |
| ----------------- | ---------------------------------------------------------------------------------------- | ---------- | ------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `locales`         | アプリケーションでサポートされるロケールのリスト。                                       | `string[]` | `[Locales.ENGLISH]` | `['en', 'fr', 'es']` |                                                                                                                                                                                                                                                                                                                                                         |
| `requiredLocales` | アプリケーションで必須とされるロケールのリスト。                                         | `string[]` | `[]`                | `[]`                 | • 空の場合、`strict` モードではすべてのロケールが必須になります。<br/>• 必須ロケールが `locales` フィールドにも定義されていることを確認してください。                                                                                                                                                                                                   |
| `strictMode`      | TypeScript を使用して、国際化コンテンツの堅牢な実装を保証します。                        | `string`   | `'inclusive'`       |                      | • `"strict"` の場合: `t` 関数は、宣言されたすべてのロケールが定義されていることを要求します。不足している場合や宣言されていない場合にエラーをスローします。<br/>• `"inclusive"` の場合: ロケールが不足している場合に警告を出しますが、宣言されていない既存のロケールの使用も許可します。<br/>• `"loose"` の場合: 既存のすべてのロケールを受け入れます。 |
| `defaultLocale`   | 要求されたロケールが見つからない場合にフォールバックとして使用されるデフォルトロケール。 | `string`   | `Locales.ENGLISH`   | `'en'`               | URL、Cookie、またはヘッダーでロケールが指定されていない場合にロケールを決定するために使用されます。                                                                                                                                                                                                                                                     |

### 認証設定 (Auth)

プロジェクトを Intlayer プラットフォーム（Studio、Live Content、Intlayer Database、feature flag、analytics）に接続する認証情報と、アプリケーションの URL を定義します。

| フィールド       | 説明                                                                                                                                                                                        | 型                                | デフォルト  | 例                                                                                              | 備考                                                                                                                                                        |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------- | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `clientId`       | intlayer パッケージが oAuth2 を介してバックエンドで認証できるようにします。アクセストークンを取得するには、[Intlayer Studio](https://studio.intlayer.org/projects) にアクセスしてください。 | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | 秘密にする必要があるため、環境変数に保存してください。                                                                                                      |
| `clientSecret`   | intlayer パッケージが oAuth2 を介してバックエンドで認証できるようにします。アクセストークンを取得するには、[Intlayer Studio](https://studio.intlayer.org/projects) にアクセスしてください。 | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | 秘密にする必要があるため、環境変数に保存してください。                                                                                                      |
| `applicationURL` | アプリケーションの URL。                                                                                                                                                                    | `string`                          | `undefined` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • セキュリティ上の理由から、エディタのオリジンを制限するために使用されます。<br/>• `'*'` に設定すると、任意のオリジンからエディタにアクセス可能になります。 |

### エディタ設定 (Editor)

サーバーポートや有効化ステータスなど、組み込みのビジュアルエディタの設定を定義します。

| フィールド | 説明                                                     | 型        | デフォルト                | 例                                                                                              | 備考                                                                                                                                                                                                                                             |
| ---------- | -------------------------------------------------------- | --------- | ------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `enabled`  | アプリケーションがビジュアルエディタと対話するかどうか。 | `boolean` | `false`                   | `process.env.NODE_ENV !== 'production'`                                                         | • `false` の場合、エディタはアプリケーションと対話できません。<br/>• 特定の環境で無効にすることでセキュリティが向上します。                                                                                                                      |
| `port`     | ビジュアルエディタサーバーが使用するポート。             | `number`  | `8000`                    |                                                                                                 |                                                                                                                                                                                                                                                  |
| `url`      | エディタサーバーの URL。                                 | `string`  | `'http://localhost:8000'` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • アプリケーションと対話可能なオリジンを制限するために使用されます。<br/>• `'*'` に設定すると、任意のオリジンからアクセス可能になります。<br/>• ポートが変更された場合や、エディタが別のドメインでホストされている場合に設定する必要があります。 |

### Studio 設定 (Studio)

Intlayer Studio の実行場所と、その辞書をローカルの辞書とマージする方法を定義します。

| フィールド                   | 説明                                                                   | 型        | デフォルト                      | 例                              | 備考                                                                                                                  |
| ---------------------------- | ---------------------------------------------------------------------- | --------- | ------------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `enabled`                    | build 時に Studio の辞書を読み込みます。                               | `boolean` | `true`                          | `false`                         | `auth.clientId` と `auth.clientSecret` が必要です。                                                                   |
| `url`                        | Intlayer Studio の URL。                                               | `string`  | `'https://studio.intlayer.org'` | `'https://studio.intlayer.org'` |                                                                                                                       |
| `backendURL`                 | バックエンドサーバーの URL。                                           | `string`  | `https://back.intlayer.org`     | `http://localhost:4000`         |                                                                                                                       |
| `dictionaryPriorityStrategy` | ローカル辞書とリモート辞書の両方が存在する場合の、辞書の優先順位戦略。 | `string`  | `'local_first'`                 | `'distant_first'`               | • `'distant_first'`: ローカルよりもリモートを優先します。<br/>• `'local_first'`: リモートよりもローカルを優先します。 |

### Live Content 設定 (Live Content)

Live Content は、実行中のアプリケーションのコンテンツを、本番環境でも、再ビルドや再デプロイなしで更新します。Intlayer Studio やビジュアルエディターで行った編集が、開いているページに反映されます。[Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/live-sync.md) を参照してください。

| フィールド | 説明                                                                                                   | 型        | デフォルト                      | 例                        | 備考                                                                                                                                                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------ | --------- | ------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`  | Studio、ビジュアルエディター、バックエンドでコンテンツが変更されたとき、開いているページを更新します。 | `boolean` | `false`                         | `true`                    | • Live Content を使わないビルドでは、そのコードがバンドルから除外されます。<br/>• ページは `intlayer live` からコンテンツを読み取ります。アプリケーションの近くでホストしてください。 |
| `port`     | ポートなしで起動した場合（プロキシなし）に `intlayer live` がリッスンするポート。                      | `number`  | `url` のポート、なければ `4000` | `4000`                    |                                                                                                                                                                                       |
| `url`      | `intlayer live` の origin（パスなし）。live ルートは常に `/_intlayer` 以下にあります。                 | `string`  | `undefined`（ページの origin）  | `'http://localhost:4000'` | • プロキシモード（`intlayer live 3000:4143`）では未設定のままにします。<br/>• `intlayer live` が独自のポートで動作する場合と React Native では設定します。                            |

### アナリティクス設定 (Analytics)

Intlayerアナリティクスに関する設定を定義します。ユーザーに実際に表示されたコンテンツ（ページビュー、コンテンツの露出）を収集し、コンテンツのA/Bテストを可能にします。

アナリティクスはオプトアウト方式です。デフォルトで有効であり、[`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/analytics.md) パッケージがインストールされ、**かつ** 帰属のためのプロジェクトキー（`auth.clientId`）が設定されるとすぐに収集を開始します。`analytics.enabled` を `false` にする（またはパッケージをインストールしない）と、アナリティクスの統合全体がアプリケーションのバンドルから削除されます（デッドコード除去）。

- [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/analytics.md)

| フィールド      | 説明                                                                              | 型        | デフォルト | 例      | 備考                                                                                                                                                                            |
| --------------- | --------------------------------------------------------------------------------- | --------- | ---------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`       | アナリティクス収集を有効にします（ページビュー、コンテンツの露出、A/Bイベント）。 | `boolean` | `true`     | `false` | `@intlayer/analytics` がインストールされ、帰属のために `auth.clientId` が設定されている必要があります。そうでない場合、`enabled` が `true` でもアナリティクスは無効のままです。 |
| `flushInterval` | バックエンドへの自動バッチ送信間のミリ秒数。                                      | `number`  | `20000`    | `10000` |                                                                                                                                                                                 |
| `sampleRate`    | 記録するセッションの割合。`0`（なし）から`1`（すべて）まで。                      | `number`  | `1`        | `0.5`   | サンプリングはセッションごとに決定的であるため、記録されたセッションはそのすべてのイベントを報告します（部分的なファネルにはなりません）。                                      |

### ルーティング設定 (Routing)

URL 構造、ロケール保存、ミドルウェア管理など、ルーティングの動作を制御する設定。

| フィールド    | 説明                                                                                                                                                                                                                       | 型                                                                                                                                                                                                           | デフォルト             | 例                                                                                                                                                                                                   | 備考                                                                                                                                                                                                                                                                                                                                                                   |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`        | ロケール管理のための URL ルーティングモード。                                                                                                                                                                              | `'prefix-no-default'` &#124; <br/> `'prefix-all'` &#124; <br/> `'no-prefix'` &#124; <br/> `'search-params'`                                                                                                  | `'prefix-no-default'`  | `'prefix-no-default'`: `/dashboard` (en) または `/fr/dashboard` (fr)。 `'prefix-all'`: `/en/dashboard`。 `'no-prefix'`: ロケールは他の手段で管理されます。 `'search-params'`: `/dashboard?locale=fr` | Cookie やロケール保存の管理には影響しません。                                                                                                                                                                                                                                                                                                                          |
| `enableProxy` | Intlayer のロケールルーティングプロキシ（ミドルウェア）を有効にします。                                                                                                                                                    | `boolean` &#124; <br/> `undefined`                                                                                                                                                                           | `undefined` (auto)     | `true`                                                                                                                                                                                               | • 未設定 (auto): dev / preview サーバーは Cookie・ヘッダーに保存されたロケールをリダイレクト元として無視します。プレフィックス、永続化、`Accept-Language` 検出は引き続き動作します。本番環境では `true` と同じ挙動です。<br/>• `true`: どこでも完全な挙動。<br/>• `false`: ロケールルーティングなし。Next.js では `intlayerProxy` ミドルウェアがパススルーになります。 |
| `storage`     | クライアントでのロケール保存の設定。                                                                                                                                                                                       | `false` &#124; <br/> `'cookie'` &#124; <br/> `'localStorage'` &#124; <br/> `'sessionStorage'` &#124; <br/> `'header'` &#124; <br/> `CookiesAttributes` &#124; <br/> `StorageAttributes` &#124; <br/> `Array` | `['cookie', 'header']` | `'localStorage'` <br/> `[{ type: 'cookie', name: 'custom-locale', secure: true }]`                                                                                                                   | 下記の「保存オプション」の表を参照してください。                                                                                                                                                                                                                                                                                                                       |
| `basePath`    | アプリケーション URL のベースパス。                                                                                                                                                                                        | `string`                                                                                                                                                                                                     | `''`                   | `'/my-app'`                                                                                                                                                                                          | アプリが `https://example.com/my-app` にある場合、basePath は `'/my-app'` となり、URL は `https://example.com/my-app/en` のようになります。                                                                                                                                                                                                                            |
| `rewrite`     | 特定のパスに対してデフォルトのルーティングモードを上書きするカスタム URL リライトルール。動的パラメータ `[param]` をサポートします。                                                                                       | `Record<string, StrictModeLocaleMap<string>>`                                                                                                                                                                | `undefined`            | 下記の例を参照してください                                                                                                                                                                           | • リライトルールは `mode` よりも優先されます。<br/>• Next.js および Vite で動作します。<br/>• `getLocalizedUrl()` は一致するルールを自動的に適用します。<br/>• [カスタム URL リライト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/custom_url_rewrites.md)を参照してください。                                                                       |
| `domains`     | ドメインベースのルーティングのために、ロケールをドメインのホスト名にマップします。設定されている場合、そのロケールのURLはパスのベースとしてそのドメインを使用し（絶対URL）、パスにロケールプレフィックスは追加されません。 | `Partial<Record<Locale, string>>`                                                                                                                                                                            | `undefined`            | `{ zh: 'intlayer.zh', fr: 'intlayer.org' }`                                                                                                                                                          | • ホスト名に含まれていない場合、デフォルトのプロトコルは `https://` です。<br/>• ドメイン自体がロケールを識別するため、`/zh/` プレフィックスは追加されません。<br/>• `getLocalizedUrl('/', 'zh')` は `https://intlayer.zh/` を返します。                                                                                                                               |

**`rewrite` の例**:

```typescript
routing: {
  mode: "prefix-no-default", // フォールバック戦略
  rewrite: nextjsRewrite({
    "/about": {
      en: "/about",
      fr: "/a-propos",
    },
    "/product/[slug]": {
      en: "/product/[slug]",
      fr: "/produit/[slug]",
    },
    "/blog/[category]/[id]": {
      en: "/blog/[category]/[id]",
      fr: "/journal/[category]/[id]",
    },
  }),
}
```

#### 保存オプション (Storage Options)

| 値                 | 備考                                                                                                                                                                                                              | 説明                                                                               |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `'cookie'`         | • GDPR コンプライアンスのため、適切なユーザーの同意を確保してください。<br/>• `CookiesAttributes` (`{ type: 'cookie', name: 'custom-locale', secure: true, httpOnly: false }`) を介してカスタマイズ可能です。     | ロケールを Cookie に保存します。クライアントとサーバーの両方からアクセス可能です。 |
| `'localStorage'`   | • 明示的にクリアされない限り期限切れになりません。<br/>• Intlayer プロキシからはアクセスできません。<br/>• `StorageAttributes` (`{ type: 'localStorage', name: 'custom-locale' }`) を介してカスタマイズ可能です。 | ブラウザにロケールを無期限に保存します。クライアントサイドのみ。                   |
| `'sessionStorage'` | • タブやウィンドウが閉じられるとクリアされます。<br/>• Intlayer プロキシからはアクセスできません。<br/>• `StorageAttributes` (`{ type: 'sessionStorage', name: 'custom-locale' }`) を介してカスタマイズ可能です。 | ページセッションの間、ロケールを保存します。クライアントサイドのみ。               |
| `'header'`         | • API 呼び出しに有用です。<br/>• クライアントサイドからはアクセスできません。<br/>• `StorageAttributes` (`{ type: 'header', name: 'custom-locale' }`) を介してカスタマイズ可能です。                              | HTTP ヘッダーを介してロケールを保存または送信します。サーバーサイドのみ。          |

#### Cookie 属性 (Cookies Attributes)

Cookie 保存を使用する場合、追加のアトリビュートを設定できます。

| フィールド | 説明                                                                                                         | 型                                                    |
| ---------- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| `name`     | Cookie の名前。デフォルト: `'INTLAYER_LOCALE'`                                                               | `string`                                              |
| `domain`   | Cookie のドメイン。デフォルト: `undefined`                                                                   | `string`                                              |
| `path`     | Cookie のパス。デフォルト: `undefined`                                                                       | `string`                                              |
| `secure`   | HTTPS を必須にします。デフォルト: `undefined`                                                                | `boolean`                                             |
| `httpOnly` | HTTP-only フラグ。デフォルト: `undefined`                                                                    | `boolean`                                             |
| `sameSite` | SameSite ポリシー。                                                                                          | `'strict'` &#124; <br/> `'lax'` &#124; <br/> `'none'` |
| `expires`  | 数値は作成からの日数を示し、日付（またはISO日付文字列）は絶対的な有効期限を示します。デフォルト: `undefined` | `Date` &#124; <br/> `number` &#124; <br/> `string`    |
| `maxAge`   | 作成からの秒単位の有効期間。`expires`より優先されます。デフォルト: `undefined`                               | `number`                                              |

#### 保存属性 (Storage Attributes)

localStorage または sessionStorage を使用する場合。

| フィールド | 説明                                            | 型                                               |
| ---------- | ----------------------------------------------- | ------------------------------------------------ |
| `type`     | 保存方法のタイプ。                              | `'localStorage'` &#124; <br/> `'sessionStorage'` |
| `name`     | 保存キーの名前。デフォルト: `'INTLAYER_LOCALE'` | `string`                                         |

#### 設定例

新しい v7 ルーティング構造の一般的な設定例をいくつか示します。

**基本設定 (デフォルト)**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**GDPR 準拠設定**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: [
      {
        type: "localStorage",
        name: "user-locale",
      },
      {
        type: "cookie",
        name: "user-locale",
        secure: true,
        sameSite: "strict",
        httpOnly: false,
      },
    ],
    basePath: "",
  },
};

export default config;
```

**検索パラメータモード**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "search-params",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**カスタム保存を使用したプレフィックスなしモード**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "no-prefix",
    storage: {
      type: "sessionStorage",
      name: "app-locale",
    },
    basePath: "/my-app",
  },
};

export default config;
```

**動的パスを使用したカスタム URL リライト**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // リライトされないパスのフォールバック
    storage: "cookie",
    rewrite: nextjsRewrite({
      "/about": {
        en: "/about",
        fr: "/a-propos",
      },
      "/product/[slug]": {
        en: "/product/[slug]",
        fr: "/produit/[slug]",
      },
      "/blog/[category]/[id]": {
        en: "/blog/[category]/[id]",
        fr: "/journal/[category]/[id]",
      },
    }),
  },
};

export default config;
```

### コンテンツ設定 (Content)

`content` はコンテンツルールの一覧です：`.content` ファイルとメッセージファイルの場所、コンパイラーが抽出したコンテンツを書き込む場所、AI 翻訳の書き込み先を示します。指定しない場合は、プロジェクト内のすべての `.content.*` ファイルが読み込まれます。

```ts
content: [
  { code: "src/**/*.tsx", content: ({ fileName }) => `./${fileName}.content.ts` },
  { format: "next-intl" },
],
```

すべてのフィールド、パス変数、形式、レシピは[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)を参照してください。

### システム設定

Intlayer が読み書きするパス。コードの一部がプロジェクト外にある場合は `codeDir` を、フォルダーを除外する場合は `excludedPath` を設定します。その他のフィールドは内部用で、ほとんど変更しません。

| Field                     | Description                                                           | Type                     | Default                                                                                                                                                                                                                      | Example                                    | Note                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------- | --------------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `baseDir`                 | プロジェクトのベースディレクトリ。                                    | `string`                 | `process.cwd()`                                                                                                                                                                                                              | `'/path/to/project'`                       | すべてのIntlayer関連ディレクトリを解決するために使用される。                                                                                                                                                                                                                                                                                                                                                                                                         |
| `dictionariesDir`         | ローカライゼーション辞書を保存するディレクトリパス。                  | `string`                 | `'.intlayer/dictionary'`                                                                                                                                                                                                     |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `moduleAugmentationDir`   | モジュール拡張用ディレクトリ。IDEの提案とタイプチェックを向上させる。 | `string`                 | `'.intlayer/types'`                                                                                                                                                                                                          | `'intlayer-types'`                         | `tsconfig.json`に含めることを確認する。                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `unmergedDictionariesDir` | マージされていない辞書を保存するディレクトリ。                        | `string`                 | `'.intlayer/unmerged_dictionary'`                                                                                                                                                                                            |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `typesDir`                | 辞書タイプを保存するディレクトリ。                                    | `string`                 | `'.intlayer/types'`                                                                                                                                                                                                          |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `mainDir`                 | メインアプリケーションファイルが保存されるディレクトリ。              | `string`                 | `'.intlayer/main'`                                                                                                                                                                                                           |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `configDir`               | 設定ファイルが保存されるディレクトリ。                                | `string`                 | `'.intlayer/config'`                                                                                                                                                                                                         |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `cacheDir`                | キャッシュファイルが保存されるディレクトリ。                          | `string`                 | `'.intlayer/cache'`                                                                                                                                                                                                          |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `remoteDictionariesDir`   | Studio から読み込んだ辞書の保存先ディレクトリ。                       | `string`                 | `'.intlayer/remote_dictionary'`                                                                                                                                                                                              |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `dynamicDictionariesDir`  | `importMode: 'dynamic'` のロケールごとの辞書のディレクトリ。          | `string`                 | `'.intlayer/dynamic_dictionary'`                                                                                                                                                                                             |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `fetchDictionariesDir`    | `importMode: 'fetch'` の辞書のディレクトリ。                          | `string`                 | `'.intlayer/fetch_dictionary'`                                                                                                                                                                                               |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `tempDir`                 | 一時ファイルのディレクトリ。                                          | `string`                 | `'.intlayer/tmp'`                                                                                                                                                                                                            |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `flagsDir`                | 現在の feature flag の値（`flags.json`）のディレクトリ。              | `string`                 | `'.intlayer/flag'`                                                                                                                                                                                                           |                                            | クリーンビルドでも保持されます。`flags.json` は編集可能です。                                                                                                                                                                                                                                                                                                                                                                                                        |
| `codeDir`                 | 最適化とコンテンツ抽出の対象となるコードのディレクトリ。              | `string[]`               | `['.']`                                                                                                                                                                                                                      | `['src', '../../ui-library']`              | • デザインシステムなど、プロジェクト外のコードのフォルダーを追加します。<br/>• どのコンポーネントをどこで抽出するかは、コンテンツルールの `code` で設定します。                                                                                                                                                                                                                                                                                                      |
| `excludedPath`            | コンテンツ検索とコードスキャンから除外する glob パターン。            | `string[]`               | `['**/node_modules/**', '**/dist/**', '**/build/**', '**/out/**', '**/.intlayer/**', '**/.next/**', '**/.nuxt/**', '**/.output/**', '**/.svelte-kit/**', '**/.angular/**', '**/.astro/**', …, '**/*.test.*', '**/*.spec.*']` | `['**/node_modules/**', '**/*.stories.*']` | • 一致したファイルはコンテンツとして読み込まれず、コンパイラー、`intlayer extract`、VS Code 拡張機能もそこからコンテンツを抽出しません。<br/>• `.gitignore` と同様に、名前（`generated`）や `**/generated/**` はどの階層にも適用され、パス（`src/legacy/**`）はプロジェクトのルートから適用されます。<br/>• コンテンツルールや `codeDir` が指定したフォルダーは、除外されたフォルダー内にあっても読み込まれます。<br/>• 設定するとデフォルトのリストを置き換えます。 |
| `outputFormat`            | 生成される辞書のエントリポイントの形式。                              | `('esm' &#124; 'cjs')[]` | `['esm', 'cjs']`                                                                                                                                                                                                             | `['esm']`                                  | 書き込むファイルを減らすため、バンドラーが読み込む形式だけを残します。                                                                                                                                                                                                                                                                                                                                                                                               |

### 辞書設定 (Dictionary)

辞書の操作とコンテンツ生成を制御する設定です。AI 翻訳の書き込み先は[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)の `fill` フィールドで設定します。

このディクショナリ設定には、主に2つの目的があります：

1. **デフォルト値**: コンテンツ宣言ファイルを作成する際にデフォルト値を定義する
2. **フォールバック動作**: 特定のフィールドが定義されていない場合にフォールバック値を提供し、辞書操作の動作をグローバルに定義できるようにする

コンテンツ宣言ファイルと設定値の適用方法の詳細については、[コンテンツファイルのドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)を参照してください。

- [コンテンツファイルのドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/content_file.md)

| フィールド                  | 説明                                                                                                                                   | 型                                                                                                       | デフォルト   | 例                       | 備考                                                                                                                                                                                                                                                                                                                                                                                                              |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------ | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `description`               | エディタや Studio が辞書の目的を理解するのに役立ちます。AI による翻訳生成のコンテキストとしても使用されます。                          | `string`                                                                                                 | `undefined`  | `'User profile section'` |                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `locale`                    | 辞書をロケールごとの形式に変換します。宣言された各フィールドが翻訳ノードになります。存在しない場合、辞書は多言語対応として扱われます。 | `LocalesValues`                                                                                          | `undefined`  | `'en'`                   | 辞書が複数の言語の翻訳を含むのではなく、特定のロケール専用である場合に使用します。                                                                                                                                                                                                                                                                                                                                |
| `contentAutoTransformation` | コンテンツの文字列を型付きノード (markdown, HTML, または insertion) に自動変換します。                                                 | `boolean` &#124; <br/> `{ markdown?: boolean; html?: boolean; insertion?: boolean }`                     | `false`      | `true`                   | • Markdown : `### Title` → `md('### Title')`。<br/>• HTML : `<div>Title</div>` → `html('<div>Title</div>')`。<br/>• 挿入 (Insertion) : `Hello {{name}}` → `insert('Hello {{name}}')`。                                                                                                                                                                                                                            |
| `location`                  | 辞書ファイルの保存場所と Studio との同期方法を指定します。                                                                             | `'local'` &#124; <br/> `'remote'` &#124; <br/> `'hybrid'` &#124; <br/> `'plugin'` &#124; <br/> `string`  | `'hybrid'`   | `'local'`                | • `'local'`: ローカルでのみ管理。<br/>• `'remote'`: リモート (Studio) でのみ管理。<br/>• `'hybrid'`: ローカルとリモートの両方で管理。<br/>• `'plugin'` またはカスタム文字列: プラグインやカスタムソースによって管理。                                                                                                                                                                                             |
| `importMode`                | 辞書のインポート方法を制御します。                                                                                                     | `'static'` &#124; <br/> `'dynamic'` &#124; <br/> `'fetch'`                                               | `'static'`   | `'dynamic'`              | • `'static'`: 静的インポート。<br/>• `'dynamic'`: Suspense を介した動的インポート。<br/>• `'fetch'`: 実行時に Live Content から取得。失敗した場合は `'dynamic'` にフォールバックします。<br/>• `@intlayer/babel` および `@intlayer/swc` プラグインが必要。<br/>• キーは静的に宣言される必要があります。<br/>• `optimize` がオフの場合は無視されます。<br/>• `getIntlayer`、`getDictionary` などには影響しません。 |
| `format`                    | プロジェクト内のすべての辞書のデフォルトのメッセージ形式。                                                                             | `'intlayer'` &#124; <br/> `'icu'` &#124; <br/> `'i18next'` &#124; <br/> `'vue-i18n'` &#124; <br/> `'po'` | `'intlayer'` | `'icu'`                  | • `'intlayer'`: ネイティブ intlayer 形式。<br/>• `'icu'`: ICU メッセージ形式。<br/>• `'i18next'`: i18next 形式。<br/>• `'vue-i18n'`: Vue I18n 形式。<br/>• `'po'`: GNU Gettext PO 形式。                                                                                                                                                                                                                          |
| `priority`                  | 辞書の優先順位。辞書間の競合を解決する際、高い値が低い値に優先されます。                                                               | `number`                                                                                                 | `undefined`  | `1`                      |                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `title`                     | エディタや Studio で辞書を識別するのに役立ちます。                                                                                     | `string`                                                                                                 | `undefined`  | `'User Profile'`         |                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `tags`                      | 辞書をカテゴリ化し、エディタや AI にコンテキストや指示を提供します。                                                                   | `string[]`                                                                                               | `undefined`  | `['user', 'profile']`    |                                                                                                                                                                                                                                                                                                                                                                                                                   |

### ロガー設定 (Logger)

Intlayer からのログ出力をカスタマイズするためのパラメータ。

| フィールド | 説明                             | 型                                                             | デフォルト      | 例               | 備考                                                                                                     |
| ---------- | -------------------------------- | -------------------------------------------------------------- | --------------- | ---------------- | -------------------------------------------------------------------------------------------------------- |
| `mode`     | ロガーのモードを指定します。     | `'default'` &#124; <br/> `'verbose'` &#124; <br/> `'disabled'` | `'default'`     | `'verbose'`      | • `'verbose'`: デバッグ用により多くの情報を出力します。<br/>• `'disabled'`: ロガーを完全に無効にします。 |
| `prefix`   | ログメッセージのプレフィックス。 | `string`                                                       | `'[intlayer] '` | `'[my prefix] '` |                                                                                                          |

### AI 設定 (AI)

プロバイダー、モデル、API キーなど、Intlayer の AI 機能を制御する設定。

アクセストークンを使用して [Intlayer Studio](https://studio.intlayer.org/projects) に登録されている場合、この設定はオプションです。Intlayer は、ニーズに合わせて最も効率的で費用対効果の高い AI ソリューションを自動的に管理します。デフォルトのオプションを使用することで、Intlayer が常に最適なモデルを使用するように更新されるため、長期的なメンテナンス性が向上します。

独自の API キーや特定のモデルを使用したい場合は、カスタム AI 設定を定義できます。
この AI 設定は、Intlayer 環境内でグローバルに使用されます。CLI コマンド (例: `fill`) はデフォルトでこれらの設定を使用します。また、SDK、ビジュアルエディタ、Studio も同様です。コマンドパラメータを介して、特定のユースケースに対してこれらのデフォルト値を上書きできます。

Intlayer は、柔軟性を最大限に高めるために複数の AI プロバイダーをサポートしています。現在サポートされているプロバイダーは次のとおりです。

- **OpenAI** (デフォルト)
- **Anthropic Claude**
- **Mistral AI**
- **DeepSeek**
- **Google Gemini**
- **Google AI Studio**
- **Google Vertex**
- **Meta Llama**
- **Ollama**
- **OpenRouter**
- **Alibaba Cloud**
- **Fireworks**
- **Hugging Face**
- **Groq**
- **Amazon Bedrock**
- **Together.ai**
- **LM Studio**

| フィールド           | 説明                                                                                                                                             | 型                                                                                                                                                                                                                                                                                                                                                                                                                                                   | デフォルト  | 例                                                            | 備考                                                                                                                                                                                                                 |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `provider`           | Intlayer の AI 機能に使用するプロバイダー。                                                                                                      | `'openai'` &#124; <br/> `'anthropic'` &#124; <br/> `'mistral'` &#124; <br/> `'deepseek'` &#124; <br/> `'gemini'` &#124; <br/> `'ollama'` &#124; <br/> `'openrouter'` &#124; <br/> `'alibaba'` &#124; <br/> `'fireworks'` &#124; <br/> `'groq'` &#124; <br/> `'huggingface'` &#124; <br/> `'bedrock'` &#124; <br/> `'googleaistudio'` &#124; <br/> `'googlevertex'` &#124; <br/> `'togetherai'` &#124; <br/> `'lmstudio'` &#124; <br/> `'moonshotai'` | `undefined` | `'anthropic'`                                                 | プロバイダーによって、必要な API キーや価格が異なります。                                                                                                                                                            |
| `model`              | AI 機能に使用するモデル。                                                                                                                        | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | なし        | `'gpt-5.6-terra'`                                             | 特定のモデルはプロバイダーによって異なります。                                                                                                                                                                       |
| `temperature`        | AI の応答のランダム性を制御します。                                                                                                              | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                             | なし        | `0.1`                                                         | 温度が高いほど、創造的で予測しにくくなります。                                                                                                                                                                       |
| `apiKey`             | 選択したプロバイダーの API キー。                                                                                                                | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | なし        | `process.env.OPENAI_API_KEY`                                  | 秘密にする必要があるため、環境変数に保存してください。                                                                                                                                                               |
| `applicationContext` | AI がより正確な翻訳を生成できるようにするための、アプリケーションに関する追加のコンテキスト (ドメイン、ターゲットオーディエンス、トーン、用語)。 | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | なし        | `'旅行予約アプリのコンテキスト'`                              | ルールを追加するためにも使用できます (例: `"URL を変換しないでください"`)。                                                                                                                                          |
| `baseURL`            | AI API のベース URL。                                                                                                                            | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | なし        | `'https://api.openai.com/v1'` <br/> `'http://localhost:5000'` | ローカルまたはカスタムの AI API エンドポイントを指すことができます。                                                                                                                                                 |
| `dataSerialization`  | AI 機能のデータシリアライゼーション形式。                                                                                                        | `'json'` &#124; <br/> `'toon'`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` | `'toon'`                                                      | • `'json'`: デフォルト、信頼性が高いがトークン消費が多い。<br/>• `'toon'`: トークン消費が少ないが、一貫性に欠ける。<br/>• 推論の努力 (reasoning effort) などの追加パラメータがコンテキストとしてモデルに渡されます。 |

### ビルド設定 (Build)

Intlayer がアプリケーションの国際化をどのように最適化およびコンパイルするかを制御するパラメータ。

ビルドオプションは、`@intlayer/babel` および `@intlayer/swc` プラグインに適用されます。

> 開発モードでは、Intlayer は開発体験を簡素化するために辞書の静的インポートを使用します。

> 最適化中、Intlayer はチャンキングを最適化するために辞書の呼び出しを置き換え、最終的なバンドルが実際に使用される辞書のみをインポートするようにします。

| フィールド            | 説明                                                                                                                   | 型                               | デフォルト                                                                                                                                                                        | 例                                                                                                                                                                                                                                                     | 備考                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`                | ビルドモードを制御します。                                                                                             | `'auto'` &#124; <br/> `'manual'` | `'auto'`                                                                                                                                                                          | `'manual'`                                                                                                                                                                                                                                             | • `'auto'`: アプリのビルド中にビルドが自動的にトリガーされます。<br/>• `'manual'`: ビルドコマンドが明示的に呼び出されたときにのみ実行されます。<br/>• 辞書のビルドを無効にするためにも使用できます (例: Node.js 環境での実行を停止する場合)。                                                                                                                                                                                                                                                                                         |
| `optimize`            | ビルドの最適化を行うかどうかを制御します。                                                                             | `boolean`                        | `undefined`                                                                                                                                                                       | `process.env.NODE_ENV === 'production'`                                                                                                                                                                                                                | • 未定義の場合、フレームワークのビルド (Vite/Next.js) 時に最適化がトリガーされます。<br/>• `true` の場合、開発モードでも強制的に最適化を行います。<br/>• `false` の場合、無効化されます。<br/>• 有効な場合、チャンキングを最適化するために辞書の呼び出しを置き換えます。<br/>• `@intlayer/babel` および `@intlayer/swc` プラグインが必要。                                                                                                                                                                                            |
| `minify`              | バンドルサイズを削減するために辞書を圧縮（Minify）する。                                                               | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • 最終的なバンドルを最小化するかどうかを指定します。<br/>• デフォルト：本番環境では `true`。<br/>• `optimize` が無効な場合、このオプションは無視されます。<br/>• `editor.enabled` が真の場合、このオプションは無視されます。                                                                                                                                                                                                                                                                                                          |
| `purge`               | 辞書内の未使用のキーを削除（Purge）する。                                                                              | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • 最終的なバンドルをクリーンアップするかどうかを指定します。<br/>• デフォルト：本番環境では `true`。<br/>• `optimize` が無効な場合、このオプションは無視されます。                                                                                                                                                                                                                                                                                                                                                                    |
| `cache`               | 実行間でビルドキャッシュをディスク（`.intlayer/cache`）に保持します。                                                  | `boolean`                        | `true`                                                                                                                                                                            | `false`                                                                                                                                                                                                                                                |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `checkTypes`          | ビルド時に TypeScript の型チェックを行い、エラーを記録するかどうかを指定します。                                       | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | ビルドプロセスが遅くなる可能性があります。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `chunkGrouping`       | ロケールごとの辞書チャンクを、それを使用するコード分割境界ごとにグループ化するかどうかを指定します。                   | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        | • グループ化しない場合、多数のコンポーネントで構成されるページは辞書ごとに 1 リクエストを発行します。<br/>• 複数の境界から到達する辞書は共有チャンクに移動するため、どのページも他ページのコンテンツを含みません。<br/>• `importMode: 'dynamic'` を使用する辞書にのみ適用されます。<br/>• クライアントビルドのみ、かつバンドル時のみ適用されます（開発時は対象外）。                                                                                                                                                                  |
| `dictionariesPreload` | 辞書を、そのチャンクがレンダリングされてから取得するのではなく、使用するチャンクと一緒に読み込むかどうかを指定します。 | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        | • 生成されたエントリポイントはトップレベルで閲覧ロケールを待つため、遅延読み込みされるルートはコンテンツが揃うまで読み込み完了とみなされません。<br/>• 読み取りはサスペンドせず同期的にレンダリングされるため、ナビゲーション時にローディング状態がちらつかなくなります。<br/>• 解決されたロケールのみを待つため、ページは表示する言語だけをダウンロードします。<br/>• クライアントビルドで `importMode: 'dynamic'` を使用する辞書にのみ適用されます。<br/>• トップレベル await をサポートするバンドラー（Vite、esbuild）が必要です。 |
| `traversePattern`     | 最適化中にスキャンするファイルを定義するパターン。                                                                     | `string[]`                       | `['**/*.{tsx,ts,js,mjs,cjs,jsx,vue,svelte,svte}', '!**/node_modules/**', '!**/dist/**', '!**/.intlayer/**', '!**/*.config.*', '!**/*.test.*', '!**/*.spec.*', '!**/*.stories.*']` | `['src/**/*.{ts,tsx}', '../ui-library/**/*.{ts,tsx}', '!**/node_modules/**']`                                                                                                                                                                          | • ビルドパフォーマンスを向上させるために、最適化対象を関連するファイルに限定します。<br/>• `optimize` がオフの場合は無視されます。<br/>• glob パターンを使用します。                                                                                                                                                                                                                                                                                                                                                                  |
| `watch`               | Intlayer がコンテンツ宣言ファイルの変更を監視して辞書を再生成するかどうか。                                            | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `formatCommand`       | Intlayer がローカルにファイルを書き込む際のコンテンツファイルのフォーマッタコマンド。                                  | `string`                         | `undefined`                                                                                                                                                                       | `'npx oxfmt "{{file}}"'` (oxfmt), `'vp fmt "{{file}}"'` (Vite+), `'npx prettier --write "{{file}}" --log-level silent'` (Prettier), `'npx biome format "{{file}}" --write --log-level none'` (Biome), `'npx eslint --fix "{{file}}" --quiet'` (ESLint) | • `{{file}}` はファイルパスに置き換えられます。<br/>• 未定義の場合、Intlayer は自動的に検出を試みます (prettier、biome、eslint をテスト)。                                                                                                                                                                                                                                                                                                                                                                                            |

### コンパイラ設定 (Compiler)

コンポーネントから直接辞書を抽出する Intlayer コンパイラを制御する設定。
抽出したコンテンツの書き込み先は[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)（`code` と `content`）で、辞書キーはその `key` フィールドで設定します。

| フィールド              | 説明                                                                                                                                     | 型                                    | デフォルト  | 例                        | 備考                                                                                                                                                              |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ----------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`               | 辞書の抽出のためにコンパイラを有効にするかどうかを指定します。                                                                           | `boolean` &#124; <br/> `'build-only'` | `false`     | `'build-only'`            | `'build-only'` は起動時間を短縮するため、開発中はコンパイラをスキップします。ビルドコマンドでのみ実行されます。                                                   |
| `saveComponents`        | 変換後のコンポーネントを保存するかどうか。                                                                                               | `boolean`                             | `false`     |                           | • `true` の場合、元のファイルを変換後のバージョンで上書きします。<br/>• 実行後、コンパイラを削除することが可能になります。                                        |
| `extractAttributes`     | 組み込みの `title`、`description`、`placeholder`、`alt`、`aria-label`、`label` に加えて、すべての要素で抽出する属性。                    | `string[]`                            | `undefined` | `['subtitle', 'tooltip']` | • React、Vue、Svelte のコンポーネントに適用されます。                                                                                                             |
| `extractComponentProps` | コンポーネントの文章のような文字列 props も抽出します (`<SettingsRow hint="Shown in the sidebar" />`)。                                  | `boolean`                             | `false`     | `true`                    | • 大文字で始まる要素で、2 語以上の値にのみ適用されます。<br/>• 識別子やスタイルの props は抽出されません: `className`、`variant`、`href`、`*Id`、`data-*`、`on*`… |
| `cache`                 | 前回のビルド以降、コンポーネントのソース、コンパイラーの設定、コンテンツ宣言のいずれも変更されていない場合、その抽出結果を再利用します。 | `boolean`                             | `true`      | `false`                   | • 結果は `.intlayer/cache/compiler` に保存されます。<br/>• コンポーネントまたはそのコンテンツファイルを編集すると、そのコンポーネントだけが再抽出されます。       |

### カスタムスキーマ (Custom Schemas)

| フィールド | 説明                                                                                                                                                  | 型                          |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| `schemas`  | 名前付きの Zod スキーマ。辞書の `schema` フィールドで関連付けると全ロケールのコンテンツを検証でき、`database.tables` に列挙するとテーブルになります。 | `Record<string, ZodSchema>` |

同じスキーマが辞書を検証し、Intlayer Database のテーブルのフィールドも定義するため、コンテンツとレコードは単一の信頼できる情報源を共有します。[スキーマで辞書を検証する](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/schema.md)と [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_database.md) を参照してください。

### データベース設定 (Database Configuration)

`database` はスキーマを [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/intlayer_database.md) のテーブルに変換します。多言語レコードを Studio で管理し、`@intlayer/db` で読み書きします。`database.tables` の各キーは `schemas` 内のスキーマ名です。`npx intlayer config push` を実行してテーブルを作成または更新します。

```ts
schemas: {
  product: z.object({ name: z.string(), price: z.number() }),
},
database: {
  tables: {
    product: { indexes: [["price"]], autoFill: true, publicRead: true },
  },
},
```

| フィールド      | 説明                                                                                             | 型                                    | デフォルト          | 備考                                                                                        |
| --------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------- |
| `tables`        | 作成するテーブル。`schemas` 内のスキーマ名をキーにします。                                       | `Record<string, DatabaseTableConfig>` | `undefined`         | 下のテーブルオプションを参照してください。                                                  |
| `auth`          | エンドユーザーのトークンの発行者（`{ jwt: { jwksURL, issuer, audience } }`）。`owner` ルール用。 | `DatabaseAuthConfig`                  | `undefined`         | 認証プロバイダーを切り替える間は、配列で複数の発行者を指定できます。                        |
| `migrationsDir` | マイグレーションファイルのディレクトリ。プロジェクトルートからの相対パス。                       | `string`                              | `'./db/migrations'` |                                                                                             |
| `functions`     | `query` と `mutation` 関数をエクスポートするモジュール。プロジェクトルートからの相対パス。       | `string`                              | `undefined`         | `@intlayer/db` の `functions.<name>()` で呼び出します。サーバーでもブラウザーでも同様です。 |

テーブルオプション（`database.tables.<name>`）:

| フィールド   | 説明                                                                                                                 | 型                                                             | デフォルト  |
| ------------ | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ----------- |
| `indexes`    | テーブルのインデックス。                                                                                             | `(string[] &#124; { fields: string[] })[]`                     | `undefined` |
| `autoFill`   | 書き込みのたびに、多言語フィールドを AI で翻訳します。                                                               | `boolean` &#124; <br/> `{ locales?, mode?, overwriteManual? }` | `false`     |
| `publicRead` | ブラウザーが公開トークンでテーブルを読み取れるようにします。オブジェクト形式ではレコードとフィールドを制限できます。 | `boolean` &#124; <br/> `{ where?, fields? }`                   | `false`     |
| `owner`      | エンドユーザーが自分のレコードを読み書きできるようにします（`{ field, allow, writableFields? }`）。                  | `DatabaseOwnerConfig`                                          | `undefined` |
| `relations`  | `include` が読み込める名前付きリレーション。                                                                         | `Record<string, { table?, field }>`                            | `undefined` |
| `variants`   | レコードのバリアント（A/B テスト、キャンペーン、テナントごとの上書き）。                                             | `boolean` &#124; <br/> `{ names?, objects? }`                  | `false`     |
| `tags`       | Studio でテーブルをグループ化するタグ。                                                                              | `string[]`                                                     | `undefined` |

### Feature Flag 設定 (Feature Flags Configuration)

`flags` はプロジェクトの [feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/feature_flags.md) をキーごとに宣言します。`useFlag`（`react-intlayer/flags` など）または `getFlag`（`intlayer/flags`）で読み取り、Live Content が有効なら再ビルドなしで Studio から切り替えられます。現在の値は `.intlayer/flag/flags.json` にあります。

```ts
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"] },
},
```

| フィールド    | 説明                                     | 型                            | デフォルト                          |
| ------------- | ---------------------------------------- | ----------------------------- | ----------------------------------- |
| `type`        | 値の型。                                 | `'boolean'` &#124; `'string'` |                                     |
| `values`      | string フラグで許可される値。            | `string[]`                    | `type: 'string'` では必須           |
| `default`     | 他に何も値を設定しないときに返される値。 | `boolean` &#124; `string`     | `false`、または `values` の最初の値 |
| `description` | フラグの目的。Studio に表示されます。    | `string`                      | `undefined`                         |

### 実験設定 (Experiments Configuration)

`experiments` は、訪問者ごとにフラグのどの値を返し、どのコンテンツがそれに追従するかを決めます。ターゲティング、段階的ロールアウト、[A/B テスト](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/ab_testing.md)が可能です。ルールは順に評価され、最初に適用されたものが優先されます。

```ts
experiments: {
  "cta-copy": {
    flag: "cta-copy",
    dictionaries: ["cta"],
    rules: [
      { kind: "target", when: { countries: ["FR"] }, value: "urgent" },
      { kind: "experiment", arms: [{ value: "default" }, { value: "urgent" }] },
    ],
  },
},
```

| フィールド     | 説明                                                                                                                                                | 型         |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `flag`         | 実験が設定するフラグのキー（`flags.<key>`）。                                                                                                       | `string`   |
| `dictionaries` | バリアントがフラグに追従する辞書。string フラグは値と同じ名前のバリアントを、boolean フラグは `true` のときフラグと同じ名前のバリアントを返します。 | `string[]` |
| `database`     | レコードのバリアントがフラグに追従するデータベーステーブル。                                                                                        | `string[]` |
| `rules`        | 訪問者ごとのルール: `target`（オーディエンス）、`rollout`（訪問者の一定割合）、`experiment`（analytics で比較されるアーム）。                       | `Rule[]`   |
| `description`  | 実験の目的。                                                                                                                                        | `string`   |

オーディエンス（`when`）は `locales`、`countries`、`urlPatterns`（`/blog/*`）、`devices` に一致させられます。`experiment` ルールは `arms`（`{ value, weight? }`、最初がコントロール）と 0 から 100 の `allocation` を取ります。

### プラグイン (Plugins)

| フィールド | 説明                                                                                                | 型                 |
| ---------- | --------------------------------------------------------------------------------------------------- | ------------------ |
| `plugins`  | Intlayer のビルドの前後で、別のソースから辞書を取り込んだり、別の場所へ書き出したりするプラグイン。 | `IntlayerPlugin[]` |

プラグインは、翻訳プラットフォームなどの外部システムに Intlayer を接続します。ライブラリのメッセージファイル（JSON、PO、Lingui カタログなど）を読み書きするには、代わりに[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)を使ってください。プロジェクトには `content: { format: "next-intl" }` だけで十分です。[`syncJSON`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-json.md) と [`syncPO`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/plugins/sync-po.md) プラグインも引き続き動作し、v9 の挙動を維持します。

## よくある質問

<FAQ>

<Question title="intlayer.config.ts ファイルはどこに置くべきですか？">

プロジェクトのルート、`package.json` の隣です。Intlayer は `intlayer.config.js`、`intlayer.config.mjs`、`intlayer.config.cjs`、および JSON も受け入れるため、ファイルはプロジェクトが使用するモジュールシステムに一致します。

</Question>
<Question title="モノレポ内の複数のアプリで 1 つの設定を共有できますか？">

はい。共通の設定（ロケール、AI プロバイダーなど）を 1 つのファイルにまとめ、各アプリの `preset` フィールドでそのファイルを指定します: `preset: "../../packages/i18n/intlayer.config.ts"`。各アプリは異なる部分だけを宣言し、その値が優先されます。

</Question>
<Question title="i18n は bundle サイズにどのくらい影響しますか？">

名前空間ベースのセットアップよりもはるかに少ないです。なぜなら、ページはレンダリングしないカタログをダウンロードすることがないからです。サーバーでレンダリングされたマークアップはサーバー上でコンテンツを解決し、ビルド時コンパイラは `useIntlayer` の呼び出しをコンポーネントが使用する正確な辞書エントリに置き換えるため、未使用のキーや未使用の言語は削除されます。[動的辞書](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/index.md)は残りをロケールごとに分割します。一般的な代替案と比較して、Intlayer は `bundle` およびページサイズを最大 50% 削減します。[bundle optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md) および [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md) を参照してください。

- [動的辞書](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/index.md)
- [bundle optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/benchmark/index.md)

</Question>
<Question title="コンポーネントを書き直さずに `i18next`、`next-intl`、または `react-i18next` から移行できますか？">

はい、2つの方法があります。[i18next 移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_i18next_to_intlayer.md)または [next-intl 移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_next-intl_to_intlayer.md)を使用して、コンテンツを段階的に移行できます。または、現在の API を完全に維持することも可能です。[compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)は、`i18next`、`react-i18next`、`next-intl`、`next-i18next`、`react-intl`、`use-intl`、`vue-i18n`、および `Lingui` とまったく同じ API を公開しますが、Intlayer の辞書によって提供されるため、インポートは変更されますが、コンポーネントのコードは変更されません。

- [i18next 移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_i18next_to_intlayer.md)
- [next-intl 移行ガイド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/migration_from_next-intl_to_intlayer.md)
- [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compat/index.md)

</Question>
<Question title="既存の JSON 翻訳ファイルを保持できますか？">

はい。[コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)が、ファイルのある場所で読み込みます。`/messages/{locale}.json` には `content: { format: "next-intl" }` を使い、`i18next`、`react-intl`、`vue-i18n`、`lingui` のカタログ（JSON と PO）も同様です。ファイルが信頼できる情報源のままで、コンパイラが抽出したコンテンツや `fill` の AI 翻訳はそこに書き戻されます。[ロケールごとのファイル](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/per_locale_file.md)を使えば、`.content` ファイルを言語ごとに分割することもできます。

- [コンテンツルール](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/content_rules.md)
- [per locale files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/per_locale_file.md)

</Question>
<Question title="コンテンツをキーごとに移動する必要がありますか？">

いいえ。`npx intlayer extract` を実行すると、Intlayer はソースファイルを読み取り、ユーザー向けの文字列を抽出し、それぞれの隣に `.content` ファイルを書き込みます。これにより、一度に1つずつ文字列をカタログにコピーする代わりに、差分を確認できます。[extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md) を参照してください。

- [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/extract.md)

完全に自動化されたパイプラインの場合、[Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md) はビルド時に JSX、TSX、Vue、Svelte のソースに対して同様の処理を行い、変更があるたびに辞書を生成するため、手動でキーを管理する必要がありません。これは静的解析によって機能するため、実行時にのみ存在する文字列は対象外となり、ユーザー向けのテキストとアプリケーションロジックを区別するためにいくつかの注釈が必要です。

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/compiler.md)

</Question>
<Question title="利用可能なエディタおよび AI エージェントツールは何ですか？">

5つのオプションがあり、すべて任意です。

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/vs_code_extension.md)**: `useIntlayer` キーからそれを宣言するコンテンツファイルにジャンプしたり、コンポーネントからコンテンツを抽出したり、コマンドパレットまたは専用の Intlayer タブからビルド、フィル、テスト、プッシュ、プルを実行したりできます。
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/lsp.md)**: LSP をサポートする任意のエディタで同様の認識機能を提供します。定義へのジャンプ、すべての参照の検索、翻訳された値のホバープレビュー、キーとフィールドのオートコンプリート、キーがどこにも宣言されていない場合の警告などがあります。また、`i18next`、`react-i18next`、`next-intl`、`use-intl` の呼び出しも解決するため、移行中に役立ちます。
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/mcp_server.md)**: Intlayer のドキュメントと CLI を Cursor、VS Code、Claude Desktop、Claude Code、ChatGPT に公開します。これにより、アシスタントは推測ではなく現在のドキュメントから回答し、`intlayer fill` などのコマンドを自身で実行できます。
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md)**: `intlayer-config`、`intlayer-cli`、`intlayer-content` などの特定のスキルに加え、フレームワークごとのスキルがあり、エージェントにルーティング設定とコンテンツノードタイプを教えます。
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/eslint.md)**: `no-raw-text` はハードコードされた文字列を検出し、静的辞書キーや未使用のコンテンツに対する追加のルールも提供します。

</Question>
<Question title="アプリに新しい言語を追加するにはどうすればよいですか？">

`internationalization.locales` にロケールを追加し、`npx intlayer fill` を実行して既存のコンテンツをその言語に翻訳します。生成される型も同時に更新されるため、新しいロケールが欠落しているコンテンツファイルは、サイレントなフォールバックではなく型エラーになります。

</Question>
<Question title="URL からロケールプレフィックスを削除するにはどうすればよいですか？">

`routing.mode` を設定します。デフォルトの `"prefix-no-default"` は、デフォルトのロケールには `/about` を、その他のロケールには `/fr/about` を与えます。`"prefix-all"` はすべてのロケールにプレフィックスを付けます。`"no-prefix"` はパスからロケールを完全に除外し、`cookie`、`header`、またはドメインから解決します。`"search-params"` はクエリ文字列に `/about?locale=fr` のように配置します。

</Question>
<Question title="各言語を独自のドメインから提供できますか？">

はい。`routing.domains` はロケールをホスト名にマッピングします。例えば、`{ fr: 'example.fr', en: 'example.com' }` のようになります。ドメインがロケールを識別するため、パスにプレフィックスは追加されず、`getLocalizedUrl` は適切なドメイン上の絶対 URL を返します。

</Question>
<Question title="ユーザーの言語はどのように検出されますか？">

`routing.storage` を通じて検出されます。これは、読み取るソースを順序付けてリストします。通常は URL、次に `cookie`、そして `Accept-Language` `header` です。ユーザーによる明示的な選択は永続化され、次回の訪問時に優先されます。

</Question>
<Question title="`routing.enableProxy` は何をしますか？">

ロケールルーティング `proxy`、つまりプレフィックスを解決しリダイレクトを行う `middleware` を制御します。設定されていない場合、`proxy` は実行されますが、開発サーバーとプレビューサーバーは、テストしていない言語にリダイレクトされるのを避けるため、保存されたロケールをリダイレクト元として無視します。本番環境では `true` と同じように動作します。ロケールルーティングを自分で処理する場合は `false` に設定します。

</Question>
<Question title="`importMode` の `static`、`dynamic`、`fetch` の違いは何ですか？">

デフォルトの `"static"` は辞書を静的にインポートするため、バンドルに含まれて同期的に読み取られます。`"dynamic"` は Suspense 経由でインポートするため、コンポーネントがレンダリングしたときだけロケールがダウンロードされ、大きなコンテンツセットに向いています。`"fetch"` は実行時に Live Content から取得し、失敗した場合は `"dynamic"` にフォールバックします。[バンドルの最適化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)と[動的辞書](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/index.md)を参照してください。

- [bundle optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/bundle_optimization.md)
- [dynamic dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dynamic_dictionaries/index.md)

</Question>
<Question title="自動翻訳のための AI プロバイダーと API キーはどこで設定しますか？">

設定ファイル、またはコマンドラインで `--provider`、`--model`、`--api-key` を使用して設定します。キーはあなたのものです。翻訳呼び出しは、あなたのマシンまたは CI ランナーから選択したプロバイダーに直接送信されるため、第三者を介してルーティングされることはありません。[fill command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/fill.md) を参照してください。

- [fill command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/fill.md)

</Question>
<Question title="設定を変更した後、開発サーバーを再起動する必要がありますか？">

通常は必要ありません。Intlayer のウォッチャーは `intlayer.config.ts` 自体を監視しています。保存時に設定をリロードし、辞書を再度準備するため、ロケールの追加やルーティングモードの変更はコンテンツの変更と同様に認識されます。ただし、設定はシステムによってキャッシュされる場合があります。アプリを再起動するのが良い解決策となる場合があります。

</Question>

</FAQ>
