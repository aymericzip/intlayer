---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: 翻訳の欠落をテストする
description: 辞書内の翻訳の欠落をテストし特定する方法を学びます。
keywords:
  - テスト
  - 翻訳の欠落
  - CLI
  - Intlayer
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - test
author: aymericzip
---

# 翻訳の欠落をテストする

```bash packageManager="npm"
npx intlayer content test
```

```bash packageManager="yarn"
yarn intlayer content test
```

```bash packageManager="pnpm"
pnpm intlayer content test
```

```bash packageManager="bun"
bun x intlayer content test
```

<iframe title="i18nのJSONファイルをAIがチェックして補完" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## エイリアス:

- `npx intlayer test`

設定された各ロケールで不足している翻訳を辞書キーごとに一覧表示します。必須ロケールが不足している場合は終了コード 1 で終了します。

## 出力例:

```bash
pnpm intlayer content test
Missing translations:
 - home-page                      - tr         - src/components/HomePage/homePage.content.ts
 - server-component               - es, tr     - src/components/ServerComponent/serverComponent.content.ts
 - client-component               - pl, tr     - src/components/ClientComponent/clientComponent.content.ts
Locales: en, ru, ja, fr, ko, zh, es, de, ar, it, en-GB, pt, hi, tr, pl
Required locales: en
Missing locales: pl, tr, es
Missing required locales: -
Total missing locales: 3
Total missing required locales: 0
```

## 引数:

**設定オプション:**

- **`--env`**: 環境を指定します（例: `development`、`production`）。
- **`--env-file [envFile]`**: 変数を読み込むためのカスタム環境ファイルを指定します。
- **`--base-dir`**: プロジェクトのベースディレクトリを指定します。

  > 例: `npx intlayer content test --base-dir ./src --env-file .env.production.local`

- **`--no-cache`**: キャッシュを無効にします。

  > 例: `npx intlayer test --no-cache`

- **`--ci`**: モノレポ内のすべての Intlayer プロジェクトでコマンドを実行します（プロジェクトディレクトリ内から実行した場合はそのプロジェクトのみ）。プロジェクトごとの資格情報は、プロジェクトパスを `{ "clientId", "clientSecret" }` に対応付ける JSON オブジェクト `INTLAYER_PROJECT_CREDENTIALS` から挿入できます。

  > 例: `npx intlayer test --ci`

**準備オプション:**

- **`--build`**: テスト前に辞書をビルドして、コンテンツが最新であることを保証します。true はビルドを強制し、false はビルドをスキップし、undefined はビルドのキャッシュを使用します。

**ログオプション:**

- **`--verbose`**: デバッグのために詳細なログを有効にします。（CLIではデフォルトでtrue）

  > 例: `npx intlayer content test --verbose`

## 例:

```bash packageManager="npm"
npx intlayer content test --verbose
```

```bash packageManager="yarn"
yarn intlayer content test --verbose
```

```bash packageManager="pnpm"
pnpm intlayer content test --verbose
```

```bash packageManager="bun"
bun x intlayer content test --verbose
```
