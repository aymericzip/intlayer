---
createdAt: 2025-06-07
updatedAt: 2026-12-29
priority: 6
title: "AI アシスタント向け Intlayer MCP サーバー"
description: "Intlayer MCP サーバーを Cursor、VS Code、Claude Desktop に接続し、AI アシスタントがドキュメントを読んで Intlayer のセットアップを手伝えるようにします。"
keywords:
  - MCPサーバー
  - サーバー管理
  - 最適化
  - Intlayer
  - ドキュメント
  - セットアップ
  - 機能
slugs:
  - doc
  - mcp-server
history:
  - version: 10.0.0
    date: 2026-12-29
    changes: "Studio のツールは Intlayer Studio への接続後にのみ一覧に表示。プラットフォーム管理者向けツールを追加"
  - version: 9.13.0
    date: 2026-12-22
    changes: "セッションログイン、アクセスキー、設定プッシュのツールを追加"
  - version: 9.7.3
    date: 2026-11-10
    changes: "アナリティクスツールと、リモートサーバーのアクセスキー認証を追加"
  - version: 9.3.3
    date: 2026-08-21
    changes: "Group the platform setup sections into tabs"
  - version: 5.5.12
    date: 2025-07-11
    changes: "ChatGPTのセットアップを追加。Claude Desktopのセットアップを追加。SSEトランスポートと遠隔サーバーを追加"
  - version: 5.5.10
    date: 2025-06-29
    changes: "履歴の初期化"
author: aymericzip
---

# Intlayer MCPサーバー

**Intlayer MCP（Model Context Protocol）サーバー**は、Intlayerエコシステムに特化したAI搭載のIDE支援を提供します。

## Intlayer CLI経由のセットアップ（推奨）

Intlayerは、プロジェクト内でMCPサーバーを自動的に構成するためのCLIコマンドを提供します。

```bash packageManager="npm"
npx intlayer init mcp
```

```bash packageManager="yarn"
yarn intlayer init mcp
```

```bash packageManager="pnpm"
pnpm intlayer init mcp
```

```bash packageManager="bun"
bun x intlayer init mcp
```

このコマンドは以下のことを行います：

1. 使用しているプラットフォーム（Cursor、VS Code、Claude Codeなど）を尋ねます。
2. 使用するトランスポート方法（ローカルサーバー (stdio) またはリモートサーバー (Streamable HTTP)）を尋ねます。
3. 構成ファイルを更新します（例：`.cursor/mcp.json`、`.vscode/mcp.json`、Claude Code の場合は `.mcp.json`）。

## どこで使えますか？

- **Cursor**、**VS Code**などの最新の開発環境や、MCPプロトコルをサポートする任意のIDEで。
- **Claude Desktop**、**Gemini**、**ChatGPT**など、お気に入りのAIアシスタントで。

## なぜIntlayer MCPサーバーを使うのか？

Intlayer MCPサーバーをIDEで有効にすると、以下の機能が利用可能になります。

- **コンテキスト対応ドキュメント**
  MCPサーバーはIntlayerのドキュメントを読み込み、公開します。セットアップやマイグレーションの高速化に役立ちます。
  これにより、コードの提案、コマンドオプション、説明が常に最新かつ関連性の高いものになります。

- **スマートCLI統合**
  IDEのインターフェースから直接Intlayer CLIコマンドにアクセスして実行できます。MCPサーバーを使うことで、AIアシスタントに`intlayer dictionaries build`コマンドを実行させて辞書を更新したり、`intlayer dictionaries fill`コマンドで不足している翻訳を補完させたりできます。

  > コマンドとオプションの完全なリストは、[Intlayer CLIドキュメント](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/index.md)でご覧ください。

- **Studio とアナリティクスへのアクセス**
  サインインすると、アシスタントは Intlayer Studio プロジェクトのセットアップ、辞書の管理、オーディエンス分析（ロケール別・ページ別のトラフィック、コンテンツ表示、コンバージョン、A/B テスト）ができます。

## ローカルサーバー（stdio）とリモートサーバー（Streamable HTTP）

MCPサーバーは以下の2つの方法で使用できます：

- ローカルサーバー（stdio）
- リモートサーバー（Streamable HTTP）

### ローカルサーバー（stdio）（推奨）

Intlayerは、あなたのマシンにローカルインストールできるNPMパッケージを提供しています。これは、VS CodeやCursorなどのお気に入りのIDE、またChatGPTやClaude Desktopなどのローカルアシスタントアプリケーションにもインストール可能です。

このサーバーはMCPサーバーを使用する推奨方法です。CLIツールを含むMCPサーバーのすべての機能が統合されています。

### リモートサーバー（Streamable HTTP）

Intlayer が https://mcp.intlayer.org でホストしており、Streamable HTTP トランスポートを使います。公開されていて無料で、認証は不要です。

CLI ツールや AI 自動補完などはありません。認証情報がない場合、動作するのはドキュメントツールのみです。Studio とアナリティクスのツールも使うにはアクセスキーを送信してください。[アナリティクスツール](#アナリティクスツール) を参照。

> サーバーのホスティングコストのため、リモートサーバーの可用性は保証できません。同時接続数を制限しています。最も信頼性の高い体験のために、ローカルサーバー（stdio）トランスポート方式の使用を推奨します。

## Setup via Intlayer VS Code extension

1. コマンドパレットを開きます（Ctrl+Shift+P または Cmd+Shift+P）。
2. `Intlayer: Setup MCP` と入力します。
3. 使用するプラットフォームを選択します（例：`VS Code`、`Cursor`、`Windsurf`、`OpenCode`、`Claude Code`、`GitHub Copilot Workspace` など）。
4. インストールするMCPを選択します（stdio、Streamable HTTP）。
5. Enterキーを押します。

## 手動セットアップ

<Tabs defaultTab="cursor">
  <Tab label="Cursor" value="cursor">

### Cursorでのセットアップ

CursorでMCPサーバーを設定するには、[公式ドキュメント](https://docs.cursor.com/context/mcp)に従ってください。

プロジェクトのルートに、以下の `.cursor/mcp.json` 設定ファイルを追加します。

#### ローカルサーバー（stdio）（推奨）

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### リモートサーバー（Streamable HTTP）

MCP クライアントをホスト版サービスに向けます。

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

`@latest` を付けると、`npx` はキャッシュされたコピーを再利用せず、起動のたびに最新の公開版を取得します。

  </Tab>
  <Tab label="VS Code" value="vscode">

### VS Codeでのセットアップ

[公式ドキュメント](https://code.visualstudio.com/docs/copilot/chat/mcp-servers)に従って、VS CodeでMCPサーバーを設定してください。

VS CodeでIntlayer MCPサーバーを使用するには、ワークスペースまたはユーザー設定で設定する必要があります。

#### ローカルサーバー（stdio）（推奨）

プロジェクトのルートに `.vscode/mcp.json` ファイルを作成します：

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### リモートサーバー（Streamable HTTP）

MCP クライアントをホスト版サービスに向けます。

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="ChatGPT" value="chatgpt">

### ChatGPT でのセットアップ

#### リモートサーバー（Streamable HTTP）

ChatGPT で MCP サーバーを設定するには、[公式ドキュメント](https://platform.openai.com/docs/mcp#test-and-connect-your-mcp-server)に従ってください。

1. [プロンプトダッシュボード](https://platform.openai.com/prompts)に移動します
2. `+ 作成`をクリックします
3. `Tools (Create or +)`をクリックします
4. `MCP Server`を選択します
5. `新規追加`をクリックします
6. 以下のフィールドを入力します：
   - URL: `https://mcp.intlayer.org`
   - Label: `Intlayer MCP Server`
   - Name: `intlayer-mcp-server`
   - Authentication: `None`

7. `保存`をクリックします

  </Tab>
  <Tab label="Claude Desktop" value="claude-desktop">

### Claude Desktopでのセットアップ

[公式ドキュメント](https://modelcontextprotocol.io/quickstart/user#2-add-the-filesystem-mcp-server)に従って、Claude DesktopでMCPサーバーを設定してください。

設定ファイルのパス：

- macOS: `~/Library/Application\ Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

#### ローカルサーバー（stdio）（推奨）

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### リモートサーバー（Streamable HTTP）

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="Claude Code (CLI)" value="claude-code">

### Claude Code (CLI) でのセットアップ

[公式ドキュメント](https://modelcontextprotocol.io/quickstart/user)に従って、Claude Code で MCP サーバーを設定してください。

#### ローカルサーバー (stdio) (推奨)

Intlayer MCP サーバーを Claude Code に stdio を使用して接続するには:

```bash
claude mcp add intlayer -- npx -y @intlayer/mcp@latest
```

#### リモートサーバー (Streamable HTTP)

Intlayer MCPサーバーをStreamable HTTPを使用してClaude Codeに接続するには:

```bash
claude mcp add intlayer https://mcp.intlayer.org -t http
```

  </Tab>
</Tabs>

## CLI 経由で MCP サーバーを使用する

コマンドラインから Intlayer MCP サーバーを直接実行して、テスト、デバッグ、または他のツールとの統合を行うことができます。

```bash
# グローバルにインストール
npm install -g @intlayer/mcp

# または npx で直接使用（推奨）
npx @intlayer/mcp
```

## アシスタントから Intlayer Studio をセットアップする

ローカルサーバーでは、アシスタントがあなたとしてサインインし、アプリケーションを Intlayer Studio に接続できます。例えば次のように依頼します。

> Intlayer Studio にサインインして、このアプリケーション用のプロジェクトを作成し、接続してから、設定とコンテンツをプッシュして。

| ツール                                           | 用途                                                                      |
| ------------------------------------------------ | ------------------------------------------------------------------------- |
| `intlayer-login`                                 | ブラウザからサインインします。セッションは2時間有効で、CLI と共有されます |
| `intlayer-session-get`                           | サインイン中のユーザーと、選択中の組織・プロジェクト・環境を表示します    |
| `intlayer-organization-select`                   | 別の組織で作業する                                                        |
| `intlayer-cms-project-create`, `-select`         | プロジェクトを作成または選択する                                          |
| `intlayer-cms-environment-create`, `-select`     | 環境を作成または選択する                                                  |
| `intlayer-access-key-create`, `-list`, `-delete` | プロジェクトのアクセスキーを管理する                                      |
| `intlayer-config-push`                           | ローカル設定を公開する：ロケール、エディター、feature flag                |
| `intlayer-push`                                  | ローカルコンテンツを公開する                                              |
| `intlayer-logout`                                | マシンからセッションを削除する                                            |

`intlayer-access-key-create` は `INTLAYER_CLIENT_ID` と `INTLAYER_CLIENT_SECRET` をアプリケーションの環境ファイルに書き込み、そのファイルを `.gitignore` に追加し、`intlayer.config` で認証情報を有効にします。シークレットは会話に表示されません。デフォルトでは、キーはコンテンツ・設定・feature flag の読み書きができますが、削除はできません。

この方法で選択した組織・プロジェクト・環境はセッションにのみ適用され、ダッシュボードは変わりません。CLI はセッションを共有するため、`intlayer push` は最後に選択した環境を使います。本番に戻すには `--env production` を指定します。

> セッションは、プロジェクトと組織の削除を除き、アカウントと同じ権限を持ちます。

### 一覧に表示されるツール

アシスタントのコンテキストを小さく保つため、サーバーは利用できるツールだけを一覧に表示します。

- **Studio に未接続**：ドキュメント、ローカルの CLI ツール、ローカルサーバーでは `intlayer-login`。
- セッションまたはアクセスキーで**接続済み**：さらにコンテンツ、プロジェクト、アクセスキー、アナリティクス、データベース、feature flag、`intlayer-push`、`intlayer-pull`。

一覧はサインインまたはサインアウトの後に更新されます。クライアントに新しいツールが表示されない場合は、MCP サーバーに再接続してください。

リモートサーバーでは `intlayer-login` は使えません。セッショントークンを `Authorization: Bearer <session-token>` ヘッダーで送るか、アクセスキーを使用してください。この場合、`intlayer-access-key-create` はシークレットを会話内に返します。

## プラットフォーム管理者向けツール

これらのツールは、セルフホスト環境などのプラットフォーム管理者向けです。管理者が `intlayer-login` でサインインした後、ローカルサーバーでのみ一覧に表示されます。`user:admin` 権限を持つ管理者のアクセスキーでも使用できます。

| ツール                                | 用途                                                                             |
| ------------------------------------- | -------------------------------------------------------------------------------- |
| `intlayer-admin-users-list`           | アカウントを登録の新しい順に一覧表示します                                       |
| `intlayer-admin-user-deletion-impact` | アカウントとともに削除されるセッション、ワークスペース、プロジェクトを確認します |
| `intlayer-admin-user-sessions-revoke` | アカウントをすべてのブラウザと CLI からサインアウトさせます                      |
| `intlayer-admin-user-delete`          | アカウント、そのセッション、他に誰も使っていないワークスペースを完全に削除します |

セッションの終了とアカウントの削除には、アカウントのメールアドレスと理由が必要です。サーバーは、依頼した管理者とともにこれらを記録します。自分のアカウント、他の管理者、有効なサブスクリプションがあるアカウントは、この方法では削除できません。

## アナリティクスツール

サーバーは「今月伸びたロケールは？」「フランスの訪問者はどのページに着地する？」「先週コンバージョンが下がった理由は？」といった質問に、Intlayer Studio プロジェクトが収集したアナリティクスを使って答えます。

| ツール                                   | 用途                                                                                                     |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `intlayer-analytics-get-schema`          | 利用可能なディメンションと指標、データ保持期間、ロケール、A/B テストを一覧表示する                       |
| `intlayer-analytics-run-report`          | 日付・ロケール・ページなどごとのページビュー、訪問者、ランディングページ、コンテンツ表示、コンバージョン |
| `intlayer-analytics-run-realtime-report` | 直近60分のアクティビティ                                                                                 |
| `intlayer-analytics-list-annotations`    | 変化を説明する日付付きイベント：コンテンツ編集、リポジトリのコミット、新しいロケール、テスト             |
| `intlayer-analytics-page-flow`           | あるページからのナビゲーション経路                                                                       |

レポートには集計された匿名データのみが含まれます。日付はすべて UTC です。

### ファネル

ファネルは、順序付きのステップに沿って訪問を追跡します。各ステップには、ページまたは `track()` のゴールで到達します。

| ツール                    | 用途                                                                   |
| ------------------------- | ---------------------------------------------------------------------- |
| `intlayer-funnel-list`    | 保存済みのファネルとそのステップを一覧表示                             |
| `intlayer-funnel-targets` | ステップに使えるページと `track()` のゴールを一覧表示                  |
| `intlayer-funnel-report`  | 各ステップのコンバージョン、所要時間の中央値、離脱を言語別・国別に集計 |
| `intlayer-funnel-create`  | ファネルを保存し、ダッシュボードの **Analytics** ページに表示          |
| `intlayer-funnel-update`  | ファネルの名前を変更、またはステップを置き換え                         |
| `intlayer-funnel-delete`  | 保存済みのファネルを削除                                               |

ファネルの作成、更新、削除には **ANALYTICS : WRITE** 権限が必要です。

### 認証

ローカルサーバーでは `intlayer-login` でサインインします。継続的にアクセスするには、プロジェクトのダッシュボード（**Project settings > Access keys**）でアクセスキーを作成し、**ANALYTICS : READ** 権限を有効にします。アシスタントに必要な権限だけを残してください。

<Tabs>
  <Tab label="ローカルサーバー（stdio）" value="local-server">

認証情報をサーバーの環境変数として設定します。

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"],
      "env": {
        "INTLAYER_CLIENT_ID": "<your-client-id>",
        "INTLAYER_CLIENT_SECRET": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
  <Tab label="リモートサーバー（Streamable HTTP）" value="remote-server">

認証情報をヘッダーとして送信します。

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "url": "https://mcp.intlayer.org",
      "headers": {
        "x-intlayer-client-id": "<your-client-id>",
        "x-intlayer-client-secret": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
</Tabs>

> クライアントシークレットをチャットに貼り付けないでください。会話履歴に保存されます。

## よくある質問

<FAQ>

<Question title="MCP server を使うには Intlayer アカウントが必要ですか？">

基本機能には不要です。サインインなしでドキュメントを検索でき、ローカルサーバーでは build や content test などの CLI ツールも実行できます。Studio と analytics のツールには `intlayer-login` またはアクセスキーが必要です。`intlayer-fill` による翻訳には、自分のプロバイダー API キーか Intlayer アカウントによる AI アクセスが必要です。

</Question>

<Question title="AI アシスタントは Intlayer MCP server を通じてアプリを翻訳できますか？">

はい、ローカルサーバーで可能です。`intlayer-fill` ツールは不足しているコンテンツを翻訳し、辞書キー、ファイル、出力ロケール、git の変更で対象を絞れます。コンテンツファイルに書き込むため、実行後に diff をレビューしてください。まだ不足しているものを確認するには、アシスタントに `intlayer-content-test` の実行を依頼してください。[fill コマンド](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/cli/fill.md)を参照してください。

</Question>

<Question title="Intlayer MCP server と Agent Skills の違いは何ですか？">

MCP server は、ドキュメント検索、CLI コマンド、Studio の操作など、アシスタントが呼び出せるツールを公開する実行中のプロセスです。[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/agent_skills.md) は、プロジェクトにコピーされる指示ファイルで、使用するフレームワークでの Intlayer コードの書き方を説明します。両者は併用すると効果的です。

</Question>

</FAQ>
